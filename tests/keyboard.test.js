import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const RESET = 'Reset progress';
const both = { height: 13, animals: ['testosaurus', 'fakeling'], highest_era: 2, current_era: 2 };
const answered = (unlocks = []) => ({ ...makeGame(both), result: {
  question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
  source_url: 'https://example.com/source', credit: null, unlocks } });

async function openGame(replies = {}, isPlaying = true) {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame(both)], ...replies });
  await run(page, () => backend);
  if (isPlaying) page.press('Continue');
  const selected = () => document.activeElement.textContent.trim();
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const openReset = () => {
    if (page.button('Settings')) page.press('Settings');
    page.screen.all('button').find((node) => node.textContent.startsWith(RESET)).listeners.click();
  };
  return { page, backend, selected, popup, openReset };
}

const hear = (page, key, details) => {
  let isStopped = false;
  page.key(key, { ...details, preventDefault() { isStopped = true; } });
  return isStopped;
};

test('Escape closes S4, S5 and S6, and selects the button that opened them', async () => {
  const { page, selected } = await openGame();
  const shown = page.text();
  for (const name of ['Collection', 'Eras', 'Settings']) {
    page.press(name);
    assert.notEqual(page.text(), shown);
    page.key('Escape');
    assert.equal(page.text(), shown);
    assert.equal(selected(), name);
    await page.settle();
    assert.equal(page.historyPlace(), 0);
  }
  page.key('Escape'); // Nothing is open.
  await page.settle();
  assert.equal(page.text(), shown);
  assert.equal(page.hasLeft(), false);
});

test('Escape on S7 is Cancel, and a second Escape closes S6', async () => {
  const { page, backend, popup, openReset, selected } = await openGame();
  const shown = page.text();
  openReset();
  page.key('Escape');
  assert.equal(popup(), undefined);
  assert.ok(selected().startsWith(RESET));
  page.key('Escape');
  assert.equal(page.text(), shown);
  assert.deepEqual(backend.calls, [['load']]);
});

test('Escape does nothing on S8, or while S5 or S7 waits for the backend', async () => {
  const never = () => new Promise(() => {});
  const first = await openGame({ answer: [answered([{ type: 'animal', id: 'fakeling' }])] });
  await first.page.press('Option C');
  first.page.press('Next');
  first.page.key('Escape');
  assert.ok(first.popup());

  const second = await openGame({ reset: [never] });
  second.openReset();
  second.page.press('Delete my progress');
  second.page.key('Escape');
  await second.page.browser(-1);
  assert.ok(second.page.button('Working…'));
  assert.equal(second.page.historyPlace(), 1);

  const third = await openGame({ playEra: [never] });
  third.page.press('Eras');
  third.page.press('Play this era');
  third.page.key('Escape');
  await third.page.browser(-1);
  assert.ok(third.page.button('Working…'));
});

test('the browser\'s Back button closes S4, S5 and S6, and only the next press leaves the game', async () => {
  for (const isPlaying of [true, false]) {
    const { page } = await openGame({}, isPlaying);
    const shown = page.text();
    for (const name of isPlaying ? ['Collection', 'Eras', 'Settings'] : ['Settings']) {
      page.press(name);
      await page.browser(-1);
      assert.equal(page.text(), shown);
      assert.equal(page.hasLeft(), false);
    }
    await page.browser(-1);
    assert.equal(page.hasLeft(), true);
  }
});

test('the browser\'s Back button on S7 deletes nothing', async () => {
  const { page, backend, popup, openReset } = await openGame();
  const shown = page.text();
  openReset();
  await page.browser(-1);
  assert.equal(popup(), undefined);
  assert.equal(page.text(), shown);
  assert.deepEqual(backend.calls, [['load']]);
});

