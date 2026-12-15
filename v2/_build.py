#!/usr/bin/env python3
"""Builds the v2 pages from the content of the current site's pages.
Run from anywhere:  python3 v2/_build.py   (reads ../*.html, writes v2/*.html)"""
import re, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
V = '150'

def rd(n): return open(os.path.join(ROOT, n), encoding='utf-8').read()
def strip_tags(s): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s)).strip()
def esc(s): return html.escape(html.unescape(s), quote=True)
def up(p):
    if re.match(r'https?:|mailto:|#', p): return p
    if p.split('?')[0].endswith('.mp4') and not os.path.exists(os.path.join(ROOT, p.split('?')[0])): return 'https://ameliabobbin.com/' + p
    return '../' + p
def n2(i): return '%02d' % i

MENU = [('index.html', 'home'), ('services.html', 'services'), ('commissioned-works.html', 'commissioned'), ('extras.html', 'posters &amp; print'),
        ('coding.html', 'coding'), ('media.html', 'film &amp; photo'),
        ('fonts.html', 'typography'), ('shop.html', 'shop'), ('other.html', 'other'), ('design-cv.html', 'cv')]

def shell(fname, title, theme, body, extra_head=''):
    items = ''.join('<li><a href="%s">%s</a></li>' % (h, t) for h, t in MENU)
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} — Amelia Bobbin</title>
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="v2.css?v={V}">{extra_head}
<script>try{{var _n=performance.getEntriesByType('navigation')[0];if(_n&&_n.type==='reload')sessionStorage.removeItem('rd-theme');if(sessionStorage.getItem('rd-theme')==='dark')document.documentElement.classList.add('dark');}}catch(e){{}}</script>
</head><body class="{theme}">
<div class="bar">
  <a class="brand" href="index.html">amelia bobbin<sup>®</sup></a>
  <div class="mid mono"><span class="mute">graphic designer</span><span>canberra, aus</span><span class="mute">folio ’26</span></div>
  <div class="right mono"><button id="themeToggle" class="bulb" type="button" aria-label="Toggle dark mode" title="toggle dark mode"><img src="../shared/lightbulb-light.webp" class="bl bl-light" alt=""><img src="../shared/lightbulb-dark.webp" class="bl bl-dark" alt=""></button><button class="menu-btn" type="button" aria-label="Menu"><span>menu</span><i></i></button></div>
</div>
<div class="progress"></div>
<nav class="menu"><ol>{items}</ol>
  <aside class="mono"><span class="mute">experimental layout — v2</span><a href="mailto:amelia.bobbin@gmail.com">amelia.bobbin@gmail.com</a><a href="https://www.instagram.com/ameliabobbin_/" target="_blank" rel="noopener">instagram ↗</a></aside>
</nav>
{body}
{'' if fname == 'index.html' else '<div class="backrow"><a class="pill mono" href="index.html#work">← back to portfolio</a></div>'}
<footer>
  <div class="f1">amelia<br>bobbin<span class="acc">.</span></div>
  <div class="f2 mono"><a href="index.html">index</a><br><a href="index.html#contact">contact</a></div>
  <div class="f3 mono"><span class="mute">© 2026</span><br>canberra, aus<div class="barcode" style="margin:10px 0 0 auto"></div></div>
</footer>
<script src="v2.js?v={V}"></script>
<script src="about-site.js?v={V}"></script>
</body></html>'''

def lines(text):
    return ''.join('<span class="line"><span>%s</span></span>' % w for w in text)

def hero(kind, num, title_lines, lede, pic, award='', meta=('folio ’26', 'canberra, aus')):
    t = lines(title_lines)
    dot = '<span class="acc">.</span>'
    aw = f'<span class="award mono">{award}</span><br>' if award else ''
    picH = f'<div class="pic clip"><img src="{up(pic)}" alt=""></div>' if isinstance(pic, str) else ''
    kick = re.sub(r'&amp;', '&', ' '.join(title_lines)).replace('- ', '')
    metarow = f'<div class="meta-row mono rv"><span class="kicker" style="grid-column:span 2"><span data-type="{num} — {kick} / canberra, aus"></span><i class="caret">▍</i></span><span class="mute">{meta[0]}</span><span></span><span></span><span style="justify-self:end">scroll ↓</span></div>'
    if kind == 'cover':
        media = (f'<video class="bg" autoplay muted loop playsinline poster="{pic[2]}"><source src="{pic[1]}" type="video/mp4"></video>' if isinstance(pic, tuple)
                 else f'<img class="bg zoom" src="{up(pic)}" alt="">')
        return f'''<header class="hero h-cover">{media}
  <div class="top mono"><span class="kicker"><span data-type="{num} — {kick} / canberra, aus"></span><i class="caret">▍</i></span><span>{meta[0]}</span></div>
  <div class="bot"><h1 class="lines">{t}</h1><p class="lede rv">{aw}{lede}</p></div>
</header>'''
    if kind == 'side':
        return f'''<header class="hero h-side">
  <h1 class="side lines">{t}</h1>
  <div class="txt">{metarow}<div class="rv">{aw}<p class="lede">{lede}</p><div class="barcode" style="margin-top:22px"></div></div></div>
  {picH}
</header>'''
    if kind == 'split':
        small = f'<div class="small clip"><img src="{up(pic[1])}" alt=""></div>' if isinstance(pic, tuple) else '<div></div>'
        big = pic[0] if isinstance(pic, tuple) else pic
        return f'''<header class="hero h-split">
  <div class="panel"><div class="mono" style="display:flex;justify-content:space-between"><span class="kicker"><span data-type="{num} — {kick} / canberra, aus"></span><i class="caret">▍</i></span><span>{meta[0]}</span></div>
    {small}
    <div><h1 class="lines">{t}</h1><p class="lede rv" style="margin-top:18px">{aw}{lede}</p></div></div>
  <div class="pic clip"><img src="{up(big)}" alt=""></div>
</header>'''
    # bottom
    return f'''<header class="hero h-bottom">
  {metarow}
  <div class="midrow"><p class="lede rv">{aw}{lede}</p>{picH or '<div class="pic" style="background:none"></div>'}<div class="ring"></div></div>
  <h1 class="giant big lines">{t}</h1>
