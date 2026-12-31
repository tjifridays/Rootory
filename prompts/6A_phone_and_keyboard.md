# 6A. Phones, keyboard and Back button

*Phase 6 · F11 · after Phase 5*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 6: Polish" ("Tasks: do these first" and "Tests")
3. `docs/App Flow.md`: "Keyboard and browser controls"; "Empty states"
4. `docs/PRD.md`: "8. Quality requirements"
5. `design/README.md`: "Rules for building it"; "6. Laptop"; "Not drawn yet"

## Build

1. Check the plan first. "You check: approved" for Phase 5 must be ticked. If not, tell tan and ask before you build anything.
2. Use the laptop layout in `design/screens/S2Laptop.png` for wide windows, and make the other screens follow it. Make every screen fit from 320 pixels wide up to a laptop, with no sideways scrolling, even with the longest question in `supabase/seed.sql`. Make buttons at least 44 pixels high.
3. Show a clear outline on the selected button. Move focus to the result when S3 opens, so that the source link and then **Next** follow it.
4. Keep focus inside S7 and S8 while they are open, and put it back in a sensible place when they close.
5. Make **Escape** act as Back or Cancel on S4 to S7. On S8 it does nothing.
6. Make the browser's Back button close S4, S5 or S6 instead of leaving the game. The on-screen **Back**, **Escape** and **Play this era** must keep the browser history in step, so that no extra press is needed later.
7. Check the text contrast on the dark background: at least 4.5 to 1 for normal text and 3 to 1 for large text. Check that right, wrong, locked and open never depend on colour alone.
8. Add the P0 messages from "Empty states" that are still missing, such as "All 12 guardians found".

## Rules you must not break

- Change how things look and respond, not the game rules or the backend.
- If S5 was skipped, leave it out here too.
- No CSS library, and no inline styles.

## Tests

1. Calculate the contrast of the text colours in `style.css` in a test, and show the results.
2. Test that S2's text is right at 0 m, with all 12 guardians and with all eras open.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: visit every screen at 320, 360 and 1280 pixels wide. Then play from Start until Era 2 opens with the keyboard only, and close the Collection with the browser's Back button. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "make every screen fit small phones and laptops, with buttons that are easy to tap (F11)"
   - "make everything work by keyboard: a visible outline on the selected button, Escape to go back, and focus on the result after answering"
   - "make the browser's Back button close Collection, Eras and Settings instead of leaving the game"
   - "check that text is easy to read on the dark background, and that right and wrong never depend on colour alone"
   - "add the empty-state messages from App Flow section 5"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, does the Phase 6 tests and ticks the approval. If it is before 9:00 AM, tan can choose an optional prompt: 6B, then 6D, then 4B1, then 6C or another of 4B. Otherwise, next is `prompts/7A_final_check.md`. Wait for tan.
