// F22: the two guardians that the player puts on display.
import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { displayedGuardians, placeGuardian } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const IDS = ['alpha', 'beta', 'gamma', 'delta', 'epsilon'];
const nameOf = (id) => `The-${id}`;
// The player owns the first `count` of the made-up animals. They unlocked them in this order.
function gameWith(count, save = {}) {
  const game = makeGame({ animals: IDS.slice(0, count), ...save });
  game.animals = [...IDS].reverse().map((id) => (
    { id, name: nameOf(id), emoji: '?', legend: `The story of ${id}.`, legend_source_url: `https://example.com/${id}` }));
  return game;
}
const pairIds = (game, chosen) => displayedGuardians(game, chosen).map(({ id }) => id);
const put = (game, chosen, id, side) => placeGuardian(game, chosen, game.animals.find((animal) => animal.id === id), side);

test('without a choice, the pair is the newest two, with the newest on the right', () => {
  for (const nothing of [null, undefined, '']) {
    assert.deepEqual(pairIds(gameWith(4), nothing), ['gamma', 'delta']);
    assert.deepEqual(pairIds(gameWith(2), nothing), ['alpha', 'beta']);
    assert.deepEqual(pairIds(gameWith(1), nothing), ['alpha']);
  }
});

test('a guardian can be put on the left or on the right, and the other stays', () => {
  const game = gameWith(4);
  const left = put(game, null, 'alpha', 0);
  assert.deepEqual(pairIds(game, left), ['alpha', 'delta']);
  assert.deepEqual(JSON.parse(left), ['alpha', 'delta', 4]);
  assert.deepEqual(pairIds(game, put(game, null, 'alpha', 1)), ['gamma', 'alpha']);
  assert.deepEqual(pairIds(game, put(game, left, 'beta', 1)), ['alpha', 'beta']);
});

test('a guardian that changes sides swaps the two, and its own place changes nothing', () => {
  const game = gameWith(4);
  assert.deepEqual(pairIds(game, put(game, null, 'delta', 0)), ['delta', 'gamma']);
  assert.deepEqual(pairIds(game, put(game, null, 'gamma', 1)), ['delta', 'gamma']);
  assert.equal(put(game, null, 'gamma', 0), undefined);
  assert.equal(put(game, null, 'delta', 1), undefined);
  assert.equal(put(gameWith(1), null, 'alpha', 0), undefined);
});

test('after a new unlock the left stays and the right is the new one', () => {
  const chosen = put(gameWith(3), put(gameWith(3), null, 'alpha', 0), 'beta', 1);
  assert.deepEqual(pairIds(gameWith(3), chosen), ['alpha', 'beta']);
  assert.deepEqual(pairIds(gameWith(4), chosen), ['alpha', 'delta']);
  assert.deepEqual(pairIds(gameWith(5), chosen), ['alpha', 'epsilon']);
  const again = put(gameWith(4), chosen, 'gamma', 1);
  assert.deepEqual(pairIds(gameWith(4), again), ['alpha', 'gamma']);
  assert.deepEqual(pairIds(gameWith(5), again), ['alpha', 'epsilon']);
});

test('a choice that is damaged or impossible gives the newest two', () => {
  for (const bad of ['{', 'null', '5', '"alpha"', '{}', '[]', '["alpha"]', '["alpha","beta"]', '["alpha","beta","3"]',
    '["alpha","beta",null]', '["alpha","alpha",4]', '["epsilon","beta",4]', '["alpha","epsilon",4]', '["alpha","nobody",4]',
    '[{},[],4]', '["__proto__","constructor",4]']) {
    assert.deepEqual(pairIds(gameWith(4), bad), ['gamma', 'delta'], bad);
    assert.deepEqual(pairIds(gameWith(1), bad), ['alpha'], bad);
  }
});

// What the browser remembers is kept in `saved`, which outlives a reload.
async function open(game, saved = new Map(), replies = {}) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (name) => saved.get(name) ?? null, setItem: (name, value) => { saved.set(name, value); },
  } });
  const page = openFakePage();
  await run(page, () => fakeBackend({ load: [game], ...replies }));
  const slots = () => page.screen.all('ul')[0].all('button');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const words = (node) => node.textContent.trim().split(/\n+/).filter(Boolean);
  const places = () => popup().all('button').filter((node) => 'aria-pressed' in node.attributes);
  return { page, saved, popup,
    // The guardians beside the tree on S1, or in the lantern on S2.
    beside: () => page.screen.all('div').find((node) => node.className === 'on-display').all('img').map(({ alt }) => alt),
    collection: () => { page.press('Continue'); page.press('Collection'); },
    read: (id) => { const slot = slots().find((node) => words(node)[0] === nameOf(id)); slot.focus(); slot.listeners.click(); return slot; },
    places: () => places().map((node) => [node.attributes['aria-pressed'], ...words(node)]),
    press: (side) => { const node = places()[side]; node.focus(); node.listeners.click(); return node; },
    status: () => popup().all('p').find((node) => node.attributes.role === 'status').textContent,
    labels: () => Object.fromEntries(slots().filter((node) => words(node).length > 1).map(words).map(([name, side]) => [side, name])),
    heard: () => slots().map((node) => node.attributes['aria-label']).filter((label) => /On display/.test(label)).sort(),
  };
}

