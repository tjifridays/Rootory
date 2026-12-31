import test from 'node:test';
import assert from 'node:assert/strict';
import { BUTTON_SOUNDS, MUSIC, makeNote } from '../js/music.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The unanswered question at the end is deliberate.

const saved = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (name) => saved.get(name) ?? null, setItem: (name, value) => saved.set(name, value) } });

// Counts what a real browser would play: a button at once, and a note of the music at its time.
const heard = { presses: 0, notes: 0 };
const part = () => ({ connect() {}, disconnect() {}, gain: { setTargetAtTime() {} }, threshold: {} });
Object.defineProperty(globalThis, 'AudioContext', { configurable: true, value: class {
  state = 'running';
  sampleRate = 1000;
  currentTime = 0;
  createDynamicsCompressor = part;
  createConvolver = part;
  createGain = part;
  createBuffer = (_, length) => ({ copyToChannel() {}, getChannelData: () => new Float32Array(length) });
  createBufferSource = () => ({ connect() {}, start(when) { heard[when ? 'notes' : 'presses'] += 1; } });
  suspend() { this.state = 'suspended'; }
  async resume() { this.state = 'running'; }
} });
const { run } = await import('../js/app.js');

async function open(t) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame()] });
  await run(page, () => backend);
  const row = (start) => page.screen.all('button').find((node) => node.textContent.startsWith(start));
  // Like a real press: the page hears it first, and then the button does its work.
  const press = async (node) => {
    page.main.listeners.click({ target: { closest: () => ({ getAttribute: (name) => node.attributes[name] ?? null }) } });
    node.listeners.click();
    await page.settle();
  };
  const notes = () => { // How many notes the next three seconds bring.
    const before = heard.notes;
    t.mock.timers.tick(3000);
    return heard.notes - before;
  };
  return { page, row, press, notes };
}

test('every sound can be made and stays within its limits', () => {
  const { notes, beats, pace } = MUSIC;
  for (const note of notes) {
    assert.ok(note[0] >= 0 && note[0] < beats && note[3] > 0 && note[3] < 0.5, String(note));
    assert.ok(makeNote(note, pace).every((v) => Math.abs(v) <= 1), String(note)); // Not true for NaN.
  }
  for (const { make } of Object.values(BUTTON_SOUNDS)) assert.ok(make().every((v) => Math.abs(v) <= 1));
});

test('buttons are marked with their kind of sound', async (t) => {
  const { page, press } = await open(t);
  const kind = (name) => page.button(name).attributes['data-sound'];
  assert.equal(kind('Continue'), 'main');
  assert.equal(kind('Settings'), undefined);
  await press(page.button('Continue'));
  assert.equal(kind('Option C'), 'answer');
  assert.equal(kind('Collection'), undefined);
  await press(page.button('Mute')); // The next test starts in silence.
});

test('the first press starts the music, and Mute stops everything until sound is on again', async (t) => {
  saved.clear();
  const { page, press, notes } = await open(t);
  assert.equal(notes(), 0);
  const before = heard.presses;
  await press(page.button('Continue'));
  assert.equal(heard.presses, before + 1);
  assert.ok(notes() > 0);
  await press(page.button('Mute'));
  const muted = heard.presses;
  assert.equal(notes(), 0);
  await press(page.button('Collection'));
  assert.equal(heard.presses, muted);
  assert.equal(notes(), 0);
  await press(page.button('Back'));
  await press(page.button('Unmute'));
  assert.ok(notes() > 0);
  await press(page.button('Mute'));
});

test('Sound in Settings stops and starts the music too', async (t) => {
  saved.clear();
  saved.set('rootory.sound', 'off');
  const { page, row, press, notes } = await open(t);
  await press(page.button('Settings'));
  assert.equal(notes(), 0);
  for (let round = 0; round < 3; round += 1) {
    await press(row('Sound off'));
    assert.ok(notes() > 0);
    await press(row('Sound on'));
    assert.equal(notes(), 0);
  }
});

test('an answer key sounds like the answer button', async (t) => {
  saved.clear();
  const { page, press } = await open(t);
  await press(page.button('Continue'));
  const before = heard.presses;
  page.key('5'); // Not an answer.
  assert.equal(heard.presses, before);
  page.key('1');
  assert.equal(heard.presses, before + 1);
  await page.settle();
});
