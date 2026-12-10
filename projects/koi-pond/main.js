import { FISH_VERT, FISH_FRAG, QUAD_VERT, GLOW_FRAG, POND_FRAG, FLOAT_FRAG } from './shaders.js';

// ---------- tuning ----------
const SPINE_N = 24;            // must match NS in shaders.js
const FONT = '"Source Code Pro", "Source Code Variable", "Courier New", monospace';
const PHRASE = 'I Love You ';
const PUSH = 1900;             // how hard the fish shoves letters aside
const DRAG = 7;                // how much letters get carried along in its wake
const INK = [244, 238, 226];

// Each fish is a set of proportions and colours; the mesh is built from these numbers.
const FISH = {
  koi: {
    label: 'koi', len: 1, wmax: 0.1, bodyEnd: 0.8,
    tail: { u0: 0.76, w: 0.135, fork: 0.1 }, pect: 0.17, pelv: 0.085, dorsal: 0.055, finWave: 0.035,
    patchAmt: 0.6, seed: 7.3,
    base: [0.90, 0.84, 0.74], patch: [0.92, 0.27, 0.15], patchDeep: [0.78, 0.17, 0.08],
    finA: [0.87, 0.81, 0.71], finB: [0.85, 0.79, 0.70], finC: [0.80, 0.74, 0.66],
    ray: [0.63, 0.59, 0.56], outline: [0.50, 0.45, 0.40], glow: [1.0, 0.42, 0.18],
  },
  butterfly: {
    label: 'butterfly koi', len: 1.05, wmax: 0.092, bodyEnd: 0.66,
    tail: { u0: 0.62, w: 0.21, fork: 0.16 }, pect: 0.27, pelv: 0.15, dorsal: 0.075, finWave: 0.06,
    patchAmt: 0.63, seed: 21.9,
    base: [0.95, 0.91, 0.84], patch: [0.97, 0.50, 0.12], patchDeep: [0.90, 0.25, 0.10],
    finA: [0.95, 0.70, 0.45], finB: [0.90, 0.85, 0.76], finC: [0.82, 0.76, 0.68],
    ray: [0.63, 0.59, 0.56], outline: [0.50, 0.45, 0.40], glow: [1.0, 0.60, 0.22],
  },
  goldfish: {
    label: 'goldfish', len: 0.82, wmax: 0.15, bodyEnd: 0.58,
    tail: { u0: 0.52, w: 0.34, fork: 0.3 }, pect: 0.21, pelv: 0.17, dorsal: 0.11, finWave: 0.075,
    patchAmt: 0.62, seed: 3.1,
    base: [0.86, 0.41, 0.15], patch: [0.93, 0.52, 0.22], patchDeep: [0.80, 0.33, 0.10],
    finA: [0.86, 0.41, 0.15], finB: [0.32, 0.74, 0.85], finC: [0.23, 0.53, 0.64],
    ray: [0.48, 0.22, 0.08], outline: [0.48, 0.22, 0.08], glow: [1.0, 0.50, 0.20],
  },
};
let kind = FISH.koi;

// Each pond scene is one of the photographs plus how it is graded.
// focus = which part survives cropping, dark = overall exposure, duo = how far it is pushed
// to a two-colour print (ink..paper), dots = strength of the halftone screen,
// tint = the colour letters take on when the fish moves them.
const SCENES = {
  day: {
    jp: '昼', en: 'day', photo: 'photos/pond.jpg', focus: 0.60, dark: 0.66, duo: 0.12, dots: 0.35,
    ink: [0.04, 0.09, 0.08], paper: [0.95, 0.92, 0.82], rain: 0, leaf: 0, fire: 0,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 122, 56],
  },
  sunset: {
    jp: '夕暮れ', en: 'sunset', photo: 'photos/sunset.jpg', focus: 0.56, dark: 0.74, duo: 0.10, dots: 0.35,
    ink: [0.12, 0.03, 0.02], paper: [1.0, 0.80, 0.45], rain: 0, leaf: 0, fire: 0,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 236, 170],
  },
  midnight: {
    jp: '真夜中', en: 'midnight', photo: 'photos/lantern.jpg', focus: 0.5, dark: 0.52, duo: 0.0, dots: 0.30,
    ink: [0.02, 0.02, 0.03], paper: [1.0, 0.90, 0.70], rain: 0, leaf: 0, fire: 1,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 150, 80],
  },
  rain: {
    jp: '雨', en: 'rain', photo: 'photos/castle.jpg', focus: 0.5, dark: 0.52, duo: 0.60, dots: 0.40,
    ink: [0.08, 0.11, 0.13], paper: [0.88, 0.90, 0.88], rain: 1, leaf: 0, fire: 0,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 130, 70],
  },
  autumn: {
    jp: '秋', en: 'autumn', photo: 'photos/maple.jpg', focus: 0.5, dark: 0.56, duo: 0.0, dots: 0.35,
    ink: [0.10, 0.03, 0.02], paper: [1.0, 0.85, 0.60], rain: 0, leaf: 1, fire: 0,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 214, 90],
  },
  torii: {
    jp: '鳥居', en: 'torii', photo: 'photos/torii.jpg', focus: 0.5, dark: 0.70, duo: 0.80, dots: 0.60,
    ink: [0.15, 0.02, 0.01], paper: [1.0, 0.40, 0.20], rain: 0, leaf: 0, fire: 0,
    leafA: [0.82, 0.14, 0.08], leafB: [0.96, 0.52, 0.10], tint: [255, 240, 215],
  },
};
const SCENE_NAMES = Object.keys(SCENES);
let sceneName = 'day', sceneFrom = 'day', sceneMix = 1;
const scene = structuredClone(SCENES.day);   // live values, eased towards the chosen scene
const panel = { x: 0, y: 0, w: 1, h: 1 };    // where the pond sits in the window

