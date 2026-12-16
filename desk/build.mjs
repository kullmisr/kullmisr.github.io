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

function page(meta, pre, route) {
  const t = esc(meta.title), d = esc(meta.desc), u = esc(meta.url), img = esc(meta.image);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="theme-color" content="#17140f">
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
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/f-amiri-700-arabic.woff2" as="font" type="font/woff2" crossorigin>
${heroPreload(pre)}
<link rel="preload" href="/f-ibm-plex-sans-arabic-400-arabic.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
${/^\/live/.test(route || '') ? '<link rel="stylesheet" href="/live.css">\n' : ''}</head>
<body>
<div id="app" class="mag-page"></div>
<noscript><div style="padding:20px;font-family:system-ui,sans-serif;direction:rtl"><p>هذه الصفحة تحتاج جافاسكريبت لعرضها. المحتوى متاح أيضًا في <a href="/">الصفحة الرئيسية</a>.</p></div></noscript>
<script defer src="/data.js"></script>
<script defer src="/meta.js"></script>
<script defer src="/app.js"></script>
</body>
</html>
`;
}

const routes = ['/', '/exclusive', '/files', '/about'];
for (const n of D.nav || []) routes.push(n.route);
for (const s of D.stories || []) routes.push('/story/' + s.id);
for (const v of D.videos || []) routes.push('/video/' + v.id);

let n = 0;
for (const r of routes) {
  const meta = M.pageMeta(r, D);
  const rel = r === '/' ? 'index.html' : r.replace(/^\//, '') + '/index.html';
  const file = path.join(out, rel);
  const pre = r === '/' ? (D.stories && D.stories[0] && D.stories[0].photo && D.stories[0].photo.src)
    : (/^\/story\//.test(r) ? (() => { const st = (D.stories || []).find((x) => x.id === r.slice(7)); return st && st.photo && st.photo.src; })() : '');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(meta, pre, r));
  n++;
}
console.log('wrote', n, 'pages to', out);
