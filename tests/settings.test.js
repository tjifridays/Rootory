import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { CREDITS_URL } from '../js/config.js';
import { resetText, wideTreeDrawing } from '../js/view.js';
import { fakeBackend, makeGame, makeSave } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const RESET_ERROR = 'That did not work. Nothing was changed on this screen. Try again.';
const RESET = 'Reset progress';
const DELETE = 'Delete my progress';

async function open(replies) {
  const page = openFakePage();
  const backend = fakeBackend(replies);
  await run(page, () => backend);
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const has = (text) => assert.ok(page.text().includes(text), text);
  const lacks = (text) => assert.ok(!page.text().includes(text), text);
  // The row holds its name and a short explanation.
  const row = () => page.screen.all('button').find((node) => node.textContent.startsWith(RESET));
  const openReset = () => { page.press('Settings'); return row().listeners.click(); };
  return { page, backend, popup, has, lacks, row, openReset };
}

const saved = () => makeGame({ height: 12, animals: ['testosaurus', 'fakeling', 'mockingbird'] });

test('the S7 message uses the real numbers, with 1 guardian and with 3', () => {
  assert.equal(resetText(makeSave({ height: 0 })), 'Your 0 m tree and 1 guardian will be deleted.');
  assert.equal(resetText(makeSave({ height: 12, animals: ['a', 'b', 'c'] })),
    'Your 12 m tree and 3 guardians will be deleted.');
});

test('Settings opens from S1, and Back returns there', async () => {
  const { page, has, backend } = await open({ load: [saved()] });
  const before = page.text();
  page.press('Settings');
  has('Delete your tree and guardians');
  assert.equal(page.pitch.hidden, true);
  page.press('Back');
  assert.equal(page.text(), before);
  assert.equal(page.pitch.hidden, false);
  assert.equal(document.activeElement, page.button('Settings'));
  assert.deepEqual(backend.calls, [['load']]);
});

