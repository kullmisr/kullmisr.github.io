import fs from 'fs';

const dir = '/tmp/am';

let data = fs.readFileSync(dir + '/data.js', 'utf8');
const block = fs.readFileSync(dir + '/desk/stories-2026-12-09.js', 'utf8');

if (data.includes("id: 'sis-academy'")) {
  console.log('stories already applied');
} else {
  const marker = 'const stories = [';
  const i = data.indexOf(marker);
  if (i < 0) throw new Error('stories marker not found');
  data = data.slice(0, i + marker.length) + '\n' + block + data.slice(i + marker.length);
  console.log('inserted 7 stories');
}

const ed = /edition: '[^']*'/.exec(data);
if (!ed) throw new Error('edition not found');
data = data.replace(/edition: '[^']*'/, "edition: 'الأربعاء 9 ديسمبر 2026'");
data = data.replace(/updated: '[^']*'/, "updated: 'آخر تحديث: 6:55 مساءً'");
fs.writeFileSync(dir + '/data.js', data);
console.log('site edition/updated set');

// stamp(): make "today" follow site.edition instead of a hardcoded date
let app = fs.readFileSync(dir + '/app.js', 'utf8');
if (!app.includes('const edTag =')) {
  const oldStamp = "  function stamp(s) {\n    const today = s.source.date.indexOf('8 ديسمبر') === 0;";
  if (!app.includes(oldStamp)) throw new Error('stamp() shape not found');
  app = app.replace(oldStamp,
    "  function stamp(s) {\n    const edTag = (site.edition || '').replace(/\\s*\\d{4}\\s*$/, '').split(/\\s+/).slice(-2).join(' ');\n    const today = !!edTag && s.source.date.indexOf(edTag) === 0;");
  fs.writeFileSync(dir + '/app.js', app);
  console.log('patched stamp()');
} else {
  console.log('stamp() already patched');
}
