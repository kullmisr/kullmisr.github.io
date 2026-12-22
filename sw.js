/* كل مصر — service worker.
   الشِل (CSS، JS، الخطوط، الأيقونات) بيتخزن على الجهاز، والأخبار (data.js)
   بتيجي من الشبكة الأول عشان ما تتأخرش؛ ولو النت قطع بتتقرأ من الكاش. */
const V = 'km-2026-12-22c';
const SHELL_CACHE = V + '-shell';
const PAGE_CACHE = V + '-pages';
const SHELL = [
  '/', '/app.js', '/meta.js', '/manifest.webmanifest',
  '/favicon.svg', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png',
  '/f-amiri-700-arabic-v2.woff2', '/f-amiri-700-latin-v2.woff2',
  '/f-ibm-plex-sans-arabic-400-arabic-v2.woff2', '/f-ibm-plex-sans-arabic-400-latin-v2.woff2',
  '/f-ibm-plex-sans-arabic-600-arabic-v2.woff2', '/f-ibm-plex-sans-arabic-600-latin-v2.woff2'
];
const MAX_PAGES = 40;
const MAX_IMAGES = 80;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL_CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () { return null; });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== SHELL_CACHE && k !== PAGE_CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function timedFetch(req, ms) {
  if (!ms) return fetch(req);
  return new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error('timeout')); }, ms);
    fetch(req).then(function (r) { clearTimeout(t); resolve(r); },
      function (err) { clearTimeout(t); reject(err); });
  });
}

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= max) return null;
      return Promise.all(keys.slice(0, keys.length - max).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () { return null; });
}

/* الأخبار: الشبكة الأول، والكاش بديل لو النت بطيء أو مقطوع */
function freshFirst(req, ms) {
  return caches.open(PAGE_CACHE).then(function (c) {
    return timedFetch(req, ms).then(function (res) {
      if (res && res.ok) c.put(req, res.clone());
      return res;
    }).catch(function () {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return caches.match('/data.core.js', { ignoreSearch: true }).then(function (core) {
          return core || caches.match('/data.js', { ignoreSearch: true });
        });
      });
    });
  });
}

/* الصفحات: الكاش فورًا (فتح فوري) + تحديث في الخلفية */
function pageFirst(req) {
  return caches.open(PAGE_CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          c.put(req, res.clone()).then(function () { return trim(PAGE_CACHE, MAX_PAGES); });
        }
        return res;
      }).catch(function () { return null; });
      if (hit) { net.catch(function () {}); return hit; }
      return net.then(function (res) {
        if (res) return res;
        return caches.match('/', { ignoreSearch: true }).then(function (shell) {
          return shell || new Response('غير متاح بدون إنترنت', {
            status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      });
    });
  });
}

function cacheFirst(req, name, max) {
  return caches.open(name).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) c.put(req, res.clone()).then(function () { return trim(name, max || 200); });
        return res;
      }).catch(function () { return null; });
      if (hit) { net.catch(function () {}); return hit; }
      return net.then(function (res) { return res || Response.error(); });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/data.core.js' || url.pathname === '/data.js') { e.respondWith(freshFirst(req, 4000)); return; }
  if (req.mode === 'navigate') { e.respondWith(pageFirst(req)); return; }
  if (/\.(css|js|woff2|png|svg|ico)$/.test(url.pathname)) { e.respondWith(cacheFirst(req, SHELL_CACHE, 60)); return; }
  if (url.pathname.indexOf('/w/') === 0 || /\.(webp|jpe?g|mp4)$/.test(url.pathname)) { e.respondWith(cacheFirst(req, PAGE_CACHE, MAX_IMAGES)); return; }
});
