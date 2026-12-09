import fs from 'fs';

const dir = '/tmp/km';
let data = fs.readFileSync(dir + '/data.js', 'utf8');
const block = fs.readFileSync(dir + '/desk/stories-2026-12-09.js', 'utf8');

const missing = ['sis-academy', 'cabinet-golden-license', 'dollar-fed', 'weather-peak', 'league-round10', 'mnf-quesna-crash', 'mnf-weather-day']
  .filter((id) => !data.includes(`"id": "${id}"`) && !data.includes(`id: '${id}'`));
if (missing.length === 0) {
  console.log('already applied');
} else {
  const marker = 'const stories = [';
  const i = data.indexOf(marker);
  if (i < 0) throw new Error('stories marker not found');
  data = data.slice(0, i + marker.length) + '\n' + block + data.slice(i + marker.length);
  fs.writeFileSync(dir + '/data.js', data);
  console.log('inserted', missing.length, 'stories:', missing.join(', '));
}

data = data.replace(/edition: '[^']*'/, "edition: 'الأربعاء 9 ديسمبر 2026'");
data = data.replace(/updated: '[^']*'/, "updated: 'آخر تحديث: 6:45 مساءً'");
fs.writeFileSync(dir + '/data.js', data);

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
