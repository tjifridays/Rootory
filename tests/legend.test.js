import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const STORY = 'Once upon a test, a Testosaurus helped a friend.';
const SOURCE = 'https://example.com/legend';
const HINT = 'Tap a guardian to read its story or put it on display.';
const SHARE = 'Share with friends';
const LINK = 'https://rootory.test/play/';

// Testosaurus has a story, the other owned guardian has none, and the last one is locked.
function withStory(source = SOURCE) {
  const game = makeGame({ height: 12, animals: ['testosaurus', 'fakeling'] });
  Object.assign(game.animals[1], { legend: STORY, legend_source_url: source });
  return game;
}

async function openCollection(game = withStory()) {
  const page = openFakePage();
  await run(page, () => fakeBackend({ load: [game] }));
  page.press('Continue');
  page.press('Collection');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const guardian = () => page.screen.all('button').find((node) => /Read its story/.test(node.attributes['aria-label']));
  const open = () => { guardian().focus(); guardian().listeners.click(); };
  return { page, popup, guardian, open };
}

test('S4: only an owned guardian with a story is a button', async () => {
  const { page, guardian } = await openCollection();
  assert.deepEqual(page.screen.all('ul')[0].all('button').map((node) => node.attributes['aria-label']),
    ['Testosaurus. On display, left. Read its story']);
  assert.ok(guardian().textContent.includes('Testosaurus'));
  assert.ok(page.text().includes(HINT));
});

test('S4: without any story, no guardian is a button and the line is left out', async () => {
  const { page } = await openCollection(makeGame({ animals: ['testosaurus'] }));
  assert.deepEqual(page.screen.all('ul')[0].all('button'), []);
  assert.ok(!page.text().includes(HINT));
});

test('S4: a locked guardian stays plain even if a story is sent', async () => {
  const game = withStory();
  game.animals[2].legend = STORY;
  const { page } = await openCollection(game);
  assert.equal(page.screen.all('ul')[0].all('button').length, 1);
});

test('S9 shows the story and its source, over an S4 that cannot be used', async () => {
  const { page, popup, open } = await openCollection();
  open();
  for (const text of ['Testosaurus', 'A legend', STORY]) assert.ok(popup().textContent.includes(text), text);
  const [link] = popup().all('a');
  assert.deepEqual([link.href, link.target, link.rel, link.textContent],
    [SOURCE, '_blank', 'noopener noreferrer', 'See the source (opens in a new tab)']);
  assert.equal(page.screen.children[0].inert, true);
  assert.equal(document.activeElement.textContent, 'Testosaurus');
  const front = popup().all('div').find((node) => node.className === 'front');
  assert.equal(front.attributes['aria-hidden'], 'true');
});

test('S9: a source that is not https is not a link', async () => {
  const { popup, open } = await openCollection(withStory('javascript:alert(1)'));
  open();
  assert.deepEqual(popup().all('a'), []);
  assert.ok(popup().textContent.includes(STORY));
});

test('S9: Close, Escape and a press outside return to the same S4 and the same guardian', async () => {
  const { page, popup, guardian, open } = await openCollection();
  const before = page.screen.children;
  const outside = () => {
    const cover = page.screen.children[1];
    cover.listeners.click({ target: popup() }); // A press on the card itself.
    assert.ok(popup());
    cover.listeners.click({ target: cover });
  };
  for (const close of [() => page.press('Close'), () => page.key('Escape'), outside]) {
    open();
    assert.ok(popup());
    close();
    assert.equal(popup(), undefined);
    assert.deepEqual(page.screen.children, before);
    assert.equal(document.activeElement, guardian());
  }
  page.key('Escape'); // Now it closes S4.
  assert.ok(page.text().includes('Which of these is made up?'));
});

test('S9: Tab moves only between the source, the two places and Close', async () => {
  const { page, open } = await openCollection();
  open();
  const stops = [false, false, false, false, false, true].map((shiftKey) => {
    page.key('Tab', { shiftKey });
    return document.activeElement.textContent.trim().split('\n')[0];
  });
  const source = 'See the source (opens in a new tab)';
  assert.deepEqual(stops, [source, 'Left', 'Right', 'Close', source, 'Close']);
});

