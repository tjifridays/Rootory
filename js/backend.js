import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

// The only file that talks to the backend. Every function returns the whole game,
// or throws an error, and app.js then shows the "could not reach" message.
const TIME_LIMIT = 10000;

// Covers the whole call. Signing in, or renewing a sign-in, has no time limit of its own.
// A late reply is ignored. Every call is safe to send again.
function withTimeLimit(request) {
  let timer;
  const tooLate = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('No reply after 10 seconds')), TIME_LIMIT);
  });
  return Promise.race([request, tooLate]).finally(() => clearTimeout(timer));
}

// False if the browser blocks its storage. The library then keeps the sign-in only while the page is open.
function canRemember() {
  try {
    const name = 'rootory.test';
    globalThis.localStorage.setItem(name, '1');
    globalThis.localStorage.removeItem(name);
    return true;
  } catch {
    return false;
  }
}

export function makeBackend(client) {
  async function call(name, args) {
    const { data, error } = await client.rpc(name, args).abortSignal(AbortSignal.timeout(TIME_LIMIT));
    if (error) throw error;
    // Without this, a damaged reply would look like a player whose game is gone.
    if (data?.save === undefined) throw new Error('The reply is not a game');
    return data;
  }

  async function signIn() {
    const { error } = await client.auth.signInAnonymously();
    if (error) throw error;
  }

  async function session() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  const calls = {
    // null means a new player. Nothing is sent to the backend for them until they press Start.
    async load() {
      return (await session()) ? call('get_game') : null;
    },
    async start() {
      if (!(await session())) await signIn();
      try {
        return await call('start_game');
      } catch (error) {
        // 23503: this browser's anonymous player was deleted by a clean-up. Make a new one.
        if (error.code !== '23503') throw error;
        await client.auth.signOut({ scope: 'local' });
        await signIn();
        return call('start_game');
      }
    },
    answer: (questionId, choice) =>
      call('submit_answer', { p_question_id: questionId, p_choice: choice }),
    playEra: (era) => call('play_era', { p_era: era }),
    reset: () => call('reset_game'),
  };
  const limited = Object.entries(calls)
    .map(([name, request]) => [name, (...args) => withTimeLimit(request(...args))]);
  return { ...Object.fromEntries(limited), canRemember };
}

export const connect = () => makeBackend(
  // Loaded by index.html from vendor/supabase.js
  globalThis.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
    { auth: { storageKey: 'rootory.player', detectSessionInUrl: false } }));
