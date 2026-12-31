// One drawing function per screen. Each returns the elements to show, and app.js puts them on the page.
import { CREDITS_URL } from './config.js';
import {
  CHANGE_ERROR_TEXT, FORGETFUL_TEXT, NOT_LOADED_TEXT, SEND_ERROR_TEXT, TREE_AREA, UNREACHABLE_TEXT, changeTexts, collectionHint,
  currentEra, eraCards, firstGuardian, guardianCountText, guardianDrawing, guardianProgressText, guardianSlots, guardianText,
  guardianTotalText, hasSave, heightText, isAllowedLink, nextEraText, resetText, treeShape, wideTreeDrawing,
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

function errorMessage(text) {
  const node = element('p', 'error', text);
  node.setAttribute('role', 'alert');
  return node;
}

function picture(address, className) {
  const node = element('img', className);
  node.src = address;
  node.alt = ''; // The name is always written beside it.
  return node;
}

// The guardian's drawing, or its emoji if there is no drawing.
function guardianPicture(animal, isLocked) {
  const holder = element('span', 'drawing');
  const drawing = picture(guardianDrawing(animal, isLocked));
  drawing.addEventListener('error', () => { holder.textContent = animal.emoji; });
  holder.setAttribute('aria-hidden', 'true');
  holder.append(drawing);
  return holder;
}

function svg(name, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

// Decoration only: the height is always written as text next to it. Without a height the space stays empty.
function tree(height) {
  const drawing = svg('svg',
    { class: 'tree', viewBox: `0 0 ${TREE_AREA} ${TREE_AREA}`, 'aria-hidden': 'true' });
  if (height === undefined) return drawing;
  const { trunk, trunkWidth, branches, roots, leaves } = treeShape(height);
  const line = (from, to, width) => svg('path',
    { class: 'wood', d: `M${from.join(' ')} L${to.join(' ')}`, 'stroke-width': width });
  drawing.append(
    ...leaves.map(({ x, y, r }) => svg('circle', { class: 'leaves', cx: x, cy: y, r })),
    line([trunk.x, trunk.bottom], [trunk.x, trunk.top], trunkWidth),
    ...[...branches, ...roots].map(({ fromX, fromY, toX, toY }) =>
      line([fromX, fromY], [toX, toY], trunkWidth / 2)),
  );
  return drawing;
}

function guardian(game) {
  const animal = firstGuardian(game);
  const picture = element('p', 'guardian', animal.emoji);
  picture.setAttribute('aria-hidden', 'true');
  return [picture, element('p', '', guardianText(animal))];
}

// The button that opens S6. Its name is hidden, but screen readers read it.
function gear(onPress) {
  const node = button('', onPress);
  node.className = 'gear';
  const icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  icon.append(
    svg('circle', { cx: 12, cy: 12, r: 3.2 }),
    svg('path', { d: 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1'
      + 'M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1' }),
  );
  node.append(icon, element('span', 'hidden-label', 'Settings'));
  return node;
}

// Above S1 and S2 when the browser cannot remember the player, until it is closed.
export function drawForgetful(onClose) {
  const notice = element('div', 'notice');
  notice.append(element('p', '', FORGETFUL_TEXT), button('Close', onClose));
  return notice;
}

function reloadLink() {
  const link = element('a', 'button', 'Try again');
  link.href = './';
  return link;
}

// S1. `step` is opening, not-loaded, unreachable, new, starting, revealed or returning.
// `settings` is the button that opens S6.
export function drawWelcome({ step, game, error }, actions) {
  const parts = {
    opening: () => [],
    'not-loaded': () => [errorMessage(NOT_LOADED_TEXT), reloadLink()],
    unreachable: () => [errorMessage(UNREACHABLE_TEXT), button('Try again', actions.load)],
    new: () => [
      ...(error ? [errorMessage(error)] : []),
      button('Start', actions.start),
      privacyNote(),
    ],
    starting: () => [button('Starting…'), privacyNote()],
    revealed: () => [...guardian(game), button('Answer your first question', actions.play)],
    returning: () => [
      ...guardian(game),
      element('p', 'progress', `${heightText(game.save)} · ${guardianCountText(game.save)}`),
      button('Continue', actions.play),
    ],
  };
  // Before a player has a tree, a grown one shows what the game is about.
  const heights = { new: 20, starting: 20, revealed: game?.save?.height, returning: game?.save?.height };
  const nodes = [tree(heights[step]), ...parts[step]()];
  if (step === 'opening' || step === 'not-loaded') return { nodes };
  // Not while starting: the reply would close Settings again.
  const settings = gear(step !== 'starting' && actions.openSettings);
  return { nodes: [settings, ...nodes], settings };
}

const privacyNote = () =>
  element('p', 'note', 'No login. Your progress is saved online with an anonymous ID.');

// The left part of S2 to S5 on a laptop, and the top of S2 on a phone.
function overview(game, era = currentEra(game)) {
  const side = element('div', 'side');
  const status = element('div', 'status');
  const facts = element('div', 'facts');
  facts.append(
    element('p', 'progress height', heightText(game.save)),
    element('p', '', guardianProgressText(game)),
    element('p', '', nextEraText(game)),
    smallGuardian(game),
  );
  status.append(tree(game.save.height), facts);
  side.append(element('h2', '', era.name), status);
  return side;
}

// S2, with S3 below the question once it is answered. `turn` is the question on screen:
// its step is asking, checking, failed or answered. `turn.unlock` is what S8 announces on top.
// `focus` is where the keyboard goes next. `collection`, `eras` and `settings` are the buttons that open S4 to S6.
export function drawGame({ game, turn }, actions) {
  const { question } = turn;
  const card = element('section', 'card');
  const prompt = element('h3', '', question.prompt);
  prompt.tabIndex = -1;
  card.append(
    ...(question.label ? [element('p', 'label', question.label)] : []),
    prompt,
    options(turn, actions.choose),
  );
  // Not while checking: the reply would close S4, S5 or S6 again.
  const isChecking = turn.step === 'checking';
  const settings = gear(!isChecking && actions.openSettings);
  const play = element('div', 'play');
  play.append(card);
  const columns = element('div', `columns ${turn.step}`);
  columns.append(overview(game, currentEra(turn.game)), play);

  const collection = button('Collection', !isChecking && actions.openCollection);
  const eras = button('Eras', !isChecking && actions.openEras);
  const buttons = { collection, eras, settings };
  if (turn.step === 'failed') {
    buttons.retry = button('Try again', actions.retry);
    play.append(errorMessage(SEND_ERROR_TEXT), buttons.retry);
  }
  const nav = element('div', 'nav');
  nav.append(collection, eras);
  const nodes = [settings, columns, nav];
  if (turn.step !== 'answered') return { nodes, focus: prompt, ...buttons };
  const { panel, heading } = answerPanel(turn, game, actions.next);
  play.append(panel);
  if (!turn.unlock) return { nodes, focus: heading, ...buttons };
  const unlock = drawUnlock(turn.unlock, game, actions.next);
  return { nodes: [covered(nodes), unlock.popup], focus: unlock.heading, popup: unlock.buttons };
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

// S8, for one guardian or one era.
function drawUnlock({ animal, era }, game, onContinue) {
  const name = (animal ?? era).name;
  const { popup, box } = dialog(name, animal ? '' : 'new-era');
  const scene = element('div', 'scene');
  scene.append(
    picture('./design/art/globe.svg', 'globe'),
    animal ? guardianPicture(animal) : picture('./design/art/landmarks.svg', 'landmarks'),
  );
  const heading = element('h2', '', name);
  heading.tabIndex = -1;
  const details = animal ? [element('p', '', `You now have ${guardianTotalText(game)}.`)]
    : [regions('Asia', era.regions_asia), regions('The West', era.regions_west)];
  // A player who has just switched to another era is not entering this one.
  const isEntering = era && era.number === game.save.current_era;
  const go = button(isEntering ? `Enter ${name}` : 'Continue', onContinue);
  box.append(
    scene,
    element('p', 'kind', animal ? 'New guardian' : `Era ${era.number} is open`),
    heading,
    ...details,
    go,
  );
  return { popup, heading, buttons: [go] };
}

function regions(side, names) {
  const line = element('p', '');
  line.append(element('strong', '', `${side}: `), element('span', '', names));
  return line;
}

// The top of S4, S5 and S6
function backAndHeading(title, onBack) {
  const back = button('Back', onBack);
  back.className = 'back';
  const heading = element('h2', '', title);
  heading.tabIndex = -1;
  return [back, heading];
}

// S4 and S5: beside the overview on a laptop, and alone on a phone.
function besideOverview(game, nodes) {
  const columns = element('div', 'columns away');
  const play = element('div', 'play');
  play.append(...nodes);
  columns.append(overview(game), play);
  return [columns];
}

// S4
export function drawCollection(game, onBack) {
  const [back, heading] = backAndHeading('Collection', onBack);
  const slots = element('ul', 'slots');
  slots.append(...guardianSlots(game).map(({ animal, owned }) => {
    const slot = element('li', owned ? 'owned' : 'locked');
    slot.append(guardianPicture(animal, !owned), element('span', '', owned ? animal.name : 'Locked'));
    return slot;
  }));
  const hint = collectionHint(game);
  const nodes = [
    back, heading, element('p', 'progress', guardianTotalText(game)), slots,
    ...(hint ? [element('p', 'hint', hint)] : []),
  ];
  return { nodes: besideOverview(game, nodes), focus: heading };
}

// S5. `change` is { era, step } while a switch is working or has failed.
export function drawEras({ game, change }, { close, playEra }) {
  const isWorking = change?.step === 'working';
  const [back, heading] = backAndHeading('Eras', !isWorking && close);
  // After a failure the keyboard goes back to the button that was pressed. While working, nothing scrolls.
  let focus = change ? undefined : heading;
  const cards = eraCards(game).map(({ era, state, needs }) => {
    const card = element('section', `era ${state}`);
    const title = `Era ${era.number}: ${era.name}`;
    card.setAttribute('aria-label', title);
    const scene = element('div', 'era-scene');
    scene.append(picture('./design/art/globe.svg', 'globe'),
      picture('./design/art/landmarks.svg', 'landmarks'));
    const badge = element('p', 'badge');
    if (state === 'locked') badge.append(lock());
    badge.append(element('span', '', { current: 'Playing now', open: 'Open', locked: 'Locked' }[state]));
    card.append(scene, badge, element('h3', '', title),
      regions('Asia', era.regions_asia), regions('The West', era.regions_west), ...needs.map(need));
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
  return { nodes: besideOverview(game, [back, heading, list]), focus };
}

function lock() {
  const icon = svg('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' });
  icon.append(
    svg('path', { d: 'M5 7.5V5a3 3 0 0 1 6 0v2.5', fill: 'none', stroke: 'currentcolor', 'stroke-width': 1.8 }),
    svg('rect', { x: 2.5, y: 7, width: 11, height: 8, rx: 2, fill: 'currentcolor' }),
  );
  return icon;
}

// One requirement. The bar is decoration: the numbers are written above it.
function need({ name, text, percent }) {
  const holder = element('div', 'need');
  const line = element('p', '');
  line.append(element('span', '', name), element('strong', '', text));
  const bar = svg('svg', { class: 'bar', 'aria-hidden': 'true' });
  bar.append(svg('rect', { width: `${percent}%`, height: '100%', rx: 5 }));
  holder.append(line, bar);
  return holder;
}

function smallGuardian(game) {
  const animal = firstGuardian(game);
  const line = element('p', '');
  const picture = element('span', 'emoji', animal.emoji);
  picture.setAttribute('aria-hidden', 'true');
  line.append(picture, element('span', '', guardianText(animal)));
  return line;
}

function options({ question, order, step, choice, result }, choose) {
  const list = element('div', 'options');
  list.append(...order.map((position) => {
    const chosen = step !== 'asking' && position === choice;
    if (chosen && step === 'checking') return button('Checking…');
    const node = button(question.options[position], step === 'asking' && (() => choose(position)));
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

// S3
function answerPanel({ question, result, game: before }, game, onNext) {
  const panel = element('section', 'answer');
  const heading = element('h3', '', result.correct ? '✓ Correct' : '✗ Not quite');
  heading.tabIndex = -1;
  panel.append(
    heading,
    element('p', '', `The right answer: ${question.options[result.answer]}`),
    element('p', '', result.explanation),
  );
  if (isAllowedLink(result.source_url)) {
    const source = element('p', '');
    const link = element('a', '', 'Read the source (opens in a new tab)');
    openInNewTab(link, result.source_url);
    source.append(link);
    panel.append(source);
  }
  if (result.credit) panel.append(element('p', 'note', result.credit));
  panel.append(
    ...changeTexts(before.save, game.save).map((text) => element('p', 'progress', text)),
    button('Next', onNext),
  );
  return { panel, heading };
}

// S6, with S7 on top while `resetStep` is asking, working or failed.
// `focus` is where the keyboard goes next, and `reset` is the button that opens S7.
export function drawSettings({ game, isUnreachable, resetStep }, actions) {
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
  credits.append(element('strong', '', 'Credits and sources'), element('span', '', 'Opens in a new tab'));
  openInNewTab(credits, CREDITS_URL);
  const height = game?.save?.height ?? 0;
  const scene = treeScene(height);
  scene.append(picture('./design/art/landmarks.svg', 'landmarks'));
  const page = element('div', 'settings');
  page.append(
    back, heading, credits, reset, scene,
    element('p', 'note', 'Your progress is saved online with an anonymous ID.'),
  );
  const nodes = [page];
  if (!resetStep) return { nodes, focus: heading, reset };
  const confirm = drawConfirmReset(game.save, resetStep, actions);
  return { nodes: [covered(nodes), confirm.popup], focus: confirm.focus, popup: [confirm.remove, confirm.cancel] };
}

function treeScene(height) {
  const scene = element('div', 'scene tree-scene');
  scene.append(picture('./design/art/globe.svg', 'globe'), picture(wideTreeDrawing(height), 'wide-tree'));
  return scene;
}

// S7
function drawConfirmReset(save, step, actions) {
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
    treeScene(save.height),
    heading,
    message,
    ...(step === 'failed' ? [errorMessage(CHANGE_ERROR_TEXT)] : []),
    remove,
    cancel,
  );
  return { popup, focus: isWorking ? heading : cancel, remove, cancel };
}
