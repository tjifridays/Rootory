import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

const ROWS = ['Collection', 'Eras', 'How to play', 'Settings'];

// The gear and the rows of the menu. The hidden buttons of a laptop come after them on the page.
async function open(t, { isWide = false, replies = {} } = {}) {
  const width = { matches: isWide, addEventListener: (_, listener) => { width.change = listener; } };
  globalThis.matchMedia = () => width;
  t.after(() => { delete globalThis.matchMedia; });
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame()], ...replies });
  await run(page, () => backend);
  page.press('Continue');
  const menu = () => page.screen.all('div').find((node) => node.className === 'menu');
  const gear = () => page.screen.all('button').filter((node) => node.className?.startsWith('gear') && node.textContent.trim() === 'Menu').at(-1);
  const pressGear = () => { gear().focus(); gear().listeners.click(); };
  const pressRow = (name) => menu().all('button').find((node) => node.textContent.trim() === name).listeners.click();
  const selected = () => document.activeElement.textContent.trim();
  return { page, backend, width, menu, gear, pressGear, pressRow, selected };
}

test('on a phone the gear opens a menu with Collection, Eras, How to play and Settings', async (t) => {
  const { menu, gear, pressGear, selected } = await open(t);
  assert.equal(menu(), undefined);
  assert.equal(gear().attributes['aria-expanded'], 'false');
  pressGear();
  assert.deepEqual(menu().all('button').map((node) => node.textContent.trim()), ROWS);
  assert.equal(gear().attributes['aria-expanded'], 'true');
  assert.equal(selected(), 'Collection');
});

test('the gear, a tap outside, Escape and the browser\'s Back button close the menu', async (t) => {
  const { page, menu, gear, pressGear } = await open(t);
  const shown = page.text();
  const outside = () => page.screen.all('div').find((node) => node.className === 'menu-cover').listeners.click();
  for (const close of [pressGear, outside, () => page.key('Escape'), () => page.browser(-1)]) {
    pressGear();
    assert.equal(page.historyPlace(), 1);
    await close();
    await page.settle();
    assert.equal(menu(), undefined);
    assert.equal(page.text(), shown);
    assert.equal(document.activeElement, gear());
    assert.equal(page.historyPlace(), 0);
  }
  assert.equal(page.hasLeft(), false);
});

test('each row opens its screen, and one Back returns to the same question', async (t) => {
  const { page, menu, gear, pressGear, pressRow } = await open(t);
  const shown = page.text();
  for (const name of ROWS) {
    for (const back of [() => page.press('Back'), () => page.browser(-1)]) {
      pressGear();
      pressRow(name);
      assert.equal(menu(), undefined);
      assert.ok(page.button('Back'), name);
      assert.equal(page.historyPlace(), 1);
      await back();
      await page.settle();
      assert.equal(page.text(), shown);
      assert.equal(document.activeElement, gear());
      assert.equal(page.historyPlace(), 0);
    }
  }
});

test('while the menu is open, no key answers and Tab stays inside it', async (t) => {
  const { page, backend, pressGear, selected } = await open(t);
  pressGear();
  page.key('1');
  assert.deepEqual(backend.calls, [['load']]);
  const seen = Array.from({ length: 5 }, () => { page.key('Tab'); return selected(); });
  assert.deepEqual(seen, [...ROWS.slice(1), 'Menu', ROWS[0]]);
});

test('the gear cannot be pressed while an answer is checked', async (t) => {
  const { page, gear } = await open(t, { replies: { answer: [() => new Promise(() => {})] } });
  page.press('Option A');
  assert.equal(gear().disabled, true);
});

test('S12 explains the game in four steps, with the numbers of the backend', async (t) => {
  const game = makeGame();
  game.mode.animal_target = 7;
  game.eras[1].percent_needed = 35;
  const { page } = await open(t, { isWide: true, replies: { load: [game] } });
  page.press('How to play');
  assert.equal(page.screen.all('ol')[0].all('li').length, 4);
  assert.ok(page.text().includes('Get 7 right in a row'));
  assert.ok(page.text().includes('Complete 35% of an era'));
  assert.equal(document.activeElement.textContent, 'How to play');
  page.press('Back');
  assert.equal(document.activeElement.textContent, 'How to play'); // The button that opened it.
  assert.ok(page.button('Option A'));
});

test('a laptop keeps its separate buttons, and a window that becomes wide closes the menu', async (t) => {
  const laptop = await open(t, { isWide: true });
  assert.equal(laptop.gear(), undefined);
  laptop.page.press('Settings');
  assert.ok(laptop.page.text().includes('Reset progress'));

  const phone = await open(t);
  phone.pressGear();
  phone.width.matches = true;
  phone.width.change();
  await phone.page.settle();
  assert.equal(phone.menu(), undefined);
  assert.equal(phone.gear(), undefined);
  assert.ok(phone.page.button('Settings'));
  assert.equal(phone.page.historyPlace(), 0);
});
