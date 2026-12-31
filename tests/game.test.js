import test from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import {
  changeTexts, guardianProgressText, isAllowedLink, nextEraText, optionOrder, rulerMarks, tallTree, wideTreeDrawing,
} from '../js/view.js';
import { fakeBackend, makeGame, makeSave } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

console.error = () => {}; // The failures below are deliberate.

const SEND_ERROR = 'Your answer could not be sent. Your progress is safe.';
const NEXT_QUESTION = {
  id: 'test-002', type: 'special', label: 'Special test', era: null, prompt: 'Is this a second question?',
  options: ['Yes', 'No'], shuffle_options: false,
};

const makeResult = (changes) => ({
  question_id: 'test-001', correct: true, choice: 2, answer: 2, explanation: 'Because the test says so.',
  source_url: 'https://example.com/source', credit: null, unlocks: [], ...changes,
});
const replyWith = (resultChanges, saveChanges) => ({
  ...makeGame({ height: 1, animal_progress: 1, question: NEXT_QUESTION, ...saveChanges }),
  result: makeResult(resultChanges),
});

async function openGame(answers, saveChanges) {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame(saveChanges)], answer: answers });
  await run(page, () => backend);
  page.press('Continue');
  const sent = () => backend.calls.filter(([name]) => name === 'answer').map(([, ...args]) => args);
  const has = (...texts) => texts.forEach((text) => assert.ok(page.text().includes(text), text));
  const lacks = (...texts) => texts.forEach((text) => assert.ok(!page.text().includes(text), text));
  const option = (start) => page.screen.all('button').find((node) => node.textContent.startsWith(start));
  return { page, sent, has, lacks, option };
}

test('shuffling keeps every option, and really changes the order', () => {
  const question = makeSave().question;
  const orders = new Set();
  for (let round = 0; round < 200; round += 1) {
    const order = optionOrder(question);
    assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
    orders.add(order.join());
  }
  assert.ok(orders.size > 1);
  assert.deepEqual(optionOrder(question, () => 0), [1, 2, 3, 0]);
});

test('a card that must not be shuffled keeps its order', () => {
  assert.deepEqual(optionOrder(NEXT_QUESTION, () => 0), [0, 1]);
});

