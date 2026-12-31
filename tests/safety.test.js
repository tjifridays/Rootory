import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { NOT_LOADED_TEXT } from '../js/view.js';
import { fakeBackend, makeGame, makeSave } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const FORGETFUL = 'This browser will forget your game when you close it. You can still play.';
const SECOND_PROMPT = 'What did the other tab bring?';
const question = { ...makeSave().question, id: 'test-002', prompt: SECOND_PROMPT };
const offline = () => new Error('offline');
const answered = (result, save) => ({
  ...makeGame({ height: 1, animal_progress: 1, question, ...save }),
  result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null, unlocks: [], ...result },
});

// Opens a second page while keeping the first: each has its own `document`.
async function openTab(backend) {
  const page = openFakePage();
  const own = globalThis.document;
  await run(page, () => backend);
  const has = (...texts) => texts.forEach((text) => assert.ok(page.text().includes(text), text));
  const lacks = (...texts) => texts.forEach((text) => assert.ok(!page.text().includes(text), text));
  return { page, has, lacks, use: () => { globalThis.document = own; } };
}

test('a game in which every call fails once can still be played to the end', async () => {
  const both = { highest_era: 2, current_era: 2 };
  const backend = fakeBackend({
    load: [offline(), makeGame(null)],
    start: [offline(), makeGame(both)],
    answer: [offline(), answered({}, both)],
    playEra: [offline(), makeGame({ ...both, height: 1, current_era: 1, question })],
    reset: [offline(), makeGame(null)],
  });
  const { page, has } = await openTab(backend);
  await page.press('Try again');
  await page.press('Start');
  has('Your game could not start.');
  await page.press('Start');
  page.press('Skip to your guardian');
  page.press('Answer your first question');
  await page.press('Option C');
  has('Your answer could not be sent. Your progress is safe.');
  await page.press('Try again');
  has('✓ Correct', '1 m');
  page.press('Eras');
  await page.press('Play this era');
  has('That did not work.');
  await page.press('Play this era');
  has(SECOND_PROMPT);
  page.press('Settings');
  page.screen.all('button').find((node) => node.textContent.startsWith('Reset progress')).listeners.click();
  await page.press('Delete my progress');
  has('That did not work.', 'Your 1 m tree');
  await page.press('Delete my progress');
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('two tabs: an old question changes nothing, and shows the newest game', async () => {
  const first = await openTab(fakeBackend({ load: [makeGame()], answer: [answered()] }));
  const second = await openTab(fakeBackend({ load: [makeGame()],
    answer: [{ ...makeGame({ height: 2, question }), result: null }] }));
  first.use();
  first.page.press('Continue');
  await first.page.press('Option C');
  first.has('✓ Correct');
  second.use();
  second.page.press('Continue');
  second.has('0 m');
  await second.page.press('Option A');
  second.has('2 m', SECOND_PROMPT);
  second.lacks('Correct', 'Not quite');
});

test('two tabs: if the other tab answered this question first, S3 marks the answer that counted', async () => {
  const { page, has } = await openTab(fakeBackend({ load: [makeGame()], answer: [answered({ choice: 2 })] }));
  page.press('Continue');
  await page.press('Option A');
  has('✓ Correct');
  const marked = page.screen.all('button').filter((node) => node.textContent.includes('Your answer'));
  assert.deepEqual(marked.map((node) => node.textContent.slice(0, 8)), ['Option C']);
});

test('two tabs: an answer after a reset in the other tab goes to S1, without an error', async () => {
  const { page, lacks } = await openTab(fakeBackend({ load: [makeGame({ height: 5 })],
    answer: [{ ...makeGame(null), result: null }] }));
  page.press('Continue');
  await page.press('Option A');
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  lacks('could not', 'did not');
});

test('a browser that cannot remember says so on S1 and S2, and the game can be played', async () => {
  const { page, has, lacks } = await openTab(fakeBackend(
    { load: [() => null], start: [makeGame()], answer: [answered({ unlocks: [{ type: 'era', number: 2 }] },
      { highest_era: 2, current_era: 2 })] },
    { canRemember: false }));
  has(FORGETFUL);
  await page.press('Start');
  lacks(FORGETFUL); // It waits until the opening is over.
  page.press('Skip to your guardian');
  has(FORGETFUL);
  page.press('Answer your first question');
  has(FORGETFUL);
  await page.press('Option C');
  has(FORGETFUL, '✓ Correct');
  page.press('Next');
  lacks(FORGETFUL); // Nothing may sit outside a pop-up.
  page.press('Enter Age of Stand-ins');
  has(FORGETFUL, SECOND_PROMPT);
});

test('the message can be closed on S1 and on S2, and stays closed', async () => {
  for (const isPlaying of [false, true]) {
    const { page, has, lacks } = await openTab(fakeBackend(
      { load: [makeGame()], answer: [answered()] }, { canRemember: false }));
    if (isPlaying) page.press('Continue');
    const before = page.buttons().filter((name) => name !== 'Close');
    page.press('Close');
    lacks(FORGETFUL);
    assert.deepEqual(page.buttons(), before);
    if (!isPlaying) page.press('Continue');
    await page.press('Option C');
    has('✓ Correct');
    lacks(FORGETFUL);
  }
});

test('the message waits until the game can be played, and never shows in a browser that remembers', async () => {
  const { page, has, lacks } = await openTab(fakeBackend({ load: [offline(), makeGame()] }, { canRemember: false }));
  lacks(FORGETFUL);
  await page.press('Try again');
  has(FORGETFUL);
  const other = await openTab(fakeBackend({ load: [makeGame()] }));
  other.lacks(FORGETFUL);
});

test('index.html says that the game did not load, hidden until the animation runs', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const html = read('index.html');
  assert.ok(html.includes(`>${NOT_LOADED_TEXT}</p>`));
  assert.match(html, /<div id="screen">[\s\S]*class="not-loaded"[\s\S]*<a class="button" href="\.\/">Try again<\/a>/);
  assert.match(read('style.css'), /\.not-loaded \{\s*visibility: hidden;\s*animation: appear 0s 12s forwards;/);
});

test('text from the database that looks like HTML stays text on every screen', async () => {
  const attack = '<img src=x onerror=alert(1)>';
  const infect = (game) => {
    game.animals.forEach((animal) => { Object.assign(animal, { name: attack, emoji: attack, legend: attack, legend_source_url: 'javascript:alert(1)' }); });
    game.eras.forEach((era) => Object.assign(era, { name: attack, regions_asia: attack, regions_west: attack }));
    Object.assign(game.save.question, { label: attack, prompt: attack, options: [attack, 'B', 'C', 'D'] });
    return game;
  };
  const reply = infect(answered({ explanation: attack, credit: attack, source_url: 'javascript:alert(1)',
    choice: 0, answer: 0, unlocks: [{ type: 'animal', id: 'fakeling' }, { type: 'era', number: 2 }] }));
  const { page, has } = await openTab(fakeBackend({ load: [infect(makeGame())], answer: [reply] }));
  const check = () => {
    assert.deepEqual(page.screen.all('script'), []);
    assert.deepEqual(page.screen.all('a'), []);
    // The only pictures are the game's own drawings.
    page.screen.all('img').forEach(({ src }) => assert.match(src, /^\.\/design\//));
  };
  check();
  assert.ok(page.screen.all('img').some(({ alt }) => alt === attack)); // S1 names a guardian only here.
  page.press('Continue');
  has(attack);
  check();
  for (const screen of ['Collection', 'Eras']) {
    page.press(screen);
    has(attack);
    check();
    page.press('Back');
  }
  await page.press(attack);
  has(attack);
  check();
  page.press('Next');
  has(attack);
  check();
  page.press('Continue');
  has(attack);
  check();
});
