# 6G. Choose two guardians to display

*Phase 6 · F22 (P1) · after 6F*

Do only this prompt, for the browser game Rootory in the folder that is open now. The new design files are next to that folder, in `../next/design/`.

## Before you start

1. Run `git status --short`. If another feature is half finished, tell tan and stop.
2. Check the time. If the hackathon entry is not submitted yet, go on only if a working version is online and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask. tan has asked for this feature.
3. Read `CLAUDE.md`, all of it. Its rules apply to every step below. Then read `docs/App Flow.md` ("S4 Collection" and the guardian legend, S9), `docs/PRD.md` (D31, D32 and row F18), `design/README.md` (S4 and "The story card"), and the code of `newestGuardians`, `drawCollection`, `drawLegend`, `chosenLook` and `remembered`.
4. If the story card (F18) is not in the code, stop and tell tan. This prompt needs it.
5. Copy `S4Pair`, `S9Select` and `S9Selected` (`.png` and `.html`) from `../next/design/screens/` to `design/screens/`. Copy this file to `prompts/`. Look at the pictures before you write code.

## What tan decided

- The player chooses which two guardians are displayed. At first they are the two most recently unlocked.
- They choose in the Collection: tapping an owned guardian shows its story **and** a way to select it for display.
- The chosen pair stays with the player everywhere. When a new guardian is unlocked, **only the one on the right of the tree changes**, to the new guardian. The left one stays.

## Build

1. **Where the pair is shown:** everywhere that shows the newest two today: S1 for a returning player, the lantern on S2 and S3, and anywhere else that uses `newestGuardians`. Replace it with one function in `js/view.js` that gets the game and the saved choice, so that every screen agrees.
2. **Two places:** the pair is always [left, right], in that order on every screen. Without a choice, the right one is the newest and the left one is the second newest. A player with one guardian sees it where it is today.
3. **Saving it:** use `remembered('rootory.pair')`, like the look (D31). It is a choice for this device, not game progress, so the database does not change. Each time the player selects, save the left `id`, the right `id` and the number of guardians owned at that moment.
4. **Working out the pair:** if the player owns more guardians than the saved number, the right one is the newest guardian and the left one is the saved left. Otherwise both come from the saved choice. If a saved `id` is not owned, both are the same, or the value is missing or damaged, use the newest two. Reset clears the choice.
5. **The story card (S9),** below the source link: the line "Select a place beside the tree", then two buttons side by side, **Left** and **Right**, as in `S9Select.png`.
   - Each button says who is there: "Now: Tiger", with the real name. The place that this guardian has is gold, with a tick and "On display", as in `S9Selected.png`.
   - Pressing a place puts this guardian there and saves it. The card stays open, and the keyboard stays on the button.
   - If this guardian is already on the other side, the two change places, so the same guardian is never shown twice.
   - Pressing the place that it already has changes nothing.
   - A player with only one guardian sees a tick and "On display", without these buttons.
   - **Close** is now an outline button, below.
6. **The Collection (S4):** a small gold label, "Left" or "Right", on the two guardians on display. It changes at once, before the card closes. The hint says "Tap a guardian to read its story or put it on display."
7. Screen readers must hear it: the button of a guardian on display says "On display, left" or "On display, right" after its name. **Left** and **Right** use `aria-pressed`, and the change is told in a `role="status"`, such as "The Rabbit is on the left now."
8. Keep Tab inside the card, with the buttons that are there now. Escape and the browser's Back button work as before.

## Rules you must not break

- Never write a guardian's name or `id` in the code. Names come from the backend.
- Do not change the backend or any `.sql` file. Use no inline styles and no `innerHTML`, and never call `localStorage.clear()`.
- A damaged or missing saved value must never stop the game.
- The looks (gold, Jade and the others) still colour both guardians.

## Tests

1. Test the pair with made-up animals: the newest two by default, with the newest on the right; one guardian only; a choice for the left and one for the right; a guardian that changes sides swaps the two; **after a new unlock the left stays and the right is the new one**, also after two unlocks and after a reload; choosing the right again after that works; a damaged value, an animal that is not owned, and the same `id` twice all give the newest two; Reset clears it.
2. Test the card: both buttons and the names on them, the gold button after pressing, the status, and no buttons with one guardian.
3. Test that S1, S2 and the labels on S4 show the same pair, on the same sides, also after a reload.
4. Run `npm test` and show the full output. Every test must pass. Change an older test only where this feature changed what it checks, and say which ones.
5. Open the game and try it at 360 and 1280 pixels wide, by mouse and by keyboard. The longest story must still fit or scroll inside its card, with both buttons reachable. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## Documents to change

- `docs/PRD.md`: row F22 "Choose two guardians", P1; a new row in the decisions log with the next free number and today's date; section 7 only if it lists what the device keeps.
- `docs/App Flow.md`: S4, S9, and every place that says "newest two guardians".
- `docs/TRD.md`: a test row for F22, and `rootory.pair` where `rootory.look` is named.
- `docs/Implementation Plan.md`: add the task "**Claude:** let the player choose the two guardians on display (F22, P1)" to the "only if there is time" list of Phase 6, a test line for tan, and F22 in the feature table.
- `design/README.md`: the three pictures, the labels on S4 and the new buttons of the story card. `prompts/README.md`: a row for 6G. `CLAUDE.md`: the range of features.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only the task that you added to `docs/Implementation Plan.md` for this prompt, and only if it is finished. Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed and new file, including the pictures in `design/`. Do not run `git add`, `git commit` or `git push` yourself.
5. **STOP.** tan tests choosing guardians on the public link. Wait for tan.
