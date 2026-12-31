import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.warn = () => {}; // The missing and blocked sounds below are deliberate.

const NAME = 'rootory.sound';
const PLAYER = 'rootory.player';

function stand(name, value) {
  Object.defineProperty(globalThis, name, { configurable: true, ...value });
}

// `start` is what the browser remembers. `fails` makes it refuse to save.
function useStorage(start = {}, fails = false) {
  const saved = new Map(Object.entries(start));
  stand('localStorage', { value: {
    getItem: (name) => saved.get(name) ?? null,
    setItem(name, value) {
      if (fails) throw new Error('full');
      saved.set(name, value);
    },
  } });
  return saved;
}

// Counts the notes that a real browser would play.
function useAudio(state = 'running', resume = async () => {}) {
  const heard = { notes: 0 };
  const ramp = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  stand('AudioContext', { value: class {
    state = state;
    currentTime = 0;
    resume() { return resume(); }
    createOscillator() { return { frequency: {}, connect() {}, start() { heard.notes += 1; }, stop() {} }; }
    createGain() { return { gain: ramp, connect() {} }; }
  } });
  return heard;
}

// A fresh copy of js/sound.js, as after a refresh.
let copies = 0;
const load = () => import(`../js/sound.js?copy=${copies += 1}`);

const UNLOCKS = [{ type: 'animal', id: 'fakeling' }, { type: 'era', number: 2 }];

async function openGame() {
  const page = openFakePage();
  const result = { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
    source_url: 'https://example.com/source', credit: null, unlocks: UNLOCKS };
  const game = makeGame({ animals: ['testosaurus', 'fakeling'] });
  await run(page, () => fakeBackend({ load: [game], answer: [{ ...game, result }], reset: [makeGame(null)] }));
  const row = () => page.screen.all('button').find((node) => node.textContent.startsWith('Sound '));
  return { page, row };
}

test('sound is on for a new player, and the choice is remembered', async () => {
  const saved = useStorage({ [PLAYER]: 'keep' });
  const first = await load();
  assert.equal(first.isSoundOn(), true);
  assert.equal(first.toggleSound(), false);
  assert.equal((await load()).isSoundOn(), false);
  assert.equal((await load()).toggleSound(), true);
  assert.equal((await load()).isSoundOn(), true);
  assert.deepEqual([...saved.keys()], [PLAYER, NAME]);
  assert.equal(saved.get(PLAYER), 'keep');
});

test('a damaged setting means sound on', async () => {
  for (const damaged of ['', '{"on":', 'false', 'OFF ']) {
    useStorage({ [NAME]: damaged });
    assert.equal((await load()).isSoundOn(), true, damaged);
  }
});

test('if the browser cannot save the choice, it still counts until the page closes', async () => {
  const isKept = async () => {
    const sound = await load();
    assert.equal(sound.toggleSound(), false);
    assert.equal(sound.isSoundOn(), false);
    assert.equal(sound.toggleSound(), true);
    assert.equal(sound.isSoundOn(), true);
  };
  useStorage({}, true);
  await isKept();
  stand('localStorage', { get() { throw new Error('blocked'); } });
  await isKept();
});

test('nothing plays while muted', async () => {
  useStorage();
  const heard = useAudio();
  const sound = await load();
  sound.toggleSound();
  await sound.playUnlock();
  assert.equal(heard.notes, 0);
  sound.toggleSound();
  await sound.playUnlock();
  assert.ok(heard.notes > 0);
});

test('missing, blocked or late sound causes no error', async (t) => {
  useStorage();
  stand('AudioContext', { value: undefined });
  await (await load()).playUnlock();

  const blocked = useAudio('suspended', async () => { throw new Error('blocked'); });
  await (await load()).playUnlock();
  assert.equal(blocked.notes, 0);

  const woken = useAudio('suspended');
  await (await load()).playUnlock();
  assert.ok(woken.notes > 0);

  t.mock.timers.enable({ apis: ['Date'] });
  const late = useAudio('suspended', async () => { t.mock.timers.tick(5000); });
  await (await load()).playUnlock();
  assert.equal(late.notes, 0);
});

// From here on, app.js uses its own copy of js/sound.js, which keeps the first AudioContext it makes.
const heard = {};

test('each unlock plays once, and an ordinary answer plays nothing', async () => {
  useStorage();
  heard.app = useAudio();
  const { page } = await openGame();
  page.press('Continue');
  await page.press('Option C');
  assert.equal(heard.app.notes, 0);
  page.press('Next');
  await page.settle();
  const one = heard.app.notes;
  assert.ok(one > 0);
  page.press('Continue');
  await page.settle();
  assert.equal(heard.app.notes, 2 * one);
  page.press(page.buttons().at(-1));
  await page.settle();
  assert.equal(heard.app.notes, 2 * one);
});

test('Mute on S2 silences the unlock, and changes nothing else on the screen', async () => {
  const saved = useStorage();
  const { page, row } = await openGame();
  page.press('Continue');
  const before = page.buttons();
  page.press('Mute');
  assert.deepEqual(page.buttons(), before.map((name) => (name === 'Mute' ? 'Unmute' : name)));
  assert.equal(document.activeElement, page.button('Unmute'));
  assert.equal(saved.get(NAME), 'off');
  page.press('Settings');
  assert.ok(row().textContent.startsWith('Sound off'));
  page.press('Back');
  const quiet = heard.app.notes;
  await page.press('Option C');
  page.press('Next');
  await page.settle();
  assert.equal(heard.app.notes, quiet);
});

test('Sound on S6 is the same setting, and Reset keeps it', async () => {
  const saved = useStorage();
  const { page, row } = await openGame();
  page.press('Continue');
  page.press('Settings');
  assert.ok(row().textContent.startsWith('Sound on'));
  row().listeners.click();
  assert.ok(row().textContent.startsWith('Sound off'));
  page.press('Back');
  assert.ok(page.button('Unmute'));
  page.press('Settings');
  page.screen.all('button').find((node) => node.textContent.startsWith('Reset progress')).listeners.click();
  await page.press('Delete my progress');
  assert.equal(saved.get(NAME), 'off');
  page.press('Settings');
  assert.ok(row().textContent.startsWith('Sound off'));
});

test('the unlock animation runs only for players who have not asked for reduced motion', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8').replaceAll('\r', '');
  const allowed = css.match(/@media \(prefers-reduced-motion: no-preference\) \{\n[\s\S]*?\n\}/g).join('\n');
  assert.ok(allowed.includes('animation: unlock'));
  assert.equal(css.split('animation: unlock').length, 2);
});

test('Settings and Mute lie above the question, so a mouse or finger can press them', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8').replaceAll('\r', '');
  const layer = (name) => Number(css.match(new RegExp(`\\n\\.${name} \\{[^}]*?z-index: (\\d+)`))[1]);
  assert.ok(layer('gear') > layer('play'));
  assert.ok(layer('gear') < layer('popup'));
});
