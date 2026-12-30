import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const dir = process.env.SITE_DIR || '/tmp/am';
const out = process.argv[3] || dir;
const require = createRequire(import.meta.url);

global.window = {};
require(path.join(dir, 'data.js'));
const D = global.window.MAG_DATA;

/* «آخر تحديث» is written by the build, never by hand: it is the time of the
   newest story in the edition, so every edition and every batch refreshes it. */
const newest = (D.stories || [])[0];
if (newest && newest.time) {
  const label = 'آخر تحديث: ' + newest.time;
  if (D.site.updated !== label) {
    D.site.updated = label;
    const dataPath = path.join(dir, 'data.js');
    const src = fs.readFileSync(dataPath, 'utf8');
    const next = src.replace(/updated:\s*'[^']*'/, "updated: '" + label + "'");
    if (next !== src) { fs.writeFileSync(dataPath, next); console.log('updated ->', label); }
  }
}
const M = require(path.join(dir, 'meta.js'));

const CSS = fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8') + '\n' + fs.readFileSync(path.join(dir, 'style.css'), 'utf8');

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const IMG_W = [320, 480, 640, 960];
const imgBase = (src) => String(src).replace(/^\.?\//, '').replace(/\.(jpe?g|png)$/i, '');
const imgSet = (src) => IMG_W.map((w) => `/w/${imgBase(src)}-${w}.webp ${w}w`).join(', ');
function heroPreload(src) {
  if (!src) return '';
  return `<link rel="preload" as="image" href="/w/${imgBase(src)}-960.webp" imagesrcset="${imgSet(src)}" imagesizes="(max-width: 780px) 100vw, 760px" fetchpriority="high">
`;
}

function page(meta, pre, route, bodyHtml, jsonLd) {
  const t = esc(meta.title), d = esc(meta.desc), u = esc(meta.url), img = esc(meta.image);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="theme-color" content="#06122b">
<base href="/">
<link rel="canonical" href="${u}">
<meta property="og:site_name" content="${esc(D.site.name)}">
<meta property="og:locale" content="ar_EG">
<meta property="og:type" content="${esc(meta.type)}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${img}">
<meta property="og:image:alt" content="${t}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${img}">
<meta name="color-scheme" content="light">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${esc(D.site.name)}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preload" href="/f-cairo-arabic-v3.woff2" as="font" type="font/woff2" crossorigin>
${heroPreload(pre)}
<link rel="preload" href="/f-cairo-latin-v3.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/data.core.js" as="script">
<style>${CSS}</style>
${/^\/live/.test(route || '') ? '<link rel="stylesheet" href="/live.css">\n' : ''}${jsonLd ? '<script type="application/ld+json">' + jsonLd + '</script>\n' : ''}</head>
<body>
<div id="app" class="mag-page">${bodyHtml || ''}</div>
<noscript><div style="padding:20px;font-family:system-ui,sans-serif;direction:rtl"><p>هذه الصفحة تحتاج جافاسكريبت لعرضها. المحتوى متاح أيضًا في <a href="/">الصفحة الرئيسية</a>.</p></div></noscript>
<script defer src="/data.core.js"></script>
<script defer src="/meta.js"></script>
<script defer src="/app.js"></script>
<script>if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(function(r){r.update().catch(function(){});setInterval(function(){r.update().catch(function(){})},60000);}).catch(function(){});var had=!!navigator.serviceWorker.controller,done=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(!had||done)return;done=true;location.reload();});})}</script>
</body>
</html>
`;
}

const ORIGIN = 'https://kullmisr.pages.dev';

/* ---------- dates ---------- */
const MONTHS = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7, 'أغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };
function isoDate(s) {
  const d = String((s.source && s.source.date) || '').trim().split(/\s+/);
  const day = parseInt(d[0], 10), mon = MONTHS[d[1]], year = parseInt(d[2], 10);
  if (!day || !mon || !year) return null;
  let hh = 8, mm = 0;
  const t = String(s.time || '').match(/(\d{1,2}):(\d{2})\s*(ص|م)?/);
  if (t) {
    hh = parseInt(t[1], 10); mm = parseInt(t[2], 10);
    if (t[3] === 'م' && hh < 12) hh += 12;
    if (t[3] === 'ص' && hh === 12) hh = 0;
  }
  const p = (x) => String(x).padStart(2, '0');
  return `${year}-${p(mon)}-${p(day)}T${p(hh)}:${p(mm)}:00+02:00`;
}

/* ---------- prerendered content: crawlers get the story, not an empty div ---------- */
function storyBody(s) {
  const st = isoDate(s);
  return '<article class="c-story">' +
    '<p class="c-story__kicker">' + esc(s.section) + ' · ' + esc(s.kicker || '') + (s.source && s.source.date ? ' · ' + esc(s.source.date) : '') + '</p>' +
    '<h1 class="c-story__title">' + esc(s.title) + '</h1>' +
    (s.photo ? '<figure class="c-story__media"><img src="/' + esc(s.photo.src) + '" srcset="' + imgSet(s.photo.src) + '" sizes="(max-width: 780px) 100vw, 760px" alt="' + esc(s.photo.alt) + '" width="960" height="540" fetchpriority="high" decoding="async"></figure>' : '') +
    '<p class="c-story__lead">' + esc(s.summary) + '</p>' +
    (s.pull ? '<blockquote class="c-pull">' + esc(s.pull) + '</blockquote>' : '') +
    (s.body ? '<div class="c-story__text">' + s.body.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div>' : '') +
    (s.source && s.source.name && s.source.url ? '<p class="c-story__source">المصدر: <a href="' + esc(s.source.url) + '" rel="noopener">' + esc(s.source.name) + '</a> — ' + esc(s.source.date) + (st ? ' · ' + st : '') + '</p>' : '') +
    '</article>';
}

function listBody(title, intro, items) {
  return '<div class="mag-stack"><div class="c-pagehead"><h1 class="c-pagehead__title">' + esc(title) + '</h1>' +
    (intro ? '<p class="c-pagehead__intro">' + esc(intro) + '</p>' : '') + '</div><ul class="c-list">' +
    items.map((s) => '<li class="c-item"><a class="c-item__link" href="/story/' + esc(s.id) + '"><div class="c-item__body">' +
      '<h3 class="c-item__title">' + esc(s.title) + '</h3><p class="c-item__meta">' + esc(s.section) + ' · ' + esc(s.source.date) + '</p></div></a></li>').join('') +
    '</ul></div>';
}

function jsonLdStory(s, meta) {
  const st = isoDate(s);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: s.title,
    description: meta.desc,
    inLanguage: 'ar-EG',
    mainEntityOfPage: { '@type': 'WebPage', '@id': meta.url },
    url: meta.url,
    image: [meta.image],
    articleSection: s.section,
    author: { '@type': 'Organization', name: D.site.name, url: ORIGIN + '/' },
    publisher: { '@type': 'Organization', name: D.site.name, url: ORIGIN + '/', logo: { '@type': 'ImageObject', url: ORIGIN + '/icon-512.png' } },
  };
  if (st) { data.datePublished = st; data.dateModified = st; }
  if (s.source && s.source.name) data.creditText = s.source.name;
  return JSON.stringify(data);
}

/* ---------- og:image, 1200x630, one per story ---------- */
import { execFileSync } from 'child_process';
const OG_DIR = path.join(out, 'og');
fs.mkdirSync(OG_DIR, { recursive: true });
function ogImage(id, src) {
  const dest = path.join(OG_DIR, id + '.jpg');
  if (fs.existsSync(dest)) return '/og/' + id + '.jpg';
  try {
    const srcPath = src ? path.join(dir, String(src).replace(/^\.?\//, '')) : null;
    if (srcPath && fs.existsSync(srcPath)) {
      execFileSync('magick', [srcPath, '-auto-orient', '-resize', '1200x630^', '-gravity', 'center', '-extent', '1200x630', '-quality', '82', '-strip', dest], { stdio: 'ignore' });
      return '/og/' + id + '.jpg';
    }
  } catch (e) { /* fall through to the site card */ }
  return '/og/site.jpg';
}

const routes = ['/', '/exclusive', '/files', '/about', '/world'];
for (const n of D.nav || []) routes.push(n.route);
for (const s of D.stories || []) routes.push('/story/' + s.id);
for (const v of D.videos || []) routes.push('/video/' + v.id);

let n = 0;
const written = [];
for (const r of routes) {
  const meta = M.pageMeta(r, D);
  const rel = r === '/' ? 'index.html' : r.replace(/^\//, '') + '/index.html';
  const file = path.join(out, rel);
  const isStory = /^\/story\//.test(r);
  const story = isStory ? (D.stories || []).find((x) => x.id === r.slice(7)) : null;

  let body = '';
  let jsonLd = '';
  if (story) {
    const og = ogImage(story.id, story.photo && story.photo.src);
    meta.image = ORIGIN + og;
    body = storyBody(story);
    jsonLd = jsonLdStory(story, meta);
  } else if (r.indexOf('/video/') === 0) {
    const v = (D.videos || []).find((x) => x.id === r.slice(7));
    meta.image = ORIGIN + ogImage(v ? v.id : 'site', v && v.poster);
    body = '';
  } else if (r === '/') {
    meta.image = ORIGIN + ogImage('site', D.stories[0] && D.stories[0].photo && D.stories[0].photo.src);
    body = listBody(D.site.name + ' — ' + D.site.edition, D.site.tagline, (D.stories || []).slice(0, 20));
  } else if (r === '/world') {
    const WORLD_RE = /(غزة|السودان|ليبيا|سوريا|لبنان|اليمن|فلسطين|إسرائيل|أمريكا|واشنطن|ترامب|أوروبا|الأوروبي|الصين|روسيا|إيران|تركيا|السعودية|الإمارات|قطر|الكويت|العراق|الأردن|الأمم المتحدة|مجلس الأمن|البحر الأحمر|الخارجية|قمة العشرين|دبلوماس|طهران|بريطانيا|فرنسا|ألمانيا|الهند|اليابان|أفريقيا|كوستا|دورال)/;
    const items = (D.stories || []).filter((s) => WORLD_RE.test(s.title));
    meta.image = ORIGIN + ogImage('site', D.stories[0] && D.stories[0].photo && D.stories[0].photo.src);
    body = listBody('أخبار العالم', 'ما يجري خارج مصر، وما تشارك فيه مصر في الخارج: القمم والمباحثات والملفات الإقليمية.', items.slice(0, 24));
  } else {
    const nav = (D.nav || []).find((x) => x.route === r);
    if (nav) {
      const items = (D.stories || []).filter((s) => s.section === nav.section || s.section === nav.label);
      meta.image = ORIGIN + ogImage('site', D.stories[0] && D.stories[0].photo && D.stories[0].photo.src);
      body = listBody(nav.label, nav.intro, items.length ? items : (D.stories || []).slice(0, 12));
    } else {
      meta.image = ORIGIN + ogImage('site', D.stories[0] && D.stories[0].photo && D.stories[0].photo.src);
    }
  }

  const pre = isStory ? (story && story.photo && story.photo.src)
    : (r === '/' ? (D.stories[0] && D.stories[0].photo && D.stories[0].photo.src) : '');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(meta, pre, r, body, jsonLd));
  written.push({ route: r, lastmod: (story && isoDate(story)) || new Date().toISOString() });
  n++;
}

/* ---------- sitemap + robots ---------- */
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
for (const w of written) {
  const url = ORIGIN + (w.route === '/' ? '/' : w.route + '/');
  sm.push('  <url><loc>' + url + '</loc><lastmod>' + w.lastmod.slice(0, 10) + '</lastmod></url>');
}
sm.push('</urlset>');
fs.writeFileSync(path.join(out, 'sitemap.xml'), sm.join('\n') + '\n');
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + ORIGIN + '/sitemap.xml\n');
console.log('wrote', n, 'pages, sitemap.xml and robots.txt to', out);

/* The browser loads /data.core.js (cards only) and one small chunk per article
   under /data/story/; both are derived from the same dataset the pages were
   built from, so every build refreshes them (see desk/split-data.mjs). */
execFileSync(process.execPath, [path.join(dir, 'desk', 'split-data.mjs'), dir, out], { stdio: 'inherit' });
