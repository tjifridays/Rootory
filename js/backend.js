import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

// The only file that talks to the backend. Every function returns the whole game,
// or throws an error, and app.js then shows the "could not reach" message.
export function makeBackend(client) {
  async function call(name, args) {
    const { data, error } = await client.rpc(name, args).abortSignal(AbortSignal.timeout(10000));
    if (error) throw error;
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

  return {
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
}

export const connect = () => makeBackend(
  // Loaded by index.html from vendor/supabase.js
  globalThis.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
    { auth: { storageKey: 'rootory.player', detectSessionInUrl: false } }));
