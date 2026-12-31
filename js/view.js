// Small calculations and message text. Nothing here touches the page or the backend.

export const hasSave = (game) => Boolean(game?.save);

export const heightText = (save) => `${save.height} m`;

export const guardianCountText = (save) =>
  `${save.animals.length} ${save.animals.length === 1 ? 'guardian' : 'guardians'}`;

// The player's first guardian, with its name and emoji from the backend.
export const firstGuardian = (game) =>
  game.animals.find((animal) => animal.id === game.save.animals[0]);

export const guardianText = (animal) => `The ${animal.name} guards your tree.`;

export const currentEra = (game) =>
  game.eras.find((era) => era.number === game.save.current_era);

// index.html holds the same message, for when no script loads.
export const NOT_LOADED_TEXT = 'The game did not load. Check your connection.';

export const FORGETFUL_TEXT = 'This browser will forget your game when you close it. You can still play.';

export const UNREACHABLE_TEXT = 'Rootory cannot be reached right now. Your progress is safe.';

export function startErrorText(error) {
  if (error?.code === 'over_request_rate_limit' || error?.status === 429) {
    return 'Many people are joining from your network. Please try again in a few minutes.';
  }
  return 'Your game could not start. Check your connection and try again.';
}

// S2 and S3

export function guardianProgressText(game) {
  if (game.save.animals.length >= game.animals.length) {
    return `All ${game.animals.length} guardians found`;
  }
  return `Next guardian: ${game.save.animal_progress} of ${game.save.animal_target}`;
}

// Progress towards an era's two requirements. It never shows more than is needed.
function eraProgress(era, save) {
  return {
    metres: Math.min(save.height, era.metres_needed),
    animals: Math.min(save.animals.length, era.animals_needed),
  };
}

export function nextEraText({ eras, save }) {
  const next = eras.find((era) => era.number > save.highest_era);
  if (!next) return 'All eras open. Keep growing your tree.';
  const { metres, animals } = eraProgress(next, save);
  return `Era ${next.number}: ${metres} of ${next.metres_needed} m, `
    + `${animals} of ${next.animals_needed} guardians`;
}

// What an answer changed, from the saves before and after it.
export function changeTexts(before, after) {
  const texts = [after.height > before.height
    ? `Your tree grew to ${heightText(after)}.`
    : `Your tree is still ${heightText(after)} tall.`];
  if (after.animal_target > before.animal_target) {
    const count = after.animal_progress;
    const kept = count === 1 ? 'Your 1 correct answer still counts. '
      : `Your ${count} correct answers still count. `;
    texts.push(`${count > 0 ? kept : ''}This guardian now needs ${after.animal_target}.`);
  }
  return texts;
}

// S8 and S4

export const guardianTotalText = ({ animals, save }) =>
  `${save.animals.length} of ${animals.length} guardians`;

// What S8 announces, in the backend's order. Anything this version cannot announce is skipped.
export function announcements(game, unlocks = []) {
  return unlocks.flatMap(({ type, id, number }) => {
    const animal = type === 'animal' && game.animals.find((entry) => entry.id === id);
    const era = type === 'era' && game.eras.find((entry) => entry.number === number);
    if (animal) return [{ animal }];
    return era ? [{ era }] : [];
  });
}

export const guardianSlots = ({ animals, save }) =>
  animals.map((animal) => ({ animal, owned: save.animals.includes(animal.id) }));

// Only for a player who still has just the first guardian.
export const collectionHint = ({ mode, save }) => (save.animals.length === 1
  ? `Get ${mode.animal_target} right in a row to find your next guardian` : '');

export const guardianDrawing = (animal, isLocked) =>
  `./design/guardians/${encodeURIComponent(animal.id)}${isLocked ? '-locked' : ''}.svg`;

