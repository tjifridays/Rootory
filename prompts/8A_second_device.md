# 8A. After submitting: continue on a second device

*After the hackathon · F16 (P2)*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "After the hackathon (P2)"
3. `docs/Backend Schema.md`, all of it, especially "8. Later: a second device (F16, P2)"
4. `docs/App Flow.md`: "J9. Continue on a second device (P2)"; "S9 to S11 (P2)"; "Error states"
5. `docs/TRD.md`: "8. Test plan" (row F16)

## Build

1. Check the plan first. tan must have said that the hackathon entry is submitted, or Phase 7 must be approved. If not, tell tan and ask before you build anything.
2. Write `supabase/changes/001_link_codes.sql`: a `link_codes` table and two functions, `create_link_code()` and `redeem_link_code(p_code)`. A code has 8 characters without I, L, O and U, works once, lasts 10 minutes, and replaces the player's older code.
3. Redeeming **moves** every save to the caller and replaces the caller's own saves. It happens completely or not at all.
4. Limit wrong guesses, so that a code cannot be found by trying many.
5. Update `supabase/schema.sql` to match, then add the two calls to `js/backend.js`.
6. Report on the backend and **stop** until tan has run the script and approved it. Then build S10 and S11, and the S6 and S1 buttons.

## Rules you must not break

- Follow the same access rules: no table can be reached, and only signed-in players can call the functions.
- Never run `schema.sql` again on the live project.
- Warn the player before their progress on this device is replaced.

## Tests

1. Add F16 tests to `supabase/tests.sql`: a code moves the save, works once, expires, and does nothing when it is wrong.
2. Test S10 and S11 with the stand-in backend, including both error messages.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: move a game to a second browser with a code. The first browser then shows Start, and the used code is refused in a third. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "Second device (F16)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** Next is `prompts/8B_classic_mode.md`. Wait for tan.
