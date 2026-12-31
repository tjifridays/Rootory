// One drawing function per screen. Each returns the elements to show, and app.js puts them on the page.
import {
  UNREACHABLE_TEXT, currentEra, firstGuardian, guardianCountText, guardianText, heightText,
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

function svg(name, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

// Decoration only: the height is always written as text next to it.
function tree() {
  const drawing = svg('svg', { class: 'tree', viewBox: '0 0 200 200', 'aria-hidden': 'true' });
  const leaves = [[100, 52, 34], [62, 80, 27], [138, 80, 27]];
  drawing.append(
    ...leaves.map(([cx, cy, r]) => svg('circle', { class: 'leaves', cx, cy, r })),
    svg('path', { class: 'wood', d: 'M100 180 V60 M100 130 L64 88 M100 116 L136 84' }),
    svg('path', { class: 'wood', d: 'M100 172 Q84 178 66 188 M100 172 Q116 178 134 188' }),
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
  return [tree(), ...parts[step]()];
}

const privacyNote = () =>
  element('p', 'note', 'No login. Your progress is saved online with an anonymous ID.');

// S2
export function drawGame({ game }) {
  return [
    element('h2', '', currentEra(game).name),
    tree(),
    element('p', 'progress', heightText(game.save)),
    ...guardian(game),
  ];
}