test('without a saved game, Reset is disabled and says why', async () => {
  const { page, has, row } = await open({ load: [() => null] });
  page.press('Settings');
  has('There is no saved game to delete');
  assert.equal(row().disabled, true);
  page.press('Back');
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('without a connection, Settings never says that there is no saved game', async () => {
  const { page, has, lacks, row } = await open({ load: [new Error('offline')] });
  page.press('Settings');
  has('Rootory cannot be reached right now. Your progress is safe.');
  lacks('There is no saved game');
  assert.equal(row().disabled, true);
  page.press('Back');
  assert.deepEqual(page.buttons(), ['Settings', 'Try again']);
});

test('Back returns to a Start error', async () => {
  const { page } = await open({ load: [() => null], start: [new Error('offline')] });
  await page.press('Start');
  const before = page.text();
  page.press('Settings');
  page.press('Back');
  assert.equal(page.text(), before);
});

test('Back returns to the same question in the same order, and keys do nothing in Settings', async () => {
  const { page, backend } = await open({ load: [saved()] });
  page.press('Continue');
  const before = page.buttons();
  for (let visit = 0; visit < 20; visit += 1) {
    page.press('Settings');
    page.key('1');
    page.press('Back');
    assert.deepEqual(page.buttons(), before);
  }
  assert.deepEqual(backend.calls, [['load']]);
});

test('Back returns to the same answer', async () => {
  const result = { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null, unlocks: [] };
  const { page } = await open({ load: [saved()], answer: [{ ...saved(), result }] });
  page.press('Continue');
  await page.press('Option C');
  const before = page.text();
  page.press('Settings');
  page.press('Back');
  assert.equal(page.text(), before);
});

test('Settings cannot be opened while Start or an answer is on its way', async () => {
  const replies = {};
  const wait = (name) => () => new Promise((done) => { replies[name] = done; });
  const { page } = await open({ load: [() => null], start: [wait('start')], answer: [wait('answer')] });
  const started = page.press('Start');
  assert.equal(page.button('Settings').disabled, true);
  replies.start(saved());
  await started;
  page.press('Skip to your guardian');
  page.press('Answer your first question');
  const answered = page.press('Option A');
  assert.equal(page.button('Settings').disabled, true);
  replies.answer({ ...saved(), result: null });
  await answered;
  assert.ok(!page.button('Settings').disabled);
});

test('S7 has Delete above Cancel, with Cancel selected, and covers S6', async () => {
  const { page, popup, openReset } = await open({ load: [saved()] });
  openReset();
  assert.ok(popup().textContent.includes('Your 12 m tree and 3 guardians will be deleted.'));
  assert.ok(popup().textContent.includes('This cannot be undone.'));
  assert.deepEqual(popup().all('button').map((node) => node.textContent), [DELETE, 'Cancel']);
  assert.equal(document.activeElement.textContent, 'Cancel');
  assert.equal(page.screen.children[0].inert, true);
});

test('Cancel changes nothing', async () => {
  const { page, backend, popup, has, openReset } = await open({ load: [saved()] });
  openReset();
  page.press('Cancel');
  assert.equal(popup(), undefined);
  has('Delete your tree and guardians');
  page.press('Back');
  has('12 m · 3 guardians');
  assert.deepEqual(backend.calls, [['load']]);
});

test('Delete waits for the backend, then shows S1 as a new player', async () => {
  let reply;
  const { page, backend, popup, openReset } = await open({
    load: [saved()], reset: [() => new Promise((done) => { reply = done; })], start: [makeGame()],
  });
  page.press('Continue');
  openReset();
  const deleted = page.press(DELETE);
  assert.deepEqual(popup().all('button').map(({ textContent, disabled }) => [textContent, disabled]),
    [['Working…', true], ['Cancel', true]]);
  page.press('Working…');
  page.press('Cancel');
  assert.ok(popup());
  reply(makeGame(null));
  await deleted;
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  assert.equal(backend.calls.filter(([name]) => name === 'reset').length, 1);

  page.key('1'); // The old question must be gone.
  await page.press('Start');
  page.press('Skip to your guardian');
  page.press('Answer your first question');
  page.press('Settings');
  page.press('Back');
  assert.ok(page.text().includes('0 m'));
  assert.ok(!backend.calls.some(([name]) => name === 'answer'));
});

test('a failed reset keeps the game, and both buttons still work', async () => {
  const { page, has, popup, openReset } = await open({
    load: [saved()], reset: [new Error('offline'), new Error('offline'), makeGame(null)],
  });
  page.press('Continue');
  const question = page.buttons();
  openReset();
  await page.press(DELETE);
  has(RESET_ERROR);
  assert.equal(document.activeElement.textContent, 'Cancel');
  page.press('Cancel');
  page.press('Back');
  has('12 m');
  assert.deepEqual(page.buttons(), question);

  openReset();
  assert.ok(!popup().textContent.includes(RESET_ERROR));
  await page.press(DELETE);
  await page.press(DELETE);
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('S6 and S7 have a tree drawing for every height', () => {
  for (const height of [...Array(21).keys(), 21, 500]) {
    assert.ok(existsSync(new URL(`../${wideTreeDrawing(height)}`, import.meta.url)), `${height} m`);
  }
});

test('Credits and sources opens the README in a new tab, with and without a saved game', async () => {
  for (const load of [() => null, saved(), new Error('offline')]) {
    const { page } = await open({ load: [load] });
    page.press('Settings');
    const [link] = page.screen.all('a');
    assert.ok(link.textContent.startsWith('Credits and sources'));
    assert.deepEqual([link.href, link.target, link.rel], [CREDITS_URL, '_blank', 'noopener noreferrer']);
  }
});

test('CREDITS_URL leads to a heading that README.md has', () => {
  const { protocol, host, pathname, hash } = new URL(CREDITS_URL);
  assert.deepEqual([protocol, host], ['https:', 'github.com']);
  assert.ok(pathname.endsWith('/README.md'));
  const headings = [...readFileSync(new URL('../README.md', import.meta.url), 'utf8').matchAll(/^#+ (.+?)\r?$/gm)]
    .map(([, heading]) => `#${heading.toLowerCase().replaceAll(' ', '-')}`);
  assert.ok(headings.includes(hash), hash);
});
