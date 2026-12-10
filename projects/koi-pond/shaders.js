// All visuals are drawn by these shaders — no image files anywhere.
// NS must match SPINE_N in main.js.

const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 hash2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v / 0.9375;
}`;

// ---------------------------------------------------------------- fish
export const FISH_VERT = `#version 300 es
precision highp float;
const int NS = 24;
uniform vec2 uSpine[NS];   // spine points in CSS px, head first
uniform vec2 uRes;
uniform vec2 uOffset;
uniform float uLen, uPhase, uAmp, uRoll, uTime, uFinWave;

in float aU;      // 0..1 along the spine
in float aLat;    // sideways offset, in fish lengths
in float aZ;      // height towards the viewer, in fish lengths
in vec3 aN;       // normal: (sideways, along, up)
in vec2 aUV;
in float aKind;   // 0 body, 1 tail, 2 paired fins, 3 dorsal
in float aFlex;   // 0 at a fin root, 1 at its tip

out vec3 vN;
out vec2 vUV;
out float vKind;

vec2 sp(int i) { return uSpine[clamp(i, 0, NS - 1)]; }

void main() {
  float f = clamp(aU, 0.0, 1.0) * float(NS - 1);
  int i = int(min(floor(f), float(NS - 2)));
  float t = f - float(i);
  vec2 p0 = sp(i - 1), p1 = sp(i), p2 = sp(i + 1), p3 = sp(i + 2);
  vec2 a = -p0 + p2;
  vec2 b = 2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3;
  vec2 c = -p0 + 3.0 * p1 - 3.0 * p2 + p3;
  vec2 p = 0.5 * (2.0 * p1 + a * t + b * t * t + c * t * t * t);
  vec2 tg = normalize(0.5 * (a + 2.0 * b * t + 3.0 * c * t * t) + vec2(1e-5));
  vec2 nr = vec2(-tg.y, tg.x);

  // swimming wave travelling down the body, strongest at the tail
  float wig = uAmp * uLen * (0.012 + 0.085 * aU * aU) * sin(uPhase - aU * 6.5);
  if (aKind > 0.5 && aKind < 1.5) {
    // the tail fin trails behind the wave and ripples across its width
    wig += aFlex * uLen * uFinWave * sin(uPhase - aU * 6.5 - 1.1);
    wig += aFlex * uLen * uFinWave * 0.5 * sin(uPhase * 1.3 + aUV.y * 4.0 - aFlex * 3.0);
  }
  // paired fins scull back and forth
  if (aKind > 1.5 && aKind < 2.5) {
    p += tg * aFlex * uLen * 0.03 * sin(uTime * 2.2 + sign(aLat) * 0.7);
  }

  // bank into turns: rotate about the spine
  float r = uRoll * (1.0 - 0.4 * aU);
  float cr = cos(r), sr = sin(r);
  float lat = aLat * cr - aZ * sr;
  float z = aLat * sr + aZ * cr;
  vec3 n = vec3(aN.x * cr - aN.z * sr, aN.y, aN.x * sr + aN.z * cr);

  // a little parallax so height reads as depth
  p += nr * (lat * uLen + wig) + vec2(-0.05, -0.07) * z * uLen + uOffset;

  vN = vec3(nr * n.x + tg * n.y, n.z);
  vUV = aUV;
  vKind = aKind;
  gl_Position = vec4((p / uRes * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;

export const FISH_FRAG = `#version 300 es
precision highp float;
in vec3 vN;
in vec2 vUV;
in float vKind;
uniform float uShadow, uSeed, uPatchAmt;
uniform vec3 uBase, uPatch, uPatchDeep;   // body colours
uniform vec3 uFinA, uFinB, uFinC;         // fin colour: root, middle, tip
uniform vec3 uRay, uOutline;              // fin rays and the drawn outline
uniform vec3 uGlow;                       // light the fish gives off
out vec4 o;
${NOISE}

void main() {
  vec3 N = normalize(vN);
  vec3 col;
  float a;

  if (vKind < 0.5) {
    // body: vUV = (nose..peduncle, left..right)
    float n = fbm(vec2(vUV.x * 2.6, vUV.y) + uSeed) + 0.16 * (1.0 - abs(vUV.y));
    float m = smoothstep(uPatchAmt, uPatchAmt + 0.04, n) * smoothstep(0.04, 0.12, vUV.x);
    vec3 base = mix(uBase, mix(uPatch, uPatchDeep, smoothstep(uPatchAmt + 0.1, uPatchAmt + 0.3, n)), m);
    // scale rows behind the head, like pen strokes
    float sc = 0.5 + 0.5 * sin(vUV.x * 120.0 + sin(vUV.y * 11.0) * 2.4);
    base = mix(base, uOutline, 0.22 * sc * sc * sc * smoothstep(0.24, 0.34, vUV.x));

    vec3 L = normalize(vec3(-0.45, -0.55, 0.70));
    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(reflect(-L, N).z, 0.0), 42.0);
    // mostly flat colour with a hint of roundness, lit from within
    col = base * (0.86 + 0.20 * diff) + spec * 0.10 + base * uGlow * 0.22;

    // eyes on the sides of the head
    float eye = length(vec2((vUV.x - 0.105) * 7.0, abs(vUV.y) - 0.70));
    col = mix(col, vec3(0.08, 0.04, 0.03), smoothstep(0.17, 0.11, eye));
    col += smoothstep(0.05, 0.0, length(vec2((vUV.x - 0.097) * 7.0, abs(vUV.y) - 0.66))) * 0.8;

    // inked outline where the body curves away
    col = mix(col, uOutline, smoothstep(0.34, 0.20, N.z) * 0.45);
    col += uGlow * pow(1.0 - max(N.z, 0.0), 2.0) * 0.35;
    a = smoothstep(0.03, 0.15, N.z);
  } else if (vKind < 2.5) {
    // tail and paired fins: vUV = (root..tip, -1..1 across)
    float t = vUV.x;
    float e = max(abs(vUV.y), t) + 0.035 * sin(vUV.y * 15.0) * t;   // scalloped edge
    vec3 base = mix(uFinA, uFinB, smoothstep(0.0, 0.4, t));
    base = mix(base, uFinC, smoothstep(0.55, 1.0, t));
    float rays = smoothstep(0.6, 0.95, 0.5 + 0.5 * sin(vUV.y * 34.0)) * smoothstep(0.12, 0.45, t);
    col = mix(base, uRay, rays * 0.65);
    col = mix(col, uOutline, smoothstep(0.85, 0.91, e) * 0.45);
    col += uGlow * (0.10 + 0.22 * t);
    a = smoothstep(1.0, 0.93, e) * (0.94 - 0.22 * t);
  } else {
    // dorsal fin
    col = mix(uFinA, uFinB, vUV.y);
    col = mix(col, uOutline, smoothstep(0.75, 1.0, vUV.y) * 0.9);
    a = 0.92 * smoothstep(0.0, 0.2, sin(3.14159 * clamp(vUV.x, 0.0, 1.0)));
  }

  if (uShadow > 0.5) { o = vec4(0.0, 0.0, 0.0, a * 0.28); return; }
  o = vec4(col * a, a);
}`;

// ---------------------------------------------------------------- full-screen passes
export const QUAD_VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Soft halo of light around the fish, added on top of the water and words.
export const GLOW_FRAG = `#version 300 es
precision highp float;
const int NS = 24;
uniform vec2 uSpine[NS];
uniform vec2 uRes;
uniform float uDpr, uLen, uTime;
uniform vec3 uGlow;
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y - p.y;
  float g = 0.0;
  for (int i = 0; i < NS; i++) {
    float u = float(i) / float(NS - 1);
    float r = uLen * (0.10 + 0.07 * sin(3.14159 * u));
    vec2 d = p - uSpine[i];
    g += exp(-dot(d, d) / (r * r));
  }
  g = min(g / 6.0, 1.2);
  o = vec4(uGlow * g * (0.40 + 0.05 * sin(uTime * 1.7)), 0.0);
}`;

// The pond: one of the photographs seen as if through moving water. It is bent by
// ripples from the fish, graded per scene, then printed through a halftone dot screen.
export const POND_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTexA, uTexB;       // the photo we are fading from, and to
uniform vec2 uSizeA, uSizeB;          // their pixel sizes
uniform float uFocusA, uFocusB;       // which part to keep when cropping (0 top .. 1 bottom)
uniform float uMix;
uniform vec2 uRes, uOrigin;           // panel size and its position in the window (CSS px)
uniform float uDpr, uTime;
uniform vec3 uRip[8];                 // x, y, age (age < 0 = unused), in window px
uniform float uDark, uDuo, uDots, uRain;
uniform vec3 uInk, uPaper;            // duotone: shadows, highlights
out vec4 o;
${NOISE}

vec3 photo(sampler2D tex, vec2 size, float focus, vec2 uv) {
  float ar = uRes.x / uRes.y, ir = size.x / size.y;
  vec2 s = ar > ir ? vec2(1.0, ir / ar) : vec2(ar / ir, 1.0);   // fill the panel, crop the rest
  s *= 0.94;                                                    // spare margin for the water to bend into
  vec2 q = (uv - 0.5) * s + 0.5;
  q.y += (focus - 0.5) * (1.0 - s.y);
  return texture(tex, q).rgb;
}

float caustic(vec2 q, float t) {
  q += 0.5 * vec2(sin(q.y * 1.7 + t), cos(q.x * 1.3 - t * 1.2));
  q += 0.3 * vec2(sin(q.y * 3.1 - t * 1.4), cos(q.x * 2.7 + t));
  float c = sin(q.x * 2.0 + sin(q.y * 2.3 + t * 2.0)) * cos(q.y * 2.0 - sin(q.x * 1.7 - t));
  return pow(1.0 - abs(c), 6.0);
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y - p.y;
  vec2 P = p + uOrigin;
  float t = uTime;

  // rings left by the fish bend the picture
  vec2 bend = vec2(0.0);
  float rip = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 r = uRip[i];
    if (r.z >= 0.0) {
      vec2 d = P - r.xy;
      float l = length(d) + 0.001;
      float w = (l - (14.0 + r.z * 85.0)) / 7.0;
      float e = exp(-w * w) * exp(-r.z * 1.3);
      rip += e;
      bend -= d / l * e * w * 9.0;
    }
  }

  // raindrops: rings opening at random spots
  float rain = 0.0;
  if (uRain > 0.01) {
    for (int k = 0; k < 2; k++) {
      vec2 g = P / (64.0 + float(k) * 41.0) + float(k) * 17.3;
      vec2 id = floor(g);
      for (int j = -1; j <= 1; j++)
        for (int i = -1; i <= 1; i++) {
          vec2 c = id + vec2(float(i), float(j));
          float ph = fract(t * (0.45 + 0.35 * hash(c + 3.1)) + hash(c + 7.7));
          float l = length(g - (c + hash2(c)));
          float w = (l - ph * 0.9) / 0.045;
          float w2 = (l - ph * 0.55) / 0.04;
          rain += (exp(-w * w) + 0.5 * exp(-w2 * w2)) * (1.0 - ph) * (1.0 - ph);
        }
    }
  }

  // the surface: a slow twist around the middle, plus the shimmer of a reflection
  vec2 sc = (p - 0.5 * uRes) / uRes.y;
  float ang = (0.30 + 0.08 * sin(t * 0.2)) * exp(-length(sc) * 2.4);
  sc = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * sc;
  vec2 uv = (sc * uRes.y + 0.5 * uRes + bend) / uRes;
  float sh = noise(vec2(uv.x * 3.0, uv.y * 9.0 + t * 0.25));
  uv.x += 0.006 * sin(uv.y * 70.0 + t * 1.6 + sh * 6.0) * (0.4 + sh);
  uv.y += 0.003 * cos(uv.x * 24.0 - t * 0.8);

  vec3 col = mix(photo(uTexA, uSizeA, uFocusA, uv), photo(uTexB, uSizeB, uFocusB, uv), uMix);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, mix(uInk, uPaper, smoothstep(0.04, 0.92, lum)), uDuo);
  col *= uDark;

  // halftone screen: bright areas print as fat dots, dark areas as fine ones
  vec2 g = P / 5.0;
  float dd = length(fract(g) - 0.5);
  float rad = 0.18 + 0.50 * sqrt(lum);
  col = mix(col, col * (0.50 + 0.95 * smoothstep(rad, rad - 0.14, dd)), uDots);

  col += vec3(1.0, 0.96, 0.86) * caustic(sc * 7.0, t * 0.5) * 0.035;
  col += vec3(0.95, 0.95, 0.90) * rip * 0.10;
  col += uRain * vec3(0.85, 0.90, 0.92) * rain * 0.30;
  col += (hash(P + fract(t) * 91.7) - 0.5) * 0.06;                 // film grain
  vec2 c = p / uRes - 0.5;
  col *= 1.0 - 0.30 * smoothstep(0.40, 0.80, length(c));
  o = vec4(col, 1.0);
}`;

// Things drifting above the fish, inside the pond panel: maple leaves, fireflies.
export const FLOAT_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec4 uRect;        // the pond panel: x, y, width, height
uniform float uDpr, uTime;
uniform float uLeaf, uFire;
uniform vec3 uLeafA, uLeafB;
out vec4 o;
${NOISE}

vec4 over(vec4 dst, vec4 src) { return src + dst * (1.0 - src.a); }

// outline radius of a five-pointed maple leaf
float leafEdge(float a) { return 0.36 + 0.64 * pow(abs(cos(a * 2.5)), 0.8); }

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y - p.y;
  vec2 q0 = p - uRect.xy;
  if (q0.x < 0.0 || q0.y < 0.0 || q0.x > uRect.z || q0.y > uRect.w) { o = vec4(0.0); return; }
  vec4 acc = vec4(0.0);

  if (uLeaf > 0.01) {
    float unit = uRect.w / 700.0;
    vec2 span = uRect.zw + 80.0;
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      vec2 h = hash2(vec2(fi, 3.7));
      float sz = (8.0 + 8.0 * hash(vec2(fi, 9.1))) * unit;
      vec2 pos = mod(h * span + vec2(7.0, 4.0) * (0.5 + h.y) * uTime
                 + vec2(sin(uTime * 0.3 + fi) * 12.0, 0.0), span) - 40.0;
      float rot = fi * 1.3 + uTime * 0.3 * (h.x - 0.5);
      vec2 q = q0 - pos;
      vec2 qs = q - vec2(3.0, 4.0) * unit;
      float ssh = 1.0 - smoothstep(-0.14, 0.0, length(qs) / sz - leafEdge(atan(qs.y, qs.x) - rot));
      acc = over(acc, vec4(0.0, 0.0, 0.0, ssh * 0.3 * uLeaf));
      float a = atan(q.y, q.x) - rot, d = length(q) / sz;
      float s = (1.0 - smoothstep(-0.12, 0.0, d - leafEdge(a))) * uLeaf;
      vec3 c = mix(uLeafA, uLeafB, hash(vec2(fi, 5.5)));
      c *= 0.82 + 0.18 * cos(a * 5.0);
      c *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.08, abs(sin(a)) * d));   // midrib
      acc = over(acc, vec4(c * s, s));
    }
  }

  if (uFire > 0.01) {
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      vec2 h = hash2(vec2(fi, 12.3));
      vec2 pos = uRect.zw * (0.5 + 0.46 * vec2(sin(uTime * 0.13 * (1.0 + h.x) + fi * 2.1),
                                                cos(uTime * 0.11 * (1.0 + h.y) + fi * 1.3)));
      float g = exp(-length(q0 - pos) / 6.0) * (0.55 + 0.45 * sin(uTime * 2.0 + fi * 4.0));
      acc.rgb += uFire * g * vec3(1.0, 0.85, 0.40);
    }
  }
  o = acc;
}`;