test('S9 says who is on each side, and a press puts this guardian there', async () => {
  const { page, saved, collection, read, places, press, status, popup } = await open(gameWith(4));
  collection();
  read('alpha');
  assert.ok(popup().textContent.includes('Select a place beside the tree'));
  assert.deepEqual(places(), [['false', 'Left', 'Now: The-gamma'], ['false', 'Right', 'Now: The-delta']]);
  assert.equal(status(), '');
  assert.equal(saved.has('rootory.pair'), false);

  const left = press(0);
  assert.deepEqual(places(), [['true', 'Left', 'On display'], ['false', 'Right', 'Now: The-delta']]);
  assert.equal(left.all('svg').length, 1, 'the tick');
  assert.equal(status(), 'The The-alpha is on the left now.');
  assert.equal(document.activeElement, left);
  assert.deepEqual(JSON.parse(saved.get('rootory.pair')), ['alpha', 'delta', 4]);

  press(1); // The two change places.
  assert.deepEqual(places(), [['false', 'Left', 'Now: The-delta'], ['true', 'Right', 'On display']]);
  assert.equal(status(), 'The The-alpha is on the right now.');
  const before = saved.get('rootory.pair');
  press(1);
  assert.equal(saved.get('rootory.pair'), before);
  assert.ok(popup());
  page.press('Close');
  assert.equal(popup(), undefined);
});

test('S9 has no places to choose for a player with one guardian', async () => {
  const { page, collection, read, places, popup, labels } = await open(gameWith(1));
  collection();
  read('alpha');
  assert.deepEqual(places(), []);
  assert.ok(popup().textContent.includes('On display'));
  assert.ok(!popup().textContent.includes('Select a place'));
  const [only] = popup().all('p').filter((node) => node.className === 'only-one');
  assert.equal(only.all('svg').length, 1);
  assert.deepEqual(popup().all('button').map((node) => node.textContent), ['Close']);
  page.press('Close');
  assert.deepEqual(labels(), {});
});

test('S4 labels change behind the open card, and the keyboard returns to the same guardian', async () => {
  const { page, collection, read, press, labels, heard } = await open(gameWith(4));
  collection();
  assert.deepEqual(labels(), { Left: 'The-gamma', Right: 'The-delta' });
  const slot = read('beta');
  press(1);
  assert.deepEqual(labels(), { Left: 'The-gamma', Right: 'The-beta' });
  assert.deepEqual(heard(), ['The-beta. On display, right. Read its story', 'The-gamma. On display, left. Read its story']);
  page.key('Escape');
  assert.equal(document.activeElement, slot);
  assert.ok(page.screen.contains(slot));
});

test('S1, S2 and S4 show the same pair on the same sides, also after a reload and a new unlock', async () => {
  const first = await open(gameWith(4));
  assert.deepEqual(first.beside(), ['The-gamma', 'The-delta']);
  first.collection();
  first.read('beta');
  first.press(0);
  first.page.press('Close');
  first.page.press('Back');
  assert.deepEqual(first.beside(), ['The-beta', 'The-delta']);

  for (const [count, right] of [[4, 'The-delta'], [5, 'The-epsilon']]) {
    const again = await open(gameWith(count), first.saved);
    assert.deepEqual(again.beside(), ['The-beta', right], 'S1');
    again.collection();
    assert.deepEqual(again.labels(), { Left: 'The-beta', Right: right }, 'S4');
    again.page.press('Back');
    assert.deepEqual(again.beside(), ['The-beta', right], 'S2');
  }
});

test('an unlock during play changes only the right place in the lantern', async () => {
  const reply = { ...gameWith(4), result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null, unlocks: [{ type: 'animal', id: 'delta' }] } };
  const { page, beside } = await open(gameWith(3), new Map([['rootory.pair', '["alpha","beta",3]']]), { answer: [reply] });
  page.press('Continue');
  assert.deepEqual(beside(), ['The-alpha', 'The-beta']);
  await page.press('Option C');
  page.press('Next');
  page.press('Continue');
  assert.deepEqual(beside(), ['The-alpha', 'The-delta']);
});

test('the chosen look colours both guardians, and the look cards show the right one', async () => {
  const game = { ...gameWith(4, { fruits: 2, next_fruit: 9 }),
    looks: [{ id: 'plain', name: 'Plain', fruits_needed: 0 }, { id: 'spotty', name: 'Spotty', fruits_needed: 2 }] };
  const saved = new Map([['rootory.look', 'spotty'], ['rootory.pair', '["alpha","beta",4]']]);
  const { page, collection, read, press } = await open(game, saved);
  const drawings = (node) => node.all('img').map(({ src }) => src);
  assert.ok(['alpha', 'beta'].every((id) => drawings(page.screen).includes(`./design/guardians/${id}-spotty.svg`)));
  collection();
  const looks = () => drawings(page.screen.all('section').find((node) => node.className === 'looks'));
  assert.deepEqual(looks(), ['./design/guardians/beta.svg', './design/guardians/beta-spotty.svg']);
  read('gamma');
  press(1);
  assert.deepEqual(looks(), ['./design/guardians/gamma.svg', './design/guardians/gamma-spotty.svg']);
});

test('a browser that cannot save still keeps the choice until the page closes', async () => {
  const { page, beside, collection, read, press } = await open(gameWith(4));
  globalThis.localStorage.setItem = () => { throw new Error('blocked'); };
  collection();
  read('alpha');
  press(0);
  page.press('Close');
  page.press('Back');
  assert.deepEqual(beside(), ['The-alpha', 'The-delta']);
});

test('Reset clears the pair, and keeps the sign-in', async () => {
  const saved = new Map([['rootory.pair', '["alpha","beta",4]'], ['rootory.player', 'keep']]);
  const { page } = await open(gameWith(4), saved, { reset: [{ ...gameWith(1), save: null }] });
  page.press('Settings');
  page.screen.all('button').find((node) => node.textContent.startsWith('Reset progress')).listeners.click();
  await page.press('Delete my progress');
  assert.deepEqual(pairIds(gameWith(4), saved.get('rootory.pair')), ['gamma', 'delta']);
  assert.equal(saved.get('rootory.player'), 'keep');
});
