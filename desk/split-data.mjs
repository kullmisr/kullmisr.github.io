/* Split the built dataset into a small first-load file and per-section chunks.
 *
 * Run after build.mjs, on the directory that build wrote:
 *     node desk/split-data.mjs /tmp/out
 *
 * - data.core.js  : everything the first screen needs — site, weather, pieces,
 *                   videos, and every story reduced to its card fields. Article
 *                   text (body + refs) is the bulk of the old data.js and is
 *                   not needed to draw a card, a section list or a search hit.
 * - data/story/<id>.js : the words of one article (body + refs), fetched only
 *                   when that article is opened. app.js merges it into its
 *                   story list before it draws the article, and a story page
 *                   that ships from the build keeps its own text if the fetch
 *                   never lands.
 *
 * data.js itself stays the build's source of truth; browsers no longer load it.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const src = process.argv[2];
const root = process.argv[3] || src;
if (!src) { console.error('usage: node desk/split-data.mjs <src-dir-with-data.js> [out-dir]'); process.exit(1); }

global.window = {};
require(path.join(src, 'data.js'));
const D = global.window.MAG_DATA;

const CARD_DROP = new Set(['body', 'refs']);
const card = (s) => {
  const o = {};
  for (const k of Object.keys(s)) if (!CARD_DROP.has(k)) o[k] = s[k];
  return o;
};

const files = {};
let chunkBytes = 0, chunkCount = 0;

for (const story of D.stories) {
  const body = 'window.MAG_MORE=window.MAG_MORE||{};window.MAG_MORE[' + JSON.stringify(story.id) + ']=[' + JSON.stringify(story) + '];\n';
  const file = path.join(root, 'data', 'story', story.id + '.js');
  files[file] = body;
  chunkBytes += zlib.gzipSync(body, { level: 9 }).length;
  chunkCount++;
}

const core = { ...D, storyBase: '/data/story/', stories: D.stories.map(card) };
files[path.join(root, 'data.core.js')] = 'window.MAG_DATA=' + JSON.stringify(core) + ';\n';

fs.mkdirSync(path.join(root, 'data', 'story'), { recursive: true });
for (const [p, body] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body);
}
const coreBody = files[path.join(root, 'data.core.js')];
const coreBytes = zlib.gzipSync(coreBody, { level: 9 }).length;

const fullSrc = fs.readFileSync(path.join(src, 'data.js'), 'utf8');
console.log(JSON.stringify({
  stories: D.stories.length,
  before: { raw: Buffer.byteLength(fullSrc), gzip: zlib.gzipSync(fullSrc, { level: 9 }).length },
  after: { coreRaw: Buffer.byteLength(coreBody), coreGzip: coreBytes, storyChunks: chunkCount, storyChunksGzipTotal: chunkBytes, avgStoryChunkGzip: Math.round(chunkBytes / chunkCount) },
}, null, 2));