test('every height has a drawing of the tree, on S1 and on S2', () => {
  for (const height of [...Array(35).keys(), 50, 100, 500]) {
    for (const file of [tallTree(height).drawing, wideTreeDrawing(height)]) {
      assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${height} m: ${file}`);
    }
  }
});

test('the drawing changes at every metre from 0 to 30, and then stays above the clouds', () => {
  const drawings = Array.from({ length: 31 }, (_, height) => tallTree(height).drawing);
  assert.equal(new Set(drawings).size, 31);
  assert.equal(tallTree(500).drawing, drawings[30]);
  assert.ok(tallTree(29).box.height > tallTree(30).box.height);
});

test('the ruler shows 10, 20 or 30 m, and the height is written higher as the tree grows', () => {
  assert.deepEqual([0, 8, 11, 17, 21, 25].map((height) => tallTree(height).rulerTop), [10, 10, 20, 20, 30, 30]);
  assert.deepEqual([10, 20, 29, 30, 500].map((height) => tallTree(height).rulerTop), Array(5).fill(undefined));
  for (const [low, high] of [[0, 10], [11, 20], [21, 29]]) {
    for (let height = low; height < high; height += 1) {
      assert.ok(tallTree(height + 1).labelY <= tallTree(height).labelY, `${height + 1} m`);
    }
  }
  for (let height = 0; height <= 500; height += 1) {
    const { labelY } = tallTree(height);
    assert.ok(labelY > 30 && labelY < rulerMarks[0].y, `${height} m stays inside the drawing`);
  }
});

test('only https links are allowed', () => {
  assert.equal(isAllowedLink('https://example.com/page'), true);
  for (const address of ['http://example.com', 'javascript:alert(1)', 'data:text/html,x', '/page', '', null, undefined]) {
    assert.equal(isAllowedLink(address), false, String(address));
  }
});

test('guardian progress and the next era use the numbers from the backend', () => {
  assert.equal(guardianProgressText(makeGame({ animal_progress: 3 })), 'Next guardian: 3 of 7');
  const everyone = ['testosaurus', 'fakeling', 'mockingbird'];
  assert.equal(guardianProgressText(makeGame({ animals: everyone })), 'All 3 guardians found');
  assert.equal(nextEraText(makeGame({ height: 5 })), 'Era 2: 5 of 13 m, 1 of 2 guardians');
  assert.equal(nextEraText(makeGame({ height: 15 })), 'Era 2: 13 of 13 m, 1 of 2 guardians');
  assert.equal(nextEraText(makeGame({ highest_era: 2 })), 'All eras open. Keep growing your tree.');
});

test('a mistake explains the higher target once, with the real numbers', () => {
  const texts = (progress, before, after) => changeTexts(
    makeSave({ height: 4, animal_progress: progress, animal_target: before }),
    makeSave({ height: 4, animal_progress: progress, animal_target: after }));
  const still = 'Your tree is still 4 m tall.';
  assert.deepEqual(texts(3, 7, 11), [still, 'Your 3 correct answers still count. This guardian now needs 11.']);
  assert.deepEqual(texts(1, 7, 11), [still, 'Your 1 correct answer still counts. This guardian now needs 11.']);
  assert.deepEqual(texts(0, 7, 11), [still, 'This guardian now needs 11.']);
  assert.deepEqual(texts(3, 11, 11), [still]);
});

test('S2 shows the question, its options and what comes next', async () => {
  const { page, has, lacks } = await openGame([], { animal_progress: 3 });
  has('Age of Tests', 'Test question', 'Which of these is made up?', '0 m', 'Next guardian: 3 of 7',
    'Era 2: 0 of 13 m, 1 of 2 guardians');
  assert.deepEqual(page.buttons().sort(), ['Collection', 'Eras', 'Mute', 'Option A', 'Option B', 'Option C', 'Option D', 'Settings']);
  lacks('Correct', 'Not quite', 'Next\n');
});

test('an option sends its original position, wherever it is shown', async () => {
  for (let round = 0; round < 20; round += 1) {
    const { page, sent } = await openGame([replyWith()]);
    await page.press('Option C');
    assert.deepEqual(sent(), [['test-001', 2]]);
  }
});

test('the buttons lock while checking, and a second press sends nothing', async () => {
  let reply;
  const { page, sent, has, lacks } = await openGame([() => new Promise((done) => { reply = done; })]);
  const other = page.button('Option A');
  const answered = page.press('Option C');
  assert.ok(page.button('Checking…'));
  assert.ok(page.screen.all('button').every((button) => button.disabled));
  lacks('Correct');
  page.press('Option A');
  other.listeners.click(); // Even an old button from before the redraw.
  page.key('1');
  reply(replyWith());
  await answered;
  has('✓ Correct');
  page.press('Option A');
  other.listeners.click();
  page.key('1');
  assert.equal(sent().length, 1);
});

test('a right answer shows S3, the new height and the source', async () => {
  const { page, has, lacks, option } = await openGame([replyWith()]);
  await page.press('Option C');
  has('✓ Correct', 'The right answer: Option C', 'Because the test says so.', 'Your tree grew to 1 m.',
    'Next guardian: 1 of 7', 'Which of these is made up?');
  lacks('Not quite', NEXT_QUESTION.prompt);
  assert.ok(option('Option C').textContent.includes('✓ Right answer · Your answer'));
  const [link] = page.screen.all('a');
  assert.deepEqual([link.href, link.target, link.rel],
    ['https://example.com/source', '_blank', 'noopener noreferrer']);
  assert.equal(document.activeElement.textContent, '✓ Correct');
});

test('a wrong answer names the right one, and the tree keeps its height', async () => {
  const { page, has, lacks, option } = await openGame(
    [replyWith({ correct: false, choice: 0 }, { height: 4, animal_progress: 3, animal_target: 11 })],
    { height: 4, animal_progress: 3 });
  await page.press('Option A');
  has('✗ Not quite', 'The right answer: Option C', 'Your tree is still 4 m tall.',
    'Your 3 correct answers still count. This guardian now needs 11.', 'Next guardian: 3 of 11');
  lacks('✓ Correct');
  assert.ok(option('Option A').textContent.includes('Your answer'));
  assert.ok(option('Option C').textContent.includes('✓ Right answer'));
});

test('S3 leaves out a link that is not https, and shows a credit if there is one', async () => {
  const { page, has } = await openGame([replyWith({ source_url: 'javascript:alert(1)', credit: 'Test credit' })]);
  await page.press('Option C');
  assert.deepEqual(page.screen.all('a'), []);
  has('Test credit');
});

test('Next shows the question that came with the result, under its label and in its order', async () => {
  const { page, sent, has, lacks } = await openGame([replyWith()]);
  await page.press('Option C');
  page.press('Next');
  has('Special test', NEXT_QUESTION.prompt);
  lacks('Correct', 'Option A');
  assert.deepEqual(page.buttons(), ['Settings', 'Mute', 'Yes', 'No', 'Collection', 'Eras']);
  assert.equal(document.activeElement.textContent, NEXT_QUESTION.prompt);
  assert.equal(sent().length, 1);
});

test('S3 keeps the era of the answered question, even if a new one just opened', async () => {
  const { page, has, lacks } = await openGame([replyWith({}, { highest_era: 2, current_era: 2 })]);
  await page.press('Option C');
  has('Age of Tests');
  lacks('Age of Stand-ins');
  page.press('Next');
  has('Age of Stand-ins');
});

test('keys 1 to 4 choose the option in that place, and other keys do nothing', async () => {
  const { page, sent } = await openGame(
    [replyWith(), replyWith({ question_id: 'test-002', choice: 1, answer: 1 })]);
  page.key('5');
  page.key('0');
  page.key('a');
  page.key('1', { ctrlKey: true });
  page.key('1', { repeat: true });
  assert.deepEqual(sent(), []);
  const shown = page.buttons().filter((name) => name.startsWith('Option'));
  await page.key('2');
  assert.deepEqual(sent(), [['test-001', 'ABCD'.indexOf(shown[1].at(-1))]]);
  page.press('Next');
  page.key('3'); // This card has only two options.
  assert.equal(sent().length, 1);
  await page.key('2');
  assert.deepEqual(sent()[1], ['test-002', 1]);
});

test('keys do nothing on S1', async () => {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame()] });
  await run(page, () => backend);
  page.key('1');
  assert.deepEqual(backend.calls, [['load']]);
});

test('if an answer cannot be sent, Try again sends the same one', async () => {
  const { page, sent, has, lacks } = await openGame([new Error('offline'), new Error('offline'), replyWith()]);
  await page.press('Option C');
  for (let attempt = 0; attempt < 2; attempt += 1) {
    has(SEND_ERROR, 'Which of these is made up?');
    lacks('Correct', 'Not quite');
    page.press('Option A');
    page.key('1');
    await page.press('Try again');
  }
  has('✓ Correct');
  lacks(SEND_ERROR);
  assert.deepEqual(sent(), [['test-001', 2], ['test-001', 2], ['test-001', 2]]);
});

test('a reply without a result draws the question that came back', async () => {
  const { page, has, lacks } = await openGame(
    [{ ...makeGame({ height: 6, question: NEXT_QUESTION }), result: null }]);
  await page.press('Option C');
  has(NEXT_QUESTION.prompt, '6 m');
  lacks('Correct', 'Not quite');
  assert.deepEqual(page.buttons(), ['Settings', 'Mute', 'Yes', 'No', 'Collection', 'Eras']);
});

test('a reply without a save goes to S1 as a new player', async () => {
  const { page } = await openGame([{ ...makeGame(null), result: null }]);
  await page.press('Option C');
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
  assert.equal(page.pitch.hidden, false);
  page.key('1');
  assert.deepEqual(page.buttons(), ['Settings', 'Start']);
});
