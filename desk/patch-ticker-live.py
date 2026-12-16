import io, re, sys

APP = '/tmp/am18/app.js'
CSS = '/tmp/am18/style.css'
LIVE = '/tmp/am18/live.css'

app = io.open(APP, encoding='utf-8').read()
css = io.open(CSS, encoding='utf-8').read()
live = io.open(LIVE, encoding='utf-8').read()


def sub(old, new, s, name):
    if old not in s:
        sys.exit('MISSING PATTERN: ' + name)
    return s.replace(old, new, 1)


# ---------- 1) ticker builder: exclusives first, then newest stories, as links ----------
old_ticker = """  function ticker() {
    const items = S.slice(0, 5).map((s) => '<li>' + sep + esc(s.title) + '</li>').join('');
    return '<div class="mag-ticker" role="region" aria-label="أهم العناوين">' +
      '<span class="mag-ticker__label"><span class="mag-pulse" aria-hidden="true"></span>عاجل</span>' +
      '<div class="mag-ticker__window"><div class="mag-ticker__track">' +
      '<ul class="mag-ticker__list">' + items + '</ul><ul class="mag-ticker__list" aria-hidden="true">' + items + '</ul>' +
      '</div></div></div>';
  }"""

new_ticker = """  /* شريط العناوين المتحرك: الحصري الأول، وبعدين أهم عناوين اليوم لحد ٨ عناوين. */
  function tickerItems() {
    const out = [];
    (P || []).slice(0, 3).forEach((p) => out.push({ href: U('/exclusive'), title: p.title }));
    S.forEach((s) => {
      if (out.length >= 8) return;
      if (/حصري|عاجل/.test((s.kicker || '') + ' ' + (s.section || ''))) out.push({ href: U('/story/' + s.id), title: s.title });
    });
    S.forEach((s) => {
      if (out.length >= 8) return;
      if (out.some((o) => o.title === s.title)) return;
      out.push({ href: U('/story/' + s.id), title: s.title });
    });
    return out.slice(0, 8);
  }

  function ticker() {
    const list = tickerItems();
    if (!list.length) return '';
    const items = list.map((it) => '<li><a class="mag-ticker__link" href="' + it.href + '">' + esc(it.title) + '</a></li>').join('');
    const dur = Math.max(30, list.length * 6);
    return '<div class="mag-ticker" id="magTicker" role="region" aria-label="أهم العناوين">' +
      '<span class="mag-ticker__label"><span class="mag-pulse" aria-hidden="true"></span>عاجل</span>' +
      '<div class="mag-ticker__window"><div class="mag-ticker__track" style="animation-duration:' + dur + 's">' +
      '<ul class="mag-ticker__list">' + items + '</ul><ul class="mag-ticker__list" aria-hidden="true">' + items + '</ul>' +
      '</div></div></div>';
  }"""

app = sub(old_ticker, new_ticker, app, 'ticker builder')

# ---------- 2) no duplicate ticker inside the homepage stack ----------
app = sub("'<div class=\"mag-stack\">' + ticker() + weatherBand()", "'<div class=\"mag-stack\">' + weatherBand()", app, 'home stack ticker')

# ---------- 3) ticker above the header on every page ----------
app = sub("document.getElementById('app').innerHTML = header() + iconNav(r)",
          "document.getElementById('app').innerHTML = ticker() + header() + iconNav(r)", app, 'render shell')

# ---------- 4) pause-on-touch wiring ----------
app = sub("    wireLive();\n  }",
          """    wireLive();
    wireTicker();
  }

  /* الشريط بيقف لما المستخدم يلمسه أو يحوم عليه، وبيكمّل لوحده بعد شوية. */
  function wireTicker() {
    const t = document.getElementById('magTicker');
    if (!t) return;
    let back = null;
    const hold = () => { if (back) { clearTimeout(back); back = null; } t.classList.add('is-paused'); };
    const free = () => { if (back) clearTimeout(back); back = setTimeout(() => t.classList.remove('is-paused'), 1200); };
    t.addEventListener('pointerdown', hold);
    t.addEventListener('touchstart', hold, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave', 'touchend', 'touchcancel'].forEach((ev) => t.addEventListener(ev, free, { passive: true }));
  }""", app, 'wireTicker')

# ---------- 5) radios: only verified streams, dead ones marked ----------
old_radio = re.search(r"  const RADIO = \[[\s\S]*?\n  \];", app).group(0)
new_radio = """  const RADIO = [
    { id: 'quran', name: 'إذاعة القرآن الكريم', meta: 'القاهرة · بث من موقع الإذاعة', icon: 'quran', kind: 'hls',
      src: 'https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8' },
    { id: 'nile', name: 'نايل إف إم', meta: '١٠٤.٢ · بث مباشر', icon: 'music', kind: 'file',
      src: 'https://audio.nrpstream.com/listen/nile_fm/radio.mp3' },
    { id: 'mega', name: 'ميجا إف إم', meta: '٩٢.٧ · بث مباشر', icon: 'music', kind: 'file',
      src: 'https://megafm927.radioca.st/stream' },
    { id: 'hits', name: 'راديو هيتس', meta: '٨٨.٢ · بث مباشر', icon: 'music', kind: 'file',
      src: 'https://radiohits882.radioca.st/stream' },
    { id: 'r9090', name: 'راديو ٩٠٩٠', meta: 'بث مباشر', icon: 'mic', kind: 'file',
      src: 'https://9090streaming.mobtada.com/9090FMEGYPT' },
    { id: 'nogoum', name: 'نجوم إف إم', meta: '١٠٠.٦ · البث الرسمي مش شغال دلوقتي', icon: 'music', off: true },
    { id: 'masr', name: 'راديو مصر', meta: '٨٨.٧ · البث الرسمي مش شغال دلوقتي', icon: 'mic', off: true },
    { id: 'shorouk', name: 'الشروق', meta: 'مفيش بث رسمي متاح على https', icon: 'music', off: true },
  ];"""