const $ = id => document.getElementById(id);
const pondCanvas = $('pond'), textCanvas = $('text'), glCanvas = $('gl');
const ctx = textCanvas.getContext('2d');
const pondGL = pondCanvas.getContext('webgl2', { alpha: false, antialias: false });
const gl = glCanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });

let W = 0, H = 0, dpr = 1, fs = 16;
let glyphs = [];
let dying = [];

// ---------- fish shape (shared by the mesh and the letter collisions) ----------
function bodyW(b, wmax = kind.wmax) {
  if (b < 0.25) {
    const q = (0.25 - b) / 0.25;
    return wmax * Math.sqrt(Math.max(0, 1 - q * q));
  }
  return wmax * (1 - 0.8 * Math.pow((b - 0.25) / 0.75, 1.5));
}

function buildFishMesh(k) {
  const verts = [], idx = [];
  // fn(i/nI, j/nJ) -> [u, lat, z, nx, ny, nz, uvx, uvy, kind, flex]
  function grid(nI, nJ, fn) {
    const base = verts.length / 10;
    for (let i = 0; i <= nI; i++)
      for (let j = 0; j <= nJ; j++) verts.push(...fn(i / nI, j / nJ));
    for (let i = 0; i < nI; i++)
      for (let j = 0; j < nJ; j++) {
        const a = base + i * (nJ + 1) + j, b = a + nJ + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  const W_ = b => bodyW(b, k.wmax);
  const paired = (sgn, b0, rad) => (t, sj) => {
    const phi = 0.15 + 1.15 * sj;
    const r = rad * (1 - 0.35 * Math.pow(2 * sj - 1, 2));
    return [b0 * k.bodyEnd + r * t * Math.sin(phi), sgn * (W_(b0) * 0.78 + r * t * Math.cos(phi)), 0.004,
      0, 0, 1, t, 2 * sj - 1, 2, t];
  };

  // drawn back-to-front: tail, pelvic fins, pectoral fins, body, dorsal fin
  grid(12, 20, (t, sj) => {
    const s = sj * 2 - 1;
    const uEnd = 1 - k.tail.fork + k.tail.fork * Math.pow(Math.abs(s), 0.7);
    const wt = 0.016 + k.tail.w * Math.pow(t, 1.3);
    return [k.tail.u0 + (uEnd - k.tail.u0) * t, s * wt, 0.008, 0, 0, 1, t, s, 1, t];
  });
  for (const sgn of [-1, 1]) grid(8, 8, paired(sgn, 0.55, k.pelv));
  for (const sgn of [-1, 1]) grid(8, 8, paired(sgn, 0.25, k.pect));

  const VM = Math.PI / 2 + 0.6;   // wrap a little past the sides so banking has surface to show
  grid(48, 16, (b, vj) => {
    const v = -VM + 2 * VM * vj;
    const w = W_(b), e = 0.004;
    let dw = (W_(Math.min(1, b + e)) - W_(Math.max(0, b - e))) / (2 * e * k.bodyEnd);
    dw = Math.max(-2.5, Math.min(2.5, dw));
    const n = [Math.sin(v), -dw, Math.cos(v)];
    const l = Math.hypot(...n);
    return [b * k.bodyEnd, w * Math.sin(v), 0.85 * w * Math.cos(v),
      n[0] / l, n[1] / l, n[2] / l, b, Math.sin(v), 0, 0];
  });
  grid(16, 1, (q, top) => {
    const b = 0.36 + 0.36 * q;
    const z0 = 0.85 * W_(b) * 0.95;
    const hgt = k.dorsal * Math.pow(Math.sin(Math.PI * q), 0.7);
    return [b * k.bodyEnd + top * 0.02, top ? 0.005 : -0.005, z0 + top * hgt, 0, 0, 1, q, top, 3, top];
  });

  return { verts: new Float32Array(verts), idx: new Uint16Array(idx) };
}

// ---------- WebGL ----------
function program(g, vs, fsrc) {
  const p = g.createProgram();
  for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fsrc]]) {
    const s = g.createShader(type);
    g.shaderSource(s, src);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
    g.attachShader(p, s);
  }
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
  return p;
}
const uni = (g, p, names) => Object.fromEntries(names.map(n => [n, g.getUniformLocation(p, n)]));

