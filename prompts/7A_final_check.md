# 7A. Final check of everything

*Phase 7 · all P0 features · 9:00 AM, 1 January*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 7: Launch checks"
3. `docs/TRD.md`: "8. Test plan"; "Extra checks before submitting"
4. `docs/PRD.md`: "5. Feature list" (the P0 rows)

## Build

1. Check the plan first. "You check: approved" for Phase 6 must be ticked. If not, tell tan and ask before you build anything.
2. Change no code in this prompt. It only checks.
3. Go through every P0 feature, F01 to F11. For each, say whether an automatic test covers it, whether you tried it, or whether tan must check it by hand.
4. Compare this folder with what is online: run `git status --short` and `git log origin/main..HEAD --oneline`, and tell tan about anything not pushed yet. Ask tan to run `supabase/tests.sql` in the SQL Editor, and to say whether every changed `.sql` file was run.
5. Search the documents, prompts and README for anything that no longer matches the game. Fix the documents, not the code, and list what you fixed.
6. List any bug you find, most serious first. Say what a player would notice, and whether it should delay the submission.

## Rules you must not break

- No new features and no tidying from now on.
- Do not fix bugs here. Each fix uses `prompts/7B_fix_a_bug.md`, so that it is easy to undo.
- Never say that the public link works unless you opened it.

## Tests

1. No new tests are needed. Run `npm test` once and show the full output.
2. Open the game and try this yourself: on the public link, in a private window, go from Start to Era 2, with one refresh in the middle. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.
3. Show the P0 results as a table: feature, result, and how it was checked.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "run every automatic test one last time and send you the result"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes anything left and does the Phase 7 tests on a laptop and a phone. For each bug, use `prompts/7B_fix_a_bug.md`. With no bugs left, or at 10:00 AM, go to `prompts/7C_devpost_pack.md`. Wait for tan.
