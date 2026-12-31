# 1B. Record the public link and prove that updates work

*Phase 1 · F11 · after tan has deployed on Vercel*

**tan: add this when you paste.** `My public link is: https://….vercel.app`

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 1: Setup" (tasks and tests)
3. `docs/TRD.md`: "Running and publishing" (which address to share)

## Build

1. Find the public link in tan's message. If it is missing, ask for it and stop.
2. Check that it is an `https` address ending in `.vercel.app`. If it looks like the long address of a single deployment, tell tan where to find the short one: the Vercel project page, under **Domains**.
3. Add the link near the top of `docs/Implementation Plan.md` and `docs/TRD.md`, on one line: `**Public link:** <address>`. Put it in `README.md` too, in place of the sentence that says the link goes there. Change nothing else in those files except the tick below.
4. Change one word of the pitch on the page, and tell tan the old and new word. Pushing this proves that the public page updates by itself.

## Rules you must not break

- Edit only the three link lines, the one word and the tick.
- Use only the address that tan gave you. Never guess it.
- Do not push, deploy or change any Vercel setting.

## Tests

1. If `tests/page.test.js` checks the pitch, update that check to the new word. No other new test is needed.
2. Run `npm test` and show the full output. Every test must pass, including the older ones.
3. Open the public link, if you can, and say whether it shows the page or a login. It still shows the old word until tan pushes.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** the Phase 1 task that starts "send Claude the public link" in `docs/Implementation Plan.md`. It is shared: tan has sent the link and you have added it. Leave tan's other tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, waits for Vercel to show **Ready**, does the Phase 1 tests and ticks the approval. Next is `prompts/2A_start_and_continue.md`. Wait for tan.
