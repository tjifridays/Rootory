import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const SHARE = 'Share my tree';
const FRIENDS = 'Share with friends';
const FAILED = 'The picture could not be made. Press the button to try again.';
const LOOKS = [{ id: 'plain', name: 'Plain', fruits_needed: 0 }, { id: 'porcelain', name: 'Test look', fruits_needed: 1 }];

// Stands in for the browser's canvas, share menu and downloads, and keeps what they were given.
// `share` is what navigator.share does. Leave it out for a browser that cannot share files.
// `copy` is what the clipboard does. Leave it out for a browser that cannot copy pictures.
async function open(t, { isTouch = false, userAgent = 'Android', referrer = '', menuTime = 3000, share, copy, missing = () => false, replies = {}, save } = {}) {
  const page = openFakePage();
  const seen = { texts: [], drawings: [], shared: [], saved: [], steps: [], isBroken: false };
  const pen = new Proxy({}, {
    get: (own, name) => own[name] ?? ({
      measureText: () => ({ width: 1 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      fillText: (text) => seen.texts.push(text),
      drawImage: ({ src }) => seen.drawings.push(src),
    }[name] ?? (() => {})),
  });
  const create = document.createElement;
  document.createElement = (name) => {
    const node = create(name);
    if (name === 'canvas') Object.assign(node, { getContext: () => pen, toBlob: (done) => done(seen.isBroken ? null : new Blob(['png'])) });
    if (name === 'a') node.click = () => { seen.saved.push(node.download.replace(/-\d+(?=\.png$)/, '')); seen.steps.push('save'); };
    return node;
  };
  const fakes = {
    Image: class {
      set src(address) {
        this.address = address;
        queueMicrotask(() => (missing(address) ? this.onerror() : this.onload()));
      }
      get src() { return this.address; }
    },
    getComputedStyle: () => ({ getPropertyValue: () => '#000', fontFamily: 'sans' }),
    matchMedia: (query) => ({ matches: query.includes('coarse') ? isTouch : true, addEventListener() {} }),
    ClipboardItem: class { constructor(kinds) { this.kinds = kinds; } },
    navigator: {
      userAgent,
      ...(share && { canShare: () => true, share: async (data) => { seen.shared.push(data); seen.steps.push('share'); clock += menuTime; return share(); } }),
      ...(copy && { clipboard: { write: async ([item]) => { seen.steps.push(`copy ${Object.keys(item.kinds)}`); return copy(); } } }),
    },
  };
  for (const [name, value] of Object.entries(fakes)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    t.after(() => (old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]));
  }
  document.referrer = referrer;
  let clock = Date.now();
  t.mock.method(Date, 'now', () => clock); // `menuTime` is how long the share menu is open.
  t.mock.method(URL, 'createObjectURL', () => 'blob:test');
  t.mock.method(URL, 'revokeObjectURL', () => {});
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const backend = fakeBackend({
    load: [{ ...makeGame(save ?? { height: 12, animals: ['testosaurus', 'fakeling'], fruits: 1, next_fruit: 20 }), looks: LOOKS }],
    ...replies,
  });
  page.pitch.append(document.createElement('span'));
  await run(page, () => backend);
  page.press('Continue');
  return { page, seen, backend, has: (text) => assert.ok(page.text().includes(text), text) };
}

test('on a computer the button saves a PNG, and says so for 3 seconds', async (t) => {
  const { page, seen, backend, has } = await open(t);
  page.press('Collection');
  has('Makes a picture of your tree and guardians.');
  assert.deepEqual(seen.saved, []);
  await page.press(SHARE);
  assert.deepEqual(seen.saved, ['rootory.png']);
  has('Your picture is in your downloads. Send it to a friend!');
  assert.equal(document.activeElement.textContent.trim(), 'Saved'); // The keyboard keeps its place.
  t.mock.timers.tick(3000);
  assert.ok(page.button(SHARE));
  assert.deepEqual(backend.calls, [['load']]);
});

test('on a phone the button opens the share menu with only the picture', async (t) => {
  const { page, seen } = await open(t, { isTouch: true, share: () => {}, copy: () => {} });
  page.press('Collection');
  await page.press(SHARE);
  assert.deepEqual(Object.keys(seen.shared[0]), ['files']); // No message and no link.
  const [file] = seen.shared[0].files;
  assert.equal(file.name, 'rootory.png');
  assert.equal(file.type, 'image/png');
});

test('a phone copies the picture before the share menu opens', async (t) => {
  let isAllowed = true;
  const { page, seen, has } = await open(t, { isTouch: true, share: () => {}, copy: () => { if (!isAllowed) throw new Error('no'); } });
  page.press('Collection');
  await page.press(SHARE);
  assert.deepEqual(seen.steps, ['copy image/png', 'share']);
  has('Your picture is copied. Paste it into a chat. If it did not arrive, press and hold it here');
  isAllowed = false;
  await page.press(SHARE);
  has('This is your picture. If it did not arrive, press and hold it here');
});

test('inside another app the share menu stays closed, because it would drop the picture', async (t) => {
  for (const app of [{ referrer: 'android-app://com.example.chat/' }, { userAgent: 'Mozilla/5.0 (Linux; Android 15; Phone; wv) Chrome/140' }]) {
    const { page, seen, has } = await open(t, { ...app, isTouch: true, share: () => {}, copy: () => {} });
    page.press('Collection');
    await page.press(SHARE);
    assert.deepEqual(seen.steps, ['copy image/png']);
    assert.equal(shownPictures(page), 1);
    has('Your picture is copied. Paste it into a chat. Or press and hold it here to share or save it.');
    t.mock.restoreAll();
    t.mock.timers.reset();
  }
});

test('a clipboard that never answers does not hold up the share menu', async (t) => {
  const { page, seen } = await open(t, { isTouch: true, share: () => {}, copy: () => new Promise(() => {}) });
  page.press('Collection');
  const pressed = page.press(SHARE);
  await new Promise(setImmediate); // The picture is drawn, and the copy has started.
  assert.deepEqual(seen.steps, ['copy image/png']);
  t.mock.timers.tick(1000);
  await pressed;
  assert.deepEqual(seen.steps, ['copy image/png', 'share']);
});

test('a computer copies the picture as well as saving it', async (t) => {
  const { page, seen, has } = await open(t, { copy: () => {} });
  page.press('Collection');
  await page.press(SHARE);
  assert.deepEqual(seen.steps, ['copy image/png', 'save']);
  has('Your picture is copied and in your downloads.');
});

const shownPictures = (page) => page.screen.all('img').filter((node) => node.className === 'shared-picture').length;

test('after the share menu the picture is on the page, also if the menu was closed or failed', async (t) => {
  const errors = [undefined, Object.assign(new Error(), { name: 'AbortError' }), new Error('not allowed')];
  const { page, seen, has } = await open(t, { isTouch: true, copy: () => {}, share: () => { const error = errors.shift(); if (error) throw error; } });
  page.press('Collection');
  assert.equal(shownPictures(page), 0);
  for (const text of ['If it did not arrive', 'If it did not arrive', 'Or press and hold it here']) {
    await page.press(SHARE);
    assert.equal(shownPictures(page), 1);
    has(text);
  }
  assert.deepEqual(seen.saved, []); // Only its own button saves on a phone.
  page.press('Save picture');
  assert.deepEqual(seen.saved, ['rootory.png']);
  has('press and hold it here, or take a screenshot');
  assert.equal(shownPictures(page), 1);
});

test('a phone browser that cannot share files still shows the picture', async (t) => {
  const { page, seen, has } = await open(t, { isTouch: true });
  page.press('Collection');
  await page.press(SHARE);
  assert.equal(shownPictures(page), 1);
  has('This is your picture.');
  assert.deepEqual(seen.saved, []);
  assert.ok(page.button('Save picture'));
});

test('on S8, Tab reaches Save picture once it is there', async (t) => {
  const reply = { ...makeGame({ height: 13, animals: ['testosaurus', 'fakeling'] }),
    result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
      source_url: 'https://example.com/', credit: null, unlocks: [{ type: 'animal', id: 'fakeling' }] } };
  const { page } = await open(t, { isTouch: true, replies: { answer: [reply] } });
  await page.press('Option C');
  page.press('Next');
  const stops = (count) => new Set(Array.from({ length: count }, () => {
    page.key('Tab');
    return document.activeElement.textContent.trim();
  }));
  assert.deepEqual(stops(4), new Set([FRIENDS, 'Continue']));
  await page.press(FRIENDS);
  assert.deepEqual(stops(6), new Set([FRIENDS, 'Save picture', 'Continue']));
});

