import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { eraCards } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const CHANGE_ERROR = 'That did not work. Nothing was changed on this screen. Try again.';
const PLAY = 'Play this era';
const FIRST = 'Era 1: Age of Tests';
const SECOND = 'Era 2: Age of Stand-ins';
const NEW_PROMPT = 'Which question came with the switch?';

const both = { height: 13, animals: ['testosaurus', 'fakeling'], highest_era: 2, current_era: 2 };
const inEra = (number) => makeGame({ ...both, current_era: number,
  question: { ...makeGame().save.question, id: `era-${number}`, era: number, prompt: NEW_PROMPT } });

async function openGame(replies = {}, saveChanges = both) {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame(saveChanges)], ...replies });
  await run(page, () => backend);
  page.press('Continue');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const card = (title) => page.screen.all('section').find((node) => node.attributes['aria-label'] === title);
  const play = (title) => {
    const [button] = card(title).all('button');
    button.focus();
    return button.disabled ? undefined : button.listeners.click();
  };
  const eraCalls = () => backend.calls.filter(([name]) => name === 'playEra');
  return { page, backend, popup, card, play, eraCalls };
}

const answered = (unlocks, saveChanges) => ({
  ...makeGame({ ...both, ...saveChanges }),
  result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null, unlocks },
});

test('a locked era at 10 m with 2 guardians shows both needs, and never more than is needed', () => {
  const game = makeGame({ height: 10, animals: ['testosaurus', 'fakeling'] });
  Object.assign(game.eras[1], { metres_needed: 10, animals_needed: 3 });
  const needs = () => eraCards(game)[1].needs.map(({ text, percent }) => [text, percent]);
  assert.deepEqual(needs(), [['10 of 10 m', 100], ['2 of 3', 67]]);
  game.save.height = 14;
  assert.deepEqual(needs()[0], ['10 of 10 m', 100]);
});

test('S5 shows every era, and a locked one has its needs and no button', async () => {
  const { page, card } = await openGame({}, { height: 7 });
  page.press('Eras');
  for (const text of ['Playing now', 'Testland', 'Mockland', PLAY]) {
    assert.ok(card(FIRST).textContent.includes(text), text);
  }
  for (const text of ['Locked', 'Farland', 'Nearland', '7 of 13 m', '1 of 2']) {
    assert.ok(card(SECOND).textContent.includes(text), text);
  }
  assert.deepEqual(page.buttons(), ['Rootory home', 'Back', PLAY]);
  assert.equal(document.activeElement.textContent, 'Eras');
});

test('open eras say which one is being played', async () => {
  const { page, card } = await openGame();
  page.press('Eras');
  assert.ok(card(FIRST).textContent.includes('Open'));
  assert.ok(card(SECOND).textContent.includes('Playing now'));
  assert.ok(!page.text().includes('Tree height'));
});

test('Back and the current era both return to the same question, without a call', async () => {
  const { page, backend, play } = await openGame();
  const shown = page.text();
  for (let visit = 0; visit < 20; visit += 1) {
    page.press('Eras');
    page.key('1');
    page.press('Back');
    assert.equal(page.text(), shown);
    page.press('Eras');
    play(SECOND);
    assert.equal(page.text(), shown);
  }
  assert.equal(document.activeElement.textContent, 'Eras');
  assert.deepEqual(backend.calls, [['load']]);
});

test('Back returns to the same answer', async () => {
  const { page } = await openGame({ answer: [answered([])] });
  await page.press('Option C');
  const shown = page.text();
  page.press('Eras');
  page.press('Back');
  assert.equal(page.text(), shown);
});

test('a switch waits for the backend, then shows the question that came back', async () => {
  let reply;
  const { page, play, eraCalls } = await openGame({ playEra: [() => new Promise((done) => { reply = done; })] });
  page.press('Eras');
  const switched = play(FIRST);
  assert.deepEqual(page.screen.all('button').map(({ textContent, disabled }) => [textContent, disabled]),
    [['Rootory home', true], ['Back', true], ['Working…', true], [PLAY, true]]);
  play(FIRST);
  page.press('Back');
  assert.ok(!page.text().includes(NEW_PROMPT));
  reply(inEra(1));
  await switched;
  for (const text of [NEW_PROMPT, 'Age of Tests', '13 m']) assert.ok(page.text().includes(text), text);
  assert.deepEqual(eraCalls(), [['playEra', 1]]);
});

test('a failed switch stays in the old era, and can be tried again', async () => {
  const { page, card, play } = await openGame({ playEra: [new Error('offline'), new Error('offline'), inEra(1)] });
  const shown = page.text();
  page.press('Eras');
  await play(FIRST);
  assert.ok(card(FIRST).textContent.includes(CHANGE_ERROR));
  assert.ok(!card(SECOND).textContent.includes(CHANGE_ERROR));
  assert.ok(card(SECOND).textContent.includes('Playing now'));
  assert.equal(document.activeElement, card(FIRST).all('button')[0]);
  page.press('Back');
  assert.equal(page.text(), shown);

  page.press('Eras');
  assert.ok(!page.text().includes(CHANGE_ERROR));
  await play(FIRST);
  await play(FIRST);
  assert.ok(page.text().includes(NEW_PROMPT));
});

test('unlocks that were waiting come before the new question', async () => {
  const unlocks = [{ type: 'animal', id: 'fakeling' }, { type: 'era', number: 2 }];
  const { page, popup, play } = await openGame(
    { answer: [answered(unlocks)], playEra: [inEra(1)] }, { height: 12 });
  await page.press('Option C');
  page.press('Eras');
  await play(FIRST);
  assert.ok(popup().textContent.includes('Fakeling'));
  page.press('Continue');
  assert.ok(popup().textContent.includes('Era 2 is open'));
  assert.ok(!page.text().includes(NEW_PROMPT));
  page.press('Continue'); // Not "Enter Age of Stand-ins": the player chose Era 1.
  assert.equal(popup(), undefined);
  assert.ok(page.text().includes(NEW_PROMPT));
  assert.ok(page.text().includes('Age of Tests'));
});

test('a switch from an answer without unlocks goes straight to the new question', async () => {
  const { page, popup, play } = await openGame({ answer: [answered([])], playEra: [inEra(1)] });
  await page.press('Option C');
  page.press('Eras');
  await play(FIRST);
  assert.equal(popup(), undefined);
  assert.ok(page.text().includes(NEW_PROMPT));
  assert.ok(!page.text().includes('Because.'));
});

test('if another tab reset the game, a switch shows S1', async () => {
  const { page, play } = await openGame({ playEra: [makeGame(null)] });
  page.press('Eras');
  await play(FIRST);
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('Eras cannot be opened while an answer is being checked', async () => {
  let reply;
  const { page } = await openGame({ answer: [() => new Promise((done) => { reply = done; })] });
  const sent = page.press('Option A');
  assert.equal(page.button('Eras').disabled, true);
  reply(answered([]));
  await sent;
  assert.ok(!page.button('Eras').disabled);
});