</header>'''

# ── parsing the current pages ──
def sections(t):
    return re.findall(r'<section class="sec[^"]*"[^>]*>(.*?)</section>', t, re.S)

def parse_sec(s):
    d = {}
    m = re.search(r'<h2[^>]*>(.*?)</h2>', s, re.S); d['title'] = strip_tags(m.group(1)) if m else ''
    d['notes'] = [strip_tags(x) for x in re.findall(r'<p class="subnote[^"]*"[^>]*>(.*?)</p>', s, re.S)]
    figs, vids = [], []
    yrs = [(m.start(), strip_tags(m.group(1))) for m in re.finditer(r'<p class="yr-head">(.*?)</p>', s, re.S)]
    for fm in re.finditer(r'<figure[^>]*>(.*?)</figure>', s, re.S):
        f = fm.group(1); yr = ([y for pos, y in yrs if pos < fm.start()] or [''])[-1]
        v = re.search(r'<video[^>]*poster="([^"]*)"[^>]*>\s*<source src="([^"]*)"', f, re.S)
        tt = re.search(r'<b class="t">(.*?)</b>', f, re.S)
        dd = re.search(r'<span class="d">(.*)</span>\s*</figcaption>', f, re.S)
        buy = re.search(r'<a class="[^"]*cap-buy[^"]*" href="([^"]*)"', f)
        dtxt = ''
        if dd:
            dtxt = strip_tags(re.sub(r'<span class="cap-buy-row">.*', '', dd.group(1), flags=re.S))
        if v:
            vids.append({'poster': v.group(1), 'src': v.group(2), 't': strip_tags(tt.group(1)) if tt else '', 'd': dtxt}); continue
        im = re.search(r'<img[^>]*?src="([^"]*)"[^>]*>', f)
        if not im: continue
        full = re.search(r'data-full="([^"]*)"', im.group(0)); alt = re.search(r'alt="([^"]*)"', im.group(0))
        figs.append({'src': im.group(1), 'full': full.group(1) if full else '', 't': strip_tags(tt.group(1)) if tt else (alt.group(1) if alt else ''),
                     'd': dtxt, 'buy': buy.group(1) if buy else '', 'yr': yr})
    for v in re.findall(r'<div class="vidwrap[^"]*">\s*<video[^>]*poster="([^"]*)"[^>]*>\s*<source src="([^"]*)"[^>]*>.*?</video>\s*<p>(.*?)</p>', s, re.S):
        vids.append({'poster': v[0], 'src': v[1], 't': strip_tags(v[2]), 'd': '', 'wide': True})
    d['figs'], d['vids'] = figs, vids
    d['links'] = [(k, h, strip_tags(html.unescape(t)).rstrip('↗ ').strip()) for k, h, t in [(k, h, t) for h, k, t in re.findall(r'<a href="([^"]*)"[^>]*><span class="ic ic-(\w+)"></span>(.*?)</a>', s, re.S)]]
    rest = re.sub(r'<figure.*?</figure>', '', s, flags=re.S)
    rest = re.sub(r'<div class="vidwrap.*?</video>\s*<p>.*?</p>', '', rest, flags=re.S)
    rest = re.sub(r'<div class="demo .*?<div class="code-view".*?</div>\s*</div>', '', rest, flags=re.S)
    ps = [p for p in re.findall(r'<p(?![^>]*subnote)(?![^>]*yr-head)[^>]*>(.*?)</p>', rest, re.S) if strip_tags(p)]
    ps = [re.sub(r'<(?!/?b\b)[^>]+>', '', p).strip() for p in ps]
    lis = [strip_tags(x) for x in re.findall(r'<li>(.*?)</li>', rest, re.S)]
    d['ps'], d['lis'] = ps, lis
    dm = re.search(r'class="demo-cover" data-src="([^"]*)"', s)
    if dm:
        d['demo'] = dm.group(1)
        d['tags'] = re.findall(r'<i>(.*?)</i>', re.search(r'<span class="tags">(.*?)</span>', s, re.S).group(1))
        h = re.search(r'<span class="hint">(.*?)</span>', s, re.S); d['hint'] = strip_tags(h.group(1)) if h else ''
    return d

def prose_html(d):
    out = ''.join('<p>%s</p>' % p for p in d['ps'])
    if d['lis']: out += '<ul>' + ''.join('<li>%s</li>' % esc(x) for x in d['lis']) + '</ul>'
    return out

def more(h):
    if len(strip_tags(h)) < 520: return h
    return '<div class="more"><div class="more-in">' + h + '</div><button type="button" class="more-btn mono">see more +</button></div>'

def cap_d(f):
    s = esc(f['d'])
    if f.get('buy'): s += '<br><a class="pill mono" style="margin-top:12px" href="%s" target="_blank" rel="noopener">available as a print ↗</a>' % f['buy']
    return s

def sec_top(i, title, count='', extra=''):
    return f'<div class="sec-top"><span class="num rv">( {n2(i)} )</span><h2 class="lines">{lines([esc(title)])}</h2><div class="count mono rv"><span class="mute">{count}</span>{extra}</div></div>'

def toggle(a, b, default):
    return f'<div class="views"><button type="button" data-v="a" class="{"on" if default == "a" else ""}">{a}</button><i>/</i><button type="button" data-v="b" class="{"on" if default == "b" else ""}">{b}</button></div>'

def two(a_html, b_html, default):
    return f'<div class="view" data-view="a"{"" if default == "a" else " hidden"}>{a_html}</div><div class="view" data-view="b"{"" if default == "b" else " hidden"}>{b_html}</div>'

def lead(d):
    hasy = any(f.get('yr') for f in d['figs'])
    note = ''.join(('<p class="note rv secyear" data-default="%s">%s</p>' % (esc(n), esc(n))) if (hasy and k == 0) else '<p class="note rv">%s</p>' % esc(n) for k, n in enumerate(d['notes']))
    pr = prose_html(d)
    if not note and not pr: return ''
    return f'<div class="pgrid">{note or "<span></span>"}<div class="prose rv">{more(pr)}</div></div>'

def L_strip(d):
    f0 = d['figs'][0]; n = len(d['figs'])
    th = ''.join('<button type="button" class="%s" data-n="%s" data-src="%s" data-full="%s" data-t="%s" data-d="%s" data-y="%s"><img loading="lazy" src="%s" alt=""></button>' % (
        'on' if i == 0 else '', n2(i + 1), up(f['src']), up(f['full']) if f['full'] else '', esc(f['t']), html.escape(cap_d(f), quote=True), f.get('yr', ''), up(f['src'])) for i, f in enumerate(d['figs']))
    return f'''<div class="strip rv"><div class="info"><span class="c mono mute">01 / {n2(n)}</span><div class="t">{esc(f0['t'])}</div><p class="d prose" style="max-width:34ch;font-size:14px">{cap_d(f0)}</p><div class="nav mono"><button type="button" class="prev" aria-label="Previous">←</button><button type="button" class="next" aria-label="Next">→</button><span class="mute">arrow keys or two-finger swipe</span></div></div>
<div class="stage"><img src="{up(f0['src'])}" alt="{esc(f0['t'])}"></div><div class="thumbs">{th}</div></div>'''

def fig(f, i, cap=True):
    dd = f'<span class="cd">{esc(f["d"])}</span>' if f.get('d') else ''
    c = f'<figcaption class="cap mono"><span>{esc(f["t"])}</span><span class="mute">{n2(i+1)}</span>{dd}</figcaption>' if cap else ''
    full = f' data-full="{up(f["full"])}"' if f['full'] else ''
    dat = f' data-d="{html.escape(html.unescape(f["d"]), quote=True)}"' if f.get('d') else ''
    return f'<figure data-n="{n2(i+1)}"><img loading="lazy" src="{up(f["src"])}"{full}{dat} alt="{esc(f["t"])}">{c}</figure>'

def L_rail(d, i):
    note = ''.join('<p class="note">%s</p>' % esc(n) for n in d['notes'])
    return f'''<div class="rail"><div class="info rv"><span class="mono mute">drag →</span>{note}<div class="prose">{more(prose_html(d))}</div></div>
