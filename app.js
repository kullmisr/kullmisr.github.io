(function () {
  const D = window.MAG_DATA;
  const META = window.MAG_META;
  const U = (r) => (r === '/' ? '/' : String(r).replace(/\/+$/, '') + '/');
  const S = D.stories, P = D.pieces, site = D.site;
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sep = '<span class="mag-sep">·</span>';
  const byId = (id) => S.find((s) => s.id === id);

  /* ---------- responsive images ----------
     Every photo is also published as a 16:9 WebP set in /w/ at the widths the
     layout actually draws it (see README-perf). The original JPEG stays the
     fallback and keeps serving og:image. If a variant is missing (a story
     added without re-running the image step) onerror falls back to the JPEG. */
  const IMG_W = [320, 480, 640, 960];
  const imgBase = (src) => String(src).replace(/^\.?\//, '').replace(/\.(jpe?g|png)$/i, '');
  const imgFile = (src) => '/' + String(src).replace(/^\.?\//, '');
  const imgSet = (src, suffix, max) => {
    const b = imgBase(src) + (suffix || '');
    return IMG_W.filter((w) => !max || w <= max).map((w) => '/w/' + b + '-' + w + '.webp ' + w + 'w').join(', ');
  };
  function img(src, alt, cls, w, h, sizes, o) {
    o = o || {};
    const f = imgFile(src);
    return '<img class="' + cls + '" src="' + esc(f) + '" srcset="' + imgSet(src, o.suffix, o.max) + '" sizes="' + sizes +
      '" width="' + w + '" height="' + h + '" alt="' + esc(alt) + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy" fetchpriority="low"') +
      ' decoding="async" onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.src=\'' + esc(f) + '\'">';
  }
  const imgLq = (src) => '/w/' + imgBase(src) + '-lq.webp';

  const ICON = {
    delta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21 20H3z"/><path d="M12 3.5V20"/><path d="M7.5 15.5c1.6 0 1.6 1.6 3.2 1.6s1.6-1.6 3.2-1.6 1.6 1.6 3.2 1.6"/></svg>',
    president: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4"/><path d="M6 4h11l-2.2 3.6L17 11H6"/><path d="M3.5 21h6"/></svg>',
    news: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    society: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6S14 16 14.6 19"/><path d="M15.2 19c.4-2.1 1.9-3.4 3.6-3.4 1.3 0 2.5.7 3.2 1.9"/></svg>',
    culture: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V7l9-2v10"/><circle cx="6.6" cy="17.4" r="2.4"/><circle cx="15.6" cy="15.4" r="2.4"/></svg>',
    science: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 3h5M10.5 3v6L5.6 19a2 2 0 0 0 1.8 2h9.2a2 2 0 0 0 1.8-2L13.5 9V3"/><path d="M8 14.5h8"/></svg>',
    religion: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 20V11a6.5 6.5 0 0 1 13 0v9"/><path d="M12 7V4.5"/><path d="M3 20h18"/></svg>',
    politics: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/></svg>',
    economy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16"/><path d="M7 19V10M12 19V5M17 19v-6"/></svg>',
    accidents: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4M12 17h.01"/></svg>',
    governorates: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.3 7-11a7 7 0 0 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    sports: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/></svg>',
    education: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h6v16H5z"/><path d="M13 4h6v16h-6z"/><path d="M8 8h1M16 8h1"/></svg>',
    health: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.4A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.6c0 5-7 9.4-7 9.4z"/></svg>',
    cars: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v-3l2-5h12l2 5v3"/><path d="M4 16h16"/><circle cx="7.5" cy="17.6" r="1.7"/><circle cx="16.5" cy="17.6" r="1.7"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/></svg>',
    photos: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3-2.5L20 17"/></svg>',
    opinion: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
    services: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 4h6M9 10h6M9 14h4"/></svg>',
    live: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="2"/><path d="M12 11v9M9 20h6"/><path d="M7.6 4.9a6.5 6.5 0 0 0 0 8.2M16.4 4.9a6.5 6.5 0 0 1 0 8.2"/></svg>',
    quran: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19v13H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M8 8.5h7M8 12h7"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M9.5 21h5"/></svg>',
    music: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V6l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>',
    tv: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 3l4 4 4-4"/></svg>',
  };

  const LIVE = D.nav;

  const TILES = ['/live', '/news', '/politics', '/economy', '/sports', '/culture'];
  const WICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="9" r="3.4"/><path d="M12 2.6v1.7M12 13.7v1.7M4.6 9h1.7M17.7 9h1.7M6.8 3.8l1.2 1.2M16 13l1.2 1.2M17.2 3.8 16 5M8 13l-1.2 1.2"/><path d="M8.4 20.6h7.4a2.9 2.9 0 0 0 .3-5.8 4 4 0 0 0-7.7-1.1 2.5 2.5 0 0 0 0 6.9z"/></svg>';

  const SOON = [];

  const FILES = [
    { id: 'religa', title: 'ملف: القلب الذي عاش ثلاثين سنة', standfirst: 'مدرّس في الحادية والستين رفضته المستشفيات، ورسالة من ثلاث جمل، وجراح قرر أن يكسر قاعدة العمر: قصة عملية 1987 والصورة التي عرفها العالم.', piece: null, stories: ['religa'] },
    { id: 'wages', title: 'ملف الحد الأدنى للأجور', standfirst: 'الغرامة والحد الأدنى والقانون: ما يعنيه قرار الأجور لمن يقبض راتبًا في مصر.', piece: 'x-wages', stories: ['wages'] },
    { id: 'genome', title: 'ملف الجينوم المصري', standfirst: '17 مليون متغيّر جيني جديد: ماذا يعني أن يكون عندنا مرجع جيني مصري، وماذا ينقصه.', piece: 'x-genome', stories: ['genome'] },
    { id: 'gaza', title: 'ملف الإيواء في غزة', standfirst: 'الخيام والسواتر والمنخفض الجوي: كيف تُدار الإغاثة قبل أن يضرب الطقس.', piece: 'x-gaza', stories: ['gaza'] },
  ];

  function stamp(s) {
    const edTag = (site.edition || '').replace(/\s*\d{4}\s*$/, '').split(/\s+/).slice(-2).join(' ');
    const today = !!edTag && s.source.date.indexOf(edTag) === 0;
    if (today && s.time) return 'اليوم ' + s.time;
    const d = s.source.date.replace(' 2026', '');
    return s.time ? d + ' · ' + s.time : d;
  }
  function credit(s) {
    if (!s.photo) return '';
    return '<p class="mag-credit">' + esc(s.photo.credit) + (s.photo.archive ? ' · صورة أرشيفية' : '') + '</p>';
  }
  function foot(s) {
    return '<div class="mag-foot"><span class="mag-source">' + esc(s.source.name) + sep + esc(s.source.date) +
      '</span><a href="' + esc(s.source.url) + '" target="_blank" rel="noopener">المصدر</a></div>';
  }

  /* ---------- header ---------- */
  function header() {
    return '<header class="c-head">' +
      '<p class="c-topbar">' + esc(site.edition) + sep + esc(site.place) + sep + esc(site.updated) + '</p>' +
      '<div class="c-bar">' +
      '<button class="c-iconbtn" id="menuBtn" aria-label="القائمة" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '<a class="c-logo" href="/"><span class="c-logo__name">' + esc(site.name) + '</span>' +
      '<span class="c-logo__tag">' + esc(site.tagline) + '</span></a>' +
      '<button class="c-iconbtn c-iconbtn--search" id="searchBtn" aria-label="بحث">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg></button>' +
      '</div></header>';
  }

  function iconNav(route) {
    const tiles = TILES.map((r) => LIVE.find((x) => x.route === r)).filter(Boolean);
    return '<nav class="c-icons" aria-label="أقسام المجلة">' + tiles.map((s) =>
      '<a class="c-icon' + (route === s.route ? ' is-on' : '') + '" href="' + s.route + '">' +
      '<span class="c-icon__tile">' + ICON[s.icon] + '</span><span class="c-icon__label">' + esc(s.label) + '</span></a>').join('') + '</nav>';
  }

  function drawer(route) {
    const item = (to, label) => '<a class="c-drawer__link" href="' + to + '"' + (route === to ? ' aria-current="page"' : '') + '>' +
      '<span class="c-drawer__dot" aria-hidden="true"></span>' + esc(label) + '</a>';
    return '<div class="c-drawer" id="drawer" aria-hidden="true"><div class="c-drawer__panel" role="dialog" aria-label="القائمة">' +
      '<div class="c-drawer__head"><span class="c-logo__name">' + esc(site.name) + '</span>' +
      '<button class="c-close" id="closeBtn" aria-label="إغلاق">✕</button></div>' +
      '<nav class="c-drawer__nav">' + item('/', 'الرئيسية') + LIVE.map((s) => item(s.route, s.label)).join('') +
      item('/exclusive', 'حصري') + item('/files', 'ملفات') + item('/about', 'عن المجلة') + '</nav>' +
      (SOON.length ? '<p class="c-drawer__cap">أقسام قيد الإعداد</p>' +
        '<nav class="c-drawer__nav c-drawer__nav--soon">' + SOON.map((s) => item(s.route, s.label)).join('') + '</nav>' : '') +
      '</div></div>';
  }

  function searchPanel() {
    return '<div class="c-search" id="search" aria-hidden="true"><div class="c-search__box" role="dialog" aria-label="بحث في المجلة">' +
      '<div class="c-search__row"><input id="searchInput" type="search" placeholder="ابحث في عناوين المجلة" aria-label="ابحث في عناوين المجلة">' +
      '<button class="c-close" id="searchClose" aria-label="إغلاق البحث">✕</button></div>' +
      '<div class="c-search__out" id="searchOut"><p class="c-search__hint">اكتب كلمة من عنوان أو خبر.</p></div>' +
      '</div></div>';
  }

  /* ---------- homepage pieces ---------- */
  /* شريط العناوين المتحرك: الحصري الأول، وبعدين أهم عناوين اليوم لحد ٨ عناوين. */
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
  }

  function hero(items) {
    const slides = items.map((s, i) =>
      '<a class="c-hero__slide' + (i === 0 ? ' is-active' : '') + '" href="/story/' + esc(s.id) + '" data-slide="' + i + '">' +
      '<span class="c-hero__media"' + (s.photo && !i ? ' style="background-image:url(\'' + imgLq(s.photo.src) + '\');background-size:cover;background-position:center"' : '') + '>' +
      (s.photo ? img(s.photo.src, s.photo.alt, 'c-hero__img', 960, 600, '(max-width: 780px) 100vw, 760px', { eager: !i })
        : '<span class="c-blank c-hero__blank" aria-hidden="true"><span class="c-blank__mark">كل مصر</span><span class="c-blank__sec">' + esc(s.section) + '</span></span>') +
      '<span class="c-tag c-hero__tag">' + esc(s.section) + '</span></span>' +
      '<h2 class="c-hero__title">' + esc(s.title) + '</h2></a>').join('');
    const dots = items.map((s, i) => '<button class="c-dot' + (i === 0 ? ' is-on' : '') + '" data-goto="' + i + '" aria-label="الخبر ' + (i + 1) + '"></button>').join('');
    return '<section class="c-hero" data-hero>' +
      '<div class="c-hero__stage">' +
      '<button class="c-arrow c-arrow--next" data-hero-next aria-label="التالي">‹</button>' +
      slides +
      '<button class="c-arrow c-arrow--prev" data-hero-prev aria-label="السابق">›</button>' +
      '</div><div class="c-dots">' + dots + '</div></section>';
  }

  function rowItem(s) {
    return '<li class="c-item"><a class="c-item__link" href="/story/' + esc(s.id) + '">' +
      (s.photo ? img(s.photo.src, s.photo.alt, 'c-item__thumb', 96, 76, '96px') : '<span class="c-item__thumb c-item__thumb--blank" aria-hidden="true"><span class="c-blank__mark">كل مصر</span><span class="c-blank__sec">' + esc(s.section) + '</span></span>') +
      '<div class="c-item__body"><h3 class="c-item__title">' + esc(s.title) + '</h3>' +
      '<p class="c-item__meta"><span class="c-tag">' + esc(s.section) + '</span><time class="c-item__time">' + esc(stamp(s)) + '</time></p></div></a></li>';
  }
  function rowList(items) {
    return '<ul class="c-list">' + items.map(rowItem).join('') + '</ul>';
  }

  function band(name, items, route) {
    if (!items.length) return '';
    const first = items[0], rest = items.slice(1);
    const card = (s) => '<a class="c-card" href="/story/' + esc(s.id) + '">' +
      (s.photo ? img(s.photo.src, s.photo.alt, 'c-card__img', 640, 360, '(max-width: 780px) 46vw, 350px') : '<span class="c-card__img c-card__img--blank" aria-hidden="true"><span class="c-blank__mark">كل مصر</span><span class="c-blank__sec">' + esc(s.section) + '</span></span>') +
      '<span class="c-card__title">' + esc(s.title) + '</span>' +
      '<time class="c-card__time">' + esc(stamp(s)) + '</time></a>';
    return '<section class="c-band"><div class="c-band__head"><h2 class="c-band__name">' + esc(name) + '</h2>' +
      (route ? '<a class="c-band__more" href="' + route + '">المزيد</a>' : '') + '</div>' +
      '<a class="c-card c-card--wide" href="/story/' + esc(first.id) + '">' +
      (first.photo ? img(first.photo.src, first.photo.alt, 'c-card__img', 960, 540, '(max-width: 780px) 92vw, 700px', { max: 640 })
        : '<span class="c-card__img c-blank" aria-hidden="true"><span class="c-blank__mark">كل مصر</span><span class="c-blank__sec">' + esc(first.section) + '</span></span>') +
      '<span class="c-card__title c-card__title--lg">' + esc(first.title) + '</span>' +
      '<time class="c-card__time">' + esc(stamp(first)) + '</time></a>' +
      (rest.length ? '<div class="c-band__grid">' + rest.map(card).join('') + '</div>' : '') +
      '</section>';
  }

  function filesBand() {
    return '<section class="c-band"><div class="c-band__head"><h2 class="c-band__name">ملفات</h2>' +
      '<a class="c-band__more" href="/files">كل الملفات</a></div>' +
      '<div class="c-files">' + FILES.map((f) =>
        '<a class="c-file" href="/files"><span class="c-file__kicker">ملف</span>' +
        '<span class="c-file__title">' + esc(f.title) + '</span>' +
        '<span class="c-file__sub">' + esc(f.standfirst) + '</span></a>').join('') + '</div></section>';
  }

  function weatherBand() {
    const w = D.weather;
    if (!w || !w.src) return '';
    const label = w.label || 'نشرة الطقس';
    const parts = (w.note || '').split('·').map((x) => x.trim()).filter(Boolean);
    const half = Math.ceil(parts.length / 2);
    const line = (arr) => (arr.length ? '<p class="c-weather__note">' + esc(arr.join(' · ')) + '</p>' : '');
    return '<section class="c-weather" aria-label="' + esc(label) + '">' +
      '<div class="c-weather__body">' +
        '<p class="c-weather__label"><span aria-hidden="true">' + WICON + '</span>' + esc(label) + '</p>' +
        '<h2 class="c-weather__title">' + esc(w.title) + '</h2>' +
        '<p class="c-weather__date">' + esc(w.date) + '</p>' +
        line(parts.slice(0, half)) + line(parts.slice(half)) +
      '</div>' +
      '<div class="c-weather__media">' +
        '<video controls playsinline preload="none" poster="' + esc(w.poster) + '" aria-label="' + esc(w.title) + '">' +
          '<source src="' + esc(w.src) + '" type="video/mp4">' +
        '</video>' +
      '</div>' +
    '</section>';
  }

  function home() {
    /* one story appears once on the front page: hero, first list and every band
       draw from the same pool through take(), which remembers what already ran. */
    const used = new Set();
    const take = (pool, n) => {
      const out = [];
      for (let i = 0; i < pool.length && out.length < n; i++) {
        const s = pool[i];
        if (!s || used.has(s.id)) continue;
        used.add(s.id); out.push(s);
      }
      return out;
    };
    const top = take(S, 3);
    const rest = take(S.slice(3), 8);
    return '<div class="mag-stack">' + weatherBand() + hero(top) + rowList(rest) +
      band('أخبار', take(S.filter((s) => s.section === 'أخبار'), 3), '/news') +
      band('الرئيس', take(S.filter((s) => s.section === 'الرئيس'), 3), '/president') +
      band('أخبار المنوفية', take(S.filter((s) => s.section === 'المنوفية'), 3), '/menoufia') +
      band('مجتمع', take(S.filter((s) => s.section === 'مجتمع'), 3), '/society') +
      band('ثقافة', take(S.filter((s) => s.section === 'ثقافة'), 3), '/culture') +
      band('علوم', take(S.filter((s) => s.section === 'علوم'), 3), '/science') +
      band('دين', take(S.filter((s) => s.section === 'دين'), 3), '/religion') +
      filesBand() +
      band('سياسة', take(S.filter((s) => s.section === 'سياسة'), 3), '/politics') +
      band('اقتصاد', take(S.filter((s) => s.section === 'اقتصاد'), 3), '/economy') +
      band('حوادث', take(S.filter((s) => s.section === 'حوادث'), 3), '/accidents') +
      band('محافظات', take(S.filter((s) => s.section === 'محافظات'), 3), '/governorates') +
      band('رياضة', take(S.filter((s) => s.section === 'رياضة'), 3), '/sports') +
      band('تعليم', take(S.filter((s) => s.section === 'تعليم'), 3), '/education') +
      band('صحة وطب', take(S.filter((s) => s.section === 'صحة وطب'), 3), '/health') +
      band('سيارات', take(S.filter((s) => s.section === 'سيارات'), 3), '/cars') +
      band('خدمات', take(S.filter((s) => s.section === 'خدمات'), 3), '/services') +
      band('مقالات', take(S.filter((s) => s.section === 'مقالات'), 3), '/opinion') +
      videoBand() +
      band('ألبومات الصور', take(S.filter((s) => s.section === 'ألبومات الصور'), 3), '/photos') + '</div>';
  }

  /* ---------- pages ---------- */
  function pagehead(title, intro) {
    return '<div class="c-pagehead"><h1 class="c-pagehead__title">' + esc(title) + '</h1>' +
      '<p class="c-pagehead__intro">' + esc(intro) + '</p></div>';
  }

  function sectionPage(cfg) {
    const items = S.filter((s) => s.section === cfg.key);
    if (!items.length) return soonPage(cfg);
    const lead = items[0];
    const card = '<a class="c-card c-card--wide" href="/story/' + esc(lead.id) + '">' +
      (lead.photo ? img(lead.photo.src, lead.photo.alt, 'c-card__img', 960, 540, '(max-width: 780px) 92vw, 700px', { eager: true, max: 640 }) : '') +
      '<span class="c-card__title c-card__title--lg">' + esc(lead.title) + '</span>' +
      '<time class="c-card__time">' + esc(stamp(lead)) + '</time></a>';
    return '<div class="mag-stack">' + pagehead(cfg.label, cfg.intro) +
      '<section class="c-band">' + card + '</section>' +
      (items.length > 1 ? rowList(items.slice(1)) : '') + '</div>';
  }

  function vidList(head, items) {
    if (!items || !items.length) return '';
    return '<section class="c-vid__credits"><h3 class="c-vid__creditsHead">' + esc(head) + '</h3><ul class="c-vid__creditsList">' +
      items.map((c) => '<li>' + (c.tc ? '<span class="c-vid__tc">' + esc(c.tc) + '</span>' : '') +
        (c.u ? '<a href="' + esc(c.u) + '" target="_blank" rel="noopener">' + esc(c.t) + '</a>' : esc(c.t)) + '</li>').join('') +
      '</ul></section>';
  }

  function videoBody(v, full) {
    const rel = !full && v.related ? byId(v.related) : null;
    const lnk = (url, txt) => url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(txt) + '</a>' : esc(txt);
    return (v.own ? '<span class="c-vid__own">إنتاج «كل مصر»</span>' : '') +
      '<video class="c-vid__player" controls playsinline loop preload="metadata" poster="' + esc(v.poster) + '">' +
      '<source src="' + esc(v.src) + '" type="video/mp4"></video>' +
      '<h2 class="c-vid__title">' + esc(v.title) + '</h2>' +
      '<p class="c-vid__dek">' + esc(v.dek) + '</p>' +
      '<p class="c-vid__meta">' + esc(v.dur) + sep + (v.own ? 'إنتاج: ' : 'تصوير: ') + lnk(v.creditUrl, v.credit) +
      sep + 'ترخيص ' + lnk(v.licenceUrl, v.licence) +
      (v.sourceUrl ? sep + lnk(v.sourceUrl, 'أصل المقطع') : '') + '</p>' +
      (rel ? '<a class="c-vid__rel" href="' + U('/story/' + rel.id) + '">الخبر المرتبط: ' + esc(rel.title) + '</a>' : '') +
      '<p class="c-vid__note">' + esc(v.note) + '</p>' +
      (full ? vidList(v.creditsTitle || 'اعتمادات الفيلم', v.credits) + vidList('المصادر', v.sources) : '');
  }

  function videoCard(v) {
    return '<article class="c-vid" id="' + esc(v.id) + '">' + videoBody(v) +
      '<a class="c-vid__open" href="' + U('/video/' + v.id) + '">صفحة المقطع ومشاركته</a>' +
      shareBar('/video/' + v.id, v.title, true) + '</article>';
  }

  function videoPage(cfg) {
    const V = D.videos || [];
    if (!V.length) return soonPage(cfg);
    return '<div class="mag-stack">' + pagehead(cfg.label, cfg.intro) +
      '<div class="c-vidlist">' + V.map(videoCard).join('') + '</div>' +
      '<p class="mag-note">المقاطع هنا إما من إنتاج «كل مصر» وإما من مكتبات مواد مرخّصة. كل مقطع مكتوب تحته مصدره وترخيصه، والمقاطع التوضيحية معلّمة على إنها كذلك. وأي مقطع مولّد بالذكاء الاصطناعي، لو نُشر، هيتم تعليمه بوضوح على إنه كذلك.</p></div>';
  }

  function videoBand() {
    const V = (D.videos || []).slice(0, 3);
    if (!V.length) return '';
    return '<section class="c-band"><div class="c-band__head"><h2 class="c-band__name">فيديو</h2>' +
      '<a class="c-band__more" href="/video">المزيد</a></div><div class="c-band__grid">' +
      V.map((v) => '<a class="c-card c-card--vid" href="/video"><span class="c-card__play">' +
        img(v.poster, v.title, 'c-card__img', 640, 360, '(max-width: 780px) 46vw, 350px') +
        '<span class="c-play" aria-hidden="true">▶</span></span>' +
        '<span class="c-card__title">' + esc(v.title) + '</span>' +
        '<span class="c-card__time">فيديو · ' + esc(v.dur) + '</span></a>').join('') + '</div></section>';
  }

  function soonPage(cfg) {
    return '<div class="mag-stack">' + pagehead(cfg.label, cfg.intro || 'القسم ده من هيكل المجلة، ولسه منزلناش فيه مواد.') +
      '<div class="c-empty"><p class="c-empty__title">مفيش مواد منشورة في «' + esc(cfg.label) + '» لحد دلوقتي.</p>' +
      '<p>بنبني القسم زي باقي الأقسام، بس مش هنكتب خبر من غير مصدر ولا نلفّق مادة عشان الصفحة تبان مليانة. أول ما يبقى عندنا خبر موثّق في القسم ده، هننشره هنا بنفس الطريقة: عنوان، ملخص بثلاث سطور، واسم المصدر ولينكه.</p>' +
      (cfg.note ? '<p>' + esc(cfg.note) + '</p>' : '') +
      '<p class="c-empty__hint">لو عندك مادة أو مصدر في القسم ده، ابعتلنا وهو ينزل هنا.</p></div></div>';
  }

  function exclusivePage() {
    return '<div class="mag-stack">' + pagehead('حصري', 'كتابة أصلية للمجلة. لا نعيد نشر مقال غيرنا كاملًا، ولا نبدّل كلمات مقال ونسمّيه لنا.') +
      P.map((p) => '<article class="mag-piece"><span class="mag-chip">حصري</span>' +
        '<h2 class="mag-piece__title">' + esc(p.title) + '</h2>' +
        '<p class="mag-piece__standfirst">' + esc(p.standfirst) + '</p>' +
        '<p class="mag-byline">بقلم هيئة تحرير ' + esc(site.name) + '</p>' +
        '<div class="mag-piece__body">' + p.body.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div></article>').join('') + '</div>';
  }

  function filesPage() {
    return '<div class="mag-stack">' + pagehead('ملفات', 'كل ملف بيجمع المقال الأصلي اللي كتبناه مع الأخبار المرتبطة بيه، عشان تقرا الموضوع كامل من أوله.') +
      FILES.map((f) => {
        const piece = P.find((p) => p.id === f.piece);
        const stories = f.stories.map(byId).filter(Boolean);
        return '<section class="c-dossier"><div class="c-dossier__head"><span class="c-tag">ملف</span>' +
          '<h2 class="c-dossier__title">' + esc(f.title) + '</h2>' +
          '<p class="c-dossier__sub">' + esc(f.standfirst) + '</p></div>' +
          (piece ? '<a class="c-dossier__piece" href="/exclusive"><strong>' + esc(piece.title) + '</strong>' +
            '<span>' + esc(piece.standfirst) + '</span><em>اقرأ المقال</em></a>' : '') +
          (stories.length ? '<ul class="c-dossier__list">' + stories.map((s) =>
            '<li><a href="/story/' + esc(s.id) + '">' + esc(s.title) + '</a><time>' + esc(stamp(s)) + '</time></li>').join('') + '</ul>' : '') +
          '</section>';
      }).join('') + '</div>';
  }

  function storyPage(id) {
    const s = byId(id);
    if (!s) return '<div class="mag-stack">' + pagehead('المادة غير موجودة', 'اللينك ده مش بيروح لمادة منشورة.') + '</div>';
    const related = S.filter((x) => x.section === s.section && x.id !== s.id).slice(0, 4);
    const navItem = LIVE.find((x) => x.key === s.section || x.label === s.section);
    return '<div class="mag-stack"><article class="c-story">' +
      '<nav class="c-crumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a>' +
      (navItem ? '<span class="c-crumb__sep" aria-hidden="true">›</span><a href="' + navItem.route + '">' + esc(navItem.label) + '</a>' : '') +
      '<span class="c-crumb__sep" aria-hidden="true">›</span><span aria-current="page">' + esc(s.section) + '</span></nav>' +
      '<p class="c-story__kicker"><span class="c-tag">' + esc(s.section) + '</span>' + sep + esc(s.kicker) + sep + esc(stamp(s)) + '</p>' +
      (s.notice ? '<aside class="c-notice" role="note" style="display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;margin:0 0 14px;padding:10px 12px;background:#f3ece0;border-inline-start:3px solid #b08a4f;border-radius:8px;font-size:13px;line-height:1.8;color:#1b1714">' +
        '<strong style="font-weight:700">' + esc(s.notice.text) + '</strong>' +
        '<a href="' + esc(s.notice.href) + '" style="color:#8a6a37;font-weight:600;text-decoration:underline;white-space:nowrap">' + esc(s.notice.label) + '</a>' +
        '</aside>' : '') +
      '<h1 class="c-story__title">' + esc(s.title) + '</h1>' +
      shareBar('/story/' + s.id, s.title) +
      (s.photo ? '<figure class="c-story__media">' + img(s.photo.src, s.photo.alt, 'c-story__img', 960, 540, '(max-width: 780px) 100vw, 728px', { eager: true }) + '</figure>' : '') +
      credit(s) +
      '<p class="c-story__body c-story__lead">' + esc(s.summary) + '</p>' +
      (s.pull ? '<blockquote class="c-pull">' + esc(s.pull) + '</blockquote>' : '') +
      (s.gallery ? '<div class="c-gallery">' + s.gallery.map((g) =>
        '<figure class="c-gallery__fig">' + img(g.src, g.alt, 'c-gallery__img', 640, 480, '(max-width: 780px) 92vw, 700px', { suffix: 'g', max: 640 }) +
        '<figcaption>' + esc(g.credit) + '</figcaption></figure>').join('') + '</div>' : '') +
      (s.body ? '<div class="c-story__text">' + s.body.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div>' : '') +
      (s.own ? '<p class="c-own">بقلم هيئة تحرير ' + esc(site.name) + '</p>' : foot(s)) +
      (s.own ? '' : '<p class="c-story__note">دي خلاصة الخبر بكلمات المجلة. التفاصيل الكاملة عند المصدر في اللينك فوق.</p>') +
      (s.refs && s.refs.length ? '<div class="c-refs"><h3 class="c-refs__head">المصادر</h3><ul class="c-refs__list">' +
        s.refs.map((r) => '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a></li>').join('') +
        '</ul></div>' : '') +
      shareBar('/story/' + s.id, s.title) + '</article>' + (related.length ? band(s.section, related) : '') + '</div>';
  }

  function aboutPage() {
    const photos = S.filter((s) => s.photo).length;
    const ed = site.edition || '';
    const todays = S.filter((s) => s.source && s.source.date && ed.indexOf(s.source.date) > -1).length;
    return '<div class="mag-stack">' +
      pagehead('عن ' + site.name, 'مجلة عربية للأخبار والأحداث في مصر، وجنبها أبواب مجتمع وثقافة وعلوم ودين، وقسم خاص بأخبار المنوفية. «كل مصر» اسم المجلة: نافذة على مصر لا حائطًا أمامها.') +
      '<div class="mag-about"><div class="mag-facts">' +
      '<div><span>مواد اليوم</span><strong>' + todays + '</strong></div>' +
      '<div><span>إجمالي المواد</span><strong>' + S.length + '</strong></div>' +
      '<div><span>مقالات حصرية</span><strong>' + P.length + '</strong></div>' +
      '<div><span>مصادر</span><strong>' + D.sourceList.length + '</strong></div>' +
      '<div><span>صور منشورة</span><strong>' + photos + '</strong></div>' +
      '<div><span>مقاطع فيديو</span><strong>' + (D.videos || []).length + '</strong></div></div>' +
      '<h3 class="mag-about__head">كيف تُكتب المواد</h3>' +
      '<p>نقرأ الخبر في مصدره، ثم نكتبه بكلماتنا ونضيف ما يهم القارئ المصري: ماذا يعني، ومن يتأثر به، وما لم يقله البيان. لا ننشر مقالًا كاملًا لأحد، ولا نبدّل كلمات قليلة ونسمّي النص لنا. اسم المصدر وتاريخه ولينك المادة الأصلي في نهاية كل خبر.</p>' +
      '<h3 class="mag-about__head">قاعدة العناوين</h3>' +
      '<p>العنوان يبدأ بلقب صاحب القصة ثم اسمه، لا باسمه وحده: «الرئيس السيسي…»، «وزير التموين…»، «شيخ الأزهر…».</p>' +
      '<h3 class="mag-about__head">ما هو حي وما هو مؤقت</h3><ul class="mag-list">' +
      '<li>حي: ' + S.length + ' مادة منشورة، منها ' + todays + ' مادة في عدد ' + esc(site.edition) + '، وكل لينك مصدر يعمل.</li>' +
      '<li>حي: ' + photos + ' صورة برخص مفتوحة ومصدر مذكور تحت كل صورة، و' + P.length + ' مقالات حصرية مكتوبة للمجلة.</li>' +
      '<li>حي: ' + (D.videos || []).length + ' مقاطع فيديو: من إنتاج «كل مصر» ومقاطع من مكتبات مرخّصة، باسم مصوّريها وترخيصها تحت كل مقطع، والمقاطع التوضيحية معلّمة على إنها كذلك.</li>' +
      '<li>مؤقت: الإشعارات، وحفظ المواد للقراءة لاحقًا.</li>' +
      '<li>حي: العدد بينزل كل يوم الصبح تلقائيًا، وسطر «آخر تحديث» بيتولّد وقت النشر من أحدث مادة، مش مكتوب بإيد.</li></ul>' +
      '<h3 class="mag-about__head" id="policy">سياسة النشر</h3><ul class="mag-list">' +
      '<li>كل خبر مكتوب بكلمات المجلة، واسم المصدر وتاريخه ولينكه في نهاية المادة. مش بننشر نص حد كامل ولا ننسبه لنفسنا.</li>' +
      '<li>لو لقيت غلطًا في خبر، صحّحه عندنا بالأساس: التصحيح بيتم في نفس المادة مع الإشارة إلى ما تغيّر، من غير مسح.</li>' +
      '<li>الصور برخص مفتوحة أو من مصادر تتيح النشر، والكريدت تحت كل صورة. صورة الأرشيف معلّمة إنها مش صورة الحدث.</li></ul>' +
      '<h3 class="mag-about__head" id="contact">تواصل</h3>' +
      '<p>للتصحيح أو ملاحظة على مادة أو طلب حقوق صورة، اكتب لنا على صفحة المجلة في جيت هاب: <a href="https://github.com/kullmisr/kullmisr.github.io/issues" target="_blank" rel="noopener">github.com/kullmisr/kullmisr.github.io/issues</a>. كل ملاحظة بتوصل لهيئة التحرير، وبنرد على التصحيحات في نفس اليوم.</p>' +
      '<h3 class="mag-about__head">المصادر</h3><ul class="mag-list mag-list--tight">' +
      D.sourceList.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' +
      '<h3 class="mag-about__head">الصور</h3><ul class="mag-list mag-list--tight">' +
      D.photoCredits.map((c) => '<li><strong>' + esc(c.label) + ':</strong> ' + esc(c.credit) + '</li>').join('') + '</ul>' +
      '<p class="mag-note">الصور المعلّمة بأنها أرشيفية ليست صورة الحدث نفسه، وتُستخدم للتوضيح مع ذكر المصدر. صور الوكالات الرسمية تُستخدم فقط حين تتيحها الجهة للنشر.</p>' +
      '</div></div>';
  }

  function footer() {
    const links = [['/', 'الرئيسية'], ['/news', 'أخبار'], ['/president', 'الرئيس'], ['/menoufia', 'أخبار المنوفية'],
      ['/economy', 'اقتصاد'], ['/sports', 'رياضة'], ['/photos', 'ألبومات الصور'],
      ['/about', 'عن المجلة'], ['/about#policy', 'سياسة النشر'], ['/about#contact', 'تواصل']];
    return '<footer class="mag-footer"><div class="mag-footer__row"><span class="mag-brand mag-brand--sm">' + esc(site.name) +
      '</span><span>' + esc(site.edition) + '</span></div>' +
      '<nav class="mag-footer__nav" aria-label="روابط الموقع">' + links.map((l) =>
        '<a href="' + l[0] + '">' + esc(l[1]) + '</a>').join('') + '</nav>' +
      '<p>أخبار مصر والأحداث، ومجتمع وثقافة وعلوم ودين. المواد مكتوبة بأسلوب المجلة والمصادر مذكورة، والمقالات الحصرية بقلم هيئة التحرير.</p>' +
      '<p class="mag-note">جميع الحقوق محفوظة لـ' + esc(site.name) + '.</p></footer>';
  }

  /* ---------- sharing ---------- */
  const SVG = {
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.05-.52-.099-.148-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>',
    tg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4a5 5 0 0 0 0-10z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81a3 3 0 1 0-3-3c0 .24.04.47.09.7L8.04 9.81A3 3 0 1 0 6 15c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65a2.92 2.92 0 1 0 2.92-2.92z"/></svg>',
  };

  function shareBar(route, title, compact) {
    const url = META.canon(route);
    const q = encodeURIComponent;
    const link = (cls, href, label, icon) =>
      '<a class="c-share__btn ' + cls + '" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(label) + '">' +
      icon + '<span>' + esc(label) + '</span></a>';
    return '<div class="c-share' + (compact ? ' c-share--compact' : '') + '" role="group" aria-label="مشاركة المادة">' +
      '<span class="c-share__label">مشاركة</span>' +
      link('c-share__btn--fb', 'https://www.facebook.com/sharer/sharer.php?u=' + q(url), 'فيسبوك', SVG.fb) +
      link('c-share__btn--wa', 'https://wa.me/?text=' + q(title + '\n' + url), 'واتساب', SVG.wa) +
      link('c-share__btn--tg', 'https://t.me/share/url?url=' + q(url) + '&text=' + q(title), 'تيليجرام', SVG.tg) +
      link('c-share__btn--x', 'https://x.com/intent/post?url=' + q(url) + '&text=' + q(title), 'إكس', SVG.x) +
      '<button class="c-share__btn c-share__btn--copy" type="button" data-share-copy data-url="' + esc(url) + '" aria-label="نسخ اللينك">' +
      SVG.link + '<span>نسخ اللينك</span></button>' +
      '<button class="c-share__btn c-share__btn--native" type="button" data-share-native data-url="' + esc(url) + '" data-title="' + esc(title) + '" aria-label="مشاركة من التطبيقات" hidden>' +
      SVG.share + '<span>مشاركة…</span></button>' +
      '</div>';
  }

  function copyFallback(url) {
    const t = document.createElement('textarea');
    t.value = url;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.top = '-1000px';
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  }

  function doCopy(btn) {
    const url = btn.getAttribute('data-url');
    const label = btn.querySelector('span');
    const flash = (text, cls) => {
      btn.classList.add(cls);
      btn.setAttribute('title', text);
      btn.setAttribute('aria-label', text);
      if (label) { label.textContent = text; }
      setTimeout(() => {
        btn.classList.remove(cls);
        btn.removeAttribute('title');
        btn.setAttribute('aria-label', 'نسخ اللينك');
        if (label) { label.textContent = 'نسخ اللينك'; }
      }, 2400);
    };
    const ok = () => flash('تم النسخ', 'is-done');
    const bad = () => flash('انسخ من العنوان', 'is-fail');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok, () => { if (copyFallback(url)) ok(); else bad(); });
    } else if (copyFallback(url)) { ok(); } else { bad(); }
  }

  function doNativeShare(btn) {
    if (!navigator.share) return;
    navigator.share({ title: btn.getAttribute('data-title'), url: btn.getAttribute('data-url') }).catch(() => {});
  }

  function videoItemPage(id) {
    const v = (D.videos || []).find((x) => x.id === id);
    if (!v) return '<div class="mag-stack">' + pagehead('المقطع غير موجود', 'اللينك ده مش بيروح لمقطع منشور.') + '</div>';
    const rel = v.related ? byId(v.related) : null;
    return '<div class="mag-stack"><article class="c-vid c-vid--page">' + videoBody(v, true) + '</article>' +
      shareBar('/video/' + v.id, v.title) +
      (rel ? '<section class="c-band"><div class="c-band__head"><h2 class="c-band__name">الخبر المرتبط</h2></div>' +
        '<a class="c-card c-card--wide" href="' + U('/story/' + rel.id) + '">' +
        (rel.photo ? img(rel.photo.src, rel.photo.alt, 'c-card__img', 640, 360, '(max-width: 780px) 46vw, 350px') : '') +
        '<span class="c-card__title c-card__title--lg">' + esc(rel.title) + '</span>' +
        '<time class="c-card__time">' + esc(stamp(rel)) + '</time></a></section>' : '') +
      '<p class="mag-note"><a href="/video/">كل مقاطع الفيديو</a></p></div>';
  }

  /* ---------- البث المباشر ----------
     كل لينك هنا جه من المصدر الرسمي نفسه: موقع الإذاعة أو القناة، أو شبكة البثّ
     اللي بتبث عليها. مفيش سيرفر وسيط ومفيش نسخة منقولة: الصفحة بتشغّل نفس اللينك. */
  const RADIO = [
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
  ];

  const NEWS = [
    { id: 'jazeera', name: 'الجزيرة', meta: 'بث مباشر · بثّ القناة الرسمي', icon: 'tv', kind: 'yt',
      src: 'https://www.youtube.com/embed/FelGGahCbS8?autoplay=1&playsinline=1',
      site: 'https://www.aljazeera.net/video/live' },
    { id: 'arabiya', name: 'العربية', meta: 'بث مباشر · بثّ القناة الرسمي', icon: 'tv', kind: 'yt',
      src: 'https://www.youtube.com/embed/live_stream?channel=UCahpxixMCwoANAftn6IxkTg&autoplay=1&playsinline=1',
      site: 'https://www.alarabiya.net/live-stream' },
    { id: 'hadath', name: 'الحدث', meta: 'بث مباشر · بثّ القناة الرسمي', icon: 'tv', kind: 'yt',
      src: 'https://www.youtube.com/embed/live_stream?channel=UCrj5BGAhtWxDfqbza9T9hqA&autoplay=1&playsinline=1',
      site: 'https://www.alhadath.net/live-stream' },
    { id: 'sky', name: 'سكاي نيوز عربية', meta: 'بث مباشر · بثّ القناة الرسمي', icon: 'tv', kind: 'yt',
      src: 'https://www.youtube.com/embed/live_stream?channel=UCIJXOvggjKtCagMfxvcCzAA&autoplay=1&playsinline=1',
      site: 'https://www.skynewsarabia.com/follow-us/livestream' },
    { id: 'qahera', name: 'القاهرة الإخبارية', meta: 'بث مباشر · بثّ القناة الرسمي', icon: 'tv', kind: 'yt',
      src: 'https://www.youtube.com/embed/vHF0DJaLa_8?autoplay=1&playsinline=1',
      site: 'https://alqaheranews.net/live' },
    { id: 'nile', name: 'النيل للأخبار', meta: 'بث مباشر · الهيئة الوطنية للإعلام', icon: 'tv', kind: 'link',
      site: 'https://www.maspero.eg/stream/1' },
  ];

  let liveStop = null;

  function lvCard(it) {
    if (it.off) {
      return '<li class="lv-st is-off" data-st="' + esc(it.id) + '">' +
        '<span class="lv-st__tile" aria-hidden="true">' + (ICON[it.icon] || ICON.live) + '</span>' +
        '<div class="lv-st__body"><h3 class="lv-st__name">' + esc(it.name) + '</h3>' +
        '<p class="lv-st__meta">' + esc(it.meta) + '</p></div>' +
        '<span class="lv-off">غير متاح حاليًا</span></li>';
    }
    return '<li class="lv-st" data-st="' + esc(it.id) + '">' +
      '<span class="lv-st__tile" aria-hidden="true">' + (ICON[it.icon] || ICON.live) +
      '<span class="lv-eq"><span></span><span></span><span></span></span></span>' +
      '<div class="lv-st__body"><h3 class="lv-st__name">' + esc(it.name) + '</h3>' +
      '<p class="lv-st__meta">' + esc(it.meta) +
      (it.site ? ' · <a class="lv-st__site" href="' + esc(it.site) + '" target="_blank" rel="noopener">الموقع الرسمي ↗</a>' : '') +
      '</p>' +
      '<p class="lv-st__err">البث مش شغال دلوقتي من المصدر الرسمي.</p></div>' +
      '<button class="lv-st__btn" type="button" data-lv-play="' + esc(it.id) + '" aria-pressed="false" aria-label="تشغيل ' + esc(it.name) + '">' +
      '<svg class="lv-ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' +
      '<svg class="lv-ico-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>' +
      '</button></li>';
  }

  function lvLink(c) {
    return '<li><a class="lv-news__link" href="' + esc(c.site) + '" target="_blank" rel="noopener">' +
      '<span class="lv-news__tile" aria-hidden="true">' + (ICON[c.icon] || ICON.tv) + '</span>' +
      '<span class="lv-news__body"><span class="lv-news__name">' + esc(c.name) + '</span>' +
      '<span class="lv-news__meta">' + esc(c.meta) + '</span></span>' +
      '<span class="lv-news__go" aria-hidden="true">↗</span></a></li>';
  }

  function livePage() {
    const st = RADIO.map(lvCard).join('');
    const nw = NEWS.map((c) => (c.kind === 'link' ? lvLink(c) : lvCard(c))).join('');
    return '<div class="mag-stack">' +
      pagehead('بث مباشر', 'إذاعات مصرية وقنوات إخبارية تشتغل لايف من مصادرها الرسمية، كلها جوه الصفحة: الإذاعات صوت، والقنوات فيديو. مفيش بث منقول عندنا: كل واحد بيشتغل من بثّ الجهة اللي بتبثّه.') +
      '<section class="lv-sec"><div class="c-band__head"><h2 class="c-band__name">إذاعات</h2></div>' +
      '<ul class="lv-grid">' + st + '</ul>' +
      '<p class="lv-now" id="lvNow" role="status" aria-live="polite"></p>' +
      '<div class="lv-frame" id="lvFrame" hidden></div>' +
      '<video class="lv-media" id="lvMedia" playsinline preload="none" aria-hidden="true"></video>' +
      '</section>' +
      '<section class="lv-sec"><div class="c-band__head"><h2 class="c-band__name">قنوات إخبارية</h2></div>' +
      '<ul class="lv-news">' + nw + '</ul></section>' +
      '<p class="mag-note">البث ملك الجهة اللي بتبث. إحنا بنشغّل اللينك الرسمي بس، ولو إذاعة وقفت بثّها بتظهر هنا على إنها مش شغالة. لو عايز إذاعة أو قناة تتضاف، ابعتلنا اسمها ولينك موقعها الرسمي.</p>' +
      '</div>';
  }

  function wireLive() {
    const btns = [].slice.call(document.querySelectorAll('[data-lv-play]'));
    if (!btns.length) return;
    const media = document.getElementById('lvMedia');
    const frameEl = document.getElementById('lvFrame');
    const nowEl = document.getElementById('lvNow');
    const card = (id) => document.querySelector('.lv-st[data-st="' + id + '"]');
    const item = (id) => RADIO.concat(NEWS).filter((r) => r.id === id)[0];
    let cur = null, hls = null, timer = null, hlsLoad = null;

    const say = (t) => { if (nowEl) nowEl.textContent = t || ''; };
    const clearTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
    const dropHls = () => { if (hls) { try { hls.destroy(); } catch (e) { /* ignore */ } hls = null; } };
    const setOn = (id) => {
      [].slice.call(document.querySelectorAll('.lv-st')).forEach((el) => {
        el.classList.toggle('is-on', el.getAttribute('data-st') === id);
        if (el.getAttribute('data-st') === id) el.classList.remove('is-loading');
      });
      btns.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-lv-play') === id ? 'true' : 'false'));
    };
    const unload = () => {
      dropHls(); clearTimer();
      if (frameEl) { frameEl.hidden = true; frameEl.innerHTML = ''; }
      try { media.pause(); } catch (e) { /* ignore */ }
      media.removeAttribute('src');
      try { media.load(); } catch (e) { /* ignore */ }
    };
    const stop = (msg) => {
      unload();
      cur = null;
      setOn(null);
      [].slice.call(document.querySelectorAll('.lv-st')).forEach((el) => el.classList.remove('is-loading'));
      say(msg || '');
    };
    const bad = (id) => {
      unload();
      const el = card(id);
      if (el) { el.classList.remove('is-on', 'is-loading'); el.classList.add('is-error'); }
      setOn(null);
      cur = null;
      const st = item(id);
      say('«' + (st ? st.name : 'الإذاعة') + '» مش شغالة دلوقتي من المصدر الرسمي. جرّب تاني بعد شوية.');
    };
    const loadHls = () => {
      if (window.Hls) return Promise.resolve(window.Hls);
      if (hlsLoad) return hlsLoad;
      hlsLoad = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
        s.onload = () => (window.Hls ? res(window.Hls) : rej(new Error('no Hls')));
        s.onerror = () => rej(new Error('hls cdn'));
        document.head.appendChild(s);
      });
      return hlsLoad;
    };
    const start = (st) => {
      const el = card(st.id);
      if (el) el.classList.remove('is-error');
      unload();
      cur = st.id;
      setOn(null);
      if (el) el.classList.add('is-loading');
      say('بنجهّز «' + st.name + '»…');
      if (st.kind === 'yt') {
        if (!frameEl) { bad(st.id); return; }
        const f = document.createElement('iframe');
        f.setAttribute('src', st.src);
        f.setAttribute('title', st.name);
        f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
        f.setAttribute('allowfullscreen', '');
        f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        frameEl.appendChild(f);
        frameEl.hidden = false;
        timer = setTimeout(() => {
          if (cur !== st.id) return;
          const c2 = card(st.id);
          if (c2) { c2.classList.remove('is-loading', 'is-error'); c2.classList.add('is-on'); }
          setOn(st.id);
          say('بيشتغل دلوقتي: ' + st.name);
        }, 2500);
        return;
      }
      timer = setTimeout(() => { if (cur === st.id) bad(st.id); }, 15000);
      const play = () => {
        const p = media.play();
        if (p && p.catch) p.catch(() => {
          if (cur !== st.id) return;
          setOn(null);
          say('دوس على زر التشغيل تاني عشان الصوت يشتغل.');
        });
      };
      const native = !!media.canPlayType('application/vnd.apple.mpegurl');
      if (st.kind === 'hls' && !native) {
        loadHls().then((Hls) => {
          if (cur !== st.id) return;
          hls = new Hls({ enableWorker: true });
          hls.on(Hls.Events.ERROR, (e, data) => { if (data && data.fatal && cur === st.id) bad(st.id); });
          hls.on(Hls.Events.MANIFEST_PARSED, play);
          hls.loadSource(st.src);
          hls.attachMedia(media);
        }).catch(() => bad(st.id));
      } else {
        media.src = st.src;
        play();
      }
    };

    media.addEventListener('playing', () => {
      clearTimer();
      const st = cur ? item(cur) : null;
      const el = cur ? card(cur) : null;
      if (el) { el.classList.remove('is-loading', 'is-error'); el.classList.add('is-on'); }
      say(st ? 'بيشتغل دلوقتي: ' + st.name : '');
    });
    media.addEventListener('pause', () => {
      const el = cur ? card(cur) : null;
      if (el) el.classList.remove('is-on');
    });
    media.addEventListener('error', () => { const st = cur ? item(cur) : null; if (st && st.kind !== 'yt') bad(cur); });

    btns.forEach((b) => b.addEventListener('click', () => {
      const id = b.getAttribute('data-lv-play');
      const st = item(id);
      if (!st) return;
      if (cur === id) {
        if (st.kind === 'yt') { stop('وقفت «' + st.name + '».'); return; }
        if (media.paused) {
          setOn(id);
          say('بيشتغل دلوقتي: ' + st.name);
          const p = media.play();
          if (p && p.catch) p.catch(() => bad(id));
        } else { media.pause(); setOn(null); say('وقفت «' + st.name + '».'); }
        return;
      }
      start(st);
    }));

    liveStop = () => stop('');
  }

  /* ---------- router ---------- */
  function route() {
    let p = location.pathname || '/';
    try { p = decodeURIComponent(p); } catch (e) { /* keep raw */ }
    p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function go(to) {
    history.pushState(null, '', U(to));
    render();
    window.scrollTo(0, 0);
  }

  function setMeta(attr, key, val) {
    let el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute('content', val);
  }

  function updateHead(meta) {
    document.title = meta.title;
    let c = document.head.querySelector('link[rel="canonical"]');
    if (!c) { c = document.createElement('link'); c.setAttribute('rel', 'canonical'); document.head.appendChild(c); }
    c.setAttribute('href', meta.url);
    setMeta('name', 'description', meta.desc);
    setMeta('property', 'og:type', meta.type);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.desc);
    setMeta('property', 'og:url', meta.url);
    setMeta('property', 'og:image', meta.image);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.desc);
    setMeta('name', 'twitter:image', meta.image);
  }

  function render() {
    const r = route();
    if (liveStop) { liveStop(); liveStop = null; }
    let view, title = 'الرئيسية';
    if (r === '/') { view = home(); title = 'الرئيسية'; }
    else if (r === '/exclusive') { view = exclusivePage(); title = 'حصري'; }
    else if (r === '/files') { view = filesPage(); title = 'ملفات'; }
    else if (r === '/about') { view = aboutPage(); title = 'عن المجلة'; }
    else if (r === '/live') { view = livePage(); title = 'بث مباشر'; }
    else if (r.indexOf('/story/') === 0) { view = storyPage(r.slice(7)); title = 'خبر'; }
    else if (r.indexOf('/video/') === 0) { view = videoItemPage(r.slice(7)); title = 'فيديو'; }
    else {
      const live = LIVE.find((s) => s.route === r);
      const soon = SOON.find((s) => s.route === r);
      if (live && live.route === '/video') { view = videoPage(live); title = live.label; }
      else if (live) { view = sectionPage(live); title = live.label; }
      else if (soon) { view = soonPage(soon); title = soon.label; }
      else { view = home(); title = 'الرئيسية'; }
    }
    document.getElementById('app').innerHTML = ticker() + header() + iconNav(r) + view + footer() + drawer(r) + searchPanel() +
      '<button class="c-top" id="toTop" type="button" aria-label="لأعلى" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"/><path d="M5.5 11.5 12 5l6.5 6.5"/></svg></button>';
    updateHead(META.pageMeta(r, D));
    wire(r);
  }

  function wire(r) {
    const app = document.getElementById('app');
    if (!app.dataset.wired) {
      app.dataset.wired = '1';
      app.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('[data-share-copy]');
        if (copyBtn) { e.preventDefault(); doCopy(copyBtn); return; }
        const natBtn = e.target.closest('[data-share-native]');
        if (natBtn) { e.preventDefault(); doNativeShare(natBtn); return; }
        const a = e.target.closest('a');
        if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = a.getAttribute('href') || '';
        if (href.charAt(0) !== '/' || href.charAt(1) === '/') return;
        e.preventDefault();
        go(href);
      });
    }
    const top = document.getElementById('toTop');
    if (top && !top.dataset.wired) {
      top.dataset.wired = '1';
      const onScroll = () => { top.hidden = window.scrollY < 700; };
      window.addEventListener('scroll', onScroll, { passive: true });
      top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      onScroll();
    }
    if (navigator.share) {
      [].slice.call(app.querySelectorAll('[data-share-native]')).forEach((b) => { b.hidden = false; });
    }
    const drawerEl = document.getElementById('drawer');
    const searchEl = document.getElementById('search');
    const open = (el, btn) => { el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); if (btn) btn.setAttribute('aria-expanded', 'true'); document.body.classList.add('c-locked'); };
    const close = (el, btn) => { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); if (btn) btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('c-locked'); };
    const menuBtn = document.getElementById('menuBtn');
    menuBtn.addEventListener('click', () => open(drawerEl, menuBtn));
    document.getElementById('closeBtn').addEventListener('click', () => close(drawerEl, menuBtn));
    drawerEl.addEventListener('click', (e) => { if (e.target === drawerEl) close(drawerEl, menuBtn); });
    const searchBtn = document.getElementById('searchBtn');
    searchBtn.addEventListener('click', () => { open(searchEl); document.getElementById('searchInput').focus(); });
    document.getElementById('searchClose').addEventListener('click', () => close(searchEl));
    searchEl.addEventListener('click', (e) => { if (e.target === searchEl) close(searchEl); });

    const input = document.getElementById('searchInput');
    const out = document.getElementById('searchOut');
    input.addEventListener('input', () => {
      const q = input.value.trim();
      if (q.length < 2) { out.innerHTML = '<p class="c-search__hint">اكتب كلمتين على الأقل.</p>'; return; }
      const hits = S.filter((s) => (s.title + ' ' + s.summary + ' ' + ((s.body || []).join(' '))).indexOf(q) > -1).slice(0, 12);
      const ph = P.filter((p) => (p.title + ' ' + p.standfirst).indexOf(q) > -1);
      if (!hits.length && !ph.length) { out.innerHTML = '<p class="c-search__hint">مفيش نتائج لـ«' + esc(q) + '».</p>'; return; }
      out.innerHTML = '<ul class="c-search__list">' +
        ph.map((p) => '<li><a href="/exclusive"><span class="c-tag">حصري</span> ' + esc(p.title) + '</a></li>').join('') +
        hits.map((s) => '<li><a href="/story/' + esc(s.id) + '"><span class="c-tag">' + esc(s.section) + '</span> ' + esc(s.title) + '</a></li>').join('') +
        '</ul>';
    });

    const heroEl = document.querySelector('[data-hero]');
    if (heroEl) {
      const slides = [].slice.call(heroEl.querySelectorAll('.c-hero__slide'));
      const dots = [].slice.call(heroEl.querySelectorAll('.c-dot'));
      let i = 0, timer = null;
      const go = (n) => {
        i = (n + slides.length) % slides.length;
        slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
        dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
      };
      const tick = () => { timer = setInterval(() => go(i + 1), 7000); };
      dots.forEach((d) => d.addEventListener('click', (e) => { e.preventDefault(); go(+d.getAttribute('data-goto')); clearInterval(timer); tick(); }));
      const next = heroEl.querySelector('[data-hero-next]');
      const prev = heroEl.querySelector('[data-hero-prev]');
      if (next) next.addEventListener('click', (e) => { e.preventDefault(); go(i + 1); clearInterval(timer); tick(); });
      if (prev) prev.addEventListener('click', (e) => { e.preventDefault(); go(i - 1); clearInterval(timer); tick(); });
      tick();
    }
    wireLive();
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
  }

  window.addEventListener('popstate', () => { render(); window.scrollTo(0, 0); });
  if (/^#\//.test(location.hash)) {
    history.replaceState(null, '', location.hash.slice(1));
  }
  render();
})();