const pondProg = program(pondGL, QUAD_VERT, POND_FRAG);
const pondU = uni(pondGL, pondProg, ['uTexA', 'uTexB', 'uSizeA', 'uSizeB', 'uFocusA', 'uFocusB', 'uMix', 'uRes',
  'uOrigin', 'uDpr', 'uTime', 'uRip', 'uDark', 'uDuo', 'uDots', 'uRain', 'uInk', 'uPaper']);
const pondVAO = pondGL.createVertexArray();

const fishProg = program(gl, FISH_VERT, FISH_FRAG);
const fishU = uni(gl, fishProg, ['uSpine', 'uRes', 'uOffset', 'uLen', 'uPhase', 'uAmp', 'uRoll', 'uTime',
  'uFinWave', 'uShadow', 'uSeed', 'uPatchAmt', 'uBase', 'uPatch', 'uPatchDeep', 'uFinA', 'uFinB', 'uFinC',
  'uRay', 'uOutline', 'uGlow']);
const glowProg = program(gl, QUAD_VERT, GLOW_FRAG);
const glowU = uni(gl, glowProg, ['uSpine', 'uRes', 'uDpr', 'uLen', 'uTime', 'uGlow']);
const floatProg = program(gl, QUAD_VERT, FLOAT_FRAG);
const floatU = uni(gl, floatProg, ['uRes', 'uRect', 'uDpr', 'uTime', 'uLeaf', 'uFire', 'uLeafA', 'uLeafB']);
const quadVAO = gl.createVertexArray();

const fishVAO = gl.createVertexArray();
const fishVBO = gl.createBuffer(), fishIBO = gl.createBuffer();
let fishIndexCount = 0;
gl.bindVertexArray(fishVAO);
gl.bindBuffer(gl.ARRAY_BUFFER, fishVBO);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fishIBO);
{
  let off = 0;
  for (const [name, size] of [['aU', 1], ['aLat', 1], ['aZ', 1], ['aN', 3], ['aUV', 2], ['aKind', 1], ['aFlex', 1]]) {
    const loc = gl.getAttribLocation(fishProg, name);
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, off * 4);
    }
    off += size;
  }
}
gl.enable(gl.BLEND);
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
gl.clearColor(0, 0, 0, 0);

// ---------- fish motion ----------
const fish = {
  len: 260, x: 0, y: 0, heading: 0, speed: 80, roll: 0, phase: 0,
  sx: new Float32Array(SPINE_N), sy: new Float32Array(SPINE_N),
  px: new Float32Array(SPINE_N), py: new Float32Array(SPINE_N),
  vx: new Float32Array(SPINE_N), vy: new Float32Array(SPINE_N),
  rad: new Float32Array(SPINE_N),
  flat: new Float32Array(SPINE_N * 2),
};
const pointer = { x: 0, y: 0, active: false };
const ripples = new Float32Array(8 * 3).fill(-1);
let ripI = 0, ripT = 0;

function placeFish() {
  fish.x = W * 0.5; fish.y = H + fish.len * 0.3; fish.heading = -Math.PI / 2;
  const seg = fish.len / (SPINE_N - 1);
  for (let i = 0; i < SPINE_N; i++) {
    fish.sx[i] = fish.px[i] = fish.x;
    fish.sy[i] = fish.py[i] = fish.y + i * seg;
  }
}