<div class="track rv" data-lb>{''.join(fig(f, k) for k, f in enumerate(d['figs']))}</div></div>'''

def ratio(src):
    # height/width of the picture, so the phone gallery can be packed before the images load
    try:
        from PIL import Image
        import os, urllib.parse
        w, h = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', urllib.parse.unquote(src))).size
        return ' data-r="%.4f"' % (h / w)
    except Exception:
        return ''

def L_mosaic(d):
    ws = d['title'].split('—')[0].split('&')[0].strip().lower().split(' ')
    word = ws[0]
    if len(ws) > 1 and ws[1] not in ('of', 'the', 'and', 'a') and len(ws[0] + ws[1]) <= 11: word = ws[0] + ' ' + ws[1]
    if d['title'].lower().startswith(('son of the cheese', 'new york')): word = 'cheese'
    if d['title'].lower().startswith('trail of crumbs'): word = 'trail of crumbs'
    word = esc(word)
    return f'''<div class="mosaic"><div class="vt side">{word}<span class="acc">.</span></div><div class="cols{' rowgrid' if d['title'].strip().lower() in ROW_GALLERY else ''}{' small' if d['title'].strip().lower() in SMALL_GALLERY else ''}" data-lb>{''.join(fig(f, k).replace('<figure', '<figure class="rv"%s' % ratio(f['src']), 1) for k, f in enumerate(d['figs']))}</div></div>'''

def L_sheet(d):
    return '<div class="sheet rv" data-lb>%s</div>' % ''.join(fig(f, k, cap=False) for k, f in enumerate(d['figs']))

def L_split(d, i, flip):
    f = d['figs'][0]; full = f' data-full="{up(f["full"])}"' if f['full'] else ''
    note = ''.join('<p class="note">%s</p>' % esc(n) for n in d['notes'])
    return f'''<div class="splitrow{' flip' if flip else ''}"><div class="panel"><span class="mono">( {n2(i)} )</span><h3 class="lines">{lines([esc(x.strip()) for x in d['title'].split('—')])}</h3><div>{note}<div class="prose" style="margin-top:12px">{prose_html(d)}</div><p class="mono" style="margin-top:10px">{esc(f['t'])}{(' — ' + esc(f['d'])) if f['d'] else ''}</p></div></div>
<div class="pic clip" data-zoom><img loading="lazy" src="{up(f['src'])}"{full} alt="{esc(f['t'])}"></div></div>'''

POSTERS = {'shortfilm/film-poster.webp': 'media/film-cover.jpg'}
def vposter(p): return POSTERS[p.split('?')[0]] if p.split('?')[0] in POSTERS else up(p)

LOOPS = {'filmtrailer.mp4': 'media/loops/filmtrailer.mp4', 'film.mp4': 'media/loops/film.mp4', 'sonofthecheese-launch.mp4': 'media/loops/sonofthecheese-launch.mp4',
         'buy-me-stand.mp4': 'media/loops/buy-me-stand.mp4', 'vegas-day-in-the-life.mp4': 'media/loops/vegas.mp4'}
def vtag(src, poster, label=''):
    # preview = short silent loop (like the media page header); a click swaps in the full video with sound and controls
    lp = LOOPS.get(src.split('?')[0].split('/')[-1])
    if not lp:
        return f'<video controls preload="metadata" playsinline controlslist="nodownload" poster="{poster}"><source src="{src}" type="video/mp4"></video>'
    return (f'<div class="vp" role="button" tabindex="0" aria-label="play {esc(label)}"><video muted loop autoplay playsinline preload="metadata" controlslist="nodownload" poster="{poster}" src="{lp}?v={V}" data-full="{src}"></video>'
            f'<span class="vplay mono">play ▶</span></div>')

def L_vids(d):
    wide = [v for v in d['vids'] if v.get('wide')]
    if wide:
        v = wide[0]
        return f'<div class="vid rv">{vtag(up(v["src"]), vposter(v["poster"]), v["t"])}<p class="cap mono">{esc(v["t"])}</p></div>'
    return '<div class="reels rv">%s</div>' % ''.join(f'<figure>{vtag(up(v["src"]), vposter(v["poster"]), v["t"])}<figcaption class="cap mono" style="padding-top:8px">{esc(v["t"])}</figcaption></figure>' for v in d['vids'])

def L_demo(d):
    spec = ''.join(f'<div class="mono"><span class="mute">{a}</span><span>{b}</span></div>' for a, b in [('built with', ' / '.join(d['tags'])), ('how to', esc(d['hint'])), ('year', (d['notes'][0].split('—')[-1].strip() if d['notes'] else '2025'))])
    note = ''.join('<p class="note" style="margin-bottom:16px">%s</p>' % esc(n) for n in d['notes'])
    return f'''<div class="demo"><div class="slot rv"><button type="button" class="mono" data-src="{up(d['demo'])}">load demo ✳</button></div>
