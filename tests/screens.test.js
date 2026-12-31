import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { guardianCountText } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const ANONYMOUS = 'No login. Your progress is saved online with an anonymous ID.';
const UNREACHABLE = 'Rootory cannot be reached right now. Your progress is safe.';

async function open(replies) {
  const page = openFakePage();
  const backend = fakeBackend(replies);
  await run(page, () => backend);
  return { page, backend };
}

test('S1 shows Start and the anonymous ID line to a new player', async () => {
  const { page, backend } = await open({ load: [() => null] });
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  assert.ok(page.text().includes(ANONYMOUS));
  assert.equal(page.pitch.hidden, false);
  assert.deepEqual(backend.calls, [['load']]);
});

test('S1 treats a game without a save as a new player', async () => {
  const { page } = await open({ load: [makeGame(null)] });
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

test('S1 shows no button until the backend replies', async () => {
  let reply;
  const page = openFakePage();
  const finished = run(page, () => fakeBackend({ load: [() => new Promise((done) => { reply = done; })] }));
  assert.deepEqual(page.buttons(), []);
  reply(null);
  await finished;
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});

// The names of the guardians that are shown as drawings.
const shown = (page) => page.screen.all('img').map(({ alt }) => alt).filter(Boolean);

test('S1 shows a returning player their height, guardian and Continue', async () => {
  const { page } = await open({ load: [makeGame({ height: 4 })] });
  assert.deepEqual(page.buttons(), ['Settings', 'Continue']);
  assert.ok(page.text().includes('4 m · 1 guardian'));
  assert.deepEqual(shown(page), ['Testosaurus']);
  assert.deepEqual(trees(page), [DARK_TREE]);
  assert.ok(!page.text().includes('1 guardians'));
  assert.ok(!page.text().includes(ANONYMOUS));
  page.press('Continue');
  assert.ok(trees(page).includes('./design/art/tree-wide/4.svg'), 'their own tree');
  assert.ok(!trees(page).includes(DARK_TREE));
});

const DARK_TREE = './design/art/tree-welcome.svg';
const trees = (page) => [
  ...page.screen.all('img').map(({ src }) => src), ...page.screen.all('image').map(({ attributes }) => attributes.href),
].filter((address) => /tree|fruit/.test(address));

test('S1 shows the slogan to new and returning players, and not on the reveal or an error', async () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('<p id="pitch">Grow a World Tree through the stories of humanity</p>'));
  const { page } = await open({ load: [() => null], start: [makeGame()] });
  assert.equal(page.pitch.hidden, false);
  await page.press('Start');
  assert.equal(page.pitch.hidden, true, 'the opening');
  page.press('Skip to your guardian');
  assert.equal(page.pitch.hidden, true, 'the reveal');
  assert.equal((await open({ load: [makeGame()] })).page.pitch.hidden, false);
  assert.equal((await open({ load: [new Error('offline')] })).page.pitch.hidden, true);
});

test('S1 always shows the same dark tree, without fruits, whatever the height', async () => {
  assert.ok(existsSync(new URL(`../${DARK_TREE}`, import.meta.url)));
  for (const game of [null, makeGame({ height: 0 }), makeGame({ height: 59, fruits: 5 })]) {
    const { page } = await open({ load: [() => game] });
    assert.deepEqual(trees(page), [DARK_TREE]);
  }
});

test('S1 shows no tree when the game cannot load', async () => {
  const { page } = await open({ load: [new Error('offline')] });
  assert.deepEqual(trees(page), []);
  const broken = openFakePage();
  await run(broken, () => { throw new TypeError('supabase is undefined'); });
  assert.deepEqual(trees(broken), []);
});

test('S1 counts every guardian, and shows the newest two', async () => {
  const two = await open({ load: [makeGame({ height: 9, animals: ['testosaurus', 'fakeling'] })] });
  assert.ok(two.page.text().includes('9 m · 2 guardians'));
  assert.deepEqual(shown(two.page), ['Testosaurus', 'Fakeling']);
  const three = await open({ load: [makeGame({ animals: ['testosaurus', 'fakeling', 'mockingbird'] })] });
  assert.ok(three.page.text().includes('3 guardians'));
  assert.deepEqual(shown(three.page), ['Fakeling', 'Mockingbird']);
});