function setFish(name) {
  kind = FISH[name];
  const mesh = buildFishMesh(kind);
  gl.bindVertexArray(fishVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, fishVBO);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.DYNAMIC_DRAW);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.DYNAMIC_DRAW);
  fishIndexCount = mesh.idx.length;
  for (const b of document.querySelectorAll('#fishes button')) b.classList.toggle('on', b.dataset.fish === name);
  sizeFish();
}

function sizeFish() {
  fish.len = Math.max(150, Math.min(320, Math.min(panel.w, panel.h) * 0.36)) * kind.len;
  const tailR = fish.len * kind.tail.w * 0.4 + fs * 0.6;
  for (let j = 0; j < SPINE_N; j++) {
    const u = j / (SPINE_N - 1);
    fish.rad[j] = u <= kind.bodyEnd
      ? Math.max(bodyW(u / kind.bodyEnd) * fish.len, fs * 0.4) + fs * 1.1
      : tailR;
  }
}

function updateFish(dt, time) {
  let tx, ty;
  if (pointer.active) { tx = pointer.x; ty = pointer.y; }
  else {  // nobody steering: wander in a slow figure
    tx = panel.x + panel.w * (0.5 + 0.34 * Math.sin(time * 0.31));
    ty = panel.y + panel.h * (0.5 + 0.32 * Math.sin(time * 0.47 + 1));
  }
  const dx = tx - fish.x, dy = ty - fish.y, dist = Math.hypot(dx, dy);
  let diff = Math.atan2(dy, dx) - fish.heading;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));

  // Chase hard: speed scales with distance, and it can turn almost on the spot.
  const targetSpeed = Math.max(22, Math.min(1600, dist * 4.5));
  fish.speed += (targetSpeed - fish.speed) * Math.min(1, dt * 8);
  const maxTurn = Math.min(10, 1.5 + fish.speed / (fish.len * 0.1));
  // right on top of the target it stops correcting and glides, so it never spins in place
  const near = Math.min(1, dist / (fish.len * 0.22));
  const turn = Math.max(-maxTurn, Math.min(maxTurn, diff * 8)) * near * near;
  fish.heading += turn * dt;
  fish.roll += (Math.max(-0.35, Math.min(0.35, turn * 0.16)) - fish.roll) * Math.min(1, dt * 4);
  fish.phase += dt * (3 + fish.speed * 0.028);

  fish.x += Math.cos(fish.heading) * fish.speed * dt;
  fish.y += Math.sin(fish.heading) * fish.speed * dt;

  // body follows the head like a chain
  const seg = fish.len / (SPINE_N - 1), { sx, sy, px, py } = fish;
  px.set(sx); py.set(sy);
  sx[0] = fish.x; sy[0] = fish.y;
  for (let i = 1; i < SPINE_N; i++) {
    const ex = sx[i] - sx[i - 1], ey = sy[i] - sy[i - 1];
    const d = Math.hypot(ex, ey) || 1;
    sx[i] = sx[i - 1] + ex / d * seg;
    sy[i] = sy[i - 1] + ey / d * seg;
  }
  for (let i = 0; i < SPINE_N; i++) {
    fish.vx[i] = (sx[i] - px[i]) / dt;
    fish.vy[i] = (sy[i] - py[i]) / dt;
    fish.flat[i * 2] = sx[i]; fish.flat[i * 2 + 1] = sy[i];
  }

  for (let i = 0; i < 8; i++) if (ripples[i * 3 + 2] >= 0) {
    ripples[i * 3 + 2] += dt;
    if (ripples[i * 3 + 2] > 3.5) ripples[i * 3 + 2] = -1;
  }
  ripT -= dt * (0.4 + fish.speed / 300);
  if (ripT <= 0) {
    ripT = 0.5;
    ripples.set([sx[2], sy[2], 0], ripI * 3);
    ripI = (ripI + 1) % 8;
  }
}

// ---------- photographs ----------
const photos = {};
for (const name of SCENE_NAMES) {
  const g = pondGL, tex = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, tex);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([24, 24, 22, 255]));
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR],
    [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  const entry = photos[name] = { tex, size: [1, 1] };
  const img = new Image();
  img.onload = () => {
    g.bindTexture(g.TEXTURE_2D, tex);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    entry.size = [img.naturalWidth, img.naturalHeight];
  };
  img.src = SCENES[name].photo;
}

