# 1A. Connect the page to the backend

*Phase 1 · F09, F10 begin · after 00, and after tan has turned on anonymous sign-ins*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 1: Setup"
3. `docs/Backend Schema.md`: "1. How it fits together"; "2. Setting it up (once)"; "4. The five functions"
4. `docs/TRD.md`: "5. How the website uses the backend"
5. `js/backend.js` and `js/config.js`, all of both

## Build

1. Ask the live backend for its public sign-in settings: a `GET` to `SUPABASE_URL` + `/auth/v1/settings`, with the publishable key in an `apikey` header. If anonymous sign-ins are off, give tan the link from the plan and stop.
2. Write a small script outside the project folder, or a one-line command, that plays against the live backend the way the browser does: sign in anonymously, call `start_game`, send one answer with `submit_answer`, call `get_game`, then call `reset_game`. Show what came back, without printing the sign-in token.
3. Check that the same key **without** signing in cannot call `get_game`, and that nobody can read the `questions` table at `/rest/v1/questions`.
4. If something does not match Backend Schema section 4, report it. Do not work around it in the frontend.

## Rules you must not break

- Do not change the live database or anything in `supabase/`.
- Never ask for the secret key, the `service_role` key or the database password.
- Build no screens in this prompt.
- Leave no test script in the project, and reset the game that you started.

## Tests

1. Write `tests/backend.test.js` for `makeBackend` in `js/backend.js`, using a stand-in for the Supabase client: `load()` contacts nobody for a new browser, `start()` signs in first, a deleted player gets a new sign-in once, `answer()` sends the right names and numbers, and an error from the backend is thrown and not hidden.
2. Make sure `npm test` never contacts the live backend.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "connect the page to the backend, and check that it answers"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan now pushes and puts the page on Vercel, using the steps in Phase 1 of the plan. After that comes `prompts/1B_public_link.md`. Wait for tan.
