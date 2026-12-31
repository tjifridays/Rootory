# 2A. Start, leave and continue

*Phase 2 · F01, first half of F10 · after 1B*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 2: Start and continue (no login)"
3. `docs/App Flow.md`: "J1. First question, in under 30 seconds (P0)"; "J5. Come back later (P0)"; "S1 Welcome"; "S2 Game"; the S1 rows of "Loading states" and "Error states"
4. `docs/TRD.md`: "3. Architecture"; "5. How the website uses the backend"
5. `docs/Backend Schema.md`: "4. The five functions"
6. `design/README.md`: "Rules for building it"; "1. Start and come back"

## Build

1. Check the plan first. "You check: approved" for Phase 1 must be ticked. If not, tell tan and ask before you build anything.
2. Create `js/screens.js` with one drawing function per screen, and `js/view.js` for small calculations and message text. Importing either must not touch the page, so that tests can load them.
3. Let `js/app.js` keep the current screen and the last game from the backend, and handle the clicks. It takes over the title and pitch already in `index.html`.
4. When the page opens, call `load()`. Show **Start** only if it returned `null` or a game without a save.
5. Build S1 for new players: title, pitch, a simple World Tree drawn in SVG, **Start**, and the line "No login. Your progress is saved online with an anonymous ID."
6. When **Start** is pressed, show "Starting…", call `start()`, then reveal the guardian on S1: its drawing from `design/guardians/` and a line such as "The Tiger guards your tree." Show **Answer your first question**.
7. Build S1 for returning players: tree height, guardian count and **Continue** instead of Start.
8. Build a simple S2 that shows the current era's name, the tree height and the guardian. It needs no question yet.
9. Show the S1 error messages: backend cannot be reached, start failed, and too many new players (Supabase error code `over_request_rate_limit` or status 429).

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- If the backend cannot be reached, never show **Start**: a returning player would think their game is gone.
- Leave out buttons whose screens do not exist yet: Collection, Eras and Settings. Show no "coming soon".
- Put text on the page with `textContent`, never `innerHTML`. Set no `style="…"` attribute: use classes in `style.css`, and plain SVG attributes for drawings.
- Use real `<button>` elements, so that the keyboard works from the start.

## Tests

1. Create `tests/fake-backend.js`, a stand-in that returns games in the exact shape of Backend Schema section 4. Give it made-up names, such as an animal called "Testosaurus" with the emoji 🧪. A screen that is hardcoded then fails its test. Use it in every later test.
2. Test the S1 text for a new player, a returning player, "1 guardian" and "2 guardians".
3. Write `tests/no-hardcoding.test.js`: read the animal names, emoji, era names and question prompts from `supabase/seed.sql`, and check that none of them appears in `js/`, `index.html` or `style.css`. Match animal and era names as whole text in quotes, so that ordinary words do not fail it.
4. Extend `tests/page.test.js`: no file in `js/` uses `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` or `eval`, only `js/app.js` imports `backend.js`, and no file calls `fetch` itself.
5. Run `npm test` and show the full output. Every test must pass, including the older ones.
6. Open the game and try this yourself: press Start, note the animal, refresh, and check that S1 shows Continue, 0 m, 1 guardian and the same animal. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "build S1 Welcome for new players: **Start**, the guardian reveal, then **Answer your first question** (F01)"
   - "build S1 for returning players: tree height, guardian count and **Continue** (F10)"
   - "add a simple S2 Game screen that shows the era, the tree height and the guardian"
   - "show the loading and "cannot be reached" messages on S1, and the line about the anonymous ID"
   - "write and run automatic tests that use a stand-in for the backend, and one that finds hardcoded game content"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, does the Phase 2 tests and ticks the approval. Next is `prompts/3A_question_and_answer.md`. Wait for tan.
