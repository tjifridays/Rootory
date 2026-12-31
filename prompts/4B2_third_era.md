# 4B2. Optional: third era, Connected Worlds

*Phase 4B · F13 (P1) · optional · only after Phases 5 and 6*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "4B. Optional extras (P1)"
3. `docs/PRD.md`: "Eras"; "How a question gets into the game"; "Free sources for questions"; "8. Quality requirements"
4. `docs/Backend Schema.md`: "3. Tables" (`questions`); "6. Changing things"
5. `docs/App Flow.md`: "S5 Eras"; "J8. Finish the story and open Era 3 (P1)"

## Build

1. Check the time and the plan first. Go on only if Phases 5 and 6 are approved, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Write at least 15 new standard questions for Era 3, covering both its Asian and its Western regions in the PRD. Use new IDs from `era3-001`.
3. For each one, open its source and confirm that it supports the answer and the explanation. Drop it if you cannot open the source or it is not clear. Set `checked_on` to the day you really checked it.
4. Send tan the list of new questions with their sources before you go on, and mark any that you are less sure of.
5. Only when at least 15 have passed, add them to `supabase/seed.sql`, update the count in its comment, and set `is_released` to `true` for Era 3.
6. Nothing in `js/` should need to change, because the website draws the eras it is sent. If something does, it was hardcoded: fix that.

## Rules you must not break

- If fewer than 15 questions pass, leave `is_released` as `false` and say so. Never fill the gap with unchecked ones.
- Do not copy sentences from a source. Write them in your own words.
- Do not change existing questions or IDs.
- Do not run the seed on the live database yourself unless tan asks.

## Tests

1. Add F13 to `supabase/tests.sql`: Era 3 opens when 40% of Era 2's questions are completed (D43). The older tests already check that every released era has 15 questions from both sides.
2. Test in the frontend, with the stand-in, that a third era shows on S2, S5 and S8.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: after tan has run the seed, open Era 3 with 22 right in a row (Era 2 at 10, then 9 of its 21 questions, with special cards between) and answer two of its questions. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "third era, Connected Worlds (F13)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan runs `supabase/seed.sql` and `supabase/tests.sql`, pushes this alone and tests it. Next is `prompts/4B3_question_collector.md` or `prompts/7A_final_check.md`. Wait for tan.