test('Back, Play this era and Delete leave no extra step in the history', async () => {
  const { page, openReset } = await openGame({
    playEra: [new Error('offline'), makeGame({ ...both, current_era: 1 })], reset: [makeGame(null)] });
  const inStep = async () => { await page.settle(); assert.equal(page.historyPlace(), 0); };
  page.press('Collection');
  page.press('Back');
  await inStep();
  page.press('Eras');
  await page.press('Play this era');
  await page.press('Play this era');
  await inStep();
  page.press('Eras');
  page.press('Play this era'); // The current era only closes S5.
  await inStep();
  openReset();
  await page.press('Delete my progress');
  await inStep();
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('opening another screen at once after Back still leaves one step', async () => {
  const { page } = await openGame();
  const shown = page.text();
  page.press('Collection');
  page.press('Back');
  page.press('Eras'); // Before the browser has gone back.
  await page.settle();
  assert.ok(page.text().includes('Playing now'));
  assert.equal(page.historyPlace(), 1);
  await page.browser(-1);
  assert.equal(page.text(), shown);
});

test('the browser\'s Forward button, or a refresh on S4, does not cost an extra press', async () => {
  const { page } = await openGame();
  page.press('Collection');
  await page.browser(-1);
  await page.browser(1);
  await page.settle();
  assert.equal(page.historyPlace(), 0);

  page.press('Collection');
  await run(page, () => fakeBackend({ load: [makeGame(both)] })); // The refresh.
  await page.settle();
  assert.equal(page.historyPlace(), 0);
  assert.ok(page.button('Continue'));
});

test('Tab stays inside S7 and S8, in both directions', async () => {
  const { page, openReset, selected } = await openGame({ answer: [answered([{ type: 'animal', id: 'fakeling' }])] });
  assert.equal(hear(page, 'Tab'), false); // Elsewhere, the browser moves the selection.
  openReset();
  assert.equal(selected(), 'Cancel');
  const stops = [];
  for (const shiftKey of [false, false, true, true]) {
    assert.equal(hear(page, 'Tab', { shiftKey }), true);
    stops.push(selected());
  }
  assert.deepEqual(stops, ['Delete my progress', 'Cancel', 'Delete my progress', 'Cancel']);
  page.key('Escape');
  page.key('Escape');

  await page.press('Option C');
  page.press('Next');
  assert.equal(selected(), 'Fakeling');
  for (const [shiftKey, stop] of [[true, 'Continue'], [false, 'Share with friends'], [false, 'Continue']]) {
    hear(page, 'Tab', { shiftKey });
    assert.equal(selected(), stop);
  }
  page.press('Continue');
  assert.equal(selected(), 'Which of these is made up?');
  assert.equal(hear(page, 'Tab'), false);
});

test('Tab goes nowhere while every button of S7 waits', async () => {
  const { page, openReset, selected } = await openGame({ reset: [() => new Promise(() => {})] });
  openReset();
  page.press('Delete my progress');
  assert.equal(hear(page, 'Tab'), true);
  assert.equal(hear(page, 'Tab', { shiftKey: true }), true);
  assert.equal(selected(), 'Reset progress?');
});

test('after an answer, the source and then Next follow the result', async () => {
  const { page, selected } = await openGame({ answer: [answered()] });
  await page.press('Option C');
  assert.equal(selected(), '✓ Correct');
  const panel = page.screen.all('section').find((node) => node.className === 'answer');
  assert.deepEqual(panel.children.map((node) => node.name), ['h3', 'p', 'p', 'p', 'div', 'p', 'button']);
  assert.equal(panel.children[3].children[0].name, 'a');
});

test('if an answer cannot be sent, Try again is selected', async () => {
  const { page, selected } = await openGame({ answer: [new Error('offline')] });
  await page.press('Option C');
  assert.equal(selected(), 'Try again');
});

test('S2 is right at 0 m, with every guardian and with every era open', async () => {
  const text = async (save) => (await openGame({ load: [makeGame(save)] })).page.text();
  const start = await text({});
  for (const part of ['0 m', 'Next guardian: 0 of 7', 'Era 2: 0 of 13 m, 1 of 2 guardians']) {
    assert.ok(start.includes(part), part);
  }
  const end = await text({ ...both, height: 40, animals: ['testosaurus', 'fakeling', 'mockingbird'] });
  for (const part of ['40 m', 'All 3 guardians found', 'All eras open. Keep growing your tree.']) {
    assert.ok(end.includes(part), part);
  }
  assert.ok(!end.includes('Next guardian'));
});