app = sub(old_radio, new_radio, app, 'RADIO array')

# ---------- 6) card renderer: no play button for unavailable stations ----------
old_card = """  function lvCard(it) {
    return '<li class="lv-st" data-st="' + esc(it.id) + '">' +"""
new_card = """  function lvCard(it) {
    if (it.off) {
      return '<li class="lv-st is-off" data-st="' + esc(it.id) + '">' +
        '<span class="lv-st__tile" aria-hidden="true">' + (ICON[it.icon] || ICON.live) + '</span>' +
        '<div class="lv-st__body"><h3 class="lv-st__name">' + esc(it.name) + '</h3>' +
        '<p class="lv-st__meta">' + esc(it.meta) + '</p></div>' +
        '<span class="lv-off">غير متاح حاليًا</span></li>';
    }
    return '<li class="lv-st" data-st="' + esc(it.id) + '">' +"""
app = sub(old_card, new_card, app, 'lvCard off branch')

# ---------- 7) ticker CSS ----------
old_css_ticker = """.mag-ticker { display: flex; align-items: stretch; margin-inline: calc(var(--mag-bleed) * -1); background: var(--mag-dark); color: var(--mag-cream); overflow: hidden; }"""
new_css_ticker = """.mag-ticker { display: flex; align-items: stretch; margin: 0; background: var(--mag-dark); color: var(--mag-cream); overflow: hidden; position: relative; z-index: 5; }"""
css = sub(old_css_ticker, new_css_ticker, css, 'ticker root css')

old_track = """.mag-ticker__track { display: flex; width: max-content; animation: mag-crawl 52s linear infinite; }
.mag-ticker__list { display: flex; align-items: center; gap: 26px; margin: 0; padding: 0 26px 0 0; list-style: none; white-space: nowrap; }
.mag-ticker__list li { display: inline-flex; align-items: center; padding: 11px 0; font-size: 12.5px; color: #e6ddce; }"""
new_track = """.mag-ticker__track { display: flex; width: max-content; direction: ltr; animation: mag-crawl linear infinite; animation-duration: 48s; will-change: transform; }
.mag-ticker__list { display: flex; align-items: center; gap: 26px; margin: 0; padding: 0 26px 0 0; list-style: none; white-space: nowrap; direction: rtl; }
.mag-ticker__list li { display: inline-flex; align-items: center; padding: 11px 0; font-size: 12.5px; color: #e6ddce; }
.mag-ticker__link { color: inherit; text-decoration: none; }
.mag-ticker__link:hover, .mag-ticker__link:focus-visible { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
.mag-ticker:hover .mag-ticker__track, .mag-ticker:focus-within .mag-ticker__track, .mag-ticker.is-paused .mag-ticker__track { animation-play-state: paused; }"""
css = sub(old_track, new_track, css, 'ticker track css')

old_rm = """@media (prefers-reduced-motion: reduce) {
    .mag-ticker__track, .mag-lead__media img, .mag-pulse { animation: none; }"""
new_rm = """@media (prefers-reduced-motion: reduce) {
    .mag-ticker__track, .mag-lead__media img, .mag-pulse { animation: none; }
    .mag-ticker__window { overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
    .mag-ticker__window::-webkit-scrollbar { display: none; }
    .mag-ticker__list[aria-hidden='true'] { display: none; }"""
css = sub(old_rm, new_rm, css, 'reduced motion css')

# ---------- 8) unavailable station styling ----------
live = live.rstrip() + """

/* ---------- إذاعات مش شغالة حاليًا ---------- */
.lv-st.is-off { background: #f7f4ef; border-style: dashed; }
.lv-st.is-off .lv-st__tile { background: #ece7df; color: var(--mag-ink-3); }
.lv-st.is-off .lv-st__name { color: var(--mag-ink-2); }
.lv-off { flex: 0 0 auto; font-size: 11px; font-weight: 600; color: #8a6a3a; background: #f6ecda; border: 1px solid #e6d3ad; border-radius: 999px; padding: 4px 9px; white-space: nowrap; }
"""

io.open(APP, 'w', encoding='utf-8').write(app)
io.open(CSS, 'w', encoding='utf-8').write(css)
io.open(LIVE, 'w', encoding='utf-8').write(live)
print('patched app.js, style.css, live.css')
