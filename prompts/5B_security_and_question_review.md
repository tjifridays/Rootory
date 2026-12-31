# 5B. Security, hardcoding and question wording review

*Phase 5 · F09, security · after 5A*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 5: Safety"
3. `docs/TRD.md`: "7. Security and privacy"
4. `docs/Backend Schema.md`: "5. Who can do what"
5. `docs/PRD.md`: "7. Data and privacy"; "8. Quality requirements"
6. `supabase/seed.sql`, all of it

## Build

1. Check the plan first. The Claude tasks from prompt 5A must be ticked. If not, tell tan and ask before you build anything.
2. Confirm that no text from the database can run as code, that source links are `https` only with the right `target` and `rel`, and that the security rule still matches the TRD exactly. Fix anything that does not.
3. Read every file in `js/` for hardcoded game content or rules that the automatic test cannot see, such as a fixed "5" or "12" in a message, or an era chosen by number. Replace each one with the value from the backend.
4. Check the live backend from outside, with the publishable key only: no table can be read, and the five functions refuse a caller who is not signed in. Use a command, not a file in the project.
5. Confirm that the game asks for no personal data and has no analytics, ads or outside requests except its own Supabase address.
6. Search every tracked file and the whole Git history for passwords, tokens, secret keys and personal email addresses. Check the commit authors' email addresses too. Addresses ending in `users.noreply.github.com` and `noreply@anthropic.com` are fine, and so is the publishable key.
7. If you find a secret or a personal address, tell tan the file or commit and what kind it is, without repeating the value. Suggest what to do, and wait. Do not rewrite the history.
8. Reread all the questions for jokes or wording that disrespect a religion, a culture or victims of history. List any wording that you would change as old and new text, with the question ID. Ask tan before you edit a question.

## Rules you must not break

- Never rename or reuse a question ID, and never change a `checked_on` date without opening the source again.
- Do not say that a person has checked the facts. No person has.
- Do not print a secret in the chat, in a file or in a commit message.
- Do not change the live database.

## Tests

1. Test that a question containing `<img src=x onerror=…>` cannot become HTML.
2. Extend `tests/page.test.js`: no file in `js/` uses `XMLHttpRequest`, `WebSocket`, `sendBeacon` or `document.cookie`.
3. Show the search commands you ran, and say for each one whether it found anything.
4. Run `npm test` and show the full output. Every test must pass, including the older ones.
5. Open the game and try this yourself: play 3 questions with the **Network** tab open. Every address belongs to the game or its Supabase project. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "confirm that text from the database cannot run as code, that source links are `https` only, and that the security rule allows only this game and its database"
   - "check that no game content is hardcoded, and that the live database gives players only the five functions"
   - "search the whole repository for passwords, secret keys and personal email addresses"
   - "reread all 57 questions for jokes or wording that disrespect a religion, a culture or victims of history"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **STOP.** Next is `prompts/5C_readme_and_credits.md`. Meanwhile, tan can open the 16 special cards' sources, which takes about 10 minutes. Wait for tan.
