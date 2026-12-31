# 4B3. Optional: question collector script

*Phase 4B · F12 (P1) · optional · the last extra*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "4B. Optional extras (P1)"
3. `docs/TRD.md`: "Question collector (F12, P1)"; "3. Architecture" (`tools/collect.js` and `drafts/`)
4. `docs/TRD.md`: "8. Test plan" (row F12)
5. `docs/PRD.md`: "Free sources for questions"; "How a question gets into the game"

## Build

1. Check the time and the plan first. Go on only if Phases 5 and 6 are approved, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Check each service's current documentation before you use it. Say so if a limit has changed since the TRD was written.
3. Create `tools/collect.js`, which runs with Node.js alone and needs no package or key. Start with Open Trivia Database, category 23, and add Wikidata only if that works.
4. Turn the results into drafts with the columns of the `questions` table (Backend Schema section 3). Leave `explanation`, `source_url` and `checked_on` empty for a person or Claude to fill in, set `credit` to "Open Trivia Database, CC BY-SA 4.0", and turn codes such as `&quot;` back into normal text.
5. Save the drafts in `drafts/` under a new name each time. Check that `.gitignore` lists `drafts/`.
6. Stop with a clear message if a service refuses or cannot be reached.

## Rules you must not break

- The game never loads this script or contacts these services.
- The script never writes to `supabase/seed.sql` or to the database.
- Keep to one request every 5 seconds for Open Trivia Database. Identify the script by the repository's address, never by an email.
- Treat everything downloaded as text only. Never run it.

## Tests

1. Test the function that turns one saved example reply into a draft, without using the internet.
2. Test that no file in `js/` and no part of `index.html` mentions `tools/`.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Run the script once and show its output, the number of drafts, and one example. Then run `git status --short` to show that `supabase/seed.sql` is unchanged and `drafts/` is ignored.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "question collector script (F12)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes this alone. Next is `prompts/7A_final_check.md`. Wait for tan.