test('the guardian count uses the right word', () => {
  assert.equal(guardianCountText({ animals: ['a'] }), '1 guardian');
  assert.equal(guardianCountText({ animals: ['a', 'b'] }), '2 guardians');
});

test('Start shows "Starting…", then the guardian, then S2', async () => {
  let reply;
  const { page, backend } = await open({
    load: [() => null],
    start: [() => new Promise((done) => { reply = done; })],
  });
  const started = page.press('Start');
  assert.deepEqual(page.buttons(), ['Settings', 'Starting…']);
  assert.equal(page.button('Starting…').disabled, true);
  page.press('Starting…');
  reply(makeGame());
  await started;
  page.press('Skip to your guardian'); // tests/opening.test.js checks the opening itself.
  assert.equal(backend.calls.filter(([name]) => name === 'start').length, 1);
  assert.ok(page.screen.all('img').some(({ src }) => src === './design/guardians/testosaurus.svg'));
  assert.ok(page.text().includes('The Testosaurus guards your tree.'));
  assert.deepEqual(page.buttons(), ['Settings', 'Answer your first question']);

  page.press('Answer your first question');
  assert.ok(page.text().includes('Age of Tests'));
});

test('Continue opens S2 with the current era, height and guardian, without another call', async () => {
  const { page, backend } = await open({
    load: [makeGame({ height: 14, animals: ['fakeling', 'testosaurus'], highest_era: 2, current_era: 2 })],
  });
  page.press('Continue');
  assert.deepEqual(shown(page), ['Fakeling', 'Testosaurus']);
  for (const text of ['Era 2: Age of Stand-ins', '14 m']) {
    assert.ok(page.text().includes(text), text);
  }
  assert.ok(!page.text().includes('Age of Tests'));
  assert.equal(page.pitch.hidden, true);
  assert.deepEqual(backend.calls, [['load']]);
});

test('if the backend cannot be reached, S1 offers Try again and never Start', async () => {
  const { page } = await open({ load: [new Error('offline'), new Error('offline'), makeGame({ height: 3 })] });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    assert.ok(page.text().includes(UNREACHABLE));
    assert.deepEqual(page.buttons(), ['Settings', 'Try again']);
    await page.press('Try again');
  }
  assert.deepEqual(page.buttons(), ['Settings', 'Continue']);
  assert.ok(!page.text().includes(UNREACHABLE));
});

test('if the library did not load, S1 says so, and Try again reloads the page', async () => {
  const page = openFakePage();
  await run(page, () => { throw new TypeError('supabase is undefined'); });
  assert.ok(page.text().includes('The game did not load. Check your connection.'));
  assert.deepEqual(page.screen.all('a').map(({ href, textContent }) => [href, textContent]), [['./', 'Try again']]);
  assert.deepEqual(page.buttons(), []);
});

test('if Start fails, S1 says so and Start works again', async () => {
  const { page } = await open({ load: [() => null], start: [new Error('offline'), makeGame()] });
  await page.press('Start');
  assert.ok(page.text().includes('Your game could not start. Check your connection and try again.'));
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  await page.press('Start');
  page.press('Skip to your guardian');
  assert.deepEqual(page.buttons(), ['Settings', 'Answer your first question']);
});

test('S1 explains when too many new players join from one network', async () => {
  for (const details of [{ code: 'over_request_rate_limit' }, { status: 429 }]) {
    const { page } = await open({ load: [() => null], start: [Object.assign(new Error('limit'), details)] });
    await page.press('Start');
    assert.ok(page.text().includes(
      'Many people are joining from your network. Please try again in a few minutes.'));
    assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  }
});

test('the keyboard keeps its place after a press, but is not moved when the page opens', async () => {
  const { page } = await open({ load: [makeGame()] });
  assert.equal(document.activeElement, null);
  page.press('Continue');
  assert.equal(document.activeElement, page.main);
});
