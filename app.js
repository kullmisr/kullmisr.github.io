(function () {
  const D = window.MAG_DATA;
  const S = D.stories, P = D.pieces, site = D.site, sections = D.sections;
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sep = '<span class="mag-sep">·</span>';

  function stamp(s) {
    const today = s.source.date.indexOf('8 ديسمبر') === 0;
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
  function lead(s) {
    return '<article class="mag-lead">' +
      (s.photo ? '<figure class="mag-lead__media"><img src="' + esc(s.photo.src) + '" alt="' + esc(s.photo.alt) + '"></figure>' : '') +
      credit(s) +
      '<p class="mag-kicker">أخبار مصر' + sep + esc(s.kicker) + sep + stamp(s) + '</p>' +
      '<h2 class="mag-lead__title">' + esc(s.title) + '</h2>' +
      '<p class="mag-lead__summary">' + esc(s.summary) + '</p>' + foot(s) + '</article>';
  }
  function card(s) {
    const media = s.photo
      ? '<figure class="mag-card__media"><img src="' + esc(s.photo.src) + '" alt="' + esc(s.photo.alt) + '" loading="lazy"></figure>'
      : '<div class="mag-card__band" aria-hidden="true"><span class="mag-card__band-section">' + esc(s.section) + '</span><span class="mag-card__band-line"></span></div>';
    return '<article class="mag-card' + (s.photo ? '' : ' mag-card--type') + '">' + media +
      '<div class="mag-card__body">' + credit(s) + '<p class="mag-kicker">' + esc(s.kicker) + '</p>' +
      '<h3 class="mag-card__title">' + esc(s.title) + '</h3>' +
      '<p class="mag-card__summary">' + esc(s.summary) + '</p>' + foot(s) + '</div></article>';
  }
  function briefList(items) {
    return '<ul class="mag-brief">' + items.map((s) =>
      '<li class="mag-brief__item">' +
      (s.photo ? '<img class="mag-brief__thumb" src="' + esc(s.photo.src) + '" alt="' + esc(s.photo.alt) + '" loading="lazy">' : '') +
      '<div class="mag-brief__text"><p class="mag-kicker">' + esc(s.kicker) + '</p>' +
      '<h3 class="mag-brief__title">' + esc(s.title) + '</h3>' +
      '<p class="mag-meta">' + stamp(s) + sep + esc(s.source.name) + '</p></div></li>').join('') + '</ul>';
  }
  function denseSection(name, items) {
    const first = items[0], rest = items.slice(1);
    return '<section class="mag-sec" data-sec="' + esc(name) + '">' +
      '<div class="mag-sec__bar"><h2 class="mag-sec__name">' + esc(name) + '</h2><a class="mag-sec__more" href="#/sections">المزيد</a></div>' +
      '<article class="mag-sec__lead">' +
      (first.photo ? '<img class="mag-sec__thumb" src="' + esc(first.photo.src) + '" alt="' + esc(first.photo.alt) + '" loading="lazy">' : '') +
      '<div class="mag-sec__leadtext"><h3 class="mag-sec__title">' + esc(first.title) + '</h3>' +
      '<p class="mag-sec__summary">' + esc(first.summary) + '</p>' +
      '<p class="mag-meta">' + stamp(first) + sep + esc(first.source.name) + '</p></div></article>' +
      '<ul class="mag-sec__list">' + rest.map((s) =>
        '<li><h4 class="mag-sec__headline">' + esc(s.title) + '</h4>' +
        '<p class="mag-meta">' + stamp(s) + sep + esc(s.source.name) + '</p></li>').join('') + '</ul></section>';
  }
  function picks(items) {
    return '<section class="mag-picks"><div class="mag-picks__head"><h2 class="mag-picks__title">مختارات المحرر</h2>' +
      '<span class="mag-picks__note">من كل الأبواب</span></div><ol class="mag-picks__list">' +
      items.map((s, i) => '<li><span class="mag-picks__num">' + (i + 1) + '</span><div class="mag-picks__body">' +
        '<h3 class="mag-picks__headline">' + esc(s.title) + '</h3>' +
        '<p class="mag-meta">' + esc(s.section) + sep + stamp(s) + sep + esc(s.source.name) + '</p></div></li>').join('') +
      '</ol></section>';
  }
  function exclusiveBand() {
    return '<section class="mag-band"><div class="mag-band__head"><span class="mag-chip">حصري</span>' +
      '<h2 class="mag-band__title">كتابة المجلة</h2></div>' +
      '<p class="mag-band__intro">ثلاثة مقالات كتبتها هيئة التحرير، لا ناقلًا عن أحد ولا ملخصًا لخبر. الرأي هنا لنا، والوقائع من المصادر المذكورة في كل مادة.</p>' +
      '<ul class="mag-band__list">' + P.map((p) => '<li><h3>' + esc(p.title) + '</h3><p>' + esc(p.standfirst) + '</p></li>').join('') + '</ul>' +
      '<a class="file-button is-compact mag-band__cta" href="#/exclusive">اقرأ المقالات الثلاثة</a></section>';
  }
  function ticker() {
    const items = S.slice(0, 5).map((s) => '<li>' + sep + esc(s.title) + '</li>').join('');
    return '<div class="mag-ticker" role="region" aria-label="أهم العناوين">' +
      '<span class="mag-ticker__label"><span class="mag-pulse" aria-hidden="true"></span>عاجل</span>' +
      '<div class="mag-ticker__window"><div class="mag-ticker__track">' +
      '<ul class="mag-ticker__list">' + items + '</ul><ul class="mag-ticker__list" aria-hidden="true">' + items + '</ul>' +
      '</div></div></div>';
  }
  function masthead() {
    return '<header class="mag-masthead"><div class="mag-masthead__row"><div>' +
      '<p class="mag-brand">' + esc(site.name) + '</p><p class="mag-tagline">' + esc(site.tagline) + '</p></div>' +
      '<span class="mag-badge">العدد الأول</span></div><div class="mag-masthead__rule"></div>' +
      '<div class="mag-masthead__meta"><span>' + esc(site.edition) + '</span>' + sep +
      '<span>' + esc(site.place) + '</span>' + sep + '<span>' + esc(site.updated) + '</span></div></header>';
  }
  const TABS = [['/', 'الرئيسية'], ['/news', 'أخبار'], ['/sections', 'أبواب'], ['/exclusive', 'حصري'], ['/about', 'عن المجلة']];
  function tabs(route) {
    return '<nav class="mag-tabs" aria-label="أقسام المجلة">' + TABS.map(([to, label]) =>
      '<a href="#' + to + '"' + (route === to ? ' aria-current="page"' : '') + '>' + label + '</a>').join('') + '</nav>';
  }
  function pagehead(title, intro) {
    return '<div class="mag-pagehead"><h2 class="mag-pagehead__title">' + esc(title) + '</h2>' +
      '<p class="mag-pagehead__intro">' + esc(intro) + '</p></div>';
  }
  function home() {
    const pickIds = ['fuel', 'festival', 'bacteria', 'pyramid', 'sign'];
    const picksItems = pickIds.map((id) => S.find((s) => s.id === id)).filter(Boolean);
    return '<div class="mag-stack">' + ticker() + lead(S[0]) +
      '<section class="mag-block"><div class="mag-block__head"><h2 class="mag-block__title">أهم الأخبار</h2>' +
      '<a class="mag-more" href="#/news">كل الأخبار</a></div>' +
      briefList(S.filter((s) => s.section === 'أخبار').slice(1)) + '</section>' +
      denseSection('مجتمع', S.filter((s) => s.section === 'مجتمع')) + exclusiveBand() +
      denseSection('ثقافة', S.filter((s) => s.section === 'ثقافة')) + picks(picksItems) +
      denseSection('علوم', S.filter((s) => s.section === 'علوم')) +
      denseSection('دين', S.filter((s) => s.section === 'دين')) + '</div>';
  }
  function news() {
    return '<div class="mag-stack">' + pagehead('أخبار مصر والأحداث', 'ما جرى في مصر اليوم. كل مادة مكتوبة بأسلوب المجلة، والمصدر مذكور ومفتوح لك في نهاية كل خبر.') +
      '<div class="mag-grid">' + S.filter((s) => s.section === 'أخبار').map(card).join('') + '</div></div>';
  }
  function sectionsPage() {
    return '<div class="mag-stack">' + pagehead('أبواب المجلة', 'مجتمع وثقافة وعلوم ودين: ما لا تدخله النشرة العاجلة، لكنه يشكّل اليوم المصري.') +
      sections.filter((s) => s !== 'أخبار').map((name) => denseSection(name, S.filter((s) => s.section === name))).join('') + '</div>';
  }
  function exclusivePage() {
    return '<div class="mag-stack">' + pagehead('حصري', 'كتابة أصلية للمجلة. لا نعيد نشر مقال غيرنا كاملًا، ولا نبدّل كلمات مقال ونسمّيه لنا.') +
      P.map((p) => '<article class="mag-piece"><span class="mag-chip">حصري</span>' +
        '<h2 class="mag-piece__title">' + esc(p.title) + '</h2>' +
        '<p class="mag-piece__standfirst">' + esc(p.standfirst) + '</p>' +
        '<p class="mag-byline">بقلم هيئة تحرير ' + esc(site.name) + '</p>' +
        '<div class="mag-piece__body">' + p.body.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div></article>').join('') + '</div>';
  }
  function aboutPage() {
    const photos = S.filter((s) => s.photo).length;
    return '<div class="mag-stack">' +
      pagehead('عن ' + site.name, 'مجلة عربية للأخبار والأحداث في مصر، وجنبها أبواب مجتمع وثقافة وعلوم ودين. المشربية اسم المجلة: الشبك الخشبي القديم الذي يطل على الشارع، ونحن نريد أن نكون نافذة على مصر لا حائطًا أمامها. هذه نسخة أولى تعمل، لا تصميم على ورق.') +
      '<div class="mag-about"><div class="mag-facts">' +
      '<div><span>مواد اليوم</span><strong>' + S.length + '</strong></div>' +
      '<div><span>مقالات حصرية</span><strong>' + P.length + '</strong></div>' +
      '<div><span>مصادر</span><strong>' + D.sourceList.length + '</strong></div>' +
      '<div><span>صور منشورة</span><strong>' + photos + '</strong></div></div>' +
      '<h3 class="mag-about__head">كيف تُكتب المواد</h3>' +
      '<p>نقرأ الخبر في مصدره، ثم نكتبه بكلماتنا ونضيف ما يهم القارئ المصري: ماذا يعني، ومن يتأثر به، وما لم يقله البيان. لا ننشر مقالًا كاملًا لأحد، ولا نبدّل كلمات قليلة ونسمّي النص لنا. اسم المصدر وتاريخه ولينك المادة الأصلي في نهاية كل خبر.</p>' +
      '<h3 class="mag-about__head">ما هو حي وما هو مؤقت</h3><ul class="mag-list">' +
      '<li>حي: ' + S.length + ' مادة من أخبار 1 إلى 8 ديسمبر 2026، وكل لينك مصدر يعمل.</li>' +
      '<li>حي: ' + photos + ' صورة برخص مفتوحة ومصدر مذكور تحت كل صورة، و' + P.length + ' مقالات حصرية مكتوبة للمجلة.</li>' +
      '<li>مؤقت: البحث داخل المجلة، والإشعارات، وحفظ المواد للقراءة لاحقًا.</li>' +
      '<li>مؤقت: التحديث اليومي التلقائي؛ هذه النسخة تُحدَّث يدويًا.</li></ul>' +
      '<h3 class="mag-about__head">المصادر</h3><ul class="mag-list mag-list--tight">' +
      D.sourceList.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' +
      '<h3 class="mag-about__head">الصور</h3><ul class="mag-list mag-list--tight">' +
      D.photoCredits.map((c) => '<li><strong>' + esc(c.label) + ':</strong> ' + esc(c.credit) + '</li>').join('') + '</ul>' +
      '<p class="mag-note">الصور المعلّمة بأنها أرشيفية ليست صورة الحدث نفسه، وتُستخدم للتوضيح مع ذكر المصدر. صور الوكالات الرسمية تُستخدم فقط حين تتيحها الجهة للنشر.</p>' +
      '</div></div>';
  }
  function footer() {
    return '<footer class="mag-footer"><div class="mag-footer__row"><span class="mag-brand mag-brand--sm">' + esc(site.name) +
      '</span><span>' + esc(site.edition) + '</span></div>' +
      '<p>أخبار مصر والأحداث، ومجتمع وثقافة وعلوم ودين. المواد مكتوبة بأسلوب المجلة والمصادر مذكورة، والمقالات الحصرية بقلم هيئة التحرير.</p>' +
      '<p class="mag-note">العدد الأول للعرض، يُحدَّث يدويًا. لا شيء يُرسل من هذه الصفحة.</p></footer>';
  }
  function route() {
    const h = (location.hash || '#/').replace(/^#/, '');
    return h === '' ? '/' : h;
  }
  function render() {
    const r = route();
    const pages = { '/': home, '/news': news, '/sections': sectionsPage, '/exclusive': exclusivePage, '/about': aboutPage };
    const view = (pages[r] || home)();
    document.getElementById('app').innerHTML = masthead() + tabs(r) + view + footer();
    document.title = (r === '/' ? 'المشربية — مجلة مصر' : TABS.filter((t) => t[0] === r).map((t) => t[1])[0] + ' — المشربية');
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