<div class="rv">{note}<div class="spec">{spec}</div><div class="prose" style="margin-top:16px">{more(prose_html(d))}</div><div class="links"><a class="pill mono solid" href="{up(d['demo'])}" target="_blank" rel="noopener">open fullscreen ↗</a></div></div></div>'''

GALLERY_ONLY = {'anti-design', 'icon collection'}
SMALL_GALLERY = {'icon collection'}
ROW_GALLERY = {'unused designs'}
HIDE_FIGS = ['kompactus-display2', 'tram/latin1-']

def render_sections(secs, offset=0):
    out = []; k = 0; pend = None
    def flush():
        if pend and len(out) > pend[0]:
            out[pend[0]] = out[pend[0]][:-len('</section>')] + pend[1] + '</section>'
    for i, s in enumerate(secs, 1):
        flush(); pend = None
        d = s if isinstance(s, dict) else parse_sec(s)
        d['figs'] = [f for f in d['figs'] if not any(x in f['src'] for x in HIDE_FIGS)]
        n = len(d['figs'])
        if d['links']:
            names = {'ig': 'instagram', 'fb': 'facebook', 'web': 'website'}
            pend = (len(out), '<div class="links seclinks rv">' + ''.join(f'<a class="pill mono" href="{h}" target="_blank" rel="noopener"><span class="mute">{names.get(kd, kd)}</span> {esc(t)} ↗</a>' for kd, h, t in d['links']) + '</div>')
        if not d['title'] and not n and not d['vids'] and not d['ps']: continue
        if d.get('demo'):
            out.append(f'<section class="sec">{sec_top(i, d["title"], "live demo")}{L_demo(d)}</section>'); continue
        if d['vids'] and not n:
            out.append(f'<section class="sec">{sec_top(i, d["title"], "video")}{lead(d)}{L_vids(d)}</section>'); continue
        if n == 0:
            out.append(f'<section class="sec">{sec_top(i, d["title"])}{lead(d)}</section>'); continue
        cnt = '%s works' % n2(n)
        if n == 1:
            out.append(f'<section class="sec bleed">{L_split(d, i, k % 2 == 1)}</section>'); k += 1; continue
        if n > 24 and not any(f['d'] for f in d['figs'][:3]):
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt, toggle("stack", "gallery", "b"))}{lead(d)}{two(L_strip(d), L_sheet(d), "b")}</section>'); continue
        if d['title'].strip().lower() in GALLERY_ONLY:
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt)}{lead(d)}{L_mosaic(d)}</section>'); continue
        if n <= 5 and d['title'].lower().startswith(('son of the cheese', 'new york')):
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt, toggle("scroll", "gallery", "a"))}{two(L_rail(d, i), lead(d) + L_mosaic(d), "a")}</section>'); continue
        if n <= 5:   # laptop: gallery; phone: sideways scroll only
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt)}<div class="only-d">{lead(d)}{L_mosaic(d)}</div><div class="only-m">{L_rail(d, i)}</div></section>'); continue
        if (k + offset) % 2 == 0:
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt, toggle("stack", "gallery", "a"))}{lead(d)}{two(L_strip(d), L_mosaic(d), "a")}</section>')
        else:
            out.append(f'<section class="sec">{sec_top(i, d["title"], cnt, toggle("stack", "gallery", "b"))}{lead(d)}{two(L_strip(d), L_mosaic(d), "b")}</section>')
        k += 1
    flush()
    return '\n'.join(out)

def marquee(words):
    seq = ''.join('<span class="%s">%s</span><span class="star">★</span>' % (c, w) for w, c in words) * 2
    return f'<div class="mq"><div>{seq}{seq}</div></div>'

open(os.path.join(HERE, 'vine-engine.js'), 'w', encoding='utf-8').write(rd('shared/vine-engine.js').replace("'textures/tex-concrete.webp'", "'../textures/tex-concrete.webp'"))

# the "!" popup: this version's own copy of the shared script, with a detailed AI / own-work section added
AI_NOTE = (
    "'<h4>What AI did, and what is mine</h4>'+"
    "'<p><b>What AI is used for:</b> the code. Every line of HTML, CSS and JavaScript on this site was typed by Claude, '+"
    "'Anthropic&rsquo;s AI model, working from my written instructions, sketches and screenshots. That covers the page structure, '+"
    "'the animations (typing text, blur on scroll, reveals, the moving banner), the hanging threads that react to the cursor, '+"
    "'the stack and gallery views, the full-screen viewer, light and dark mode, the contact form wiring, and the technical jobs '+"
    "'behind the scenes: resizing and compressing my images and video for the web, fixing bugs, and making the layout work on phones.</p>'+"
    "'<p><b>What is my own work:</b> everything you look at. Every poster, illustration, icon, orchid, typeface, photograph, the short film, '+"
    "'the business card, the logo and the client work was designed and made by me, by hand, in Illustrator, Photoshop, InDesign, Procreate, '+"
    "'Fresco, Premiere Pro and After Effects. No artwork on this site is AI generated. The words are mine too.</p>'+"
    "'<p><b>What is my own idea:</b> the design of the site itself. I chose the colours, textures, fonts and layout of every page, decided what '+"
    "'goes where and how big, and came up with each interaction, then directed it one change at a time, checking every version and asking for '+"
    "'it to be redone until it matched what I had in mind. The AI built what I described; it did not decide how anything looks.</p>'+"
)
_ab = rd('shared/about-site.js')
_k = "'<h4>Interactions</h4>'+"
assert _k in _ab
open(os.path.join(HERE, 'about-site.js'), 'w', encoding='utf-8').write(_ab.replace(_k, AI_NOTE + '\n    ' + _k, 1))

# heavy images are served from lighter WebP copies in media/opt (made once; map in _opt.json) — the originals are untouched
import json as _json
_OPT = _json.load(open(os.path.join(HERE, '_opt.json'))) if os.path.exists(os.path.join(HERE, '_opt.json')) else {}
_OPT_RE = re.compile('|'.join(re.escape(k) for k in sorted(_OPT, key=len, reverse=True))) if _OPT else None
def write(name, s):
    if _OPT_RE and name.endswith('.html'):
        s = _OPT_RE.sub(lambda m: _OPT[m.group(0)], s)
    open(os.path.join(HERE, name), 'w', encoding='utf-8').write(s); print('wrote', name, len(s))

# clients, as a moving strip (commissioned works + services)
CLIENTS = [('gang gang cafe &amp; bar', 'canberra', ''), ('trail of crumbs', 'band — canberra', 'o'), ('slope', 'sextet — melbourne', 's'),
           ('son of the cheese', 'clothing store — tokyo', ''), ('buy me stand', 'grilled cheese sandwich store — tokyo', 'o'),
           ('kompactus', 'youth choir — canberra', 's'), ('canberra metro operations', 'light rail — canberra', '')]
def clients_mq():
    return marquee([('%s<small>%s</small>' % (n, d), c) for n, d, c in CLIENTS]).replace('class="mq"', 'class="mq mq-clients" aria-label="clients"').replace('<div class="mq', '<p class="mq-label mono">( my previous / current clients )</p><div class="mq', 1)

# ── gallery pages ──
PAGES = [
 ('commissioned-works.html', 'Commissioned Works', 't-blue', 'cover', '01', ['commissioned', 'works'], 'Campaigns, event posters and brand work made for clients.', 'v2/media/commissioned-hero.webp', '1st place — CMET competition 2025', 1,
  [('light rail', ''), ('gang gang', 'o'), ('son of the cheese', 's'), ('kompactus', ''), ('sojourn', 'o')]),
 ('extras.html', 'Posters & Print', '', 'side', '02', ['posters', '&amp; print'], 'Posters, illustration and packaging. These are all personal projects, not commissions.', 'extras/japanese-cover.webp', '', 0,
  [('posters', ''), ('print', 'o'), ('illustration', 's'), ('packaging', ''), ('anti-design', 'o')]),
 ('media.html', 'Film & Photo', 't-dark', 'cover', '04', ['film', '&amp; photo'], 'A short film and a photography prize.', ('video', 'media/hero-loop.mp4', 'media/hero-loop.jpg'), '', 1,
  [('short film', ''), ('stills', 'o'), ('reels', ''), ('photography', 's'), ('gang gang', 'o')]),
]

# ── v2-only edits to the content (the original pages are the source and are left as they are) ──
CUT = {'tora', 'how to train your dragon', 'dog tag freestyle (dark)', 'sunday (1994)', '27a pitfield st',
       'sometimes i believe in god (sometimes i believe in me)', 'pinkpantheress', 'bang bang kiss kiss', 'poppies', 'waco texas',
       'why wait for the best, when i could have you?', 'joost klein', 'luchtballon', 'language', 'lana', 'the smiths', 'erykah badu', 'all is full of love'}
CUT_ORCHID = {'私の蘭の花', '私の蘭の花 - blue', 'orchid poster', 'landscape poster', 'green orchid'}
DATES = [('light rail', 'APR–AUG 2025'), ('sojourn', 'MAY–AUG 2026'), ('reels', 'OCT–NOV 2026'), ('slope', 'NOV 2026'), ('trail of crumbs', 'SEP 2026'),
         ('son of the cheese — menu', 'OCT 2026'), ('son of the cheese — fall', 'OCT–NOV 2026'), ('new york', 'MAY 2026'), ('frostbite', 'MAY 2026'),
         ('kompactus', 'JUNE 2026 and NOV 2026')]
def low(x): return html.unescape(x).strip().lower()
def shape(name, secs):
    ds = [parse_sec(x) for x in secs]
    if name == 'commissioned-works.html':
        for d in ds:
            t = low(d['title'])
            for k, when in DATES:
                if t.startswith(k): d['notes'] = [when] + d['notes']
            if t.startswith('slope'):
                for f in d['figs']: f['t'], f['d'] = 'Gig poster &amp; Instagram post', ''
    if name == 'extras.html':
        by = {low(d['title']): d for d in ds}
        dr = {low(d['title']): d for d in (parse_sec(x) for x in sections(rd('drawings.html')))}
        posters, movie, anti, orch, pack = by['posters'], by['movie & artist posters'], by['anti-design'], by['orchidaceae'], by['packaging design']
        posters['figs'] = [f for f in posters['figs'] if low(f['t']) not in CUT] + [f for f in orch['figs'] if low(f['t']) not in CUT_ORCHID]
        posters['notes'] = posters['notes'] + ['All personal projects — not commissioned.']
        movie['figs'] = [f for f in movie['figs'] if low(f['t']) not in CUT]
        # year shown when each illustration is on display (pieces not listed keep the section's range)
        ILLUS_YEAR = {'summer sea dragon': '2025', 'getting ready': '2025'}   # the rest are 2026
        for f in dr['orchid illustrations']['figs']: f['yr'] = '2025'
        for f in dr['illustration']['figs']: f['yr'] = ILLUS_YEAR.get(low(f['t']), '2026')
        tees = dr['t-shirt designs']   # tiger is 2026, the others 2025
        for f in tees['figs']: f['yr'] = '2026' if low(f['t']).startswith('tiger') else '2025'
        tees['notes'] = ['2025–2026'] + tees['notes'][1:]
        NEW_ILLUS = [{'src': 'v2/media/illus-new-1.webp', 'full': '', 't': 'Overalls', 'd': 'Digital illustration.', 'buy': '', 'yr': '2026'}]
        illus = dr['illustration']; illus['figs'] = NEW_ILLUS + illus['figs'] + dr['orchid illustrations']['figs']
        ds = [posters, movie, anti, illus, dr['t-shirt designs'], pack]
    return ds
idx = rd('index.html')
def first_img(page):
    secs = sections(rd(page))
    for s in secs:
        d = parse_sec(s)
        if d['figs']: return d['figs']
    return []
import json
SOTC_NEW = json.load(open(os.path.join(HERE, '_sotc_new.json'), encoding='utf-8'))
SOTC_LINKS = [('web', 'https://shop.sonofthecheese.com/en/products/check-mohair-cardigan?variant=67992567513262', 'Check Mohair Cardigan'),
              ('web', 'https://shop.sonofthecheese.com/en/products/dont-kill-my-vibe-award-jacket?variant=68073612181678', 'Don’t Kill My Vibe Award Jacket'),
              ('web', 'https://shop.sonofthecheese.com/en/products/rose-cardigan?variant=68323865198766', 'Rose Cardigan')]
def add_ids(h):   # give each section an id from its title, so other pages can link straight to it
    def one(m):
        t = re.search(r'<h[23][^>]*>(.*?)</h[23]>', m.group(0), re.S)
        if not t: return m.group(0)
        slug = re.sub(r'[^a-z0-9]+', '-', html.unescape(strip_tags(t.group(1))).lower()).strip('-')
        return m.group(0).replace('<section class="sec', '<section id="%s" class="sec' % slug, 1)
    return re.sub(r'<section class="sec.*?</section>', one, h, flags=re.S)
for name, title, theme, kind, num, tl, lede, pic, award, off, mq in PAGES:
    t = rd(name); secs = sections(t)
    if pic is None:
        fs = [f for s in secs for f in parse_sec(s)['figs']]
        pic = (fs[0]['src'], fs[min(3, len(fs)-1)]['src']) if kind == 'split' else fs[0]['src']
    if name == 'media.html':   # Son of the Cheese photos come before the Gang Gang photos
        ti = [parse_sec(x)['title'] for x in secs]
        a_ = next((k for k, t in enumerate(ti) if t.lower().startswith('son of the cheese')), None)
        b_ = next((k for k, t in enumerate(ti) if t.lower().startswith('gang gang')), None)
        if a_ is not None and b_ is not None and a_ > b_: secs.insert(b_, secs.pop(a_))
    lst = list(shape(name, secs))
    # v2 only: the newer Fall/Winter product photos and their shop links join the Son of the Cheese photos on both pages
    for k_, x_ in enumerate(lst):
        dd_ = x_ if isinstance(x_, dict) else parse_sec(x_)
        if low(dd_['title']).startswith('son of the cheese') and 'fall' in low(dd_['title']):
            dd_ = dict(dd_, figs=dd_['figs'] + [{'src': a, 'full': '', 't': html.escape(b), 'd': '', 'buy': '', 'yr': ''} for a, b in SOTC_NEW],
                       links=dd_['links'] + [l for l in SOTC_LINKS if l[1] not in [h for _, h, _ in dd_['links']]])
            lst[k_] = dd_
    if name == 'media.html':   # the two client reels also sit here, after the film and its stills
        rs = next((parse_sec(x) for x in sections(rd('commissioned-works.html')) if parse_sec(x)['title'].lower() == 'reels'), None)
        if rs:
            rs = dict(rs, title='Reels', notes=['OCT–NOV 2026'])
            at = next((k for k, x in enumerate(lst) if (x if isinstance(x, dict) else parse_sec(x))['title'].lower().startswith('son of the cheese')), len(lst))
            lst.insert(at, rs)
    body = hero(kind, num, tl, lede, pic, award) + (clients_mq() if name == 'commissioned-works.html' else marquee(mq)) + '<main>' + add_ids(render_sections(lst, off)) + '</main>'
    write(name, shell(name, title, theme, body))

# ── coding ──
secs = sections(rd('coding.html'))
# v2 only: the koi pond comes first (the current site's coding page is left as it is)
KOI = '''<div class="secnum">( 01 )</div><h2>Koi Pond</h2><p class="subnote rise">2026</p><div class="demo rise"><div class="demo-slot"><button class="demo-cover" data-src="projects/koi-pond/index.html"><span>load demo</span></button></div><div class="demo-meta"><b>Koi Pond</b><span class="tags"><i>WebGL</i><i>JavaScript</i><i>Hand tracking</i></span><span class="hint">Move the cursor and the fish follows &bull; Change the fish &bull; Change the pond &bull; Turn on hand tracking</span></div><div class="demo-actions"></div><div class="code-view" id="code-koi"><pre><code></code></pre></div></div><div class="prose rise"><p><b>About This Project</b> &mdash; An interactive type study. The words &ldquo;I love you&rdquo; repeat in the shape of a swirling pond, and a fish swims through them, pushing the letters aside and carrying them along in its wake before they drift back into place. The fish are based on my own drawings, then vibe coded using Claude AI. The backgrounds are photos I took in Japan.</p></div><ul class="feats rise"><li>The fish follows your cursor, or the tip of your index finger with hand tracking on</li><li>Three fish: koi, butterfly koi and goldfish</li><li>Six ponds: day, sunset, midnight, rain, autumn and torii</li><li>Letters take on colour as the fish moves them</li></ul>'''
secs.insert(0, KOI)
body = hero('side', '03', ['creative', 'coding'], 'Interactive experiments exploring the intersection of art and technology. Best on desktop.', 'v2/media/koi-cover.jpg') \
     + marquee([('p5.js', ''), ('webgl', 'o'), ('interactive', 's'), ('canvas', ''), ('javascript', 'o')]) + '<main>' + render_sections(secs) + '</main>'
body += '<div id="ptip" class="ptip"><div class="ptip-box"><button class="ptip-x" aria-label="Close">&times;</button><p class="mono ptip-h">tip</p><p class="ptip-b">This page only works properly on a computer &mdash; open it on a laptop to try the demos.</p></div></div>'
write('coding.html', shell('coding.html', 'Coding', 't-lime', body))

# ── fonts ──
t = rd('fonts.html')
faces = ''.join(f.replace("url('fonts/", "url('../fonts/") for f in re.findall(r'@font-face\{[^}]*\}', t))
fam = dict(re.findall(r"\.(f-[a-z0-9]+)\{font-family:([^;]*);", t))
rows = ''
for i, (cls, nm, href) in enumerate(re.findall(r'<div class="font-preview (f-[a-z0-9]+)">.*?<h3>(.*?)</h3>\s*<a class="cta" href="([^"]*)"', t, re.S), 1):
    rows += f'''<div class="spec-row rv"><div class="name mono">( {n2(i)} )<br>{nm}</div><div class="sample" style="font-family:{fam.get(cls,'inherit')}" contenteditable="true" spellcheck="false">Meow!</div>
