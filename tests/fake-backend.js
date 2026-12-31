// A stand-in for js/backend.js. Its games have the shape of Backend Schema section 4,
// with made-up names, so a screen that is hardcoded fails its test.
export const makeSave = (changes = {}) => ({
  height: 0,
  total_correct: 0,
  animals: ['testosaurus'],
  animal_progress: 0,
  animal_target: 7,
  highest_era: 1,
  current_era: 1,
  story_pieces: [],
  question: {
    id: 'test-001',
    type: 'standard',
    label: 'Test question',
    era: 1,
    prompt: 'Which of these is made up?',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    shuffle_options: true,
  },
  ...changes,
});

// Pass null for a game without a save.
export const makeGame = (saveChanges = {}) => ({
  mode: { id: 'test', name: 'Test rules', metres_per_piece: 6, animal_target: 7, story_piece_count: 0 },
  animals: [
    { id: 'fakeling', name: 'Fakeling', emoji: '🧦', legend: null, legend_source_url: null },
    { id: 'testosaurus', name: 'Testosaurus', emoji: '🧪', legend: null, legend_source_url: null },
    { id: 'mockingbird', name: 'Mockingbird', emoji: '🪁', legend: null, legend_source_url: null },
  ],
  eras: [
    { number: 1, name: 'Age of Tests', regions_asia: 'Testland', regions_west: 'Mockland',
      metres_needed: 0, animals_needed: 1 },
    { number: 2, name: 'Age of Stand-ins', regions_asia: 'Farland', regions_west: 'Nearland',
      metres_needed: 13, animals_needed: 2 },
  ],
  save: saveChanges && makeSave(saveChanges),
});

// Each list holds what that call gives, in turn. An Error is thrown, and a function is called.
export function fakeBackend(replies = {}, { canRemember = true } = {}) {
  const calls = [];
  const reply = (name) => async (...args) => {
    calls.push([name, ...args]);
    const next = replies[name]?.shift();
    if (next === undefined) throw new Error(`The test gave no reply for ${name}()`);
    if (next instanceof Error) throw next;
    return typeof next === 'function' ? next() : next;
  };
  return {
    calls,
    canRemember: () => canRemember,
    load: reply('load'),
    start: reply('start'),
    answer: reply('answer'),
    playEra: reply('playEra'),
    reset: reply('reset'),
  };
}
