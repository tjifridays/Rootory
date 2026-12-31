// Keeps the current screen and the last game from the backend, and handles the clicks.
import { connect } from './backend.js';
import { drawGame, drawWelcome } from './screens.js';
import { hasSave, startErrorText } from './view.js';

export function run({ main, pitch, screen }, connectBackend) {
  let backend;
  let game = null;

  function show(nodes, isWelcome) {
    // The pressed button is about to go, so keep the keyboard's place on the page.
    const moveFocus = screen.contains(document.activeElement);
    pitch.hidden = !isWelcome;
    main.className = isWelcome ? 'welcome' : 'playing';
    screen.replaceChildren(...nodes);
    if (moveFocus) main.focus();
  }

  const welcome = (step, error) =>
    show(drawWelcome({ step, game, error }, { load, start, play }), true);

  const play = () => show(drawGame({ game }), false);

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