<div class="set" style="font-family:{fam.get(cls,'inherit')}">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz ! ? . , : ;</div><a class="dl pill mono" href="{up(href)}" download>download ↓</a></div>'''
body = hero('bottom', '05', ['typography'], 'Typefaces I drew by hand. Free to download and use. Click a sample to type your own.', None).replace('<header class="hero h-bottom">', '<header class="hero h-bottom has-star"><img class="herostar" src="media/type-star.webp?v=%s" alt=""><img class="herostar top" src="media/type-star.webp?v=%s" alt="">' % (V, V), 1) + '<main><section class="sec">' + rows + '</section></main>'
write('fonts.html', shell('fonts.html', 'Typography', '', body, '<style>' + faces + '</style>'))

# ── shop ──
t = rd('shop.html')
main = t[t.index('<main>'):t.index('</main>')]
parts = re.split(r'<h2>Bundles</h2>', main)
def items(chunk):
    out = ''
    for cls, a in re.findall(r'<article class="(shop-card[^"]*)">(.*?)</article>', chunk, re.S):
        href = re.search(r'href="([^"]*)"', a).group(1); im = re.search(r'<img[^>]*src="([^"]*)"', a).group(1)
        h = strip_tags(re.search(r'<h3>(.*?)</h3>', a, re.S).group(1)); p = re.search(r'<div class="shop-body">.*?<p>(.*?)</p>', a, re.S)
        pr = re.search(r'class="shop-price">(.*?)</span>', a, re.S)
        out += f'''<article class="item rv{' wide' if 'wide' in cls else ''}"><a class="mount" href="{href}" target="_blank" rel="noopener"><img loading="lazy" src="{up(im)}" alt="{esc(h)}"></a>
