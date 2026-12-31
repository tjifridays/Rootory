import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { run } from '../js/app.js';
import {
  announcements, collectionHint, guardianDrawing, guardianSlots, nextEraText, storyDrawing,
} from '../js/view.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

const ANIMAL = { type: 'animal', id: 'fakeling' };
const ERA = { type: 'era', number: 2 };
const UNKNOWN = { type: 'mystery', number: 1 };
const NEXT_PROMPT = 'Is this the next question?';
const NEXT_QUESTION = {
  id: 'test-002', type: 'special', label: 'Special test', era: null, prompt: NEXT_PROMPT,
  options: ['Yes', 'No'], shuffle_options: false,
};

const reply = (unlocks, saveChanges) => ({
  ...makeGame({ height: 13, animals: ['testosaurus', 'fakeling'], question: NEXT_QUESTION, ...saveChanges }),
  result: {
    question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because the test says so.',
    source_url: 'https://example.com/source', credit: null, unlocks,
  },
});

async function openGame(answers = [], saveChanges) {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame(saveChanges)], answer: answers });
  await run(page, () => backend);
  page.press('Continue');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  return { page, backend, popup };
}

test('S4 slots keep the order of the backend, and match the save', () => {
  const slots = guardianSlots(makeGame({ animals: ['mockingbird', 'fakeling'] }));
  assert.deepEqual(slots.map(({ animal, owned }) => [animal.id, owned]),
    [['fakeling', true], ['testosaurus', false], ['mockingbird', true]]);
});

test('announcements keep their order, and an unknown one is skipped', () => {
  const names = (unlocks) => announcements(makeGame(), unlocks).map(({ animal, era }) => (animal ?? era).name);
  assert.deepEqual(names([ANIMAL, UNKNOWN, ERA]), ['Fakeling', 'Age of Stand-ins']);
  assert.deepEqual(names([UNKNOWN, { type: 'animal', id: 'nobody' }, { type: 'era', number: 99 }]), []);
  assert.deepEqual(names([]), []);
  assert.deepEqual(names(undefined), []);
});

test('the next era says what is missing when the tree is tall enough, and when every era is open', () => {
  const game = makeGame({ height: 10, animals: ['testosaurus', 'fakeling'] });
  Object.assign(game.eras[1], { metres_needed: 10, animals_needed: 3 });
  assert.equal(nextEraText(game), 'Era 2: 10 of 10 m, 2 of 3 guardians');
  game.save.highest_era = 2;
  assert.equal(nextEraText(game), 'All eras open. Keep growing your tree.');
});

test('S8 announces a guardian, then an era, then shows the new question', async () => {
  const { page, backend, popup } = await openGame(
    [reply([ANIMAL, UNKNOWN, ERA], { highest_era: 2, current_era: 2 })]);
  await page.press('Option C');
  assert.equal(popup(), undefined);

  page.press('Next');
  for (const text of ['New guardian', 'Fakeling', 'You now have 2 of 3 guardians.', 'Continue']) {
    assert.ok(popup().textContent.includes(text), text);
  }
  assert.ok(!page.text().includes('Age of Stand-ins'));
  assert.equal(document.activeElement.textContent, 'Fakeling');

  page.press('Continue');
  for (const text of ['Era 2 is open', 'Age of Stand-ins', 'Farland', 'Nearland']) {
    assert.ok(popup().textContent.includes(text), text);
  }
  assert.ok(!popup().textContent.includes('Fakeling'));
  assert.ok(!page.text().includes(NEXT_PROMPT));

  page.press('Enter Age of Stand-ins');
  assert.equal(popup(), undefined);
  assert.ok(page.text().includes(NEXT_PROMPT));
  assert.ok(page.text().includes('Age of Stand-ins'));
  assert.deepEqual(backend.calls.map(([name]) => name), ['load', 'answer']);
});

test('while S8 is open, nothing behind it can be used and keys do nothing', async () => {
  const { page, backend, popup } = await openGame([reply([ANIMAL])]);
  await page.press('Option C');
  page.press('Next');
  const [behind] = page.screen.children;
  assert.equal(behind.inert, true);
  assert.ok(!behind.contains(popup()));
  page.key('1');
  page.key('Escape');
  assert.ok(popup());
  assert.equal(backend.calls.filter(([name]) => name === 'answer').length, 1);
});

test('an answer that unlocks only something unknown goes straight to the new question', async () => {
  const { page, popup } = await openGame([reply([UNKNOWN])]);
  await page.press('Option C');
  page.press('Next');
  assert.equal(popup(), undefined);
  assert.ok(page.text().includes(NEXT_PROMPT));
});

