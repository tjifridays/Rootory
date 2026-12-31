# 4A1. Settings and reset

*Phase 4A · second half of F10 · after 3B*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "4A. Must-have tasks"; "4A tests"
3. `docs/App Flow.md`: "J7. Start again (P0)"; "S6 Settings"; "S7 Confirm reset"; the S7 rows of "Loading states" and "Error states"
4. `design/README.md`: "Rules for building it"; "4. Settings and starting again"

## Build

1. Check the plan first. "You check: approved" for Phase 3 must be ticked. If not, tell tan and ask before you build anything.
2. Build S6 Settings with **Reset progress** and **Back**. Disable Reset when there is no saved game.
3. Open S6 from a gear button on S1 and S2, also while S3 is showing. Give the button a text label for screen readers. **Back** returns to where the player was, with the same question or answer.
4. Build S7 as a pop-up on S6. Its message uses the player's real numbers: "Your 12 m tree and 3 guardians will be deleted. This cannot be undone." Write "1 guardian" when there is one.
5. Give S7 two buttons: **Delete my progress** on top, and **Cancel** below it. **Cancel** is selected first and returns to S6.
6. **Delete my progress** shows "Working…" and calls `reset()`. Once the backend confirms, show S1 as for a new player. If it fails, show the App Flow message and keep the game.
7. Leave out **Credits and sources** for now. Prompt 5C adds it.

## Rules you must not break

- Never say that progress was deleted before the backend confirms.
- Never call `localStorage.clear()`, and do not sign the player out.
- Do not add sound, rules or second-device buttons.

## Tests

1. Test the S7 message with 1 guardian and with 3.
2. With the stand-in backend, test Cancel, a successful reset, and a failed one that keeps the game.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: reset then Cancel, and nothing is lost. Reset then Delete my progress, refresh, and see Start. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "build S6 Settings and S7 Confirm reset, with **Cancel** selected first (the other half of F10)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** Next is `prompts/4A2_eras_screen.md`. If time is short, tan can skip it, push now and do the 4A tests without the Eras screen. Wait for tan.
