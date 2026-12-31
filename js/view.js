// Small calculations and message text. Nothing here touches the page or the backend.

export const hasSave = (game) => Boolean(game?.save);

export const heightText = (save) => `${save.height} m`;

export const guardianCountText = (save) =>
  `${save.animals.length} ${save.animals.length === 1 ? 'guardian' : 'guardians'}`;

// The player's first guardian, with its name and emoji from the backend.
export const firstGuardian = (game) =>
  game.animals.find((animal) => animal.id === game.save.animals[0]);

export const guardianText = (animal) => `The ${animal.name} guards your tree.`;

// F21: the words of the opening, from docs/Opening Animation.md. One line for each scene.
export const openingLines = ({ animals }) => [
  `In Chinese legends, ${animals.length} animals brought light, seeds, rain and spring.`,
  'In Norse legend, nine worlds surround one great tree.',
  'Here they meet, on a tree rooted in real history.',
  'Every right answer makes it grow.',
];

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

// F22: the guardians on display beside the tree and in the lantern, as [left, right], or only one if the player has one.
// `chosen` is what this device remembers from placeGuardian(). Without a choice that still works, they are the newest two.
// A guardian that arrived after the choice takes the right place, and the left one stays.
export function displayedGuardians({ animals, save }, chosen) {
  const owned = save.animals.map((id) => animals.find((animal) => animal.id === id)).filter(Boolean);
  const newestTwo = owned.slice(-2);
  const [leftId, rightId, count] = readChoice(chosen);
  const [left, right] = [leftId, rightId].map((id) => owned.find((animal) => animal.id === id));
  if (!left || !right || left === right || !Number.isInteger(count)) return newestTwo;
  const pair = [left, save.animals.length > count ? newestTwo.at(-1) : right];
  return pair[0] === pair[1] ? newestTwo : pair;
}

// The left id, the right id, and how many guardians the player had when they chose.
function readChoice(chosen) {
  try {
    const parts = JSON.parse(chosen);
    return Array.isArray(parts) ? parts : [];
  } catch {
    return [];
  }
}

// The choice to remember after the player puts a guardian on the left (0) or on the right (1), or nothing if it is
// already there. From the other side, the two change places.
export function placeGuardian(game, chosen, animal, side) {
  const pair = displayedGuardians(game, chosen);
  if (pair.length < 2 || pair[side] === animal) return undefined;
  if (pair[1 - side] === animal) pair[1 - side] = pair[side];
  pair[side] = animal;
  return JSON.stringify([...pair.map(({ id }) => id), game.save.animals.length]);
}

// S2 and S3

export const eraTitle = (era) => `Era ${era.number}: ${era.name}`;

export function guardianProgressText(game) {
  if (game.save.animals.length >= game.animals.length) {
    return `All ${game.animals.length} guardians found`;
  }
  return `Next guardian: ${game.save.animal_progress} of ${game.save.animal_target}`;
}

// What opens a locked era. The backend counts, and the numbers are its own.
const openingRule = ({ eras }, era) => {
  const before = eras[eras.indexOf(era) - 1];
  return before && era.percent_needed ? `${era.percent_needed}% of Era ${before.number}` : '';
};

export function nextEraText(game) {
  const next = game.eras.find((era) => era.number > game.save.highest_era);
  if (!next) return 'All eras open. Keep growing your tree.';
  const rule = openingRule(game, next);
  return rule && `Era ${next.number} opens at ${rule}`;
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
    if (type === 'fruit') return [{ fruit: number }];
    const animal = type === 'animal' && game.animals.find((entry) => entry.id === id);
    const era = type === 'era' && game.eras.find((entry) => entry.number === number);
    const piece = type === 'story' && game.save.story_pieces.find((entry) => entry.number === number);
    if (animal) return [{ animal }];
    if (piece) return [{ piece }];
    return era ? [{ era }] : [];
  });
}

export const guardianSlots = ({ animals, save }) =>
  animals.map((animal) => ({ animal, owned: save.animals.includes(animal.id) }));

// Only for a player who still has just the first guardian. A mistake raises the target, and then no row is needed.
export function collectionHint({ mode, save }) {
  if (save.animals.length !== 1) return '';
  const need = save.animal_target > mode.animal_target
    ? `${save.animal_target - save.animal_progress} more right` : `${mode.animal_target} right in a row`;
  return `Get ${need} to find your next guardian`;
}

// Each piece of the story has its own part of one picture, found by its number.
export const storyDrawing = (piece) => `./design/story/${encodeURIComponent(piece.number)}.svg`;

