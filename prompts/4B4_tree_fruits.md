# 4B4. Optional: tree fruits

*Phase 4B · F19 (P1) · optional · the last extra, after 4B3*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "4B. Optional extras (P1)"
3. `docs/PRD.md`: "Rules"; "5. Feature list" (row F19)
4. `docs/App Flow.md`: "S8 Unlock"
5. `docs/Backend Schema.md`: "3. Tables"; "4. The five functions"; "6. Changing things"
6. `design/README.md`: "Rules for building it"; "The tree"; "5. A very tall tree"

## Build

1. Check the time and the plan first. Go on only if Phases 5 and 6 are approved, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Store the fruit rule in the database for each mode: every 10 m up to 50 m, then every 20 m, then every 30 m, and so on. Store the guardian looks and the fruits that each needs: Lotus pink 3, Peacock blue 4, Cinnabar 5, Imperial purple 6, Porcelain 7. Let the backend decide when a fruit unlocks. Suggest the smallest table change to tan, and wait for a yes before you edit `supabase/schema.sql`.
3. Send each new fruit in `result.unlocks` before the era, once only, and send the number of fruits, the height of the next one and the looks with the game.
4. On S2, hang the fruits on the tree's branches.
5. On S8, announce a fruit as in `design/screens/S8Fruit.png`, and name the look that it unlocks.
6. On S4, let the player choose a look for all guardians. Remember it on the device.

## Rules you must not break

- No hardcoding: the heights and the looks never appear in `js/`. Use what the backend sends.
- Do not change how the tree grows, or when guardians and eras unlock.
- The fruits are gold, like the tree.

## Tests

1. Add F19 tests to `supabase/tests.sql`: fruits unlock at 10, 20, 30, 40, 50, 70, 90, 110, 140, 170 and 210 m, once each.
2. Test in the frontend that S8 shows a fruit and its look, and that S4 changes the look and remembers it.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. If you have no way to open a browser here, say "not tested in a browser" in the report and put the steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "tree fruits (F19)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan runs `supabase/changes/001_fruits_and_looks.sql`, `supabase/seed.sql` and `supabase/tests.sql`, pushes this alone and tests it. Next is `prompts/7A_final_check.md`. Wait for tan.
