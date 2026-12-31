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

export const UNREACHABLE_TEXT = 'Rootory cannot be reached right now. Your progress is safe.';

export function startErrorText(error) {
  if (error?.code === 'over_request_rate_limit' || error?.status === 429) {
    return 'Many people are joining from your network. Please try again in a few minutes.';
  }
  return 'Your game could not start. Check your connection and try again.';
}