<div class="foot"><b>{esc(h)}</b><span class="mono">{strip_tags(pr.group(1)) if pr else ''}</span></div><p>{strip_tags(p.group(1)) if p else ''}</p><div class="foot"><span class="mono mute">digital download</span><a class="pill mono solid" href="{href}" target="_blank" rel="noopener">buy →</a></div></article>'''
    return out
body = hero('side', '06', ['shop'], 'Digital prints of my poster designs — download, print any size you like.', 'shop/take-me-by-the-hand.webp') \
     + '<main><section class="sec">' + sec_top(1, 'prints', 'a$5 each') + '<div class="shopgrid">' + items(parts[0]) + '</div></section>'
if len(parts) > 1:
    body += '<section class="sec">' + sec_top(2, 'bundles', 'save') + '<div class="shopgrid">' + items(parts[1]) + '</div></section>'
body += '</main>'
write('shop.html', shell('shop.html', 'Shop', 't-pink', body))

# ── services (v2 only) ──
SERVICES = [('Poster or flyer', '1 concept, print file plus social resize', '$90'),
            ('Social media templates', '6 editable templates in your brand style', '$140'),
            ('Reel or short video edit', 'Up to 60 seconds, captions, music', '$60'),
            ('Logo and mini brand kit', 'Logo, colours, fonts, one-page style sheet', '$340'),
            ('Full brand identity', 'The kit plus brand guide and templates', '$640'),
            ('One-page website', 'Design and build, mobile-friendly', '$440')]
BUNDLES = [('Event pack', '$210', 'Poster, matching social tiles and story, plus one reel.', '3 pieces, one price'),
           ('Launch kit', '$540', 'Logo and mini brand kit, 6 social templates and a business card design.', '3 pieces, one price'),
           ('Monthly social', 'from $340<small>/month</small>', '8 posts and 2 reels, every month.', 'ongoing')]
STEPS = [('Brief', 'You tell me what you need and when you need it.'), ('Quote', 'I send a price and a timeline for the job.'),
         ('50% deposit', 'Paid before work starts.'), ('Three rounds of revisions', 'You see the design and ask for changes, up to three times.'),
         ('Final files', 'Sent once the balance is paid.')]
ASKS = ['A rough idea of what you want', 'A moodboard, or a few images you like — from Pinterest, or pieces of my own work whose style you liked',
        'Any colours you have in mind', 'The text that needs to go on it', 'Any other specifics — sizes, dates, where it will be used']
SMALL = ['50% deposit before work starts; final files are sent on full payment.',
         'Three revision rounds are included. Extra rounds are quoted separately.',
         'Turnaround depends on the project — I’ll confirm a date with your quote. Rush jobs (under a week) add 25%.',
         'Prices are negotiated per project — contact me for a quote. Quotes are in AUD, no GST.']
EG = {'Poster or flyer': [('commissioned-works.html', 'see posters')],
      'Social media templates': [('commissioned-works.html#slope-bar-open', 'see a poster + instagram post')],
      'Reel or short video edit': [('media.html#reels', 'see reels')],
      'One-page website': [('index.html', 'this website')]}
def eg(t): return '<div class="eg mono">%s</div>' % ''.join('<a href="%s">%s →</a>' % x for x in EG[t]) if t in EG else ''
svc = ''.join(f'<article class="svc rv"><span class="mono mute">{n2(i + 1)}</span><h3>{t}</h3><p>{d}</p>{eg(t)}<a class="pr ask mono" href="index.html#contact">contact to negotiate price →</a></article>' for i, (t, d, pr) in enumerate(SERVICES)) \
    + '<article class="svc rv else"><span class="mono mute">07</span><h3>Anything else</h3><p>Illustration, photography, packaging, bigger sites</p><div class="eg mono"><a href="extras.html#illustration">illustration →</a><a href="media.html#gang-gang-cafe">photography →</a><a href="extras.html#packaging-design">packaging →</a></div><a class="pr ask mono" href="index.html#contact">contact to negotiate price →</a></article>'
bun = ''.join(f'<article class="bun rv"><span class="mono mute">bundle {n2(i + 1)}</span><h3>{t}</h3><p>{d}</p><a class="pr ask mono" href="index.html#contact">contact to negotiate price →</a></article>' for i, (t, pr, d, x) in enumerate(BUNDLES))
steps = ''.join(f'<li class="rv"><span class="mono">{n2(i + 1)}</span><b>{t}</b><p>{d}</p></li>' for i, (t, d) in enumerate(STEPS))
cta = '<a class="pill mono solid big" href="index.html#contact">tell me about your project →</a>'
body = hero('bottom', '08', ['services'], 'Posters, branding, social content and websites for small businesses, venues, events and creatives.', 'tram/slope-fullscreen.webp') + clients_mq() + f'''<main>
<div class="seework"><a class="pill mono" href="commissioned-works.html">see my commissioned works →</a><a class="pill mono" href="extras.html">see my poster styles →</a></div>
<section class="sec">{sec_top(1, 'services', 'contact to negotiate prices')}<div class="svcgrid">{svc}</div><div class="links" style="margin-top:5vh">{cta}</div></section>
<section class="sec">{sec_top(2, 'bundles', '3 packs')}<div class="bungrid">{bun}</div></section>
<section class="sec">{sec_top(3, 'how it works', '5 steps')}<ol class="steps">{steps}</ol>
  <div class="asks"><div class="rv"><span class="mono mute">what i’ll ask you for</span><p class="lede">To get started, I normally ask for:</p></div><ul class="prose rv">{''.join('<li>%s</li>' % a for a in ASKS)}</ul></div><div class="links" style="margin-top:6vh">{cta}</div></section>
