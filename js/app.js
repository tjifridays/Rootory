// Keeps the current screen and the last game from the backend, and handles the clicks.
import { connect } from './backend.js';
import { drawCollection, drawEras, drawForgetful, drawGame, drawSettings, drawWelcome } from './screens.js';
import { announcements, hasSave, optionOrder, startErrorText } from './view.js';

export function run({ main, pitch, screen }, connectBackend) {
  let backend;
  let game = null;
  let turn = null; // The question on screen: its option order, the player's choice and the result.
  let lastWelcome; // What S1 last showed, so that Back from Settings can show it again.
  let isAway = false; // True on S4, S5 and S6, where the answer keys must do nothing.
  let isForgetful = false; // True until the player closes the message about it.

  function show(nodes, isWelcome, focus) {
    // The pressed button is about to go, so keep the keyboard's place on the page.
    const moveFocus = screen.contains(document.activeElement);
    pitch.hidden = !isWelcome;
    main.className = isWelcome ? 'welcome' : 'playing';
    screen.replaceChildren(...nodes);
    if (focus) focus.focus();
    else if (moveFocus) main.focus({ preventScroll: true });
  }

  function welcome(step, error, focusOn) {
    lastWelcome = { step, error };
    const parts = drawWelcome({ step, game, error }, { load, start, play, openSettings });
    const isPlayable = !['opening', 'not-loaded', 'unreachable'].includes(step);
    show(isPlayable ? withNotice(parts.nodes) : parts.nodes, true, parts[focusOn]);
  }

  const withNotice = (nodes) => (isForgetful ? [drawForgetful(closeNotice), ...nodes] : nodes);

  function closeNotice() {
    isForgetful = false;
    if (turn) drawTurn();
    else welcome(lastWelcome.step, lastWelcome.error);
  }

  // `focusOn` is the part to move the keyboard to: 'focus', 'collection', 'eras', 'settings' or nothing.
  function drawTurn(focusOn) {
    const parts = drawGame({ game, turn },
      { choose, retry: send, next, openCollection, openEras, openSettings });
    // Not over a pop-up, which covers everything else.
    show(turn.unlock ? parts.nodes : withNotice(parts.nodes), false, parts[focusOn]);
  }

  function openCollection() {
    isAway = true;
    const { nodes, focus } = drawCollection(game, closeCollection);
    show(nodes, false, focus);
  }

  // Draws the same turn again, so the question, its option order and the answer stay as they were.
  function closeCollection() {
    isAway = false;
    drawTurn('collection');
  }

  // `change` is the switch on its way or failed: { era, step }, where step is working or failed.
  function eras(change) {
    const { nodes, focus } = drawEras({ game, change }, { closeEras, playEra });
    show(nodes, false, focus);
  }

  function openEras() {
    isAway = true;
    eras();
  }

  function closeEras() {
    isAway = false;
    drawTurn('eras');
  }

  async function playEra(era) {
    if (era === game.save.current_era) return closeEras();
    eras({ era, step: 'working' });
    try {
      game = await backend.playEra(era);
    } catch (error) {
      console.error(error);
      return eras({ era, step: 'failed' });
    }
    isAway = false;
    if (hasSave(game)) return next(); // An unlock that was waiting comes before the new question.
    turn = null; // Another tab reset the game.
    return welcome('new');
  }

  // `resetStep` is asking, working or failed while S7 is open.
  function settings(resetStep, focusOn = 'focus') {
    const isUnreachable = !turn && lastWelcome.step === 'unreachable';
    const parts = drawSettings({ game, isUnreachable, resetStep }, {
      closeSettings, reset, askReset: () => settings('asking'), cancelReset: () => settings(undefined, 'reset'),
    });
    show(parts.nodes, false, parts[focusOn]);
  }

  function openSettings() {
    isAway = true;
    settings();
  }

  function closeSettings() {
    isAway = false;
    if (turn) drawTurn('settings');
    else welcome(lastWelcome.step, lastWelcome.error, 'settings');
  }

  async function reset() {
    settings('working');
    try {
      game = await backend.reset();
    } catch (error) {
      console.error(error);
      return settings('failed');
    }
    isAway = false;
    turn = null;
    welcome('new');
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
      turn.choice = reply.result.choice; // Another tab may have answered this question first.
      drawTurn('focus');
    }
  }

  function onKey(event) {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return undefined;
    if (isAway || turn?.step !== 'asking' || !/^[1-4]$/.test(event.key)) return undefined;
    const position = turn.order[event.key - 1];
    return position === undefined ? undefined : choose(position);
  }

  async function load() {
    welcome('opening');
    if (!backend) {
      try {
        backend = connectBackend();
        isForgetful = !backend.canRemember();
      } catch (error) {
        console.error(error);
        return welcome('not-loaded'); // The library is missing. Only a reload can bring it.
      }
    }
    try {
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
