import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const seed = read('supabase/seed.sql');

// One "insert into" statement of seed.sql.
const section = (table) => seed.match(new RegExp(`^insert into public\\.${table} [\\s\\S]*?^on conflict`, 'm'))[0];
const unquote = (text) => text.replaceAll("''", "'");

const animals = [...section('animals').matchAll(/\('[^']+', \d+, '((?:[^']|'')+)', '([^']+)',\s*'((?:[^']|'')+)'/g)]
  .map(([, name, emoji, legend]) => ({ name: unquote(name), emoji, legend: unquote(legend) }));
const eras = [...section('eras').matchAll(/^\s*\(\d+, '((?:[^']|'')+)'/gm)].map(([, name]) => unquote(name));
const questions = section('questions');
const prompts = [...questions.matchAll(/^\('[^']+', '[^']+', (?:\d+|null), '[^']+',\s*'((?:[^']|'')+)'/gm)]
  .map(([, prompt]) => unquote(prompt));

const looks = [...section('guardian_looks').matchAll(/\('\w+', \d+, '([^']+)', \d+\)/g)].map(([, name]) => name);

const stories = [...section('story_pieces').matchAll(/^\(\d+, '((?:[^']|'')+)',\s*'((?:[^']|'')+)'/gm)]
  .map(([, title, body]) => ({ title: unquote(title), body: unquote(body) }));

const files = ['index.html', 'style.css', ...readdirSync(new URL('js/', root), { recursive: true })
  .filter((name) => name.endsWith('.js')).map((name) => `js/${name.replaceAll('\\', '/')}`)];

// Finds a name only as whole text in quotes or between HTML tags, so ordinary words pass.
function hasWholeText(code, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(["'\`])${escaped}\\1|>\\s*${escaped}\\s*<`, 'i').test(code);
}

test('the check reads all the content in seed.sql', () => {
  assert.equal(animals.length, section('animals').match(/\('/g).length);
  assert.equal(eras.length, section('eras').match(/^\s*\(\d/gm).length);
  assert.equal(prompts.length, questions.match(/^\('/gm).length);
  assert.equal(stories.length, section('story_pieces').match(/^\(\d/gm).length);
  assert.equal(looks.length, section('guardian_looks').match(/\('/g).length);
  assert.ok(looks.length && animals.length && eras.length && prompts.length && stories.length);
  assert.ok(files.includes('js/app.js'));
});

test('the check finds a hardcoded name', () => {
  assert.ok(hasWholeText(`const name = '${animals[0].name}';`, animals[0].name));
  assert.ok(hasWholeText(`<p>${eras[0]}</p>`, eras[0]));
  assert.ok(!hasWholeText(`// ${animals[0].name}s are ordinary words`, animals[0].name));
});

for (const file of files) {
  test(`${file} holds no game content`, () => {
    const code = read(file);
    const plain = code.replaceAll("\\'", "'");
    for (const { name, emoji, legend } of animals) {
      assert.ok(!hasWholeText(code, name), `Animal: ${name}`);
      assert.ok(!code.includes(emoji), `Emoji: ${emoji}`);
      assert.ok(!plain.includes(legend), `Legend: ${legend}`);
    }
    for (const name of eras) assert.ok(!hasWholeText(code, name), `Era: ${name}`);
    for (const name of looks) assert.ok(!hasWholeText(code, name), `Look: ${name}`);
    for (const { title, body } of stories) {
      assert.ok(!hasWholeText(code, title), `Story: ${title}`);
      assert.ok(!plain.includes(body), `Story: ${body}`);
    }
    for (const prompt of prompts) assert.ok(!plain.includes(prompt), `Question: ${prompt}`);
  });
}
