// One drawing function per screen. Each returns the elements to show, and app.js puts them on the page.
import {
  SEND_ERROR_TEXT, TREE_AREA, UNREACHABLE_TEXT, changeTexts, collectionHint, currentEra, firstGuardian,
  guardianCountText, guardianDrawing, guardianProgressText, guardianSlots, guardianText, guardianTotalText,
  heightText, isAllowedLink, nextEraText, treeShape,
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

// S1. `step` is opening, unreachable, new, starting, revealed or returning.
export function drawWelcome({ step, game, error }, actions) {
  const parts = {
    opening: () => [],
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
  return [tree(heights[step]), ...parts[step]()];
}

const privacyNote = () =>
  element('p', 'note', 'No login. Your progress is saved online with an anonymous ID.');

// S2, with S3 below the question once it is answered. `turn` is the question on screen:
// its step is asking, checking, failed or answered. `turn.unlock` is what S8 announces on top.
// `focus` is where the keyboard goes next, and `collection` is the button that opens S4.
export function drawGame({ game, turn }, actions) {
  const status = element('div', 'status');
  const facts = element('div', 'facts');
  facts.append(
    element('p', 'progress height', heightText(game.save)),
    element('p', '', guardianProgressText(game)),
    element('p', '', nextEraText(game)),
    smallGuardian(game),
  );
  status.append(tree(game.save.height), facts);

  const { question } = turn;
  const card = element('section', 'card');
  const prompt = element('h3', '', question.prompt);
  prompt.tabIndex = -1;
  card.append(
    ...(question.label ? [element('p', 'label', question.label)] : []),
    prompt,
    options(turn, actions.choose),
  );
  const nodes = [element('h2', '', currentEra(turn.game).name), status, card];

  if (turn.step === 'failed') {
    nodes.push(errorMessage(SEND_ERROR_TEXT), button('Try again', actions.retry));
  }
  // Not while checking: the reply would close the Collection again.
  const collection = button('Collection', turn.step !== 'checking' && actions.openCollection);
  collection.className = 'nav';
  if (turn.step !== 'answered') return { nodes: [...nodes, collection], focus: prompt, collection };
  const { panel, heading } = answerPanel(turn, game, actions.next);
  nodes.push(panel, collection);
  if (!turn.unlock) return { nodes, focus: heading, collection };

  const behind = element('div', 'behind');
  behind.inert = true; // Nothing under the pop-up can be pressed or reached by keyboard.
  behind.append(...nodes);
  const unlock = drawUnlock(turn.unlock, game, actions.next);
  return { nodes: [behind, unlock.popup], focus: unlock.heading };
}

// S8, for one guardian or one era.
function drawUnlock({ animal, era }, game, onContinue) {
  const name = (animal ?? era).name;
  const popup = element('div', 'popup');
  const box = element('section', animal ? 'unlock' : 'unlock new-era');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', name);
  const scene = element('div', 'scene');
  scene.append(
    picture('./design/art/globe.svg', 'globe'),
    animal ? guardianPicture(animal) : picture('./design/art/landmarks.svg', 'landmarks'),
  );
  const heading = element('h2', '', name);
  heading.tabIndex = -1;
  const details = animal ? [element('p', '', `You now have ${guardianTotalText(game)}.`)]
    : [regions('Asia', era.regions_asia), regions('The West', era.regions_west)];
  box.append(
    scene,
    element('p', 'kind', animal ? 'New guardian' : `Era ${era.number} is open`),
    heading,
    ...details,
    button(animal ? 'Continue' : `Enter ${name}`, onContinue),
  );
  popup.append(box);
  return { popup, heading };
}

function regions(side, names) {
  const line = element('p', '');
  line.append(element('strong', '', `${side}: `), element('span', '', names));
  return line;
}

// S4
export function drawCollection(game, onBack) {
  const back = button('Back', onBack);
  back.className = 'back';
  const heading = element('h2', '', 'Collection');
  heading.tabIndex = -1;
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
  return { nodes, focus: heading };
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
    link.href = result.source_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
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
