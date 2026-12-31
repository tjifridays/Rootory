# 4B1. Optional: story puzzle, "The Silk Road"

*Phase 6 · F14 (P1) · optional · after 6A, 6B and 6D · only if there is enough time*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 6: Polish" ("Tasks: only if there is time" and the F14 test)
3. `docs/PRD.md`: "Rules"; "5. Feature list" (row F14)
4. `docs/App Flow.md`: "J8. Finish the story and open Era 3 (P1, Era 3 is P2)"; "S4 Collection"; "S8 Unlock"; "Empty states"
5. `docs/Backend Schema.md`: "3. Tables" (`story_pieces`); "6. Changing things"

## Build

1. Check the time and the plan first. Go on only if Phases 5 and 6 are approved, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Write four pieces that together tell the story of the Silk Road. Each has a title, a text of one or two sentences, a source link and the date you checked it. Open each source and confirm the text before you keep it.
3. Add them as rows of `story_pieces` in `supabase/seed.sql`, with the same "on conflict do update" as the other tables. The backend already unlocks and announces them.
4. Draw one original picture in SVG, made of four parts. A piece without a part still shows its text.
5. Show the pieces on S4 below the guardians, and below **Share my tree** if it is built, with "First piece at 5 m" when there are none, using `mode.metres_per_piece`. Pressing an unlocked piece shows its text and source.
6. On S8, announce a piece in the order the backend sends it.
7. Add the story's sources to the README.

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- No unchecked facts, and no invented source or date.
- Do not change the rules in `modes`.

## Tests

1. Add F14 tests to `supabase/tests.sql`: 20 right in a row unlocks pieces at 5, 10, 15 and 20 m, there is never a fifth, and the order at 10 m is guardian, piece, fruit (F19), era.
2. Test in the frontend that S4 draws the pieces it is given, and that an unknown piece number causes no error.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: after tan has run the seed, get 5 right in a row and see piece 1. At 20 m the picture is complete. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "story puzzle, "The Silk Road" (F14)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan runs `supabase/seed.sql` and `supabase/tests.sql`, pushes this alone and tests it. Next is `prompts/7A_final_check.md`, or another optional prompt before 9:00 AM. Wait for tan.
