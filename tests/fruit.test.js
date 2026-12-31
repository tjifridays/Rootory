import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { announcements, branchDrawing, fruitDrawing, guardianDrawing, lookChoices, nextFruitText, WIDE_BOX, wideTreeFruits, wornColour } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const LOOKS = [
  { id: 'plain', name: 'Plain', fruits_needed: 0 },
  { id: 'spotty', name: 'Spotty', fruits_needed: 2 },
  { id: 'stripy', name: 'Stripy', fruits_needed: 6 },
];
const BOTH = ['testosaurus', 'fakeling'];
const withLooks = (save) => ({ ...makeGame({ animals: BOTH, height: 41, fruits: 0, next_fruit: 17, ...save }), looks: LOOKS });

// What the browser remembers is kept in `saved`, which outlives a refresh.
async function open(game, saved = new Map(), replies = {}) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (name) => saved.get(name) ?? null, setItem: (name, value) => { saved.set(name, value); },
  } });
  const page = openFakePage();
  await run(page, () => fakeBackend({ load: [game], ...replies }));
  const cards = () => page.screen.all('section').find((node) => node.className === 'looks')
    ?.all('li').map((place) => place.children[0]);
  const card = (name) => cards().find((node) => node.textContent.trim().includes(name));
  const drawings = () => page.screen.all('img').map(({ src }) => src);
  return { page, saved, cards, card, drawings };
}

test('the fruit text uses the backend\'s numbers', () => {
  assert.equal(nextFruitText({ fruits: 0, next_fruit: 17 }), 'No fruits yet. The first one grows at 17 m.');
  assert.equal(nextFruitText({ fruits: 1, next_fruit: 23 }), '1 fruit. The next one grows at 23 m.');
  assert.equal(nextFruitText({ fruits: 4, next_fruit: 99 }), '4 fruits. The next one grows at 99 m.');
});

test('a look is worn only if the player chose it and has enough fruits', () => {
  assert.equal(wornColour(withLooks({ fruits: 2 }), 'spotty'), 'spotty');
  for (const [fruits, chosen] of [[1, 'spotty'], [2, 'stripy'], [6, 'plain'], [6, null], [6, ''], [6, '../x']]) {
    assert.equal(wornColour(withLooks({ fruits }), chosen), '', `${fruits} ${chosen}`);
  }
  assert.equal(lookChoices(withLooks({ fruits: 2 }), 'spotty').filter(({ worn }) => worn).length, 1);
});

test('a backend without fruits or looks still works', async () => {
  assert.equal(wornColour(makeGame(), 'spotty'), '');
  assert.equal(wornColour(null, 'spotty'), '');
  assert.deepEqual(wideTreeFruits({ height: 12 }), []);
  const { page, cards } = await open(makeGame());
  page.press('Continue');
  page.press('Collection');
  assert.equal(cards(), undefined);
});

test('S8 announces a fruit, the look that it unlocks, and where the next one grows', async () => {
  const result = { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null };
  const answerWith = async (number, next) => {
    const reply = { ...withLooks({ fruits: number, next_fruit: next }), result: { ...result,
      unlocks: [{ type: 'fruit', number }, { type: 'era', number: 2 }] } };
    const { page } = await open(withLooks(), new Map(), { answer: [reply] });
    page.press('Continue');
    await page.press('Option C');
    page.press('Next');
    return page;
  };
  const page = await answerWith(2, 23);
  const popup = page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  for (const text of ['Your tree is 41 m tall', 'A fruit has grown!', 'New look for your guardians: Spotty',
    'The next one grows at 23 m.']) assert.ok(popup.textContent.includes(text), text);
  page.press('Continue');
  assert.ok(page.text().includes('Era 2 is open'));
  assert.ok(!(await answerWith(3, 23)).text().includes('New look'));
});

test('the tree shows its fruits on its branches, and say how many', async () => {
  const { page } = await open(withLooks({ fruits: 3 }));
  const trees = () => page.screen.all('svg').filter((node) => node.attributes.role === 'img');
  const check = (names) => {
    assert.deepEqual(trees().map((tree) => tree.attributes.class), names);
    for (const tree of trees()) {
      const fruits = tree.all('image').filter((node) => node.attributes.class === 'fruit');
      assert.deepEqual(fruits.map((node) => node.attributes.href),
        ['peach', 'apple', 'peach'].map((name) => `./design/art/fruit-${name}.svg`));
      assert.equal(tree.attributes['aria-label'], 'World Tree: 41 m, 3 fruits');
    }
  };
  // S1 has the dark tree instead, without fruits. The player's own tree comes after Continue.
  check([]);
  assert.deepEqual(page.screen.all('img').filter(({ src }) => /tree|fruit/.test(src)).map(({ src }) => src),
    ['./design/art/tree-welcome.svg']);
  assert.ok(page.text().includes('41 m · 2 guardians'));
  page.press('Continue');
  check(['wide-tree']);
  for (let height = 0; height < 300; height += 1) {
    for (const { drawing, box: fruit } of wideTreeFruits({ height, fruits: 99 })) {
      assert.ok(existsSync(new URL(`../${drawing}`, import.meta.url)));
      assert.ok(fruit.x >= 0 && fruit.x + fruit.width <= WIDE_BOX.width && fruit.y + fruit.height < 540, `${height} m`);
    }
  }
});

