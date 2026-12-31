# 8B. After submitting: Classic mode

*After the hackathon · F17 (P2)*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "After the hackathon (P2)"
3. `docs/PRD.md`: "Rules"
4. `docs/Backend Schema.md`: "4. The five functions" (`p_mode`)
5. `docs/App Flow.md`: "S6 Settings"; "S7 Confirm reset"

## Build

1. Check the plan first. tan must have said that the hackathon entry is submitted, or Phase 7 must be approved. If not, tell tan and ask before you build anything.
2. The backend already has Classic's rules and keeps one save per mode. Add the list of modes to the game it returns, with a script in `supabase/changes/`, so that S6 need not know their names.
3. Add **Rules: Demo / Classic** to S6, using that list, and pass the chosen mode as `p_mode` in every call.
4. Switching opens S2 if that mode has a save, and S1 if it does not. Neither save is lost.
5. Remember the chosen mode in the browser as `rootory.mode`, so that a refresh keeps it and Reset does not change it.

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- Do not change the numbers for either mode.
- Demo stays the default, and existing games must keep working.

## Tests

1. The F17 rules are already tested in `supabase/tests.sql`. Add a test for the list of modes.
2. With the stand-in backend, test that every call carries the chosen mode, and that a remembered mode that no longer exists falls back to the default.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: switch to Classic, answer 3 questions, switch back to Demo, and check that both games are kept. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "Classic mode with the original rules (F17)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** Next is `prompts/8C_animal_legends.md`. Wait for tan.
