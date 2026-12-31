// Keeps the current screen and the last game from the backend, and handles the clicks.
import { connect } from './backend.js';
import { drawCollection, drawGame, drawWelcome } from './screens.js';
import { announcements, hasSave, optionOrder, startErrorText } from './view.js';

export function run({ main, pitch, screen }, connectBackend) {
  let backend;
  let game = null;
  let turn = null; // The question on screen: its option order, the player's choice and the result.
  let inCollection = false;

  function show(nodes, isWelcome, focus) {
    // The pressed button is about to go, so keep the keyboard's place on the page.
    const moveFocus = screen.contains(document.activeElement);
    pitch.hidden = !isWelcome;
    main.className = isWelcome ? 'welcome' : 'playing';
    screen.replaceChildren(...nodes);
    if (focus) focus.focus();
    else if (moveFocus) main.focus({ preventScroll: true });
  }

  const welcome = (step, error) =>
    show(drawWelcome({ step, game, error }, { load, start, play }), true);

  // `focusOn` is the part to move the keyboard to: 'focus', 'collection' or nothing.
  function drawTurn(focusOn) {
    const parts = drawGame({ game, turn }, { choose, retry: send, next, openCollection });
    show(parts.nodes, false, parts[focusOn]);
  }

  function openCollection() {
    inCollection = true;
    const { nodes, focus } = drawCollection(game, closeCollection);
    show(nodes, false, focus);
  }

  // Draws the same turn again, so the question, its option order and the answer stay as they were.
  function closeCollection() {
    inCollection = false;
    drawTurn('collection');
  }

  function ask() {
    const { question } = game.save;
    // `game` is the game as it was when the question was asked, so S3 can show what changed.
    turn = { step: 'asking', game, question, order: optionOrder(question) };
  }

  function play() {
    ask();
    drawTurn();
  }

  // Each press shows the next announcement. After the last one comes the new question.
  function next() {
    turn.waiting ??= announcements(game, turn.result?.unlocks);
    turn.unlock = turn.waiting.shift();
    if (!turn.unlock) ask();
    drawTurn('focus');
  }

  // `position` is the option's place in the original order, not on the screen.
  function choose(position) {
    if (turn?.step !== 'asking') return undefined;
    turn.choice = position;
    return send();
  }

  // Try again sends the same choice. The backend counts it once.
  async function send() {
    if (turn.step === 'checking' || turn.step === 'answered') return;
    turn.step = 'checking';
    drawTurn();
    let reply;
    try {
      reply = await backend.answer(turn.question.id, turn.choice);
    } catch (error) {
      console.error(error);
      turn.step = 'failed';
      drawTurn();
      return;
    }
    game = reply;
    if (!hasSave(game)) { // Another tab reset the game.
      turn = null;
      welcome('new');
    } else if (!reply.result) { // This tab was out of date.
      next();
    } else {
      turn.step = 'answered';
      turn.result = reply.result;
      drawTurn('focus');
    }
  }

  function onKey(event) {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return undefined;
    if (inCollection || turn?.step !== 'asking' || !/^[1-4]$/.test(event.key)) return undefined;
    const position = turn.order[event.key - 1];
    return position === undefined ? undefined : choose(position);
  }

  async function load() {
    welcome('opening');
    try {
      backend ??= connectBackend();
      game = await backend.load();
    } catch (error) {
      console.error(error);
      // Never offer Start here: a returning player might think their game is gone.
      return welcome('unreachable');
    }
    welcome(hasSave(game) ? 'returning' : 'new');
  }

  async function start() {
    welcome('starting');
    try {
      game = await backend.start();
    } catch (error) {
      console.error(error);
      return welcome('new', startErrorText(error));
    }
    welcome('revealed');
  }

  document.addEventListener('keydown', onKey);
  return load();
}

// Tests import this file without a page, and call run() themselves.
if (globalThis.document) {
  run({
    main: document.querySelector('main'),
    pitch: document.querySelector('#pitch'),
    screen: document.querySelector('#screen'),
  }, connect);
}
