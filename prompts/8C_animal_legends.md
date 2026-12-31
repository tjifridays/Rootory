# 8C. After submitting: animal legends

*After the hackathon · F18 (P2)*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "After the hackathon (P2)"
3. `docs/PRD.md`: "5. Feature list"; "8. Quality requirements" (row F18)
4. `docs/App Flow.md`: "S4 Collection"; "S9 to S11 (P2)"
5. `docs/TRD.md`: "8. Test plan" (row F18)

## Build

1. Check the plan first. tan must have said that the hackathon entry is submitted, or Phase 7 must be approved. If not, tell tan and ask before you build anything.
2. Write one short story for each of the 12 animals, with a source link. They go in the `legend` and `legend_source_url` columns of `animals` in `supabase/seed.sql`. The backend already sends the legends of owned guardians.
3. Open each source, and write the story in your own words. Present it as a legend, not as history. If versions differ, say "in one version".
4. Send tan the 12 stories to read before you add them to the game.
5. Turn owned guardians on S4 into buttons that open S9, a pop-up with the story, its source and **Close**. Locked slots stay plain.
6. Make **Escape** close S9, and return focus to the guardian that was pressed.
7. Add the sources to the README.

## Rules you must not break

- Be respectful of the traditions these stories come from. No jokes at their expense.
- Never invent a source, and do not copy sentences from a source.
- Link only to `https` sources.

## Tests

1. Add F18 to `supabase/tests.sql`: every animal has a story that is not empty and an `https` source, and a player receives only the legends of guardians they own.
2. Run `npm test` and show the full output. Every test must pass, including the older ones.
3. Open the game and try this yourself: open a legend with the mouse and with the keyboard, close it with Escape, and check that locked slots cannot be pressed. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** "Animal legends (F18)" under "After the hackathon" in `docs/Implementation Plan.md`, only once all of it is finished and tested.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** This is the last prompt. Wait for tan.
