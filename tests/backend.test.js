import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackend } from '../js/backend.js';

// These tests use a stand-in for Supabase. Any real request would fail them.
globalThis.fetch = () => {
  throw new Error('A test tried to use the internet');
};

const GAME = { save: { height: 0 } };
const deletedPlayer = { code: '23503', message: 'This player no longer exists' };

// Records every call in order. `replies` holds what each backend call returns, in turn.
function standIn({ signedIn = false, replies = [], signInError = null, sessionError = null } = {}) {
  const calls = [];
  const signals = [];
  const waiting = [...replies];
  const client = {
    auth: {
      async getSession() {
        return { data: { session: signedIn ? { user: {} } : null }, error: sessionError };
      },
      async signInAnonymously() {
        calls.push(['sign in']);
        if (!signInError) signedIn = true;
        return { error: signInError };
      },
      async signOut(options) {
        calls.push(['sign out', options]);
        signedIn = false;
        return { error: null };
      },
    },
    rpc(name, args) {
      calls.push([name, args]);
      return {
        async abortSignal(signal) {
          signals.push(signal);
          return { data: null, error: null, ...(waiting.shift() ?? { data: GAME }) };
        },
      };
    },
  };
  return { backend: makeBackend(client), calls, signals };
}

test('load() contacts nobody for a new browser', async () => {
  const { backend, calls } = standIn();
  assert.equal(await backend.load(), null);
  assert.deepEqual(calls, []);
});

test('load() gets the game of a returning player', async () => {
  const { backend, calls } = standIn({ signedIn: true });
  assert.equal(await backend.load(), GAME);
  assert.deepEqual(calls, [['get_game', undefined]]);
});

test('start() signs a new player in first', async () => {
  const { backend, calls } = standIn();
  assert.equal(await backend.start(), GAME);
  assert.deepEqual(calls, [['sign in'], ['start_game', undefined]]);
});

test('start() keeps the sign-in of a returning player', async () => {
  const { backend, calls } = standIn({ signedIn: true });
  await backend.start();
  assert.deepEqual(calls, [['start_game', undefined]]);
});

test('start() gives a deleted player a new sign-in', async () => {
  const { backend, calls } = standIn({ signedIn: true, replies: [{ error: deletedPlayer }] });
  assert.equal(await backend.start(), GAME);
  assert.deepEqual(calls, [
    ['start_game', undefined],
    ['sign out', { scope: 'local' }],
    ['sign in'],
    ['start_game', undefined],
  ]);
});

test('start() tries a new sign-in only once', async () => {
  const { backend, calls } = standIn({
    signedIn: true,
    replies: [{ error: deletedPlayer }, { error: deletedPlayer }],
  });
  await assert.rejects(backend.start(), deletedPlayer);
  assert.equal(calls.filter(([name]) => name === 'sign in').length, 1);
  assert.equal(calls.filter(([name]) => name === 'start_game').length, 2);
});

test('start() does not replace the sign-in after any other error', async () => {
  const error = { code: '500', message: 'Something else' };
  const { backend, calls } = standIn({ signedIn: true, replies: [{ error }] });
  await assert.rejects(backend.start(), error);
  assert.deepEqual(calls, [['start_game', undefined]]);
});

test('answer() sends the question and the choice, including choice 0', async () => {
  const reply = { ...GAME, result: { correct: true } };
  const { backend, calls } = standIn({ signedIn: true, replies: [{ data: reply }] });
  assert.equal(await backend.answer('era1-001', 0), reply);
  await backend.answer('era1-002', 3);
  assert.deepEqual(calls, [
    ['submit_answer', { p_question_id: 'era1-001', p_choice: 0 }],
    ['submit_answer', { p_question_id: 'era1-002', p_choice: 3 }],
  ]);
});

test('playEra() and reset() call the right functions', async () => {
  const { backend, calls } = standIn({ signedIn: true });
  await backend.playEra(2);
  await backend.reset();
  assert.deepEqual(calls, [['play_era', { p_era: 2 }], ['reset_game', undefined]]);
});

test('an error from the backend is thrown, not hidden', async () => {
  const error = { code: '500', message: 'The backend is down' };
  const requests = {
    load: (backend) => backend.load(),
    start: (backend) => backend.start(),
    answer: (backend) => backend.answer('era1-001', 0),
    playEra: (backend) => backend.playEra(2),
    reset: (backend) => backend.reset(),
  };
  for (const [name, request] of Object.entries(requests)) {
    const { backend } = standIn({ signedIn: true, replies: [{ error }] });
    await assert.rejects(request(backend), error, name);
  }
});

test('a failed sign-in is thrown, and no game is started', async () => {
  const signInError = { code: 'over_request_rate_limit', message: 'Too many sign-ins' };
  const { backend, calls } = standIn({ signInError });
  await assert.rejects(backend.start(), signInError);
  assert.deepEqual(calls, [['sign in']]);
});

test('load() throws if the sign-in cannot be read, so a returning player is not taken for a new one', async () => {
  const sessionError = { message: 'The sign-in could not be refreshed' };
  const { backend, calls } = standIn({ signedIn: true, sessionError });
  await assert.rejects(backend.load(), sessionError);
  assert.deepEqual(calls, []);
});

test('every backend call has a time limit', async () => {
  const { backend, signals } = standIn({ signedIn: true });
  await backend.load();
  assert.ok(signals[0] instanceof AbortSignal);
});

test('every call gives up after 10 seconds, even if signing in never answers', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const never = () => new Promise(() => {});
  const silent = (session) => makeBackend({
    auth: { getSession: session ? async () => ({ data: { session: {} }, error: null }) : never, signInAnonymously: never },
    rpc: () => ({ abortSignal: never }),
  });
  const requests = [
    silent(false).load(), silent(false).start(), silent(true).load(), silent(true).start(),
    silent(true).answer('era1-001', 0), silent(true).playEra(2), silent(true).reset(),
  ];
  const settled = Promise.allSettled(requests);
  t.mock.timers.tick(10000);
  assert.deepEqual((await settled).map(({ status }) => status), requests.map(() => 'rejected'));
});

test('a reply that is not a game is an error, not a missing game', async () => {
  for (const data of [null, '', '<html>Log in to this Wi-Fi</html>', {}]) {
    const { backend } = standIn({ signedIn: true, replies: [{ data }] });
    await assert.rejects(backend.load(), /not a game/);
  }
  const { backend } = standIn({ signedIn: true, replies: [{ data: { save: null } }] });
  assert.deepEqual(await backend.load(), { save: null });
});

test('canRemember() is false when storage is missing, blocked or full, and leaves nothing behind', (t) => {
  const { backend } = standIn();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const use = (details) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...details });
  const names = [];
  const left = new Set();
  use({ value: {
    setItem: (name) => { names.push(name); left.add(name); }, removeItem: (name) => left.delete(name),
  } });
  assert.equal(backend.canRemember(), true);
  assert.ok(names.length > 0 && names.every((name) => name.startsWith('rootory.')));
  assert.equal(left.size, 0);
  use({ value: { setItem() { throw new Error('QuotaExceededError'); }, removeItem() {} } });
  assert.equal(backend.canRemember(), false);
  use({ get() { throw new Error('SecurityError'); } });
  assert.equal(backend.canRemember(), false);
  use({ value: undefined });
  assert.equal(backend.canRemember(), false);
});
