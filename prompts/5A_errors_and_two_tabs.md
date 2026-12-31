# 5A. Lost connections, two tabs and load errors

*Phase 5 · F10, reliability · after Phase 4A*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 5: Safety"
3. `docs/App Flow.md`: "Loading states"; "Error states"
4. `docs/TRD.md`: "5. How the website uses the backend"; "Extra checks before submitting"
5. `docs/PRD.md`: "8. Quality requirements"

## Build

1. Check the plan first. "You check: approved (4A, must-haves)" must be ticked. If not, tell tan and ask before you build anything.
2. Go through every P0 row of "Error states". Build what is missing, with the exact wording and a way to try again.
3. Every waiting button must become usable again after an error, or after 10 seconds without a reply.
4. Two tabs: if a reply has no `result` or no `save`, follow the TRD's steps 4 and 5. Nothing may be counted twice.
5. Browser that cannot remember the player: test whether `localStorage` can be written. If not, show "This browser will forget your game when you close it. You can still play." with a way to close it. Do the test in `js/backend.js`, and use only a name that starts with `rootory.`.
6. Failed loading: put "The game did not load. Check your connection." and a plain **Try again** link to `./` in `index.html`. Hide them with a CSS animation that reveals them after about 12 seconds, and let `app.js` remove them once it runs. This works even when no JavaScript loads, and it needs no inline script.

## Rules you must not break

- Do not loosen the security rule.
- Do not add a copy of the questions, or any play without the backend.
- A player must never lose progress, or be told that they did, because a request failed.
- Use the App Flow's exact messages.

## Tests

1. With a stand-in that fails, test every call: load, start, answer, switch era and reset. The screen stays usable and **Try again** works.
2. Test two tabs: one answers, then the other answers its old question. Also test an answer after a reset in the other tab.
3. Test storage that throws an error: the message shows and the game can be played.
4. Run `npm test` and show the full output. Every test must pass, including the older ones.
5. Open the game and try this yourself: in the browser's developer tools, set the Network tab to **Offline**, answer a question, see the message, go back online and press **Try again**. Then rename `js/view.js` for a moment, refresh, wait for the load message, and rename it back. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "show every error message in App Flow section 5 that belongs to a P0 screen, each with a way to try again"
   - "when the browser cannot remember the player, show the App Flow message and let them play"
   - "when two tabs are open, show the newest game without counting anything twice"
   - "show "The game did not load" with a working **Try again** link if the website's files fail to load"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **STOP.** Next is `prompts/5B_security_and_question_review.md`. Wait for tan.
