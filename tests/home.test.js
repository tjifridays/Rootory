import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../js/app.js';
import { fakeBackend, makeGame } from './fake-backend.js';
import { openFakePage } from './fake-page.js';

const HOME = 'Rootory home';

async function play(replies = {}) {
  const page = openFakePage();
  const backend = fakeBackend({ load: [makeGame()], ...replies });
  await run(page, () => backend);
  page.press('Continue');
  return { page, backend };
}

const isWelcome = (page) => {
  assert.equal(page.main.className, 'welcome returning');
  assert.equal(page.pitch.hidden, false);
  assert.ok(page.button('Continue'));
};

test('the name of the game opens S1, and Continue returns to the same question', async () => {
  const { page, backend } = await play();
  const shown = page.text();
  page.press(HOME);
  isWelcome(page);
  page.key('1'); // The answer keys belong to S2.
  page.press('Continue');
  assert.equal(page.text(), shown);
  assert.deepEqual(backend.calls, [['load']]);
});

test('leaving an answer keeps it, with everything that it unlocked', async () => {
  const reply = {
    ...makeGame({ highest_era: 2 }),
    result: { question_id: 'test-001', correct: true, choice: 0, answer: 0, explanation: 'Because.',
      source_url: 'https://example.com/', second_source_url: null, unlocks: [{ type: 'era', number: 2 }] },
  };
  const { page, backend } = await play({ answer: [reply] });
  await page.press('Option A');
  const shown = page.text();
  page.press(HOME);
  isWelcome(page);
  page.press('Continue');
  assert.equal(page.text(), shown);
  page.press('Next');
  assert.match(page.text(), /Era 2 is open/);
  assert.equal(backend.calls.filter(([name]) => name === 'answer').length, 1);
});

test('it works from Collection and Eras, and leaves no step in the browser', async () => {
  const { page } = await play();
  for (const name of ['Collection', 'Eras']) {
    page.press(name);
    assert.equal(page.historyPlace(), 1);
    page.press(HOME);
    await page.settle();
    isWelcome(page);
    assert.equal(page.historyPlace(), 0);
    page.press('Continue');
    assert.ok(page.button('Option A'));
  }
  assert.equal(page.hasLeft(), false);
});

test('it cannot be pressed while an answer is checked', async () => {
  const { page } = await play({ answer: [() => new Promise(() => {})] });
  page.press('Option A');
  assert.equal(page.button(HOME).disabled, true);
});

test('after a reset from S1, the old question is gone', async () => {
  const { page } = await play({ reset: [makeGame(null)] });
  page.press(HOME);
  page.press('Settings');
  page.screen.all('button').find((node) => node.textContent.startsWith('Reset progress')).listeners.click();
  await page.press('Delete my progress');
  assert.ok(page.button('Start'));
  assert.equal(page.button('Continue'), undefined);
});