<section class="sec"><a class="shopblock rv" href="shop.html"><span class="mono mute">not ready for a commission?</span><b>pre-made digital prints → shop</b><span class="mono">from a$5 — download and print any size</span></a>
  <div class="links" style="margin-top:14px"><a class="pill mono" href="fonts.html">free typefaces →</a></div></section>
</main>'''
write('services.html', shell('services.html', 'Services', '', body))

# ── other (v2 only): modelling photos + music cv ──
OTHER_FIGS = [{'src': 'v2/media/other/sotc-model-1.webp', 'full': '', 't': 'Modelling for Son of the Cheese', 'd': 'Wearing the Check Mohair Cardigan.', 'buy': '', 'yr': ''},
              {'src': 'v2/media/other/sotc-model-2.webp', 'full': '', 't': 'Modelling for Son of the Cheese', 'd': 'From the same shoot.', 'buy': '', 'yr': ''}]
HEAD_FIGS = [{'src': 'v2/media/other/headshot-%d.webp' % n, 'full': '', 't': 'Headshot', 'd': '', 'buy': '', 'yr': ''} for n in (1, 2, 3)]
PERF = [('perf-1', 'Time After Time — featured ensemble'), ('perf-2', 'Bags by Clairo'), ('perf-3', 'Express Yourself rehearsal — Step into the Limelight featured artists'), ('perf-4', 'Gondwana National Choral School — Sydney')]
for n, _ in PERF: LOOPS[n + '.mp4'] = 'media/loops/%s.mp4' % n
STAGE_FIGS = [{'src': 'v2/media/other/stage-1.webp', 'full': '', 't': 'On stage', 'd': '', 'buy': '', 'yr': ''},
              {'src': 'v2/media/other/stage-2.webp', 'full': '', 't': 'On stage', 'd': '', 'buy': '', 'yr': ''}]
PRATIO = {'perf-2': '4/3'}
def pv(k):
    n, t = PERF[k]
    return f'<figure class="pv" style="--ar:{PRATIO.get(n, "16/9")}">{vtag("media/other/%s.mp4" % n, "media/other/%s.jpg" % n, t)}<figcaption class="cap mono">{t}</figcaption></figure>'
def pp(k): return '<div data-lb>%s</div>' % fig(STAGE_FIGS[k], k)
# three columns of two, each a video or a photo, so the column heights come out close to level
perf = ''.join(pv(k) for k in range(len(PERF)))
body = hero('bottom', '09', ['other'], 'Things outside design — modelling and music.', 'v2/media/other/sotc-model-1.webp') + f"""<main>
<section class="sec" id="modelling">{sec_top(1, 'photos', '05 photos')}<div class="pgrid"><p class="note rv">modelling<span class="mono mute" style="display:block;margin-top:6px">DEC 2026</span></p><span></span><div class="prose rv"><p>Promoting Son of the Cheese’s new line of clothing — <a href="https://shop.sonofthecheese.com/en/products/check-mohair-cardigan?variant=67992567513262" target="_blank" rel="noopener" style="text-decoration:underline">Check Mohair Cardigan ↗</a></p></div></div>
  <div class="mosaic rv"><div class="cols otherpair" data-lb>{''.join(fig(f, k) for k, f in enumerate(OTHER_FIGS + HEAD_FIGS))}</div></div>
  <div class="links" style="margin-top:4vh"><a class="pill mono solid big" href="https://www.instagram.com/p/Dg47vmdI8nq/?hl=en&amp;img_index=1" target="_blank" rel="noopener">see the son of the cheese post on instagram ↗</a></div></section>
<section class="sec" id="music-cv">{sec_top(2, 'performance cv', '')}<ul class="cvpts rv"><li>AMEB Grade 8 Musical Theatre (2025)</li><li>Gondwana National Choirs (2024) &amp; Kompactus Youth Choir (2026)</li><li>Luminescence Children’s Choir, 2018–2025</li><li>Featured Artist soloist &amp; ensemble, Step into the Limelight, 2022–25</li></ul><div class="links"><a class="pill mono solid big" href="../cv/amelia&#x27;s-music-cv.pdf" download>download my performance cv ↓</a></div></section>
</main>"""
write('other.html', shell('other.html', 'Other', '', body))

# ── cv ──
body = hero('bottom', '07', ['design cv'], 'My creative journey, skills, and experience in graphic design, visual storytelling, and digital media.', None) \
     + '<main><section class="sec"><div class="cvimg clip" data-zoom><img src="../cv/cv.webp?v=5" alt="Amelia Bobbin Design CV"></div><div class="links" style="justify-content:center;margin-top:5vh"><a class="pill mono solid" href="../cv/amelia&#x27;s-graphic-design-cv.pdf?v=5" download>download my performance cv ↓</a></div></section></main>'
write('design-cv.html', shell('design-cv.html', 'Design CV', '', body))

# ── home ──
about = re.search(r'<section class="sec" id="about">(.*?)</section>', idx, re.S).group(1)
aps = [re.sub(r'\s+', ' ', p).strip() for p in re.findall(r'<p>(.*?)</p>', about, re.S)]
aps = [re.sub(r"In October I(?:'|&#39;|’|&rsquo;)ll be in Tokyo for six weeks as", 'I recently spent six weeks in Tokyo as', p) for p in aps]
INDEX = [('commissioned-works.html', 'commissioned', 'campaigns, events, clients', 'tram/sojourn-poster.webp'),
         ('extras.html', 'posters &amp; print', 'posters, illustration, packaging', 'extras/japanese-cover.webp'),
         ('coding.html', 'creative coding', 'p5.js, webgl, hand tracking', 'v2/media/koi-cover.jpg'),
         ('media.html', 'film &amp; photo', 'short film, photography prize', 'shared/shortfilm.webp'),
         ('fonts.html', 'typography', 'seven hand-drawn typefaces', 'extras/tokyo-fullscreen.webp'),
         ('shop.html', 'shop', 'digital prints from a$5', 'shop/take-me-by-the-hand.webp'),
         ('design-cv.html', 'cv', 'experience and skills', 'cv/cv.webp')]
rows = ''.join(f'<a class="rv" href="{h}" data-img="{up(im)}"><span class="n mono">( {n2(i)} )</span><span class="t">{t}</span><span class="d mono mute">{d}</span><span class="go">↗</span></a>' for i, (h, t, d, im) in enumerate(INDEX, 1))
CARDS = [('commissioned-works.html', 'tram/sojourn-poster.webp', 'commissioned works', '2025–2026', 'Light Rail Safety Campaign (1st Place CMET 2025) &amp; more', ''),
         ('extras.html', 'extras/japanese-cover.webp', 'posters &amp; print', '2024–2026', 'Personal projects — posters, illustration, t-shirt artwork &amp; packaging', ''),
         ('coding.html', 'v2/media/koi-cover.jpg', 'creative coding', '2025–2026', 'Interactive p5.js and WebGL experiments', ''),
         ('media.html', 'shared/shortfilm.webp', 'media', '2023–2025', 'Blowing Out The Candles — a short film — and award-winning photography', ''),
         ('fonts.html', 'fonts/amelia-cover.webp?v=8', 'typography', '2026', 'Typefaces I drew by hand — free to download', ''),
         ('other.html', 'v2/media/other/sotc-model-1.webp', 'other', '2026', 'Modelling for Son of the Cheese &amp; my performance CV', ' top30')]
cards = ''.join(f'<a class="card rv{c}" href="{h}"><img loading="lazy" src="{up(im)}" alt=""><span class="cardov"><h3>{t}</h3><span class="yr">{y}</span><p>{d}</p></span></a>' for h, im, t, y, d, c in CARDS)
# moving strip of work, straight under the name (replaces the word strip)
WK = [('img', 'poetry', 'extras.html', 'Poetry poster', 396),
      ('img', 'tram', 'commissioned-works.html', 'Light rail safety campaign on a Canberra tram', 419),
      ('img', 'sojourn', 'commissioned-works.html', 'Sojourn poster on a wall', 419),
      ('vid', 'cheese', 'commissioned-works.html', 'Son of the Cheese launch reel', 316),
      ('img', 'slope', 'commissioned-works.html', 'Slope gig poster', 396),
      ('img', 'trail', 'commissioned-works.html', 'Trail of Crumbs poster', 420),
      ('img', 'tiger', 'extras.html', 'Tiger t-shirt', 747),
      ('vid', 'candles', 'media.html', 'Blowing Out The Candles short film', 996)]
def wk_item(kind, n, href, alt, w, hid=''):
    inner = ('<video muted loop autoplay playsinline preload="metadata" poster="media/wk/%s.jpg" src="media/wk/%s.mp4?v=2" width="%d" height="560" aria-label="%s"></video>' % (n, n, w, alt)) if kind == 'vid' else '<img src="media/wk/%s.webp" width="%d" height="560" alt="%s">' % (n, w, alt)
    return '<a href="%s"%s>%s</a>' % (href, hid, inner)
wk = '<div class="wk" aria-label="selected work"><div class="wk-t">' + ''.join(wk_item(*i) for i in WK) + ''.join(wk_item(*i, hid=' aria-hidden="true" tabindex="-1"') for i in WK) + '</div></div>'
body = f'''<header class="home-hero">
  <canvas id="strands" aria-hidden="true"></canvas>
  <div class="top">
    <p class="kicker mono" style="grid-column:1 / span 3"><span data-type="00 — portfolio / graphic designer / canberra, aus"></span><i class="caret">▍</i></p>
    <p class="bio rv">Graphic designer combining storytelling and visual design — posters, brand identities, illustration and interactive work.</p>
  </div>
  <div class="midrow">
    <div class="mono rv" style="grid-column:1 / span 2;align-self:end"><span class="mute">recently</span><br>design intern — vegas pr group, tokyo<br><span class="mute">next</span><br>bachelor of design — university of melbourne, 2027<div class="links"><a class="pill mono solid" href="#work">view work ↓</a><a class="pill mono" href="#contact">get in touch</a></div></div>
    <div class="year">’26</div>
  </div>
  <div class="name"><h1 class="giant lines"><span class="line"><span>amelia <br class="br-ph">bobbin<span class="dot">.</span></span></span></h1><span class="sidecap side mono">portfolio — vol. 02 — canberra / tokyo</span></div>
