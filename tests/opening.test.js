import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import { openingLines } from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const SKIP = 'Skip to your guardian';
const REVEAL = 'The Testosaurus guards your tree.';
const FIRST = 'Answer your first question';

async function openPage(replies = {}) {
  const page = openFakePage();
  await run(page, () => fakeBackend({ load: [null], start: [makeGame()], ...replies }));
  const lines = () => page.screen.all('div').find((node) => node.className === 'lines')?.all('p') ?? [];
  return { page, lines, end: () => lines().at(-1).listeners.animationend };
}

const isIntro = (page) => page.main.className === 'welcome intro';

test('after Start, the opening shows its four lines and one button', async () => {
  const { page, lines } = await openPage();
  await page.press('Start');
  assert.ok(isIntro(page));
  assert.deepEqual(page.buttons(), [SKIP]);
  assert.deepEqual(lines().map((line) => line.textContent), openingLines(makeGame()));
  assert.ok(!page.text().includes(REVEAL));
});

test('the guardian is revealed when the last scene ends, with the button and with Escape', async () => {
  for (const leave of [({ end }) => end()(), ({ page }) => page.press(SKIP), ({ page }) => page.key('Escape')]) {
    const opened = await openPage();
    await opened.page.press('Start');
    leave(opened);
    assert.ok(opened.page.text().includes(REVEAL));
    assert.deepEqual(opened.page.buttons(), ['Settings', FIRST]);
    opened.page.press(FIRST);
    assert.ok(opened.page.text().includes('Which of these is made up?'));
  }
});

test('an end that arrives after a skip changes nothing, on the reveal, in Settings and on S2', async () => {
  const { page, end } = await openPage();
  await page.press('Start');
  const lateEnd = end();
  page.press(SKIP);
  const stays = () => {
    const before = page.screen.children;
    lateEnd();
    assert.equal(page.screen.children, before);
  };
  stays();
  page.press('Settings');
  stays();
  page.press('Back');
  page.press(FIRST);
  stays();
  page.key('Escape'); // On S2 it still does nothing.
  assert.ok(page.text().includes('Which of these is made up?'));
});

test('the number and the drawings follow the animals of the backend', async () => {
  const game = makeGame();
  game.animals.push({ id: 'fourthling', name: 'Fourthling', emoji: '🧷' });
  const { page, lines } = await openPage({ start: [game] });
  await page.press('Start');
  assert.match(lines()[0].textContent, /^In Chinese legends, 4 animals /);
  const drawings = page.screen.all('img').map(({ src }) => src).filter((src) => src.includes('/guardians/'));
  assert.deepEqual(drawings, game.animals.map(({ id }) => `./design/guardians/${id}.svg`));
});

test('the drawings are hidden from screen readers, and the lines are not', async () => {
  const { page, lines } = await openPage();
  await page.press('Start');
  const hidden = page.screen.all('div').filter((node) => node.attributes['aria-hidden'] === 'true');
  const isHidden = (part) => hidden.some((node) => node.contains(part));
  page.screen.all('img').forEach((image) => assert.ok(isHidden(image), image.src));
  lines().forEach((line) => assert.ok(!isHidden(line)));
});

test('a returning player and a failed Start see no opening', async () => {
  const returning = await openPage({ load: [makeGame()] });
  assert.ok(returning.page.button('Continue'));
  returning.page.press('Continue');
  assert.ok(!isIntro(returning.page));

  const failed = await openPage({ start: [new Error('offline')] });
  await failed.page.press('Start');
  assert.ok(!isIntro(failed.page));
  assert.ok(failed.page.button('Start'));
});

test('an error in the opening goes straight to the guardian', async () => {
  const { page } = await openPage();
  const draw = globalThis.document.createElementNS;
  globalThis.document.createElementNS = (space, name) => {
    if (name === 'ellipse') throw new Error('deliberate'); // Only the opening draws one.
    return draw(space, name);
  };
  await page.press('Start');
  assert.ok(page.text().includes(REVEAL));
  assert.ok(page.button(FIRST));
});

test('the lines are those of docs/Opening Animation.md', () => {
  const script = readFileSync(new URL('../docs/Opening Animation.md', import.meta.url), 'utf8');
  const written = [...script.matchAll(/^\| \d\. [^|]+\|[^|]+\|[^|]+\| ([^|]+) \|/gm)].map(([, line]) => line);
  assert.deepEqual(openingLines({ animals: Array(12) }), written);
});

test('the opening moves only for players who have not asked for reduced motion', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8').replaceAll('\r', '');
  const still = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{\n[\s\S]*?\n\}/g, '')
    .replace(/@keyframes [\s\S]*?\n\}/g, '');
  assert.deepEqual([...still.matchAll(/animation[a-z-]*:.*/g)].map(String), ['animation: appear 0s 12s forwards;']);
});