// S5. `state` is current, open or locked. Only a locked era lists its needs.
export function eraCards({ eras, save }) {
  return eras.map((era) => {
    if (era.number <= save.highest_era) {
      return { era, state: era.number === save.current_era ? 'current' : 'open', needs: [] };
    }
    const { metres, animals } = eraProgress(era, save);
    const percent = (have, need) => (need > 0 ? Math.round((100 * have) / need) : 100);
    return { era, state: 'locked', needs: [
      { name: 'Tree height', text: `${metres} of ${era.metres_needed} m`,
        percent: percent(metres, era.metres_needed) },
      { name: 'Guardians', text: `${animals} of ${era.animals_needed}`,
        percent: percent(animals, era.animals_needed) },
    ] };
  });
}

// S5, S6 and S7

export const resetText = (save) =>
  `Your ${heightText(save)} tree and ${guardianCountText(save)} will be deleted.`;

export const CHANGE_ERROR_TEXT = 'That did not work. Nothing was changed on this screen. Try again.';

// The widest drawing is of a 20 m tree. A taller one keeps it.
export const wideTreeDrawing = (height) => `./design/art/tree-wide/${Math.min(height, 20)}.svg`;

export const SEND_ERROR_TEXT = 'Your answer could not be sent. Your progress is safe.';

// The order to show the options in, as their original positions. Position 0 is the first option.
export function optionOrder({ options, shuffle_options: shuffle }, random = Math.random) {
  const order = options.map((_, position) => position);
  if (!shuffle) return order;
  for (let last = order.length - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    [order[last], order[other]] = [order[other], order[last]];
  }
  return order;
}

export function isAllowedLink(address) {
  try {
    return new URL(address).protocol === 'https:';
  } catch {
    return false;
  }
}

// The tree's drawing, inside a square of TREE_AREA by TREE_AREA.
export const TREE_AREA = 200;
const GROUND = 182;
const DETAILED_METRES = 20; // Each metre up to here adds a bunch of leaves. Later ones only stretch the tree.

// Parts of a tree that is 1 tall: x from its middle, y up from the ground.
const SPROUT = [{ x: -0.12, y: 0.78, r: 0.12 }, { x: 0.12, y: 0.78, r: 0.12 }];
const BUNCHES = Array.from({ length: DETAILED_METRES }, (_, index) => {
  const turn = (index + 1) * 2.4; // Spreads the bunches evenly, from the middle outwards.
  const distance = Math.sqrt((index + 1) / DETAILED_METRES);
  return { x: 0.4 * distance * Math.cos(turn), y: 0.68 + 0.2 * distance * Math.sin(turn), r: 0.12 };
});
const BRANCHES = [
  { metre: 3, from: 0.42, x: -0.2, y: 0.66 },
  { metre: 6, from: 0.48, x: 0.2, y: 0.7 },
  { metre: 10, from: 0.34, x: 0.3, y: 0.58 },
  { metre: 14, from: 0.38, x: -0.31, y: 0.6 },
];

export function treeShape(height) {
  const metres = Math.min(height, DETAILED_METRES);
  const extra = height > DETAILED_METRES ? 1 - DETAILED_METRES / height : 0; // Never reaches 1.
  const size = 50 + 5.3 * metres + 14 * extra;
  const x = (value) => TREE_AREA / 2 + value * size;
  const y = (value) => GROUND - value * size;
  return {
    size,
    trunkWidth: 3 + metres * 0.4,
    trunk: { x: x(0), bottom: GROUND, top: y(0.72) },
    branches: BRANCHES.filter(({ metre }) => metres >= metre).map((branch) => (
      { fromX: x(0), fromY: y(branch.from), toX: x(branch.x), toY: y(branch.y) })),
    roots: [-0.18, 0.18].map((side) => (
      { fromX: x(0), fromY: y(0.04), toX: x(side), toY: y(-0.05) })),
    leaves: [...SPROUT, ...BUNCHES.slice(0, metres)].map((leaf) => (
      { x: x(leaf.x), y: y(leaf.y), r: leaf.r * size })),
  };
}