test('the collection picture has the height, every guardian and the look from the backend', async (t) => {
  const { page, seen } = await open(t);
  page.press('Collection');
  await page.press(SHARE);
  for (const text of ['My World Tree', '12 m · 2 of 3 guardians', 'Fakeling', 'Testosaurus', 'Locked', 'Rootory']) {
    assert.ok(seen.texts.includes(text), text);
  }
  assert.ok(!seen.texts.some((text) => text.includes('Mockingbird') || text.includes('http')));
  assert.ok(seen.drawings.includes('./design/guardians/mockingbird-locked.svg'));
  assert.ok(seen.drawings.includes('./design/art/tree-wide/12.svg'));
  t.mock.timers.tick(3000); // The button says Saved until then.
  const looks = page.screen.all('section').find((node) => node.className === 'looks').all('button');
  looks[1].listeners.click();
  await page.press(SHARE);
  assert.ok(seen.drawings.includes('./design/guardians/fakeling-porcelain.svg'));
});

test('a new guardian and a new fruit each have their own picture', async (t) => {
  const reply = {
    ...makeGame({ height: 13, animals: ['testosaurus', 'fakeling'], fruits: 1, next_fruit: 20 }), looks: LOOKS,
    result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
      source_url: 'https://example.com/', credit: null, unlocks: [{ type: 'animal', id: 'fakeling' }, { type: 'fruit', number: 1 }] },
  };
  const { page, seen } = await open(t, { replies: { answer: [reply] } });
  await page.press('Option C');
  page.press('Next');
  await page.press(FRIENDS);
  assert.ok(seen.texts.includes('The Fakeling joined me!'));
  assert.ok(seen.texts.includes('I now have 2 of 3 guardians'));
  page.press('Continue');
  await page.press(FRIENDS);
  assert.ok(seen.texts.includes('A fruit has grown!'));
  assert.ok(seen.texts.includes('My World Tree is 13 m tall'));
  assert.equal(seen.saved.length, 2);
  for (const file of seen.drawings.filter((address) => address.includes('/art/'))) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
  }
});

test('a guardian without a drawing shows its emoji', async (t) => {
  const { page, seen } = await open(t, { missing: (address) => address.includes('fakeling') });
  page.press('Collection');
  await page.press(SHARE);
  assert.ok(seen.texts.includes('🧦'));
});

test('if the picture cannot be made, the game says so, and the next press tries again', async (t) => {
  const { page, seen, has } = await open(t);
  seen.isBroken = true;
  page.press('Collection');
  await page.press(SHARE);
  has(FAILED);
  seen.isBroken = false;
  await page.press(SHARE);
  assert.deepEqual(seen.saved, ['rootory.png']);
  page.press('Back');
  has('Which of these is made up?');
});

// The last test, because the page remembers a broken menu until it is loaded again.
test('a share menu that is done at once dropped the picture, and is not opened again', async (t) => {
  const { page, seen, has } = await open(t, { isTouch: true, menuTime: 20, share: () => {}, copy: () => {} });
  page.press('Collection');
  await page.press(SHARE);
  assert.deepEqual(seen.steps, ['copy image/png', 'share']);
  has('Or press and hold it here to share or save it.');
  await page.press(SHARE);
  assert.deepEqual(seen.steps, ['copy image/png', 'share', 'copy image/png']);
});