// ---------- letters ----------
// Rows of "I Love You" clipped to a one-armed spiral: a band that starts small in the
// middle, winds out clockwise and ends in a tail at the bottom left.
function layout() {
  const TURNS = 1.35, GROW = 2.9, HALF = 0.36;   // each turn is 2.9x further out than the last
  const TAU = Math.PI * 2;
  const b = Math.log(GROW) / TAU, phiMax = TURNS * TAU, ROT = 2.4 + phiMax;
  const taper = phi => Math.max(0.12, Math.min(1, phi / 0.7, (phiMax - phi) / 0.5));   // rounded ends

  // measure the spiral at unit size, then scale and centre it to fill the window
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let phi = 0; phi <= phiMax; phi += 0.02) {
    const r = Math.exp(b * phi) * (1 + HALF * taper(phi)), a = ROT - phi;
    x0 = Math.min(x0, r * Math.cos(a)); x1 = Math.max(x1, r * Math.cos(a));
    y0 = Math.min(y0, r * Math.sin(a)); y1 = Math.max(y1, r * Math.sin(a));
  }
  const pad = Math.min(panel.w, panel.h) * 0.05;
  const k = Math.min((panel.w - pad * 2) / (x1 - x0), (panel.h - pad * 2) / (y1 - y0));
  const cx = panel.x + panel.w / 2 - k * (x0 + x1) / 2, cy = panel.y + panel.h / 2 - k * (y0 + y1) / 2;

  fs = Math.max(7.5, Math.min(14, (k * (y1 - y0)) / 60));
  ctx.font = `${fs}px ${FONT}`;
  const cw = ctx.measureText('M').width, lh = fs * 1.28;

  const inside = (x, y) => {
    const dx = (x - cx) / k, dy = (y - cy) / k, r = Math.hypot(dx, dy);
    let th = (ROT - Math.atan2(dy, dx)) % TAU;
    if (th < 0) th += TAU;
    for (let phi = th; phi <= phiMax; phi += TAU) {
      const rc = Math.exp(b * phi);
      if (Math.abs(r - rc) < rc * HALF * taper(phi)) return true;
    }
    return false;
  };

  const out = [];
  let row = 0;
  for (let y = cy + k * y0; y <= cy + k * y1; y += lh, row++) {
    const j0 = Math.floor((cx + k * x0) / cw), j1 = Math.ceil((cx + k * x1) / cw);
    for (let j = j0; j <= j1; j++) {
      const ch = PHRASE[(((j + row * 4) % PHRASE.length) + PHRASE.length) % PHRASE.length];
      const x = (j + 0.5) * cw;
      if (ch !== ' ' && inside(x, y)) out.push(makeGlyph(ch, x, y));
    }
  }
  return out;
}

function makeGlyph(ch, hx, hy) {
  return { ch, hx, hy, x: hx, y: hy, vx: 0, vy: 0, rot: 0, vr: 0, hold: 0, alpha: 1, delay: 0 };
}

function relayout() {
  glyphs = layout();
  sizeFish();
}

function setScene(name) {
  if (name !== sceneName) { sceneFrom = sceneName; sceneName = name; sceneMix = 0; }
  const sc = SCENES[name], t = sc.tint;
  for (let i = 0; i < 8; i++) {
    TINTS[i] = `rgb(${INK.map((c, j) => Math.round(c + (t[j] - c) * (i / 7))).join(',')})`;
  }
  const no = String(SCENE_NAMES.indexOf(name) + 1).padStart(2, '0');
  $('sceneLabel').textContent = `N°${no} — ${sc.jp} ${sc.en}`;
  $('sceneJp').textContent = sc.jp;
  $('caption').textContent = `${no} / ${String(SCENE_NAMES.length).padStart(2, '0')}`;
  for (const b of document.querySelectorAll('#scenes button')) b.classList.toggle('on', b.dataset.scene === name);
}

// ease every scene value towards the chosen scene, so ponds melt into one another
function updateScene(dt) {
  const target = SCENES[sceneName], k = Math.min(1, dt * 2.2);
  sceneMix = Math.min(1, sceneMix + dt * 1.3);
  for (const key in target) {
    const v = target[key];
    if (key === 'tint' || key === 'focus') continue;
    if (typeof v === 'number') scene[key] += (v - scene[key]) * k;
    else if (Array.isArray(v)) for (let i = 0; i < 3; i++) scene[key][i] += (v[i] - scene[key][i]) * k;
  }
}

