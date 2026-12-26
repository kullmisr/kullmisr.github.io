/* Page metadata rules, shared by the browser and by the static page builder. */
(function () {
  var ORIGIN = 'https://kullmisr.pages.dev';
  var SITE = 'كل مصر';
  var HOME_DESC = 'مجلة مصرية يومية: أخبار مصر والأحداث، ثم مجتمع وثقافة وعلوم ودين، ومقالات حصرية بقلم هيئة التحرير.';

  function norm(p) {
    var s = String(p == null ? '/' : p);
    s = s.split('?')[0].split('#')[0];
    try { s = decodeURIComponent(s); } catch (e) { /* keep raw */ }
    s = s.replace(/\/+$/, '');
    return s || '/';
  }

  function canon(route) {
    var r = norm(route);
    return ORIGIN + (r === '/' ? '/' : r + '/');
  }

  function clip(t, n) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (t.length <= n) return t;
    var cut = t.slice(0, n);
    var i = cut.lastIndexOf(' ');
    cut = i > n * 0.6 ? cut.slice(0, i) : cut;
    return cut.replace(/[،.:;]$/, '') + '…';
  }

  function abs(src) {
    if (!src) return ORIGIN + '/icon-512.png';
    if (/^https?:\/\//.test(src)) return src;
    return ORIGIN + '/' + String(src).replace(/^\.?\//, '');
  }

  function pageMeta(route, D) {
    var r = norm(route);
    var nav = (D && D.nav) || [];
    var S = (D && D.stories) || [];
    var V = (D && D.videos) || [];
    var fallback = abs(V[0] && V[0].poster);
    function firstPhoto(list) {
      var x = list.filter(function (s) { return s && s.photo && s.photo.src; })[0];
      return x ? abs(x.photo.src) : fallback;
    }

    if (r === '/') return { title: SITE + ' — مجلة مصر', desc: HOME_DESC, image: firstPhoto(S), url: canon('/'), type: 'website' };

    if (r.indexOf('/story/') === 0) {
      var s = S.filter(function (x) { return x.id === r.slice(7); })[0];
      if (s) return { title: s.title + ' — ' + SITE, desc: clip(s.summary, 190), image: s.photo ? abs(s.photo.src) : fallback, url: canon(r), type: 'article' };
    }

    if (r.indexOf('/video/') === 0) {
      var v = V.filter(function (x) { return x.id === r.slice(7); })[0];
      if (v) return { title: v.title + ' — ' + SITE, desc: clip(v.dek, 190), image: abs(v.poster), url: canon(r), type: 'video.other' };
    }

    var sec = nav.filter(function (x) { return norm(x.route) === r; })[0];
    if (sec) {
      var items = S.filter(function (s) { return s.section === sec.key; });
      var img = sec.route === '/video' && V[0] ? abs(V[0].poster) : firstPhoto(items.length ? items : S);
      return { title: sec.label + ' — ' + SITE, desc: clip(sec.intro, 190), image: img, url: canon(r), type: 'website' };
    }

    if (r === '/world') return { title: 'أخبار العالم — ' + SITE, desc: 'ما يجري خارج مصر، وما يخصّ مصر في الخارج: سياستنا الخارجية والملفات الساخنة في المنطقة والعالم.', image: firstPhoto(S), url: canon('/world'), type: 'website' };
    if (r === '/exclusive') return { title: 'حصري — ' + SITE, desc: 'مقالات بقلم هيئة تحرير «كل مصر»: رأينا في ما نشرناه، لا نقلًا عن أحد.', image: firstPhoto(S), url: canon(r), type: 'website' };
    if (r === '/files') return { title: 'ملفات — ' + SITE, desc: 'ملفات «كل مصر»: القصة الواحدة في عدة مواد، مرتبة كملف واحد.', image: firstPhoto(S), url: canon(r), type: 'website' };
    if (r === '/about') return { title: 'عن ' + SITE, desc: '«كل مصر»: نافذة على مصر لا حائطًا أمامها. من نحن، وكيف تُكتب المواد، وما هو حي وما هو مؤقت.', image: firstPhoto(S), url: canon(r), type: 'website' };

    return { title: SITE + ' — مجلة مصر', desc: HOME_DESC, image: firstPhoto(S), url: canon('/'), type: 'website' };
  }

  var api = { ORIGIN: ORIGIN, SITE: SITE, HOME_DESC: HOME_DESC, norm: norm, canon: canon, clip: clip, abs: abs, pageMeta: pageMeta };
  if (typeof window !== 'undefined') window.MAG_META = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
