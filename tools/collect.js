// F12: gathers draft questions for a person or Claude to check. Run by hand: node tools/collect.js
// The game never loads this file. It never writes to supabase/seed.sql or to the database.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// The service allows 50 questions a request and one request every 5 seconds. Each run makes one request.
const ADDRESS = 'https://opentdb.com/api.php?amount=50&category=23&type=multiple&encode=url3986';
const CLIENT = 'RootoryQuestionCollector/1.0 (+https://github.com/tjifridays/Rootory)';
const CREDIT = 'Open Trivia Database, CC BY-SA 4.0';
const FOLDER = new URL('../drafts/', import.meta.url);

const PROBLEMS = {
  1: 'it does not have enough questions',
  2: 'it did not understand the request',
  5: 'it allows one request every 5 seconds. Wait a moment, then run this again',
};

const NAMED_CODES = { quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', amp: '&' };

// Turns "%20" and codes such as &quot; and &#039; back into normal text.
export function plainText(text) {
  return decodeURIComponent(text)
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(quot|apos|lt|gt|nbsp|amp));/gi, (code, decimal, hex, name) => {
      if (name) return NAMED_CODES[name.toLowerCase()];
      const point = decimal ? Number(decimal) : parseInt(hex, 16);
      return point <= 0x10ffff ? String.fromCodePoint(point) : code;
    })
    .replace(/\s+/g, ' ').trim();
}

// One result as a row of the questions table (docs/Backend Schema.md, section 3).
// Whoever checks the draft fills in the empty parts and gives it its real id.
export function toDraft(result, number, random = Math.random) {
  const options = result.incorrect_answers.map(plainText);
  const answer = Math.floor(random() * (options.length + 1));
  options.splice(answer, 0, plainText(result.correct_answer));
  return {
    id: `draft-${String(number).padStart(3, '0')}`,
    type: 'standard',
    era: null,
    region: null,
    prompt: plainText(result.question),
    options,
    answer,
    explanation: '',
    source_url: '',
    second_source_url: null,
    credit: CREDIT,
    checked_on: null,
    is_active: true,
  };
}

// Throws with a clear message if the reply holds no questions.
export function toDrafts(reply, random) {
  if (reply?.response_code !== 0 || !Array.isArray(reply.results)) {
    throw new Error(`Open Trivia Database refused: ${PROBLEMS[reply?.response_code] ?? 'its reply was not a list of questions'}.`);
  }
  return reply.results.map((result, index) => toDraft(result, index + 1, random));
}

async function download() {
  let response;
  try {
    response = await fetch(ADDRESS, { headers: { 'User-Agent': CLIENT }, signal: AbortSignal.timeout(20000) });
  } catch (error) {
    throw new Error(`Open Trivia Database cannot be reached (${error.cause?.code ?? error.name}).`);
  }
  if (response.status === 429) throw new Error(`Open Trivia Database refused: ${PROBLEMS[5]}.`);
  if (!response.ok) throw new Error(`Open Trivia Database refused, with status ${response.status}.`);
  return response.json().catch(() => null);
}

async function collect() {
  const drafts = toDrafts(await download());
  const file = new URL(`opentdb-${new Date().toISOString().replace(/\W/g, '-')}.json`, FOLDER);
  await mkdir(FOLDER, { recursive: true });
  await writeFile(file, `${JSON.stringify(drafts, null, 2)}\n`, { flag: 'wx' }); // Never writes over a file.
  console.log(`Saved ${drafts.length} drafts in ${fileURLToPath(file)}`);
  console.log('None of them is checked. Open a source for each one before it goes into supabase/seed.sql.');
  console.log('For example:', drafts[0]);
}

// Not when a test imports this file.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await collect().catch((error) => {
    console.error(`${error.message} Nothing was saved.`);
    process.exitCode = 1;
  });
}