function updateGlyphs(dt) {
  const { sx, sy, vx: fvx, vy: fvy, rad } = fish;
  // quick reject box around the fish
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let j = 0; j < SPINE_N; j++) {
    minX = Math.min(minX, sx[j] - rad[j]); maxX = Math.max(maxX, sx[j] + rad[j]);
    minY = Math.min(minY, sy[j] - rad[j]); maxY = Math.max(maxY, sy[j] + rad[j]);
  }

  for (const g of glyphs) {
    if (g.delay > 0) { g.delay -= dt; continue; }
    if (g.alpha < 1) g.alpha = Math.min(1, g.alpha + dt * 2.5);

    if (g.x > minX && g.x < maxX && g.y > minY && g.y < maxY) {
      let hit = 0;
      for (let j = 0; j < SPINE_N; j++) {
        const R = rad[j], dx = g.x - sx[j], dy = g.y - sy[j], d2 = dx * dx + dy * dy;
        if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 0.001, k = 1 - d / R, nx = dx / d, ny = dy / d;
        g.vx += nx * k * PUSH * dt + (fvx[j] - g.vx) * k * DRAG * dt;
        g.vy += ny * k * PUSH * dt + (fvy[j] - g.vy) * k * DRAG * dt;
        const core = R * 0.6;   // never let a letter sit underneath the body
        if (d < core) { g.x = sx[j] + nx * core; g.y = sy[j] + ny * core; }
        hit = Math.max(hit, k);
      }
      if (hit > 0) {
        g.hold = 1.1 + Math.random() * 1.5;   // linger where the wake left it
        g.vr += (Math.random() - 0.5) * hit * 40 * dt;
      }
    }

    let k, c, kr;
    if (g.hold > 0) { g.hold -= dt; k = 0.5; c = 2.6; kr = 2; }
    else { k = 20; c = 7.5; kr = 34; }
    g.vx += (-k * (g.x - g.hx) - c * g.vx) * dt;
    g.vy += (-k * (g.y - g.hy) - c * g.vy) * dt;
    g.vr += (-kr * g.rot - 5 * g.vr) * dt;
    g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vr * dt;
  }

  for (const g of dying) {
    g.alpha -= dt * 1.8;
    g.vx *= 1 - 2 * dt; g.vy *= 1 - 2 * dt;
    g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vr * dt;
  }
  if (dying.length) dying = dying.filter(g => g.alpha > 0);
}

const TINTS = new Array(8).fill('#fff');

