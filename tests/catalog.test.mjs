/** Source consistency checks: labels, catalog flags and release version. No browser or game execution. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const labels = JSON.parse(read('src/labels.json'));
const commands = JSON.parse(read('src/commands.json'));
const app = read('src/app.js');
const template = read('src/template.html');
let checks = 0;

// 1. Both interface languages define exactly the same keys, all non-empty.
const en = Object.keys(labels.en).sort(), fr = Object.keys(labels.fr).sort();
assert.deepEqual(fr, en, 'EN/FR label keys differ');
for (const lang of ['en', 'fr']) for (const [key, value] of Object.entries(labels[lang])) assert.ok(typeof value === 'string' && value.trim(), `${lang}.${key} empty`);
checks++;

// 2. Every statically referenced key exists, and no key is dead.
const literal = [...app.matchAll(/tr\('([A-Za-z0-9]+)'\)/g), ...template.matchAll(/data-i(?:-title)?="([A-Za-z0-9]+)"/g)].map(m => m[1]);
for (const key of literal) assert.ok(key in labels.en, `label used but undefined: ${key}`);
// Keys built dynamically in app.js (tr(id), tr('bound'+mode), ternaries, copy states).
const dynamic = ['start', 'secret', 'all', 'pinned', 'builder', 'bound80', 'bound90', 'bound95', 'langStatus', 'langFR',
  'pin', 'unpin', 'copy', 'copied', 'copying', 'prideOn', 'prideOff', 'approximate', 'review', 'community', 'official'];
for (const key of dynamic) assert.ok(key in labels.en, `dynamic label missing: ${key}`);
const used = new Set([...literal, ...dynamic]);
assert.deepEqual(en.filter(key => !used.has(key)), [], 'unused labels (remove them or add to the dynamic list)');
checks++;

// 3. The hard-coded daily routine order matches the catalog's daily flags.
const dailyOrder = JSON.parse(app.match(/const dailyOrder = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
assert.deepEqual([...dailyOrder].sort(), commands.filter(c => c.daily).map(c => c.id).sort(), 'dailyOrder and daily flags differ');
checks++;

// 4. Catalog categories are all known to the UI, and every UI category has commands.
const uiCats = [...app.matchAll(/\['([a-z]+)','[^']+','[^']+'\]/g)].map(m => m[1]);
assert.deepEqual([...new Set(commands.map(c => c.cat))].sort(), [...uiCats].sort(), 'catalog/UI categories differ');
checks++;

// 5. Status values are limited to the badge vocabulary.
for (const c of commands) assert.ok(['official', 'community', 'approximate'].includes(c.status), `${c.id}: unknown status ${c.status}`);
checks++;

// 6. The version is single-sourced from CHANGELOG.md; sources only carry the build marker.
const version = read('CHANGELOG.md').match(/^## \[?(\d+\.\d+\.\d+)\]?/m)?.[1];
assert.ok(version, 'CHANGELOG.md release heading missing');
for (const file of ['src/template.html', 'src/labels.json', 'src/analytics.js', 'src/app.js', 'src/engine.js', 'src/style.css'])
  assert.ok(!/\bv?\d+\.\d+\.\d+\b/.test(read(file).replace(/https?:\/\/\S+/g, '').replace(/\d+\.\d+\.\d+\.\d+/g, '')), `${file}: hard-coded version; use @@VERSION@@`);
const html = read('index.html');
assert.ok(html.includes(`class="version">v${version}<`), `index.html is stale: rebuild for v${version}`);
assert.ok(html.includes(`version:'${version}'`), 'analytics version not injected');
checks++;

console.log(JSON.stringify({result: 'PASS', checks, labels: en.length, commands: commands.length, version}, null, 2));
