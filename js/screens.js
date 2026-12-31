// One drawing function per screen. Each returns the elements to show, and app.js puts them on the page.
import { CREDITS_URL } from './config.js';
import {
  CHANGE_ERROR_TEXT, FORGETFUL_TEXT, NOT_LOADED_TEXT, SEND_ERROR_TEXT, UNREACHABLE_TEXT, WIDE_BOX,
  branchDrawing, changeTexts, collectionHint, colourOf, currentEra, displayedGuardians, eraCards, eraTitle, firstGuardian,
  fruitCountText, guardianCountText, guardianDrawing, guardianProgressText, guardianSlots, guardianText, guardianTotalText,
  hasSave, heightText, isAllowedLink, lookChoices, lookFromFruit, nextEraText, nextFruitText, openingLines,
  resetText, storyDrawing, storyProgress, tutorialSteps, wideTreeDrawing,
  wideTreeFruits, wornColour,
} from './view.js';

function element(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(text, onPress) {
  const node = element('button', '', text);
  node.type = 'button';
  if (onPress) node.addEventListener('click', onPress);
  else node.disabled = true;
  return node;
}

// app.js plays the sound of a button's kind. A button without a kind has the ordinary sound.
function withSound(node, kind) {
  node.setAttribute('data-sound', kind);
  return node;
}

// A button that carries the player on: Start, Continue, Next and Try again.
const mainButton = (text, onPress) => withSound(button(text, onPress), 'main');

function errorMessage(text) {
  const node = element('p', 'error', text);
  node.setAttribute('role', 'alert');
  return node;
}

// Without a `name`, the drawing is decoration, or its name is written beside it.
function picture(address, className, name = '') {
  const node = element('img', className);
  node.src = address;
  node.alt = name;
  return node;
}

// The guardian's drawing, or its emoji if there is no drawing. `kind` is nothing, locked or dark, and `colour` is
// the look that the player chose. Give it a `name` where no text says which guardian it is.
function guardianPicture(animal, kind, colour, name) {
  const holder = element('span', 'drawing');
  const drawing = picture(guardianDrawing(animal, kind, colour), '', name);
  drawing.addEventListener('error', () => { holder.textContent = animal.emoji; });
  if (!name) holder.setAttribute('aria-hidden', 'true');
  holder.append(drawing);
  return holder;
}

// A piece's part of the picture. A piece without one shows its title instead.
function storyPicture(piece) {
  const holder = element('span', 'part');
  const drawing = picture(storyDrawing(piece), '', piece.title);
  drawing.addEventListener('error', () => {
    holder.className = 'part no-drawing';
    holder.textContent = piece.title;
  });
  holder.append(drawing);
  return holder;
}

// The guardians on display: the left one, then the right one.
function onDisplay(game, chosen, kind, colour) {
  const holder = element('div', 'on-display');
  holder.append(...displayedGuardians(game, chosen).map((animal) => guardianPicture(animal, kind, colour, animal.name)));
  return holder;
}

function svg(name, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

// The bottom of every screen: the two hills of design/art/hills.svg. They are drawn here because a picture would not stretch to the width of the window.
function ground() {
  const hill = (className, line) => {
    const node = svg('svg',
      { class: `hill ${className}`, viewBox: '0 0 390 260', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    node.append(svg('path', { d: `${line}V265H-5Z` }), svg('path', { class: 'edge', d: line }));
    return node;
  };
  return [
    hill('back-hill', 'M-5 10C70.2 36 132.6 10 202.8 24S327.6 36 395 10'),
    hill('front-hill', 'M-5 102C70.2 76 132.6 102 202.8 90S327.6 76 395 102'),
  ];
}

// The skyline, with the globe behind it.
const skyline = () => [
  picture('./design/art/globe.svg', 'globe'), picture('./design/art/landmarks.svg', 'landmarks')];

const treeName = ({ height, fruits }) => `World Tree: ${height} m${fruits ? `, ${fruitCountText(fruits)}` : ''}`;

const fruitImages = (fruits) => fruits.map(({ drawing, box }) => svg('image', { class: 'fruit', href: drawing, ...box }));

// The whole tree with its fruits, which have the colour of the guardians.
function wideTree({ height, fruits }, colour) {
  const { width, height: tall } = WIDE_BOX;
  const scene = svg('svg', { class: 'wide-tree', viewBox: `0 0 ${width} ${tall}`, preserveAspectRatio: 'xMidYMax',
    role: 'img', 'aria-label': treeName({ height, fruits }) });
  scene.append(svg('image', { href: wideTreeDrawing(height), width, height: tall }),
    ...fruitImages(wideTreeFruits({ height, fruits }, colour)));
  return scene;
}

// The button that opens S6, or the menu on a phone. Its name is hidden, but screen readers read it.
function gear(onPress, name = 'Settings') {
  const node = button('', onPress);
  node.className = 'gear';
  const icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  icon.append(
    svg('circle', { cx: 12, cy: 12, r: 3.2 }),
    svg('path', { d: 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1'
      + 'M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1' }),
  );
  node.append(icon, element('span', 'hidden-label', name));
  return node;
}

// Mute on S2. It changes itself, so the question and the keyboard's place stay as they were.
function muteButton(isSoundOn, onToggle) {
  const icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  const label = element('span', 'hidden-label');
  const show = (isOn) => {
    icon.replaceChildren(
      svg('path', { d: 'M3.5 9.5v5h3.5l5 4.5v-14l-5 4.5z' }),
      svg('path', { d: isOn ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.2a8.2 8.2 0 0 1 0 11.6' : 'M16 9.5l5 5M21 9.5l-5 5' }),
    );
    label.textContent = isOn ? 'Mute' : 'Unmute';
  };
  const node = button('', onToggle && (() => show(onToggle())));
  node.className = 'gear mute';
  show(isSoundOn);
  node.append(icon, label);
  return node;
}

// The same setting on S6.
function soundRow(isSoundOn, onToggle) {
  const name = element('strong');
  const hint = element('span');
  const show = (isOn) => {
    name.textContent = isOn ? 'Sound on' : 'Sound off';
    hint.textContent = isOn ? 'Press to turn it off' : 'Press to turn it on';
  };
  const node = button('', () => show(onToggle()));
  node.className = 'row';
  show(isSoundOn);
  node.append(name, hint);
  return node;
}

// Above S1 and S2 when the browser cannot remember the player, until it is closed.
export function drawForgetful(onClose) {
  const notice = element('div', 'notice');
  notice.append(element('p', '', FORGETFUL_TEXT), button('Close', onClose));
  return notice;
}

// F21: the moving parts of the opening. style.css holds every time and movement, and shows only the tree, the
// guardians and the landmarks to players who ask for reduced motion.
function openingScene(scene, game, colour) {
  const sky = svg('svg', { class: 'wide-tree sky', viewBox: `0 0 ${WIDE_BOX.width} ${WIDE_BOX.height}` });
  const place = (index, count) => { // On an arch around the tree, from its left foot to its right one.
    const angle = Math.PI * (1.12 - (1.24 * index) / (count - 1));
    return { cx: Math.round(220 + 205 * Math.cos(angle)), cy: Math.round(285 - 255 * Math.sin(angle)) };
  };
  const lights = svg('g', { class: 'worlds' });
  lights.append(...Array.from({ length: 9 }, (_, index) => svg('circle', { ...place(index, 9), r: 8 })));
  const rain = svg('path', { class: 'rain', d: Array.from({ length: 24 }, (_, index) => (
    `M${20 + ((index * 97) % 400)} ${100 + ((index * 61) % 300)}v22`)).join('') });
  sky.append(
    svg('path', { class: 'crack', d: 'M220 90l7 70-13 60 12 70-10 60 4 60-9-62 9-58-13-70 12-60z' }),
    svg('ellipse', { class: 'seed', cx: 220, cy: 528, rx: 8, ry: 11 }),
    rain, lights,
  );
  const guardians = element('div', 'gathering');
  guardians.append(...game.animals.map((animal) => guardianPicture(animal, '', colour)));
  scene.setAttribute('aria-hidden', 'true');
  scene.append(
    element('div', 'shadow'), element('div', 'halo'), picture(wideTreeDrawing(Infinity), 'wide-tree grown'),
    picture(wideTreeDrawing(0), 'wide-tree seedling'), sky, guardians,
  );
}

function reloadLink() {
  const link = element('a', 'button', 'Try again');
  link.href = './';
  return link;
}

// S1. `step` is opening (while the game loads), not-loaded, unreachable, new, starting, intro (F21), revealed or
// returning.
// `settings` is the button that opens S6.
// `look` is the id of the look, and `chosen` the pair of guardians, that this device remembers.
export function drawWelcome({ step, game, error, look, chosen }, actions) {
  const base = element('div', 'base');
  const scene = element('div', 'scene');
  // style.css draws the landmarks: together on a phone, and apart on a laptop.
  scene.append(picture('./design/art/globe.svg', 'globe'), element('div', 'landmarks'));
  const nodes = [scene, base];
  // Always the same tree, behind the words. It does not follow the player's height.
  const darkTree = () => picture('./design/art/tree-welcome.svg', 'dark-tree');
  const newPlayer = (...parts) => {
    scene.append(darkTree());
    base.append(element('p', 'note', 'No login. Your progress is saved online with an anonymous ID.'), ...parts);
  };
  const draw = {
    opening: () => {},
    'not-loaded': () => {
      nodes.unshift(errorMessage(NOT_LOADED_TEXT));
      base.append(reloadLink());
    },
    unreachable: () => {
      nodes.unshift(errorMessage(UNREACHABLE_TEXT));
      base.append(mainButton('Try again', actions.load));
    },
    new: () => {
      if (error) nodes.unshift(errorMessage(error));
      newPlayer(mainButton('Start', actions.start));
    },
    starting: () => newPlayer(button('Starting…')),
    intro: () => {
      openingScene(scene, game, wornColour(game, look));
      const lines = element('div', 'lines');
      lines.append(...openingLines(game).map((text) => element('p', '', text)));
      lines.children[lines.children.length - 1].addEventListener('animationend', actions.reveal);
      const dark = element('div', 'dark');
      dark.setAttribute('aria-hidden', 'true');
      nodes.unshift(dark, lines);
      base.append(mainButton('Skip to your guardian', actions.reveal));
    },
    revealed: () => {
      const animal = firstGuardian(game);
      const reveal = element('div', 'reveal');
      reveal.append(picture('./design/art/globe.svg', 'globe'), guardianPicture(animal, '', wornColour(game, look)));
      nodes.unshift(reveal, element('p', 'announcement', guardianText(animal)));
      scene.append(wideTree(game.save, wornColour(game, look))); // On a phone. A laptop shows the globe with the guardian in it.
      base.append(mainButton('Answer your first question', actions.play));
    },
    returning: () => {
      nodes.unshift(element('p', 'progress', `${heightText(game.save)} · ${guardianCountText(game.save)}`));
      scene.append(darkTree(), onDisplay(game, chosen, '', wornColour(game, look)));
      base.append(mainButton('Continue', actions.play));
    },
  };
  draw[step]();
  nodes.unshift(...ground());
  if (['opening', 'not-loaded', 'intro'].includes(step)) return { nodes };
  // Not while starting: the reply would close Settings again.
  const settings = gear(step !== 'starting' && actions.openSettings);
  return { nodes: [settings, ...nodes], settings };
}

// The left part of S2 to S5 on a laptop, and the top of S2 and S3 on a phone.
// `home` opens S1. Without it the game's name cannot be pressed.
function overview(game, home, tree, era = currentEra(game)) {
  const side = element('div', 'side');
  const brand = button('Rootory', home);
  brand.className = 'brand';
  brand.append(element('span', 'hidden-label', ' home'));
  side.append(
    brand,
    element('h2', '', eraTitle(era)),
    element('p', 'next-era', nextEraText(game)),
    element('p', 'tree-height', heightText(game.save)),
    ...skyline(),
    tree,
  );
  return side;
}

// Progress towards the next guardian, also as one spot for each right answer that it needs.
function guardianProgress(game) {
  const { animal_progress: have, animal_target: target, animals } = game.save;
  const holder = element('div', 'towards');
  holder.append(element('p', '', guardianProgressText(game)));
  if (animals.length >= game.animals.length) return holder;
  const spots = element('div', 'spots');
  spots.setAttribute('aria-hidden', 'true');
  spots.append(...Array.from({ length: target }, (_, index) => element('span', index < have ? 'lit' : '')));
  holder.append(spots);
  return holder;
}

// The question, on a paper lantern with the guardians on display inside.
function lantern(question, game, chosen, colour) {
  const card = element('section', 'card');
  const paper = element('div', 'lantern');
  const prompt = element('h3', question.prompt.length > 90 ? 'long' : '', question.prompt);
  prompt.tabIndex = -1;
  paper.append(...(question.label ? [element('p', 'label', question.label)] : []), prompt, onDisplay(game, chosen, 'dark', colour));
  card.append(paper);
  return { card, prompt };
}

// S2, with S3 below the question once it is answered. `turn` is the question on screen:
// its step is asking, checking, failed or answered. `turn.unlock` is what S8 announces on top.
// `focus` is where the keyboard goes next. `collection`, `eras`, `settings` and `tutorial` are the buttons that open S4 to S6 and S12.
// On a phone, `isPhone`, the gear opens a menu instead of S6.
export function drawGame({ game, turn, isSoundOn, look, chosen, isPhone }, actions) {
  const colour = wornColour(game, look);
  const { card, prompt } = lantern(turn.question, turn.game, chosen, colour);
  // Not while checking: the reply would close S4, S5 or S6 again.
  const isChecking = turn.step === 'checking';
  const settings = isPhone
    ? gear(!isChecking && actions.openMenu, 'Menu') : gear(!isChecking && actions.openSettings);
  if (isPhone) settings.setAttribute('aria-expanded', 'false');
  const play = element('div', 'play');
  const answers = element('div', 'answers');
  answers.append(options(turn, actions.choose));
  play.append(card, ...(turn.step === 'answered' ? [] : [guardianProgress(game)]), answers);
  const columns = element('div', `columns ${turn.step}`);
  columns.append(overview(game, !isChecking && actions.home, wideTree(game.save, colour), currentEra(turn.game)), play);

  const collection = button('Collection', !isChecking && actions.openCollection);
  const eras = button('Eras', !isChecking && actions.openEras);
  const tutorial = button('How to play', !isChecking && actions.openTutorial);
  const buttons = { collection, eras, tutorial, settings };
  if (turn.step === 'failed') {
    buttons.retry = mainButton('Try again', actions.retry);
    const sorry = element('div', 'sorry');
    sorry.append(errorMessage(SEND_ERROR_TEXT), buttons.retry);
    answers.append(sorry);
  }
  const nav = element('div', 'nav');
  nav.append(collection, eras, tutorial);
  const mute = muteButton(isSoundOn, !isChecking && actions.toggleSound);
  const nodes = [...ground(), settings, mute, columns, nav];
  if (turn.step !== 'answered') return { nodes, focus: prompt, ...buttons };
  const { panel, heading } = answerPanel(turn, game, actions.next);
  play.append(panel);
  if (!turn.unlock) return { nodes: [...nodes, ...milestone(turn.result, game)], focus: heading, ...buttons };
  const unlock = drawUnlock(turn.unlock, game, colour, actions);
  return { nodes: [covered(nodes), unlock.popup], focus: unlock.heading, popup: unlock.buttons };
}

// The icons of the menu, in its order
const MENU = [
  ['Collection', 'openCollection', 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z'],
  ['Eras', 'openEras', 'M6 3.5h12M6 20.5h12M7.5 3.5c0 5 9 6 9 8.5s-9 3.5-9 8.5M16.5 3.5c0 5-9 6-9 8.5s9 3.5 9 8.5'],
  ['How to play', 'openTutorial', 'M12 6.5C10 5 7 4.5 4 4.5v13c3 0 6 .5 8 2 2-1.5 5-2 8-2v-13c-3 0-6 .5-8 2zM12 6.5v13'],
  ['Settings', 'openSettings', 'M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3'
    + 'M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'],
];

// The menu under the gear on a phone, over S2 or S3. `below` holds what it covers.
export function drawMenu(below, actions) {
  const toggle = gear(actions.close, 'Menu');
  toggle.className = 'gear open';
  toggle.setAttribute('aria-expanded', 'true');
  const outside = element('div', 'menu-cover');
  outside.addEventListener('click', actions.close);
  const menu = element('div', 'menu');
  const rows = MENU.map(([name, action, drawing]) => {
    const row = button('', actions[action]);
    const icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    icon.append(svg('path', { d: drawing }));
    row.append(icon, element('span', '', name));
    return row;
  });
  menu.append(...rows);
  return { nodes: [covered(below), outside, toggle, menu], focus: rows[0], popup: [toggle, ...rows] };
}

// The screen under a pop-up. Nothing in it can be pressed or reached by keyboard.
function covered(nodes) {
  const behind = element('div', 'behind');
  behind.inert = true;
  behind.append(...nodes);
  return behind;
}

function dialog(name, className) {
  const popup = element('div', 'popup');
  const box = element('section', `dialog ${className}`.trim());
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', name);
  popup.append(box);
  return { popup, box };
}

// S8, for one guardian, one piece of the story or one era.
function drawUnlock({ animal, piece, era, fruit }, game, colour, { next: onContinue, draw, share: hand }) {
  if (piece) return drawStoryUnlock(piece, onContinue);
  if (fruit) return drawFruitUnlock(fruit, game, colour, onContinue, draw, hand);
  const name = (animal ?? era).name;
  const { popup, box } = dialog(name, animal ? '' : 'new-era');
  const scene = element('div', 'picture');
  scene.append(
    picture('./design/art/globe.svg', 'globe'),
    animal ? guardianPicture(animal, '', colour) : picture('./design/art/landmarks.svg', 'landmarks'),
  );
  const heading = element('h2', '', name);
  heading.tabIndex = -1;
  const details = animal ? [element('p', '', `You now have ${guardianTotalText(game)}.`)]
    : [regions('Asia', era.regions_asia), regions('The West', era.regions_west)];
  // A player who has just switched to another era is not entering this one.
  const isEntering = era && era.number === game.save.current_era;
  const go = mainButton(isEntering ? `Enter ${name}` : 'Continue', onContinue);
  const share = animal && shareButton('Share with friends', 'Makes a picture of your new guardian.',
    () => draw({ animal }), hand);
  box.append(
    scene,
    element('p', 'kind', animal ? 'New guardian' : `Era ${era.number} is open`),
    heading,
    ...details,
    ...(share ? [share.area] : []),
    go,
  );
  return { popup, heading, buttons: share ? [...share.buttons, go] : [go] };
}

// A close view of the tree, with a peach or a golden apple in turn. Its two drawings already hold the fruit.
function drawFruitUnlock(number, game, colour, onContinue, draw, hand) {
  const title = 'A fruit has grown!';
  const { popup, box } = dialog(title, 'new-fruit');
  const isPeach = number % 2 === 1;
  const view = svg('svg', { class: 'branch', viewBox: `-15 ${isPeach ? 104 : 266} 160 146`, 'aria-hidden': 'true' });
  view.append(svg('image', { href: branchDrawing(number, colour), x: 0, y: 0, width: 130, height: 540 }));
  const scene = element('div', 'picture');
  scene.append(picture('./design/art/globe.svg', 'globe'), view, element('div', 'clouds'));
  const heading = element('h2', '', title);
  heading.tabIndex = -1;
  const look = lookFromFruit(game, number);
  const go = mainButton('Continue', onContinue);
  const share = shareButton('Share with friends', 'Makes a picture of your tree.', () => draw({ fruit: number }), hand);
  box.append(
    scene,
    element('p', 'kind', `Your tree is ${heightText(game.save)} tall`),
    heading,
    ...(look ? [element('p', 'look-found', `New look for your guardians: ${look.name}. Choose it in your Collection.`)] : []),
    element('p', '', `The next one grows at ${game.save.next_fruit} m.`),
    share.area,
    go,
  );
  return { popup, heading, buttons: [...share.buttons, go] };
}

function drawStoryUnlock(piece, onContinue) {
  const { popup, box } = dialog(piece.title, 'new-piece');
  const drawing = picture(storyDrawing(piece), 'part');
  drawing.addEventListener('error', () => { drawing.hidden = true; }); // The title is below it anyway.
  const heading = element('h2', '', piece.title);
  heading.tabIndex = -1;
  const go = mainButton('Continue', onContinue);
  box.append(drawing, element('p', 'kind', 'New story piece'), heading, element('p', '', piece.body), go);
  return { popup, heading, buttons: [go] };
}

function regions(side, names) {
  const line = element('p', '');
  line.append(element('strong', '', `${side}: `), element('span', '', names));
  return line;
}

// The top of S4, S5, S6 and S12
function backAndHeading(title, onBack) {
  const back = button('Back', onBack);
  back.className = 'back';
  const heading = element('h2', '', title);
  heading.tabIndex = -1;
  return [back, heading];
}

// S4, S5 and S12: beside the overview on a laptop, and alone on a phone.
function besideOverview(game, nodes, home, tree) {
  const columns = element('div', 'columns away');
  const play = element('div', 'play');
  play.append(...nodes);
  columns.append(overview(game, home, tree), play);
  return [...ground(), columns];
}

const SAVED_SECONDS = 3;
const TICK = 'M5 12.5l4.5 4.5L19 7.5';

function icon(shape) {
  const drawing = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  drawing.append(svg('path', { d: shape }));
  return drawing;
}

// What the player has after the press, and what they can do with it. On a phone, holding the picture opens the browser's
// own menu for pictures, which works where the share menu does not.
function shareText({ way, isCopied }) {
  if (way === 'saved') return `Your picture is ${isCopied ? 'copied and ' : ''}in your downloads. Send it to a friend!`;
  const kept = isCopied ? 'Your picture is copied. Paste it into a chat.' : 'This is your picture.';
  let start = isCopied ? 'Or press' : 'Press';
  if (way === 'shared') start = 'If it did not arrive, press';
  return `${kept} ${start} and hold it here to share or save it.`;
}
const PHONE_SAVED_TEXT = 'Look for the picture in your downloads. If it is not there, press and hold it here, or take a screenshot.';

// A button that shares a picture, for S4 and S8. `draw` gives the picture, `share` hands it over and `save` keeps it as
// a file. The picture is made before the press, because a phone opens its share menu only right after one. After the
// press it is also on the page, so that a player gets it even if the phone or the other app cannot take a file.
function shareButton(name, hint, draw, { share, save }) {
  const node = button('', press);
  const area = element('div', 'share');
  const status = element('div', 'share-status');
  status.setAttribute('role', 'status'); // Screen readers read what appears here.
  let timer;
  let drawing;
  const prepare = () => {
    drawing = draw();
    drawing.catch(() => {}); // The press reports it.
  };

  const label = (text, shape) => node.replaceChildren(icon(shape), element('span', '', text));
  const ready = () => label(name,
    'M12 15V4M8 7.5l4-4 4 4M6 11H5.5A1.5 1.5 0 0 0 4 12.5v6A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-6'
      + 'A1.5 1.5 0 0 0 18.5 11H18');

  function tell(text, ...more) {
    status.className = 'share-status told';
    status.replaceChildren(element('p', '', text), ...more);
    status.scrollIntoView?.({ block: 'nearest' }); // On a small phone it may be below the edge.
  }

  let shown;
  let image; // A real picture and not a canvas, so that a phone offers to share or save it when it is held.
  const keep = button('Save picture', () => {
    save(shown);
    status.children[0].textContent = PHONE_SAVED_TEXT;
  });
  keep.disabled = true; // Until it is on the page.

  let isBusy = false;
  async function press() {
    if (isBusy) return;
    isBusy = true;
    try {
      const drawn = await drawing;
      const result = await share(drawn);
      if (shown !== drawn) {
        if (image) URL.revokeObjectURL(image.src);
        image = picture(URL.createObjectURL(drawn.blob), 'shared-picture', 'The picture to share');
        shown = drawn;
      }
      keep.disabled = result.way === 'saved';
      tell(shareText(result), image, ...(keep.disabled ? [] : [keep]));
      if (result.way === 'saved') {
        clearTimeout(timer);
        label('Saved', TICK);
        timer = setTimeout(ready, SAVED_SECONDS * 1000);
      }
    } catch (error) {
      console.error(error);
      prepare(); // For the next press.
      tell('The picture could not be made. Press the button to try again.');
    }
    isBusy = false;
  }

  ready();
  prepare();
  status.append(element('p', '', hint));
  area.append(node, status);
  return { area, buttons: [node, keep], prepare };
}

// The story puzzle: one picture in parts. Pressing a part shows its text below the picture.
function storyPuzzle(game) {
  const area = element('section', 'story');
  const { blanks, text } = storyProgress(game);
  const list = element('ul', blanks ? 'pieces' : 'pieces complete');
  const story = element('div', 'story-text');
  story.setAttribute('role', 'status'); // Screen readers read what appears here.

  const parts = game.save.story_pieces.map((piece) => {
    const part = button('', () => {
      for (const other of parts) other.setAttribute('aria-pressed', String(other === part));
      story.className = 'story-text told';
      story.replaceChildren(element('h4', '', piece.title), element('p', '', piece.body), ...sourceLine(piece.source_url));
      story.scrollIntoView?.({ block: 'nearest' }); // On a phone it may be below the edge.
    });
    part.setAttribute('aria-pressed', 'false');
    part.append(storyPicture(piece));
    return part;
  });
  const spaces = Array.from({ length: blanks }, () => {
    const space = element('span', 'blank');
    space.append(lock());
    return space;
  });
  list.append(...[...parts, ...spaces].map((node) => {
    const place = element('li', '');
    place.append(node);
    return place;
  }));
  if (parts.length) story.append(element('p', '', 'Press a piece to read its story.'));
  area.append(element('h3', '', 'Story puzzle'), element('p', 'progress', text), list, story);
  return area;
}

// F19: one card for each look, shown on `animal`. Only a look that the player has is a button.
// `showOn` shows them on another guardian.
function guardianLooks(game, animal, chosen, onChoose) {
  const area = element('section', 'looks');
  const list = element('ul', '');
  const buttons = [];
  const drawings = [];
  list.append(...lookChoices(game, chosen).map(({ look, owned, worn }) => {
    const place = element('li', '');
    const card = owned ? button('', () => {
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === card));
      onChoose(look);
    }) : element('div', 'locked');
    const words = [element('span', '', look.name)];
    if (owned) {
      card.setAttribute('aria-pressed', String(worn));
      buttons.push(card);
    } else {
      words.push(element('span', 'needs', `Needs ${fruitCountText(look.fruits_needed)}`));
    }
    drawings.push((shown) => card.replaceChildren(
      guardianPicture(shown, owned ? '' : 'locked', owned ? colourOf(look) : ''), ...words));
    place.append(card);
    return place;
  }));
  area.append(element('h3', '', 'Guardian looks'), element('p', 'progress', nextFruitText(game.save)), list);
  const showOn = (shown) => drawings.forEach((drawOn) => drawOn(shown));
  showOn(animal);
  return { area, showOn };
}

const SIDES = ['Left', 'Right'];

// F22: the two places beside the tree, and who has them. `place` puts this guardian on a side, and gives the new pair.
// The buttons stay the same elements, so the keyboard stays on them.
function placeButtons(animal, firstPair, place) {
  let pair = firstPair;
  if (pair.length < 2) {
    const line = element('p', 'only-one');
    line.append(icon(TICK), element('span', '', 'On display'));
    return { nodes: [line], buttons: [] };
  }
  const question = 'Select a place beside the tree';
  const group = element('div', 'places');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', question);
  const status = element('p', 'only-heard');
  status.setAttribute('role', 'status'); // Screen readers read what appears here.
  const buttons = SIDES.map((name, side) => button('', () => {
    if (pair[side] === animal) return;
    pair = place(side);
    label(pair);
    status.textContent = `The ${animal.name} is on the ${name.toLowerCase()} now.`;
  }));
  const label = (now) => buttons.forEach((node, side) => {
    const isHere = now[side] === animal;
    const title = element('strong', '');
    title.append(...(isHere ? [icon(TICK)] : []), element('span', '', SIDES[side]));
    node.setAttribute('aria-pressed', String(isHere));
    node.replaceChildren(title, element('span', '', isHere ? 'On display' : `Now: ${now[side].name}`));
  });
  label(pair);
  group.append(...buttons);
  return { nodes: [element('p', 'choose-place', question), group, status], buttons };
}

// S9: over S4, whose elements are `below`. The card's front shows only while it turns over.
export function drawLegend({ animal, colour, pair, below }, { close, place }) {
  const { popup, box } = dialog(animal.name, 'legend');
  popup.addEventListener('click', ({ target }) => { if (target === popup) close(); });
  const front = element('div', 'front');
  front.setAttribute('aria-hidden', 'true');
  front.append(guardianPicture(animal, '', colour), element('span', '', animal.name));
  const heading = element('h2', '', animal.name);
  heading.tabIndex = -1;
  const source = sourceLine(animal.legend_source_url, 'See the source (opens in a new tab)');
  const places = placeButtons(animal, pair, place);
  const done = button('Close', close);
  const back = element('div', 'back-side');
  back.append(guardianPicture(animal, '', colour), heading, element('p', 'kind', 'A legend'),
    element('p', 'told-story', animal.legend), ...source, ...places.nodes, done);
  const card = element('div', 'turning');
  card.append(front, back);
  box.append(card);
  return {
    nodes: [covered(below), popup], focus: heading, popup: [...source.map((line) => line.children[0]), ...places.buttons, done],
  };
}

// S4. `pair` is the guardians on display, and `showPair` moves their labels to another pair without a new screen.
// `draw` makes the picture to share, and `share` hands it over. `read` opens S9: it gets the guardian, its look and the
// button that was pressed.
export function drawCollection(game, pair, { close, home, draw, share, look, chooseLook, read }) {
  const [back, heading] = backAndHeading('Collection', close);
  const slots = element('ul', 'slots');
  let shown = pair;
  let labels = []; // One for each owned guardian: writes its side on its place, or nothing.
  const canRead = ({ animal, owned }) => owned && Boolean(animal.legend);
  const sideOf = (animal) => (shown.length === 2 ? SIDES[shown.indexOf(animal)] : undefined);
  const drawSlots = (colour) => slots.replaceChildren(...guardianSlots(game).map(({ animal, owned }) => {
    const slot = element('li', owned ? 'owned' : 'locked');
    const parts = [owned ? guardianPicture(animal, '', colour) : guardianPicture(animal, 'locked'),
      element('span', '', owned ? animal.name : 'Locked')];
    const side = element('span', 'side-label');
    if (owned) labels.push(() => { side.textContent = sideOf(animal) ?? ''; });
    if (!canRead({ animal, owned })) {
      slot.append(...parts, side);
      return slot;
    }
    const open = button('', () => read(animal, colour, open));
    labels.push(() => {
      const place = sideOf(animal);
      const display = place ? `On display, ${place.toLowerCase()}. ` : '';
      open.setAttribute('aria-label', `${animal.name}. ${display}Read its story`);
    });
    open.append(...parts, side);
    slot.append(open);
    return slot;
  }));
  const wear = (colour) => {
    labels = [];
    drawSlots(colour);
    labels.forEach((write) => write());
  };
  let worn = wornColour(game, look);
  const tree = wideTree(game.save, worn);
  wear(worn);
  const sharing = shareButton('Share my tree', 'Makes a picture of your tree and guardians.',
    () => draw({ colour: worn }), share);
  const choose = (chosen) => {
    chooseLook(chosen.id);
    worn = colourOf(chosen);
    wear(worn);
    tree.replaceChildren(...wideTree(game.save, worn).children);
    sharing.prepare(); // In the new colour.
  };
  const looks = game.looks?.length ? guardianLooks(game, shown.at(-1), look, choose) : undefined;
  const showPair = (now) => {
    shown = now;
    labels.forEach((write) => write());
    looks?.showOn(now.at(-1));
  };
  const hint = collectionHint(game);
  const nodes = [
    back, heading, element('p', 'progress', guardianTotalText(game)), slots,
    ...(guardianSlots(game).some(canRead) ? [element('p', 'hint', 'Tap a guardian to read its story or put it on display.')] : []),
    ...(hint ? [element('p', 'hint', hint)] : []),
    ...(looks ? [looks.area] : []),
    sharing.area,
    ...(game.mode.story_piece_count ? [storyPuzzle(game)] : []),
  ];
  return { nodes: besideOverview(game, nodes, home, tree), focus: heading, showPair };
}

// S5. `change` is { era, step } while a switch is working or has failed.
export function drawEras({ game, change, look }, { close, home, playEra }) {
  const isWorking = change?.step === 'working';
  const [back, heading] = backAndHeading('Eras', !isWorking && close);
  // After a failure the keyboard goes back to the button that was pressed. While working, nothing scrolls.
  let focus = change ? undefined : heading;
  const cards = eraCards(game).map(({ era, state, progress, rule }) => {
    const card = element('section', `era ${state}`);
    const title = eraTitle(era);
    card.setAttribute('aria-label', title);
    const scene = element('div', 'era-scene');
    scene.append(...skyline());
    const badge = element('p', 'badge');
    if (state === 'locked') badge.append(lock());
    badge.append(element('span', '', { current: 'Playing now', open: 'Open', locked: 'Locked' }[state]));
    card.append(scene, badge, element('h3', '', title),
      regions('Asia', era.regions_asia), regions('The West', era.regions_west),
      ...(progress === undefined ? [] : [progressBar('Questions completed', progress)]), ...(rule ? [element('p', 'rule', rule)] : []));
    if (state === 'locked') return card;

    const isChanging = change?.era === era.number;
    const play = button(isChanging && isWorking ? 'Working…' : 'Play this era',
      !isWorking && (() => playEra(era.number)));
    if (isChanging && !isWorking) {
      card.append(errorMessage(CHANGE_ERROR_TEXT));
      focus = play;
    }
    card.append(play);
    return card;
  });
  const list = element('div', 'eras');
  list.append(...cards);
  return { nodes: besideOverview(game, [back, heading, list], !isWorking && home,
    wideTree(game.save, wornColour(game, look))), focus };
}

// S12, F24: the game in four short steps. The numbers are the backend's.
export function drawTutorial({ game, look }, { close, home }) {
  const [back, heading] = backAndHeading('How to play', close);
  const colour = wornColour(game, look);
  const drawings = [
    picture('./design/art/lantern.svg'), picture(wideTreeDrawing(12)),
    guardianPicture(firstGuardian(game), '', colour), picture('./design/art/pagoda.svg'),
  ];
  const list = element('ol', 'steps');
  list.append(...tutorialSteps(game).map(({ title, text }, index) => {
    const step = element('li', '');
    const words = element('div', '');
    words.append(element('h3', '', title), element('p', '', text));
    const frame = element('div', 'step-picture');
    frame.append(drawings[index]);
    step.append(frame, words);
    return step;
  }));
  return { nodes: besideOverview(game, [back, heading, list], home, wideTree(game.save, colour)), focus: heading };
}

function lock() {
  const icon = svg('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' });
  icon.append(
    svg('path', { d: 'M5 7.5V5a3 3 0 0 1 6 0v2.5', fill: 'none', stroke: 'currentcolor', 'stroke-width': 1.8 }),
    svg('rect', { x: 2.5, y: 7, width: 11, height: 8, rx: 2, fill: 'currentcolor' }),
  );
  return icon;
}

// How much of an era is completed. The bar is decoration: the number is written above it.
function progressBar(name, percent) {
  const holder = element('div', 'era-progress');
  const line = element('p', '');
  line.append(element('span', '', name), element('strong', '', `${percent}%`));
  const bar = svg('svg', { class: 'bar', 'aria-hidden': 'true' });
  bar.append(svg('rect', { width: `${percent}%`, height: '100%', rx: 5 }));
  holder.append(line, bar);
  return holder;
}

function options({ question, order, step, choice, result }, choose) {
  const list = element('div', order.length === 2 ? 'options two' : 'options');
  list.append(...order.map((position) => {
    const chosen = step !== 'asking' && position === choice;
    if (chosen && step === 'checking') {
      const pressed = button('Checking…');
      pressed.className = 'checking';
      return pressed;
    }
    const node = withSound(button(question.options[position], step === 'asking' && (() => choose(position))), 'answer');
    const right = result && position === result.answer;
    if (right) node.className = 'right';
    if (chosen) node.className = `${node.className} chosen`.trim();
    const mark = [right && '✓ Right answer', chosen && 'Your answer'].filter(Boolean).join(' · ');
    if (mark) node.append(element('span', 'mark', mark));
    return node;
  }));
  return list;
}

function openInNewTab(link, address) {
  link.href = address;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

// The line with the link to a source, or nothing if the address is not safe.
function sourceLine(address, text = 'Read the source (opens in a new tab)') {
  if (!isAllowedLink(address)) return [];
  const line = element('p', '');
  const link = element('a', '', text);
  openInNewTab(link, address);
  line.append(link);
  return [line];
}

// S3: a short note at the top when the answer reached a milestone of its era. It fades by itself.
function milestone({ progress }, { eras }) {
  const era = progress && eras.find(({ number }) => number === progress.era);
  if (!era) return [];
  const note = element('div', 'milestone');
  note.setAttribute('role', 'status');
  note.append(element('p', 'milestone-era', eraTitle(era)), progressBar('Questions completed', progress.percent));
  return [note];
}

// S3
function answerPanel({ question, result, game: before }, game, onNext) {
  const panel = element('section', result.correct ? 'answer' : 'answer wrong');
  const heading = element('h3', '', result.correct ? '✓ Correct' : '✗ Not quite');
  heading.tabIndex = -1;
  panel.append(
    heading,
    element('p', '', `The right answer: ${question.options[result.answer]}`),
    element('p', '', result.explanation),
    ...sourceLine(result.source_url),
  );
  if (result.credit) panel.append(element('p', 'note', result.credit));
  panel.append(
    guardianProgress(game),
    ...changeTexts(before.save, game.save).map((text) => element('p', 'progress', text)),
    mainButton('Next', onNext),
  );
  return { panel, heading };
}

// S6, with S7 on top while `resetStep` is asking, working or failed.
// `focus` is where the keyboard goes next, and `reset` is the button that opens S7.
export function drawSettings({ game, isUnreachable, resetStep, isSoundOn, look }, actions) {
  const [back, heading] = backAndHeading('Settings', actions.close);
  const canReset = hasSave(game);
  const reset = button('', canReset && actions.askReset);
  reset.className = 'row';
  // Without a connection, a returning player must not read that their game is gone.
  const noReset = isUnreachable ? UNREACHABLE_TEXT : 'There is no saved game to delete';
  reset.append(
    element('strong', '', 'Reset progress'),
    element('span', '', canReset ? 'Delete your tree and guardians' : noReset),
  );
  const credits = element('a', 'row');
  credits.append(element('strong', '', 'Credits and sources'), element('span', '', 'Opens in a new tab'), outside());
  openInNewTab(credits, CREDITS_URL);
  const scene = element('div', 'scene');
  const colour = wornColour(game, look);
  scene.append(...skyline(), wideTree(game?.save ?? { height: 0 }, colour));
  const page = element('div', 'settings');
  page.append(
    back, heading, soundRow(isSoundOn, actions.toggleSound), credits, reset, scene,
    element('p', 'note', 'Your progress is saved online with an anonymous ID.'),
  );
  const nodes = [...ground(), page];
  if (!resetStep) return { nodes, focus: heading, reset };
  const confirm = drawConfirmReset(game.save, colour, resetStep, actions);
  return { nodes: [covered(nodes), confirm.popup], focus: confirm.focus, popup: [confirm.remove, confirm.cancel] };
}

// An arrow leaving a box: this opens another tab.
function outside() {
  const icon = svg('svg', { class: 'outside', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  icon.append(svg('path', { d: 'M14 4h6v6M20 4l-9 9M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4' }));
  return icon;
}

function smallTreeScene(save, colour) {
  const scene = element('div', 'picture tree-scene');
  scene.append(picture('./design/art/globe.svg', 'globe'), wideTree(save, colour));
  return scene;
}

// S7
function drawConfirmReset(save, colour, step, actions) {
  const { popup, box } = dialog('Confirm reset', 'confirm');
  const heading = element('h2', '', 'Reset progress?');
  heading.tabIndex = -1;
  const message = element('p', '');
  message.append(element('span', '', `${resetText(save)} `), element('strong', '', 'This cannot be undone.'));
  const isWorking = step === 'working';
  const remove = button(isWorking ? 'Working…' : 'Delete my progress', !isWorking && actions.reset);
  remove.className = 'delete';
  const cancel = button('Cancel', !isWorking && actions.cancelReset);
  box.append(
    smallTreeScene(save, colour),
    heading,
    message,
    ...(step === 'failed' ? [errorMessage(CHANGE_ERROR_TEXT)] : []),
    remove,
    cancel,
  );
  return { popup, focus: isWorking ? heading : cancel, remove, cancel };
}