test('choosing a look on S4 colours the fruits on the tree at once', async () => {
  const { page, card } = await open(withLooks({ fruits: 3 }));
  page.press('Continue');
  page.press('Collection');
  const fruits = () => page.screen.all('svg').find((node) => node.attributes.class === 'wide-tree').all('image').slice(1)
    .map((node) => node.attributes.href);
  assert.ok(fruits().every((file) => /(peach|apple)\.svg$/.test(file)));
  card('Spotty').listeners.click();
  assert.equal(fruits().length, 3);
  assert.ok(fruits().every((file) => file.endsWith('-spotty.svg')), fruits().join());
  page.press('Back');
  assert.ok(fruits().every((file) => file.endsWith('-spotty.svg')));
});

test('choosing a look on S4 colours every guardian, and it is remembered', async () => {
  const { page, card, cards, drawings, saved } = await open(withLooks({ fruits: 3 }));
  page.press('Continue');
  page.press('Collection');
  assert.deepEqual(cards().map((node) => node.name), ['button', 'button', 'div']);
  assert.ok(card('Stripy').textContent.includes('Needs 6 fruits'));
  assert.ok(drawings().includes(guardianDrawing({ id: 'testosaurus' })));
  card('Spotty').focus();
  card('Spotty').listeners.click();
  assert.equal(document.activeElement, card('Spotty'));
  assert.deepEqual([card('Plain'), card('Spotty')].map((node) => node.attributes['aria-pressed']), ['false', 'true']);
  for (const id of BOTH) assert.ok(drawings().includes(`./design/guardians/${id}-spotty.svg`), id);
  assert.ok(drawings().includes('./design/guardians/mockingbird-locked.svg'));
  page.press('Back');
  assert.ok(drawings().includes('./design/guardians/fakeling-dark-spotty.svg'));

  const again = await open(withLooks({ fruits: 3 }), saved);
  assert.ok(again.drawings().includes('./design/guardians/fakeling-spotty.svg'));
});

test('after a reset, the next game starts in the original look', async () => {
  const { page, saved } = await open(withLooks({ fruits: 6 }), new Map([['rootory.look', 'spotty'], ['rootory.player', 'keep']]),
    { reset: [{ ...withLooks(), save: null }] });
  page.press('Settings');
  page.screen.all('button').find((node) => node.textContent.startsWith('Reset progress')).listeners.click();
  await page.press('Delete my progress');
  assert.equal(wornColour(withLooks({ fruits: 6 }), saved.get('rootory.look')), '');
  assert.equal(saved.get('rootory.player'), 'keep');
});

test('fruits keep their place in the order of the backend', () => {
  assert.deepEqual(announcements(withLooks(), [{ type: 'fruit', number: 4 }, { type: 'era', number: 2 }])
    .map((entry) => Object.keys(entry)[0]), ['fruit', 'era']);
});

test('every look in seed.sql has its drawings for every guardian', () => {
  const seed = readFileSync(new URL('../supabase/seed.sql', import.meta.url), 'utf8');
  const rows = (table, pattern) => [...seed.match(new RegExp(`insert into public\\.${table} [\\s\\S]*?on conflict`))[0].matchAll(pattern)];
  const animals = rows('animals', /\('(\w+)', \d+/g).map(([, id]) => id);
  const looks = rows('guardian_looks', /\('(\w+)', \d+, '[^']+', (\d+)\)/g).filter(([, , needed]) => needed !== '0');
  assert.equal(animals.length, 12);
  assert.equal(looks.length, 5);
  for (const [, colour] of looks) {
    for (const file of [1, 2].flatMap((number) => [fruitDrawing(number, colour), branchDrawing(number, colour)])) {
      assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
    }
  }
  for (const id of animals) {
    for (const [, colour] of looks) {
      for (const kind of ['', 'dark']) {
        const file = guardianDrawing({ id }, kind, colour);
        assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
      }
    }
  }
});