test("the browser's Back button closes S9 and S4 together", async () => {
  const { page, popup, open } = await openCollection();
  open();
  await page.browser(-1);
  assert.equal(popup(), undefined);
  assert.ok(page.text().includes('Which of these is made up?'));
  assert.equal(page.historyPlace(), 0);
  page.press('Collection'); // Nothing is left of the pop-up.
  page.key('Escape');
  assert.ok(page.text().includes('Which of these is made up?'));
});

async function openUnlocks(clipboard) {
  const page = openFakePage();
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard }, configurable: true });
  const piece = { number: 1, title: 'Test piece', body: 'A test story.', source_url: SOURCE };
  const reply = {
    ...makeGame({ height: 13, animals: ['testosaurus', 'fakeling'], story_pieces: [piece], fruits: 1, next_fruit: 20 }),
    result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
      source_url: SOURCE, credit: null, unlocks: [{ type: 'animal', id: 'fakeling' }, { type: 'story', number: 1 },
        { type: 'fruit', number: 1 }, { type: 'era', number: 2 }] },
  };
  await run(page, () => fakeBackend({ load: [makeGame()], answer: [reply] }));
  page.press('Continue');
  await page.press('Option C');
  page.press('Next');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  const buttons = () => popup().all('button').map((node) => node.textContent.trim());
  return { page, popup, buttons };
}

const MESSAGE = 'I found the Fakeling in Rootory! I now have 2 of 3 guardians. Which one will guard your tree?';

test('S8: only a new guardian can be shared, above Continue', async () => {
  const { page, buttons } = await openUnlocks();
  const seen = [];
  for (let step = 0; step < 4; step += 1) {
    seen.push(buttons());
    page.press('Continue');
  }
  assert.deepEqual(seen, [[SHARE, 'Continue'], ['Continue'], ['Continue'], ['Continue']]);
});

test("S8: Share with friends copies the backend's name and numbers, and the game's own link", async (t) => {
  const copied = [];
  const { page, popup, buttons } = await openUnlocks({ writeText: async (text) => { copied.push(text); } });
  assert.deepEqual(copied, []);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await page.press(SHARE);
  assert.deepEqual(copied, [`${MESSAGE}\n${LINK}`]);
  assert.ok(popup().textContent.includes('Paste it to a friend:'));
  assert.deepEqual(buttons(), ['Copied', 'Continue']);
  t.mock.timers.tick(3000);
  assert.deepEqual(buttons(), [SHARE, 'Continue']);
});

test('S8: if copying fails, the text is shown and Continue still works', async () => {
  const { page, popup } = await openUnlocks();
  await page.press(SHARE);
  assert.ok(popup().textContent.includes('Copying did not work. Select this text and copy it.'));
  assert.ok(popup().textContent.includes(`${MESSAGE}\n${LINK}`));
  page.press('Continue');
  assert.ok(popup().textContent.includes('Test piece'));
});

test('the card turns over only for players who have not asked for reduced motion', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8').replaceAll('\r', '');
  const allowed = [...css.matchAll(/@media \(prefers-reduced-motion: no-preference\) \{\n[\s\S]*?\n\}/g)].map(String).join();
  assert.ok(allowed.includes('animation: turn-over'));
  assert.equal(css.split('animation: turn-over').length, 2);
  assert.match(css.replace(allowed, ''), /\.front \{[^}]*display: none;/);
});

test('seed.sql has the same stories and sources as docs/Guardian Stories.md', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r', '');
  const rows = read('supabase/seed.sql').match(/^insert into public\.animals [\s\S]*?^on conflict/m)[0];
  const inSeed = [...rows.matchAll(/\('(\w+)', \d+, '\w+', '[^']+',\s*'((?:[^']|'')+)',\s*'(https:[^']+)'\)/g)]
    .map(([, id, story, source]) => [id, story.replaceAll("''", "'"), source]);
  const written = [...read('docs/Guardian Stories.md')
    .matchAll(/^## (\w+)\n\n\*\*Story:\*\* (.+)\n\n\*\*Source:\*\* (\S+)$/gm)].map((match) => match.slice(1));
  assert.equal(inSeed.length, 12);
  assert.deepEqual(inSeed, written);
});
