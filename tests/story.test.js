import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { announcements, storyDrawing, storyProgress } from '../js/view.js';
import { fakeBackend, makeGame, makeSave } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

const piece = (number) => ({
  number, title: `Test tale ${number}`, body: `Tale ${number} is made up.`, source_url: `https://example.com/tale-${number}`,
});
const TOTAL = 3;

// A game whose story has TOTAL pieces, one every 6 m, of which `numbers` are found.
function makeStory(numbers, saveChanges) {
  const game = makeGame({ story_pieces: numbers.map(piece), ...saveChanges });
  game.mode.story_piece_count = TOTAL;
  return game;
}

async function openCollection(game) {
  const page = openFakePage();
  await run(page, () => fakeBackend({ load: [game] }));
  page.press('Continue');
  page.press('Collection');
  const parts = () => page.screen.all('button').filter((node) => 'aria-pressed' in node.attributes);
  const blanks = () => page.screen.all('span').filter((node) => node.className === 'blank');
  return { page, parts, blanks };
}

test('S4 draws the pieces it is given, below Share my tree, and the rest are blank', async () => {
  const { page, parts, blanks } = await openCollection(makeStory([1, 2]));
  assert.deepEqual(parts().map((part) => part.all('img')[0].src), ['./design/story/1.svg', './design/story/2.svg']);
  assert.deepEqual(parts().map((part) => part.all('img')[0].alt), ['Test tale 1', 'Test tale 2']);
  assert.equal(blanks().length, 1);
  assert.ok(page.text().includes('2 of 3 pieces. Next piece at 18 m'));
  assert.ok(page.text().indexOf('Share my tree') < page.text().indexOf('Story puzzle'));
  assert.ok(!page.text().includes('Tale 1 is made up.'));
});

test('with no pieces yet, S4 shows only blank ones and where the first comes', async () => {
  const { page, parts, blanks } = await openCollection(makeStory([]));
  assert.equal(parts().length, 0);
  assert.equal(blanks().length, TOTAL);
  assert.ok(page.text().includes('First piece at 6 m'));
  assert.ok(!page.text().includes('Press a piece'));
});

test('pressing a piece shows its text and source, and only that piece is selected', async () => {
  const { page, parts } = await openCollection(makeStory([1, 2]));
  parts()[0].listeners.click();
  assert.ok(page.text().includes('Tale 1 is made up.'));
  parts()[1].listeners.click();
  assert.ok(page.text().includes('Tale 2 is made up.'));
  assert.ok(!page.text().includes('Tale 1 is made up.'));
  assert.deepEqual(parts().map((part) => part.attributes['aria-pressed']), ['false', 'true']);
  const [link] = page.screen.all('a');
  assert.deepEqual([link.href, link.target, link.rel], ['https://example.com/tale-2', '_blank', 'noopener noreferrer']);
});

test('a source that is not https is not a link', async () => {
  const game = makeStory([1]);
  game.save.story_pieces[0].source_url = 'javascript:alert(1)';
  const { page, parts } = await openCollection(game);
  parts()[0].listeners.click();
  assert.ok(page.text().includes('Tale 1 is made up.'));
  assert.equal(page.screen.all('a').length, 0);
});

test('a piece with an unknown number shows its title and its text, without an error', async () => {
  const { page, parts, blanks } = await openCollection(makeStory([1, 2, 99]));
  const last = parts()[2];
  last.all('img')[0].listeners.error(); // There is no drawing with this number.
  assert.equal(last.textContent.trim(), 'Test tale 99');
  last.listeners.click();
  assert.ok(page.text().includes('Tale 99 is made up.'));
  assert.equal(blanks().length, 0);
  assert.ok(page.text().includes('The picture is complete.'));
});

test('a database without a story shows no puzzle', async () => {
  const { page } = await openCollection(makeGame());
  assert.ok(!page.text().includes('Story puzzle'));
});

test('a story shorter or longer than its count is counted safely', () => {
  const game = makeStory([1, 2, 3, 4]);
  assert.deepEqual(storyProgress(game), { blanks: 0, text: '4 of 4 pieces. The picture is complete.' });
  assert.equal(storyDrawing({ number: '../x' }), './design/story/..%2Fx.svg');
});

test('announcements keep the order of the backend, and skip a piece that is not in the save', () => {
  const game = makeStory([1]);
  const names = (unlocks) => announcements(game, unlocks).map((one) => (one.piece?.title ?? (one.animal ?? one.era).name));
  const [animal, story, era] = [{ type: 'animal', id: 'fakeling' }, { type: 'story', number: 1 }, { type: 'era', number: 2 }];
  assert.deepEqual(names([animal, story, era]), ['Fakeling', 'Test tale 1', 'Age of Stand-ins']);
  assert.deepEqual(names([era, story]), ['Age of Stand-ins', 'Test tale 1']);
  assert.deepEqual(names([{ type: 'story', number: 99 }]), []);
});

test('S8 announces a guardian, then a piece with its text, then an era', async () => {
  const page = openFakePage();
  const reply = {
    ...makeStory([1], { height: 6, animals: ['testosaurus', 'fakeling'], highest_era: 2, current_era: 2,
      question: { ...makeSave().question, id: 'test-002', prompt: 'Is this the next question?' } }),
    result: { question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because.',
      source_url: 'https://example.com/source', credit: null,
      unlocks: [{ type: 'animal', id: 'fakeling' }, { type: 'story', number: 1 }, { type: 'era', number: 2 }] },
  };
  await run(page, () => fakeBackend({ load: [makeStory([])], answer: [reply] }));
  page.press('Continue');
  await page.press('Option C');
  const popup = () => page.screen.all('section').find((node) => node.attributes.role === 'dialog');
  page.press('Next');
  assert.ok(popup().textContent.includes('New guardian'));
  page.press('Continue');
  for (const text of ['New story piece', 'Test tale 1', 'Tale 1 is made up.']) assert.ok(popup().textContent.includes(text), text);
  assert.equal(document.activeElement.textContent, 'Test tale 1');
  const drawing = popup().all('img')[0];
  assert.equal(drawing.src, './design/story/1.svg');
  drawing.listeners.error();
  assert.equal(drawing.hidden, true);
  page.press('Continue');
  assert.ok(popup().textContent.includes('Era 2 is open'));
  page.press('Enter Age of Stand-ins');
  assert.ok(page.text().includes('Is this the next question?'));
});