test('S4 shows one slot for each animal, and slots are not buttons', async () => {
  const { page } = await openGame([], { animals: ['testosaurus', 'mockingbird'] });
  page.press('Collection');
  assert.ok(page.text().includes('2 of 3 guardians'));
  assert.deepEqual(page.screen.all('li').map((slot) => [slot.className, slot.children[1].textContent]),
    [['locked', 'Locked'], ['owned', 'Testosaurus'], ['owned', 'Mockingbird']]);
  const slots = page.screen.all('ul')[0];
  assert.deepEqual(slots.all('img').map((image) => image.src), [
    './design/guardians/fakeling-locked.svg', './design/guardians/testosaurus.svg',
    './design/guardians/mockingbird.svg']);
  assert.deepEqual(page.buttons(), ['Rootory home', 'Back', 'Share my tree']); // The slots are not buttons.
  assert.ok(!page.text().includes('in a row'));
});

test('with only the first guardian, S4 says how to find the next one', async () => {
  const { page } = await openGame();
  page.press('Collection');
  assert.ok(page.text().includes('1 of 3 guardians'));
  assert.ok(page.text().includes('Get 7 right in a row to find your next guardian'));
  assert.equal(collectionHint(makeGame({ animals: ['testosaurus', 'fakeling'] })), '');
});

test('after a mistake, the S4 hint counts what is left of the higher target', async () => {
  const { page } = await openGame([], { animal_target: 11, animal_progress: 3 });
  page.press('Collection');
  assert.ok(page.text().includes('Get 8 more right to find your next guardian'));
  assert.ok(!page.text().includes('in a row'));
  assert.equal(collectionHint(makeGame({ animal_target: 11, animal_progress: 10 })),
    'Get 1 more right to find your next guardian');
});

test('Back returns to the same question in the same order, and keys work only there', async () => {
  const { page, backend } = await openGame();
  const shown = page.buttons();
  for (let visit = 0; visit < 20; visit += 1) {
    page.press('Collection');
    page.key('1');
    page.press('Back');
    assert.deepEqual(page.buttons(), shown);
  }
  assert.equal(document.activeElement.textContent, 'Collection');
  assert.deepEqual(backend.calls, [['load']]);
});

test('Back returns to the same answer, and its unlock still follows', async () => {
  const { page, popup } = await openGame([reply([ANIMAL])]);
  await page.press('Option C');
  const answered = page.text();
  page.press('Collection');
  assert.ok(page.text().includes('Fakeling'));
  page.press('Back');
  assert.equal(page.text(), answered);
  page.press('Next');
  assert.ok(popup().textContent.includes('Fakeling'));
});

test('Back returns to an answer that could not be sent, and Try again still works', async () => {
  const { page } = await openGame([new Error('offline'), reply([])]);
  const report = console.error;
  console.error = () => {}; // This failure is deliberate.
  await page.press('Option C');
  console.error = report;
  page.press('Collection');
  page.press('Back');
  await page.press('Try again');
  assert.ok(page.text().includes('✓ Correct'));
});

test('a guardian without a drawing shows its emoji', async () => {
  const { page } = await openGame();
  const dark = page.screen.all('img').find(({ src }) => src === guardianDrawing({ id: 'testosaurus' }, 'dark'));
  dark.listeners.error();
  assert.ok(page.text().includes('🧪'));
  page.press('Collection');
  const image = page.screen.all('img').find(({ src }) => src === guardianDrawing({ id: 'testosaurus' }));
  image.listeners.error();
  assert.ok(page.text().includes('🧪'));
});

test('every story piece in seed.sql has its part of the picture', () => {
  const root = new URL('../', import.meta.url);
  const seed = readFileSync(new URL('supabase/seed.sql', root), 'utf8');
  const rows = seed.match(/^insert into public\.story_pieces [\s\S]*?^on conflict/m)[0];
  const numbers = [...rows.matchAll(/^\((\d+), '/gm)].map(([, number]) => Number(number));
  assert.ok(numbers.length > 0);
  for (const number of numbers) assert.ok(existsSync(new URL(storyDrawing({ number }), root)), String(number));
});

test('every animal in seed.sql has its three drawings, and the art of S8 exists', () => {
  const root = new URL('../', import.meta.url);
  const seed = readFileSync(new URL('supabase/seed.sql', root), 'utf8');
  const rows = seed.match(/^insert into public\.animals [\s\S]*?^on conflict/m)[0];
  const ids = [...rows.matchAll(/\('([^']+)', \d+/g)].map(([, id]) => id);
  assert.ok(ids.length > 0);
  const files = ids.flatMap((id) => ['', 'locked', 'dark'].map((look) => guardianDrawing({ id }, look)));
  for (const file of [...files, './design/art/globe.svg', './design/art/landmarks.svg', './design/art/clouds.svg']) {
    assert.ok(existsSync(new URL(file, root)), file);
  }
});