// How far the story is. `blanks` is the number of pieces still to find.
export function storyProgress({ mode, save }) {
  const found = save.story_pieces.length;
  const blanks = Math.max(0, mode.story_piece_count - found);
  if (!found) return { blanks, text: `First piece at ${mode.metres_per_piece} m` };
  const next = (save.story_pieces.at(-1).number + 1) * mode.metres_per_piece;
  const rest = blanks ? `Next piece at ${next} m` : 'The picture is complete.';
  return { blanks, text: `${found} of ${found + blanks} pieces. ${rest}` };
}

// `kind` is nothing, locked or dark. `colour` is the id of a look, or nothing for the original gold.
export const guardianDrawing = (animal, kind, colour) =>
  `./design/guardians/${[animal.id, kind, colour].filter(Boolean).map(encodeURIComponent).join('-')}.svg`;

// F19: fruits and the looks that they unlock

const fruitCount = (save) => save?.fruits ?? 0;

export const fruitCountText = (count) => `${count} ${count === 1 ? 'fruit' : 'fruits'}`;

export function nextFruitText(save) {
  const count = fruitCount(save);
  return count ? `${fruitCountText(count)}. The next one grows at ${save.next_fruit} m.`
    : `No fruits yet. The first one grows at ${save.next_fruit} m.`;
}

// Every look, and whether the player has it and wears it. `chosen` is the id that this device remembers.
export function lookChoices({ looks = [], save }, chosen) {
  const choices = looks.map((look) => ({ look, owned: look.fruits_needed <= fruitCount(save) }));
  const worn = choices.find(({ look, owned }) => owned && look.id === chosen) ?? choices.find(({ owned }) => owned);
  return choices.map((choice) => ({ ...choice, worn: choice === worn }));
}

// The look that needs no fruit is the original, whose drawings have no colour in their names.
export const colourOf = (look) => (look?.fruits_needed ? look.id : '');

export const wornColour = (game, chosen) =>
  colourOf(game && lookChoices(game, chosen).find(({ worn }) => worn)?.look);

export const lookFromFruit = ({ looks = [] }, number) => looks.find((look) => look.fruits_needed === number);

// S5. `state` is current, open or locked. An open era has its `progress` in percent,
// and a locked one has the `rule` that opens it.
export function eraCards(game) {
  const { eras, save } = game;
  return eras.map((era) => {
    if (era.number > save.highest_era) {
      const rule = openingRule(game, era);
      return { era, state: 'locked', rule: rule && `Opens when you complete ${rule}` };
    }
    return { era, state: era.number === save.current_era ? 'current' : 'open', progress: era.progress };
  });
}

// S12. An era that opens says how much of the one before it is needed.
export function tutorialSteps({ mode, eras }) {
  const percent = eras.find((era) => era.percent_needed)?.percent_needed;
  return [
    { title: 'Answer', text: 'Pick an answer. You then see a short explanation and its source.' },
    { title: 'Grow your tree', text: 'Right answers make it taller, and fruits grow on it. A wrong answer never makes it smaller.' },
    { title: 'Collect guardians', text: `Get ${mode.animal_target} right in a row to find a new one. After a mistake it takes longer.` },
    { title: 'Open new eras', text: percent ? `Complete ${percent}% of an era to open the next one.` : 'Keep answering to open the next one.' },
  ];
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

const inColour = (name, colour) => `./design/art/${colour ? `${name}-${encodeURIComponent(colour)}` : name}.svg`;

// A peach and a golden apple in turn, in the colour of the guardians. `colour` is the id of a look, or nothing for gold.
export const fruitDrawing = (number, colour) => inColour(number % 2 ? 'fruit-peach' : 'fruit-apple', colour);

// The same fruit on its branch, seen close.
export const branchDrawing = (number, colour) => inColour(`tree-tall/${number % 2 ? 50 : 100}`, colour);

// Where the fruits hang: on the tips of branches, in the units of the tree's drawings. Until 20 m the branches still grow.
const WIDE_SPOTS = [[371, 406], [86, 420], [380, 335], [104, 268], [268, 296], [150, 200], [330, 210], [205, 330]];
const WIDE_FRUIT = { width: 50, height: 60 };
export const WIDE_BOX = { width: 440, height: 570 };

// The first fruits only, if there are more than places.
export function wideTreeFruits({ height, fruits = 0 }, colour) {
  const isGrown = height >= 20;
  return WIDE_SPOTS.slice(0, fruits).map(([x, y], index) => ({ drawing: fruitDrawing(index + 1, colour), box: {
    x: x - (isGrown ? 0 : 3 * (20 - height)) - WIDE_FRUIT.width / 2, y: y - 6, ...WIDE_FRUIT } }));
}
