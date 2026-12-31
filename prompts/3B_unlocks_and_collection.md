# 3B. Guardian and era unlocks, and the Collection

*Phase 3 · F05, F08 · after 3A*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 3: Core feature" (especially the tests)
3. `docs/App Flow.md`: "J3. Open Era 2 with 10 right in a row (P0, the judge's path)"; "S8 Unlock"; "S4 Collection"; "J6. Look around, then return (P0)"; "Empty states"
4. `docs/TRD.md`: "What happens when a player answers"
5. `design/README.md`: "Rules for building it"; "Guardians"; the S8 screens in "2. Answer questions"; the S4 screens in "3. Collection and eras"

## Build

1. Check the plan first. The Claude tasks from prompt 3A must be ticked. If not, tell tan and ask before you build anything.
2. Build S8 as a pop-up on S2, opened by **Next** when `result.unlocks` is not empty. It shows one unlock at a time, in the order they came: a guardian with its drawing and name, or a new era with its name.
3. **Continue** shows the next unlock, or the new question. For an era, the button says **Enter** and the era's name.
4. If an unlock has a type you do not know, skip it without an error.
5. Build S4: one slot for each animal, in the order the backend sends them, and a count such as "2 of 12 guardians". Owned slots show the drawing and name. The others show the `-locked` outline and "Locked". Slots are not buttons.
6. With only the first guardian, also show the S4 message from "Empty states", using `mode.animal_target` for its number.
7. Add the **Collection** button to S2. It also works while S3 is showing. **Back** returns to the same question or answer.
8. In the chat, send tan the right answer to every question in `supabase/seed.sql`: a short form of the question, then the answer's text. Do not give option numbers, because the options are shuffled.

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- Progress is saved before S8 appears. Refreshing there loses only the announcement.
- **Back** must not skip a question or change its option order.
- Do not put the answer list in a file.
- This phase completes a version that can be submitted. Do not leave anything half-built.

## Tests

1. Test the S4 slots: they keep the backend's order, and the locked and owned slots match the save.
2. Test the order of announcements when a guardian and an era unlock together, and that an unknown type is skipped.
3. Test the next-era text at 10 m with 2 guardians, and with every era open.
4. Run `npm test` and show the full output. Every test must pass, including the older ones.
5. Open the game and try this yourself: in a fresh private window, get 10 right in a row. Two guardians and then Era 2 are announced. Enter it, open the Collection from a question and from an answer, and press Back each time. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "build S8 Unlock for guardians and eras, and S4 Collection with 12 slots (F05, F08)"
   - "send you a list of the right answers in the chat, so that you can test long winning runs"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, does the Phase 3 tests and ticks the approval. **No extra starts before that.** For the "No hardcoding" test, give tan two short SQL lines when they ask: one changes a guardian's name, and one changes it back. Next is `prompts/4A1_settings_and_reset.md`. Wait for tan.
