// Keeps the current screen and the last game from the backend, and handles the clicks.
import { connect } from './backend.js';
import { drawPicture, savePicture, sharePicture } from './picture.js';
import { remembered } from './remember.js';
import {
  drawCollection, drawEras, drawForgetful, drawGame, drawLegend, drawMenu, drawSettings, drawTutorial,
  drawWelcome,
} from './screens.js';
import { isSoundOn, pauseSound, playPress, playUnlock, toggleSound } from './sound.js';
import {
  announcements, displayedGuardians, hasSave, optionOrder, placeGuardian, startErrorText, wornColour,
} from './view.js';

// The id of the look that the guardians wear. Like sound, it is a choice for this device.
const chosenLook = remembered('rootory.look');
// The two guardians that the player put on display, also for this device. js/view.js reads and writes the value.
const chosenPair = remembered('rootory.pair');

const sharing = { share: sharePicture, save: savePicture };

// The steps of S1 that show the slogan.
const SLOGAN_STEPS = ['opening', 'new', 'starting', 'returning'];

export function run({ main, pitch, screen }, connectBackend) {
  const browserHistory = globalThis.history;
  // The laptop layout. style.css uses the same width.
  const wide = globalThis.matchMedia?.('(min-width: 1000px)');
  let backend;
  let game = null;
  let turn = null; // The question on screen: its option order, the player's choice and the result.
  let paused = null; // The turn that the player left with the home button. Continue goes back to it.
  let lastWelcome; // What S1 last showed, so that Back from Settings can show it again.
  let away = null; // On S4, S5, S6, S12 and the phone's menu: draws the screen that they cover. The answer keys do nothing there.
  let isWorking = false; // S5 or S7 is waiting for the backend, and must stay open.
  let closePopup = null; // Closes S7 or S9 while it is open. S8 has only its own buttons.
  let popupButtons = null; // While S7, S8 or S9 is open, Tab moves only between these.
  let isMenuOpen = false;
  let isForgetful = false; // True until the player closes the message about it.

  // `welcomeStep` is the step of S1, or nothing on every other screen.
  function show({ nodes, popup }, welcomeStep, focus) {
    // The pressed button is about to go, so keep the keyboard's place on the page.
    const moveFocus = screen.contains(document.activeElement);
    pitch.hidden = !SLOGAN_STEPS.includes(welcomeStep);
    main.className = welcomeStep ? `welcome ${welcomeStep}` : 'playing';
    popupButtons = popup;
    screen.replaceChildren(...nodes);
    if (focus) focus.focus();
    else if (moveFocus) main.focus({ preventScroll: true });
  }

  function welcome(step, error, focusOn) {
    lastWelcome = { step, error };
    const parts = drawWelcome({ step, game, error, look: chosenLook.get(), chosen: chosenPair.get() },
      { load, start, reveal, play, openSettings });
    const isPlayable = !['opening', 'not-loaded', 'unreachable', 'intro'].includes(step);
    show(isPlayable ? withNotice(parts) : parts, step, parts[focusOn]);
  }

  const withNotice = ({ nodes }) => (
    { nodes: isForgetful ? [drawForgetful(closeNotice), ...nodes] : nodes });

  function closeNotice() {
    isForgetful = false;
    if (turn) drawTurn();
    else welcome(lastWelcome.step, lastWelcome.error);
  }

  const isPhone = () => Boolean(wide) && !wide.matches;

  const turnParts = () => drawGame(
    { game, turn, isSoundOn: isSoundOn(), look: chosenLook.get(), chosen: chosenPair.get(), isPhone: isPhone() },
    { choose, retry: send, next, openCollection, openEras, openTutorial, openSettings, openMenu, home, toggleSound, draw, share: sharing });

  // `focusOn` is the part to move the keyboard to: 'focus', 'collection', 'eras', 'tutorial', 'settings', 'retry' or nothing.
  function drawTurn(focusOn) {
    const parts = turnParts();
    // Not over a pop-up, which covers everything else.
    show(turn.unlock ? parts : withNotice(parts), undefined, parts[focusOn]);
  }

  // S4, S5, S6 and S12 each add one step to the browser's history, so that its Back button closes them.
  // Closing them in any other way takes that step out again. The browser does this a moment later.
  let isStepLeaving = false;
  const addStep = () => browserHistory.pushState({ isOpen: true }, '');

  function removeStep() {
    if (isStepLeaving) return;
    isStepLeaving = true;
    browserHistory.back();
  }

  // A screen that is opened from the phone's menu takes over the menu's step.
  function goAway(drawBelow) {
    away = drawBelow;
    if (!isStepLeaving && !isMenuOpen) addStep();
    isMenuOpen = false;
  }

  function forgetAway() {
    away = null;
    isWorking = false;
    closePopup = null;
    isMenuOpen = false;
  }

  // `drawBelow` draws the same turn again, so the question, its option order and the answer stay as they were.
  function close() {
    const drawBelow = away;
    forgetAway();
    removeStep();
    drawBelow();
  }

  function onHistory({ state }) {
    if (isStepLeaving) {
      isStepLeaving = false;
      if (away) addStep(); // Another screen was opened in the meantime.
    } else if (away && isWorking) {
      addStep();
    } else if (away) {
      const drawBelow = away;
      forgetAway();
      drawBelow();
    } else if (state?.isOpen) {
      removeStep(); // The browser's Forward button. There is nothing to open again.
    }
  }

  // The picture that a Share button shares. The slogan is the one on S1.
  const draw = ({ colour = wornColour(game, chosenLook.get()), ...subject }) =>
    drawPicture(game, colour, pitch.textContent, subject);

  // The Collection, Eras and How to play buttons are hidden on a phone, so the keyboard goes back to the gear there.
  const backTo = (name) => () => drawTurn(isPhone() ? 'settings' : name);

  function openMenu() {
    goAway(backTo('settings'));
    isMenuOpen = true;
    const menu = drawMenu(withNotice(turnParts()).nodes, { close, openCollection, openEras, openTutorial, openSettings });
    show(menu, undefined, menu.focus);
  }

  function openCollection() {
    goAway(backTo('collection'));
    const pair = () => displayedGuardians(game, chosenPair.get());
    const parts = drawCollection(game, pair(), {
      close, home, draw, share: sharing, look: chosenLook.get(), chooseLook: chosenLook.set, read,
    });
    show(parts, undefined, parts.focus);

    // S9. The same elements of S4 come back after it, so everything on them stays as it was.
    function read(animal, colour, pressed) {
      closePopup = () => {
        closePopup = null;
        show(parts, undefined, pressed);
      };
      const place = (side) => {
        const choice = placeGuardian(game, chosenPair.get(), animal, side);
        if (choice) chosenPair.set(choice);
        parts.showPair(pair());
        return pair();
      };
      const card = drawLegend({ animal, colour, pair: pair(), below: parts.nodes }, { close: closePopup, place });
      show(card, undefined, card.focus);
    }
  }

  // `change` is the switch on its way or failed: { era, step }, where step is working or failed.
  function eras(change) {
    isWorking = change?.step === 'working';
    const parts = drawEras({ game, change, look: chosenLook.get() }, { close, home, playEra });
    show(parts, undefined, parts.focus);
  }

  function openEras() {
    goAway(backTo('eras'));
    eras();
  }

  function openTutorial() {
    goAway(backTo('tutorial'));
    const parts = drawTutorial({ game, look: chosenLook.get() }, { close, home });
    show(parts, undefined, parts.focus);
  }

  async function playEra(era) {
    if (era === game.save.current_era) return close();
    eras({ era, step: 'working' });
    try {
      game = await backend.playEra(era);
    } catch (error) {
      console.error(error);
      return eras({ era, step: 'failed' });
    }
    forgetAway();
    removeStep();
    if (hasSave(game)) return next(); // An unlock that was waiting comes before the new question.
    turn = null; // Another tab reset the game.
    return welcome('new');
  }

  // `resetStep` is asking, working or failed while S7 is open.
  function settings(resetStep, focusOn = 'focus') {
    isWorking = resetStep === 'working';
    closePopup = resetStep ? cancelReset : null;
    const isUnreachable = !turn && lastWelcome.step === 'unreachable';
    const parts = drawSettings({ game, isUnreachable, resetStep, isSoundOn: isSoundOn(), look: chosenLook.get() }, {
      close, reset, askReset: () => settings('asking'), cancelReset, toggleSound,
    });
    show(parts, undefined, parts[focusOn]);
  }

  const cancelReset = () => settings(undefined, 'reset');

  function openSettings() {
    goAway(() => {
      if (turn) drawTurn('settings');
      else welcome(lastWelcome.step, lastWelcome.error, 'settings');
    });
    settings();
  }

  async function reset() {
    settings('working');
    try {
      game = await backend.reset();
    } catch (error) {
      console.error(error);
      return settings('failed');
    }
    forgetAway();
    removeStep();
    turn = null;
    paused = null;
    chosenLook.set(''); // The next game starts in gold, with its own guardians.
    chosenPair.set('');
    welcome('new');
  }

  function ask() {
    const { question } = game.save;
    // `game` is the game as it was when the question was asked, so S3 can show what changed.
    turn = { step: 'asking', game, question, order: optionOrder(question) };
  }

  function play() {
    if (paused) turn = paused;
    else ask();
    paused = null;
    drawTurn();
  }

  // The game's name. The question, or its answer and what it unlocked, waits until the player presses Continue.
  function home() {
    if (away) {
      forgetAway();
      removeStep();
    }
    paused = turn;
    turn = null;
    welcome('returning');
  }

  // Each press shows the next announcement. After the last one comes the new question.
  function next() {
    turn.waiting ??= announcements(game, turn.result?.unlocks);
    turn.unlock = turn.waiting.shift();
    if (!turn.unlock) ask();
    drawTurn('focus');
    if (turn.unlock) playUnlock();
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
      drawTurn('retry');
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

  // Keeps the keyboard inside a pop-up: after its last button comes its first.
  function onTab(event) {
    if (!popupButtons) return;
    event.preventDefault();
    const usable = popupButtons.filter((button) => !button.disabled);
    const place = usable.indexOf(document.activeElement);
    const isAtEnd = event.shiftKey ? place <= 0 : place === usable.length - 1;
    if (isAtEnd) usable.at(event.shiftKey ? -1 : 0)?.focus();
    else usable[place + (event.shiftKey ? -1 : 1)].focus();
  }

  // Escape does nothing on S8, so that no unlock is missed.
  function onEscape() {
    if (lastWelcome.step === 'intro') return reveal();
    if (!away || isWorking) return undefined;
    return closePopup ? closePopup() : close();
  }

  function onKey(event) {
    if (event.ctrlKey || event.altKey || event.metaKey) return undefined;
    if (event.key === 'Tab') return onTab(event);
    if (event.repeat) return undefined;
    if (event.key === 'Escape') return onEscape();
    if (away || turn?.step !== 'asking' || !/^[1-4]$/.test(event.key)) return undefined;
    const position = turn.order[event.key - 1];
    if (position === undefined) return undefined;
    playPress('answer');
    return choose(position);
  }

  // Every button makes a sound, also when it is pressed with the keyboard. screens.js marks the important ones.
  function onPress({ target }) {
    const pressed = target.closest('button');
    if (pressed) playPress(pressed.getAttribute('data-sound') ?? 'other');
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
    try {
      return welcome('intro');
    } catch (error) { // The opening is only decoration. The game goes on without it.
      console.error(error);
      return welcome('revealed');
    }
  }

  // Ends the opening. It can end by itself, with its button or with Escape, and only the first one counts.
  function reveal() {
    if (lastWelcome.step === 'intro') welcome('revealed');
  }

  main.addEventListener('click', onPress, true); // Before the button's own action, which may take it off the page.
  document.addEventListener('visibilitychange', () => pauseSound(document.hidden));
  document.addEventListener('keydown', onKey);
  globalThis.addEventListener('popstate', onHistory);
  // A window that crosses the limit gets the buttons of its new layout.
  wide?.addEventListener('change', () => {
    if (isMenuOpen) close();
    else if (turn && !away) drawTurn();
  });
  // After a refresh on S4, S5, S6 or S12, the step is still there but the screen is not.
  if (browserHistory.state?.isOpen) removeStep();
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
