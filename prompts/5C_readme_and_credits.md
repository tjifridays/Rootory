# 5C. README and credits

*Phase 5 · F09, credits and privacy · after 5B*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 5: Safety"
3. `docs/PRD.md`: "1. Summary"; "7. Data and privacy"; "8. Quality requirements"
4. `docs/TRD.md`: "1. Decisions"; "4. Settings"; "7. Security and privacy" (answers Q6 and Q7, `CREDITS_URL`, and "Privacy")
5. `docs/App Flow.md`: "S6 Settings"

## Build

1. Check the plan first. The Claude tasks from prompt 5B must be ticked. If not, tell tan and ask before you build anything.
2. Finish `README.md`, which already exists, in plain English: what Rootory is, the public link from the plan, how to play, and how to run the game and its tests. Remove the "In progress" note.
3. Check the **Credits and sources** section. Read `supabase/seed.sql` and credit what it really uses: Wikipedia supplied the facts and the wording is original, with a link to every source page or to the file that lists them. Name Open Trivia Database only if a question's `credit` field does.
4. State the licences honestly: the code has none yet, so others may read it but not reuse it. Name the licence of anything that came from somewhere else.
5. List the AI tools used. Claude by Anthropic wrote the documents, the code and the questions, and drew the art. tan made the Dragon and the Dog with ChatGPT, as `design/README.md` says. Ask tan whether to add any others. Say that Claude checked each question against its source and that no person has checked them all.
6. Check that the privacy note matches TRD section 7: the database stores an anonymous ID and progress, the game asks for no personal data, and Vercel and Supabase may keep IP addresses.
7. Add `CREDITS_URL` to `js/config.js`: the GitHub address of this repository's README, ending in `#credits-and-sources`. Get the repository from `git remote -v`. If that still says AbandonED, use `https://github.com/tjifridays/Rootory`.
8. Add **Credits and sources** to S6. It opens that address in a new tab.

## Rules you must not break

- Never invent a source, a licence or a claim.
- Put no personal email address or full name in the README. `tjifridays` is fine.
- The link uses `https`, with `target="_blank" rel="noopener noreferrer"`.

## Tests

1. Test that `CREDITS_URL` is an `https` GitHub address, and that `README.md` has a heading that matches the end of it.
2. Run `npm test` and show the full output. Every test must pass, including the older ones.
3. Open the game and try this yourself: open Settings and press Credits and sources. The new tab shows the README only after tan pushes. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "finish the README: what the game is, how to play, every source and licence, the AI tools used, and the privacy note"
   - "link **Credits and sources** on S6 to the README"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes, does the Phase 5 tests and ticks the approval. Next is `prompts/6A_phone_and_keyboard.md`. Wait for tan.