</header>
{wk}
<main>
<section class="sec" id="work">{sec_top(1, 'selected works', '2023 — 2026')}<div class="works-grid">{cards}</div></section>
<div class="svc-cta"><a class="pill mono solid big" href="services.html">my services →</a></div>
<section class="sec" id="about"><div class="about"><div class="vt side">about<span class="acc">.</span></div>
  <div class="txt prose rv">{''.join('<p>%s</p>' % p for p in aps if 'class=' not in p[:3])}
    <div class="facts mono"><a href="https://www.vegaspr.jp/" target="_blank" rel="noopener"><span class="mute">2026</span><span>Vegas PR Group — design intern, Tokyo</span><span>↗</span></a><a href="https://www.unimelb.edu.au/" target="_blank" rel="noopener"><span class="mute">2027</span><span>University of Melbourne — Bachelor of Design</span><span>↗</span></a><a href="commissioned-works.html"><span class="mute">1st place</span><span>CMET Light Rail Safety Week — 2025</span><span>↗</span></a><div><span class="mute">tools</span><span>illustrator, photoshop, premiere pro, after effects, indesign, fresco, procreate, ai tools</span><span></span></div></div>
  </div>
  <div class="ph clip"><img loading="lazy" src="../graphic-design/photoimage.webp" alt="Amelia Bobbin"></div></div></section>
<section class="sec" id="contact"><div class="sec-top"><span class="num">( 03 )</span><span class="mono mute" style="grid-column:2 / span 3">need a designer? open to commissions</span></div>
  <div class="contact"><div class="big lines"><span class="line"><span>let’s make</span></span><span class="line"><span>something<span class="acc">.</span></span></span>
    <div class="facts mono" style="font-weight:400;letter-spacing:0.04em;margin-top:5vh;max-width:520px"><a href="mailto:amelia.bobbin@gmail.com"><span class="mute">email</span><span style="text-transform:none">amelia.bobbin@gmail.com</span><span>↗</span></a><a href="https://www.instagram.com/ameliabobbin_/" target="_blank" rel="noopener"><span class="mute">instagram</span><span>@ameliabobbin_</span><span>↗</span></a><a href="https://www.linkedin.com/in/amelia-bobbin-b42551426/?skipRedirect=true" target="_blank" rel="noopener"><span class="mute">linkedin</span><span>amelia bobbin</span><span>↗</span></a><div><span class="mute">location</span><span>canberra, act</span><span>✳</span></div></div></div>
  <form class="rv" action="https://formspree.io/f/manpvjez" method="POST"><label class="mono">name<input type="text" name="name" required autocomplete="name"></label><label class="mono">email<input type="email" name="email" required autocomplete="email"></label><label class="mono">message<textarea name="message" rows="5" required></textarea></label><button class="pill mono solid" type="submit" style="align-self:flex-start">send message →</button></form></div>
  <div class="bcards"><div class="pair" data-lb><figure><img loading="lazy" src="../shared/business-card-front.webp?v=2" data-full="../shared/business-card-front-full.webp?v=2" alt="business card — front"></figure><figure><img loading="lazy" src="../shared/business-card-back.webp?v=2" data-full="../shared/business-card-back-full.webp?v=2" alt="business card — back"></figure></div><span class="mono mute">( business card — front / back )</span></div></section>
</main>
<div id="peek"><img alt=""></div>'''
write('index.html', shell('index.html', 'Portfolio', '', body))
