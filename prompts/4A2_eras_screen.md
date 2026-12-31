# 4A2. Eras screen

*Phase 4A · F08 · after 4A1 · the first prompt to skip if you are late*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "4A. Must-have tasks"; "4A tests"
3. `docs/App Flow.md`: "S5 Eras"; "J6. Look around, then return (P0)"; "Empty states"
4. `docs/Backend Schema.md`: "4. The five functions"
5. `design/README.md`: "Rules for building it"; the S5 screens in "3. Collection and eras"

## Build

1. Check the plan first. The Claude tasks from prompt 4A1 must be ticked. If not, tell tan and ask before you build anything.
2. Build S5: every era the backend sends, with its name, its regions, and whether it is open or locked. A locked era says what opens it. An open era has a progress bar only when the backend sends `progress` (D43).
3. Add the **Eras** button to S2. It also works while S3 is showing. **Back** returns to the same question or answer.
4. Put **Play this era** on open eras. It calls `playEra()` and then shows the question that comes back.
5. If the era is already the current one, the button only closes S5, with the same question still there.
6. If S3 or an unlock was waiting when the player switched, show the waiting unlock first, then the new era's question.

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- **Back** must not work as a way to skip a question.
- If the switch fails, show the App Flow message and stay in the old era.

## Tests

1. Test the text of a locked era, and the progress bar with and without `progress`.
2. With the stand-in backend, test a switch, a failed switch, the current era, and a waiting unlock.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: with Era 2 open, go back to Era 1 and then to Era 2. Then open Collection, Eras and Settings from a question, and press Back each time. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "build S5 Eras, with **Play this era** on open eras"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, does the 4A tests and ticks the 4A approval. Next is `prompts/5A_errors_and_two_tabs.md`, not 4B. Wait for tan.