function drawGlyphs() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${fs * dpr}px ${FONT}`;
  let tint = -1, alpha = -1;
  for (const list of [dying, glyphs]) {
    for (const g of list) {
      if (g.alpha <= 0) continue;
      const disp = Math.hypot(g.x - g.hx, g.y - g.hy);
      const ti = Math.min(7, Math.round(disp / (fs * 4) * 7));
      if (ti !== tint) { tint = ti; ctx.fillStyle = TINTS[ti]; }
      if (g.alpha !== alpha) { alpha = g.alpha; ctx.globalAlpha = alpha; }
      if (Math.abs(g.rot) < 0.004) {
        ctx.setTransform(1, 0, 0, 1, g.x * dpr, g.y * dpr);
      } else {
        const c = Math.cos(g.rot), s = Math.sin(g.rot);
        ctx.setTransform(c, s, -s, c, g.x * dpr, g.y * dpr);
      }
      ctx.fillText(g.ch, 0, 0);
    }
  }
  ctx.globalAlpha = 1;
}

function drawGL(time) {
  // pond, underneath the words
  const g = pondGL, a = photos[sceneFrom], bb = photos[sceneName];
  g.viewport(0, 0, pondCanvas.width, pondCanvas.height);
  g.useProgram(pondProg);
  g.bindVertexArray(pondVAO);
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.tex);
  g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, bb.tex);
  g.uniform1i(pondU.uTexA, 0); g.uniform1i(pondU.uTexB, 1);
  g.uniform2fv(pondU.uSizeA, a.size); g.uniform2fv(pondU.uSizeB, bb.size);
  g.uniform1f(pondU.uFocusA, SCENES[sceneFrom].focus); g.uniform1f(pondU.uFocusB, SCENES[sceneName].focus);
  g.uniform1f(pondU.uMix, sceneMix * sceneMix * (3 - 2 * sceneMix));
  g.uniform2f(pondU.uRes, panel.w, panel.h);
  g.uniform2f(pondU.uOrigin, panel.x, panel.y);
  g.uniform1f(pondU.uDpr, dpr);
  g.uniform1f(pondU.uTime, time);
  g.uniform3fv(pondU.uRip, ripples);
  g.uniform1f(pondU.uDark, scene.dark);
  g.uniform1f(pondU.uDuo, scene.duo);
  g.uniform1f(pondU.uDots, scene.dots);
  g.uniform1f(pondU.uRain, scene.rain);
  g.uniform3fv(pondU.uInk, scene.ink);
  g.uniform3fv(pondU.uPaper, scene.paper);
  g.drawArrays(g.TRIANGLES, 0, 3);

  // fish, and whatever drifts above it
  gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(glowProg);
  gl.bindVertexArray(quadVAO);
  gl.uniform2fv(glowU.uSpine, fish.flat);
  gl.uniform2f(glowU.uRes, W, H);
  gl.uniform1f(glowU.uDpr, dpr);
  gl.uniform1f(glowU.uLen, fish.len);
  gl.uniform1f(glowU.uTime, time);
  gl.uniform3fv(glowU.uGlow, kind.glow);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.useProgram(fishProg);
  gl.bindVertexArray(fishVAO);
  gl.uniform2fv(fishU.uSpine, fish.flat);
  gl.uniform2f(fishU.uRes, W, H);
  gl.uniform1f(fishU.uLen, fish.len);
  gl.uniform1f(fishU.uPhase, fish.phase);
  gl.uniform1f(fishU.uAmp, 0.55 + 0.45 * Math.min(1, fish.speed / 300));
  gl.uniform1f(fishU.uRoll, fish.roll);
  gl.uniform1f(fishU.uTime, time);
  gl.uniform1f(fishU.uFinWave, kind.finWave);
  gl.uniform1f(fishU.uSeed, kind.seed);
  gl.uniform1f(fishU.uPatchAmt, kind.patchAmt);
  for (const [u, key] of [['uBase', 'base'], ['uPatch', 'patch'], ['uPatchDeep', 'patchDeep'], ['uFinA', 'finA'],
    ['uFinB', 'finB'], ['uFinC', 'finC'], ['uRay', 'ray'], ['uOutline', 'outline'], ['uGlow', 'glow']]) {
    gl.uniform3fv(fishU[u], kind[key]);
  }
  // soft shadow first, so the fish floats above the page
  gl.uniform1f(fishU.uShadow, 1);
  gl.uniform2f(fishU.uOffset, fish.len * 0.035, fish.len * 0.055);
  gl.drawElements(gl.TRIANGLES, fishIndexCount, gl.UNSIGNED_SHORT, 0);
  gl.uniform1f(fishU.uShadow, 0);
  gl.uniform2f(fishU.uOffset, 0, 0);
  gl.drawElements(gl.TRIANGLES, fishIndexCount, gl.UNSIGNED_SHORT, 0);

  gl.useProgram(floatProg);
  gl.bindVertexArray(quadVAO);
  gl.uniform2f(floatU.uRes, W, H);
  gl.uniform4f(floatU.uRect, panel.x, panel.y, panel.w, panel.h);
  gl.uniform1f(floatU.uDpr, dpr);
  gl.uniform1f(floatU.uTime, time);
  gl.uniform1f(floatU.uLeaf, scene.leaf);
  gl.uniform1f(floatU.uFire, scene.fire);
  gl.uniform3fv(floatU.uLeafA, scene.leafA);
  gl.uniform3fv(floatU.uLeafB, scene.leafB);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------- hand tracking ----------
// Uses the webcam and MediaPipe's hand-landmark model (loaded from a CDN the first time
// it is switched on). The fish follows the tip of your index finger.
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MP_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const HAND_GAIN = 2.4;   // how far the fish's target moves for a given hand movement
const hand = { on: false, busy: false, landmarker: null, lastFrame: -1, lastSeen: 0, seen: false };
const cam = $('cam'), handBtn = $('hand'), handDot = $('handDot');

async function loadLandmarker() {
  if (hand.landmarker) return;
  const { FilesetResolver, HandLandmarker } = await import(`${MP}/vision_bundle.mjs`);
  const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
  hand.landmarker = await HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MP_MODEL, delegate: 'GPU' },
    runningMode: 'VIDEO',
    numHands: 1,
    // low thresholds: pick a hand up quickly and keep hold of it in poor light
    minHandDetectionConfidence: 0.3,
    minHandPresenceConfidence: 0.3,
    minTrackingConfidence: 0.3,
  });
}

function stopHand(label = 'hand tracking: off') {
  $('hint').textContent = 'move the cursor — the fish follows';
  hand.on = false; hand.seen = false;
  cam.srcObject?.getTracks().forEach(t => t.stop());
  cam.srcObject = null;
  cam.classList.remove('on'); handDot.classList.remove('on'); handBtn.classList.remove('on');
  handBtn.textContent = label;
  pointer.active = false;
}

async function toggleHand() {
  if (hand.busy) return;
  if (hand.on) return stopHand();
  hand.busy = true;
  handBtn.textContent = 'hand tracking: starting…';
  try {
    cam.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, frameRate: { ideal: 60 }, facingMode: 'user' }, audio: false,
    });
    await cam.play();
    await loadLandmarker();
    hand.on = true;
    cam.classList.add('on'); handBtn.classList.add('on');
    handBtn.textContent = 'hand tracking: on';
    $('hint').textContent = 'raise a hand — the fish follows your index finger';
  } catch (err) {
    console.warn('Hand tracking could not start:', err);
    stopHand(err?.name === 'NotAllowedError' ? 'hand tracking: camera blocked' : 'hand tracking: unavailable');
  }
  hand.busy = false;
}

function updateHand(now) {
  if (!hand.on || cam.readyState < 2 || cam.currentTime === hand.lastFrame) return;
  hand.lastFrame = cam.currentTime;
  const tip = hand.landmarker.detectForVideo(cam, now).landmarks?.[0]?.[8];
  if (tip) {
    // mirror, and amplify: a small movement of the hand crosses the whole pond
    const nx = Math.min(1, Math.max(0, (0.5 - tip.x) * HAND_GAIN + 0.5));
    const ny = Math.min(1, Math.max(0, (tip.y - 0.5) * HAND_GAIN + 0.5));
    // barely smooth at all once the hand is really moving; steady it only when nearly still
    const move = Math.hypot(nx * W - pointer.x, ny * H - pointer.y) / Math.min(W, H);
    const k = hand.seen ? Math.min(1, 0.5 + move * 12) : 1;
    pointer.x += (nx * W - pointer.x) * k;
    pointer.y += (ny * H - pointer.y) * k;
    pointer.active = true;
    hand.seen = true; hand.lastSeen = now;
    handDot.classList.add('on');
    handDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
  } else if (now - hand.lastSeen > 500) {
    hand.seen = false; pointer.active = false;   // no hand in view: the fish wanders
    handDot.classList.remove('on');
  }
}

// ---------- plumbing ----------
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = $('panel').getBoundingClientRect();
  Object.assign(panel, { x: r.left, y: r.top, w: Math.max(1, r.width), h: Math.max(1, r.height) });
  for (const c of [textCanvas, glCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  pondCanvas.width = Math.round(panel.w * dpr); pondCanvas.height = Math.round(panel.h * dpr);
  const hadFish = fish.x !== 0 || fish.y !== 0;
  sizeFish();
  if (!hadFish) placeFish();
  relayout();
}

for (const [name, k] of Object.entries(FISH)) {
  const b = document.createElement('button');
  b.textContent = k.label; b.dataset.fish = name;
  b.addEventListener('click', () => setFish(name));
  $('fishes').append(b);
}
SCENE_NAMES.forEach((name, i) => {
  const sc = SCENES[name], b = document.createElement('button');
  b.dataset.scene = name;
  b.innerHTML = `<img src="${sc.photo}" alt=""><span>${String(i + 1).padStart(2, '0')} ${sc.jp}</span><span>${sc.en}</span>`;
  b.addEventListener('click', () => setScene(name));
  $('scenes').append(b);
});
window.addEventListener('resize', resize);
window.addEventListener('pointermove', e => {
  if (hand.on) return;   // the hand is steering
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
});
document.documentElement.addEventListener('pointerleave', () => { if (!hand.on) pointer.active = false; });
handBtn.addEventListener('click', toggleHand);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
  last = now;
  const time = now / 1000;
  updateHand(now);
  updateScene(dt);
  updateFish(dt, time);
  updateGlyphs(dt);
  drawGlyphs();
  drawGL(time);
  requestAnimationFrame(frame);
}

resize();
setFish('koi');
setScene('day');
$('sr').textContent = 'I love you, over and over, in the shape of a swirling pond.';
document.fonts.load(`16px ${FONT}`).then(relayout);
requestAnimationFrame(frame);

// handy for poking at it from the console
window.koi = { fish, pointer, hand, scene, setScene, setFish, loadLandmarker, get glyphs() { return glyphs; } };
