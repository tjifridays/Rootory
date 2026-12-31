import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { gameLink, shareText } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const SHARE = 'Share my tree';
const FAILED = 'Copying did not work. Select this text and copy it.';
const LINK = 'https://rootory.test/play/';
const TWO = 'My World Tree is 12 m tall with 2 guardians. Can you beat it?';

// `clipboard` stands in for the browser's. Leave it out for a browser that has none.
async function openCollection(clipboard, save = { height: 12, animals: ['testosaurus', 'fakeling'] }) {
  const page = openFakePage();
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard }, configurable: true });
  const backend = fakeBackend({ load: [makeGame(save)] });
  await run(page, () => backend);
  page.press('Continue');
  page.press('Collection');
  return { page, backend, has: (text) => assert.ok(page.text().includes(text), text) };
}

function workingClipboard() {
  const copied = [];
  return { copied, writeText: async (text) => { copied.push(text); } };
}

test('the message uses the real height and guardian count', () => {
  assert.equal(shareText({ height: 12, animals: ['a', 'b', 'c'] }),
    'My World Tree is 12 m tall with 3 guardians. Can you beat it?');
  assert.equal(shareText({ height: 0, animals: ['a'] }),
    'My World Tree is 0 m tall with 1 guardian. Can you beat it?');
});

test('the link has nothing after ? or #', () => {
  for (const end of ['', '?a=1', '#b', '?a=1#b', '?a=x?y#b?c']) assert.equal(gameLink(LINK + end), LINK);
  assert.equal(gameLink('http://localhost:3000/index.html?x'), 'http://localhost:3000/index.html');
  assert.equal(gameLink('https://name:secret@rootory.test/play/'), LINK);
});

test('nothing is copied until the player presses the button', async () => {
  const clipboard = workingClipboard();
  const { has } = await openCollection(clipboard);
  has("Copies a short message and the game's link.");
  assert.deepEqual(clipboard.copied, []);
});

test('the button copies the message and the link, and says "Copied" for 3 seconds', async (t) => {
  const clipboard = workingClipboard();
  const { page, backend, has } = await openCollection(clipboard);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await page.press(SHARE);
  assert.deepEqual(clipboard.copied, [`${TWO}\n${LINK}`]);
  has('Paste it to a friend:');
  has(TWO);
  assert.deepEqual(page.buttons(), ['Rootory home', 'Back', 'Copied']);
  assert.equal(document.activeElement.textContent.trim(), 'Copied'); // The keyboard keeps its place.

  t.mock.timers.tick(2000);
  await page.press('Copied'); // A second press starts the 3 seconds again.
  t.mock.timers.tick(2000);
  assert.ok(page.button('Copied'));
  t.mock.timers.tick(1000);
  assert.ok(page.button(SHARE));
  has(TWO);
  assert.deepEqual(backend.calls, [['load']]);
});

test('if copying fails, the text is shown and the game carries on', async () => {
  const refuses = { writeText: async () => { throw new Error('not allowed'); } };
  for (const clipboard of [refuses, undefined]) {
    const { page, has } = await openCollection(clipboard);
    let selected;
    globalThis.getSelection = () => ({ selectAllChildren: (node) => { selected = node; } });
    await page.press(SHARE);
    has(FAILED);
    assert.equal(selected.textContent, `${TWO}\n${LINK}`);
    assert.deepEqual(page.buttons(), ['Rootory home', 'Back', SHARE]);
    page.press('Back');
    has('Which of these is made up?');
    delete globalThis.getSelection;
  }
});

test('after a failure, a copy that works replaces the message', async (t) => {
  let isBroken = true;
  const { page, has } = await openCollection({ writeText: async () => { if (isBroken) throw new Error(); } });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await page.press(SHARE);
  isBroken = false;
  await page.press(SHARE);
  has('Paste it to a friend:');
  assert.ok(!page.text().includes(FAILED));
});

test('leaving S4 before the copy is finished changes nothing on the next screen', async () => {
  let finish;
  const { page } = await openCollection({ writeText: () => new Promise((done) => { finish = done; }) });
  const pressed = page.press(SHARE);
  page.press('Back');
  const shown = page.text();
  finish();
  await pressed;
  assert.equal(page.text(), shown);
});
