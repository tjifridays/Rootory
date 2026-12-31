# 6D. Optional: Share my tree

*Phase 6 · F20 (P1) · optional · after 6A and 6B · only if there is enough time*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 6: Polish" ("Tasks: only if there is time" and the F20 test)
3. `docs/PRD.md`: "5. Feature list" (row F20); "7. Data and privacy"
4. `docs/App Flow.md`: "S4 Collection"; the S4 row of "Error states"
5. `design/README.md`: "Rules for building it"; "7. Share my tree (optional)"

## Build

1. Check the time and the plan first. Go on only if 6A's and 6B's tasks are ticked, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Add **Share my tree** to S4, below the guardians, as in `design/screens/S4Share.png`.
3. When it is pressed, copy the message and the game's link with the browser's clipboard (`navigator.clipboard.writeText`): "My World Tree is 12 m tall with 3 guardians. Can you beat it?" Use the height and guardian count from the backend, and write "1 guardian" when there is one.
4. Take the link from the page's own address, without anything after `?` or `#`. Do not write the address in the code.
5. After copying, show "Copied" on the button for about 3 seconds, and the box in `design/screens/S4Shared.png`.
6. If copying fails or the browser cannot do it, show "Copying did not work. Select this text and copy it." with the message and the link as text that can be selected.

## Rules you must not break

- Share no ID, name or other personal detail. Never put the player's progress in the link.
- Contact no other website. Add no social media buttons, scripts or tracking.
- Do not loosen the security rule, and do not change the backend.
- Copy only when the player presses the button.

## Tests

1. Test the message with made-up numbers, including one guardian and 0 m, and test that the link has nothing after `?` or `#`.
2. Test that a clipboard which fails shows the text, and that the game carries on.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: press the button, paste the text somewhere, and check it at 360 and 1280 pixels wide and by keyboard. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "add the **Share my tree** button to the Collection (F20, P1)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes and does the F20 test. If there is time before 9:00 AM, next is `prompts/4B1_story_puzzle.md`. Otherwise, next is `prompts/7A_final_check.md`. Wait for tan.
