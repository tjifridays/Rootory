import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { plainText, toDraft, toDrafts } from '../tools/collect.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// One saved example reply, in the shape that api.php sends. The question is made up.
const REPLY = { response_code: 0, results: [{
  type: 'multiple', difficulty: 'easy', category: 'History',
  question: 'Who%20wrote%20%22The%20Test%22%20in%20caf%C3%A9%20%26quot%3BB%26quot%3B%3F',
  correct_answer: 'O&#039;Test', incorrect_answers: ['A%20%26%20B', '100%25', 'Nobody'],
}] };

test('a reply becomes a draft with the columns of the questions table', () => {
  const [draft] = toDrafts(REPLY, () => 0.5);
  assert.deepEqual(draft, {
    id: 'draft-001', type: 'standard', era: null, region: null,
    prompt: 'Who wrote "The Test" in café "B"?',
    options: ['A & B', '100%', "O'Test", 'Nobody'], answer: 2,
    explanation: '', source_url: '', second_source_url: null,
    credit: 'Open Trivia Database, CC BY-SA 4.0', checked_on: null, is_active: true,
  });
  const table = read('supabase/schema.sql').match(/create table public\.questions \(([\s\S]*?)\n\);/)[1];
  const columns = [...table.matchAll(/^ {2}(\w+) +(?:text|integer|date|boolean)/gm)].map(([, name]) => name);
  assert.deepEqual(Object.keys(draft), columns);
});

test('the right answer is found wherever it lands', () => {
  for (const [random, place] of [[0, 0], [0.3, 1], [0.6, 2], [0.99, 3]]) {
    const { options, answer } = toDraft(REPLY.results[0], 1, () => random);
    assert.equal(answer, place);
    assert.equal(options[answer], "O'Test");
    assert.equal(options.length, 4);
  }
});

test('codes become text once only, and an unknown one stays', () => {
  assert.equal(plainText('&amp;lt;b&amp;gt;'), '&lt;b&gt;');
  assert.equal(plainText('&#x41;&unknown;&#99999999;'), 'A&unknown;&#99999999;');
});

test('a refused or strange reply stops with a clear message', () => {
  assert.throws(() => toDrafts({ response_code: 5, results: [] }), /every 5 seconds/);
  for (const reply of [null, {}, { response_code: 0 }]) assert.throws(() => toDrafts(reply), /not a list/);
});

test('the game never mentions tools/, and drafts/ stays out of the repository', () => {
  const files = readdirSync(new URL('js/', root)).map((name) => `js/${name}`);
  for (const file of ['index.html', ...files]) assert.ok(!read(file).includes('tools/'), file);
  assert.match(read('.gitignore'), /^drafts\/\r?$/m);
});
