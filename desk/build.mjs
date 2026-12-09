import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const dir = process.env.SITE_DIR || '/tmp/am';
const out = process.argv[3] || dir;
const require = createRequire(import.meta.url);

global.window = {};
require(path.join(dir, 'data.js'));
const D = global.window.MAG_DATA;
const M = require(path.join(dir, 'meta.js'));

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function page(meta) {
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
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<div id="app" class="mag-page"></div>
<noscript><div style="padding:20px;font-family:system-ui,sans-serif;direction:rtl"><p>هذه الصفحة تحتاج جافاسكريبت لعرضها. المحتوى متاح أيضًا في <a href="/">الصفحة الرئيسية</a>.</p></div></noscript>
<script src="/data.js"></script>
<script src="/meta.js"></script>
<script src="/app.js"></script>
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
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(meta));
  n++;
}
console.log('wrote', n, 'pages to', out);
