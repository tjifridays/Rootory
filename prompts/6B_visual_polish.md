# 6B. Optional: match the approved design

*Phase 6 · optional · after 6A · the first work to cut*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 6: Polish" ("Tasks: only if there is time")
3. `design/README.md`, all of it, and every picture in `design/screens/`
4. `docs/App Flow.md`: "Loading states"

## Build

1. Check the time and the plan first. Go on only if 6A's tasks are ticked, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Compare every screen with its picture in `design/screens/`. List what is different, then fix the biggest differences first. Use the colours and sizes in `design/tokens.css`.
3. Show the tree with the drawings in `design/art/`, from the seedling at 0 m to the World Tree. From 30 m, show the treetop with clouds in place of the ground. Leave the fruits to prompt 4B4.
4. Show each guardian with its drawing in `design/guardians/`, found by its `id`. Locked slots use the `-locked` outline and "Locked". If a drawing is missing, show the backend's emoji.
5. Keep each change small, so that tan can undo the look without losing anything else.

## Rules you must not break

- Use only the drawings in `design/`. No downloaded art or fonts.
- Do not make anything harder to read, slower or less usable by keyboard.
- Change no rules, wording or saved data. Names and emoji still come from the backend.

## Tests

1. Rerun the tree and contrast tests. Add the new text colours to the contrast test.
2. Run `npm test` and show the full output. Every test must pass, including the older ones.
3. Open the game and try this yourself: visit every screen at 360 and 1280 pixels wide, and compare the tree at 0, 5, 10, 20 and 30 m. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "make every screen match the approved design in `design/`: colours, layout, tree and guardian drawings"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes and looks at it on the public link. Next is `prompts/7A_final_check.md`, or another optional prompt before 9:00 AM. Wait for tan.
