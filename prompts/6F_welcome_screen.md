# 6F. Welcome screen: tree behind the words

*Phase 6 · F01 (new look) · after 6E*

Do only this prompt, for the browser game Rootory in the folder that is open now. The new design files are next to that folder, in `../next/design/`.

## Before you start

1. Run `git status --short`. If another feature is half finished, tell tan and stop.
2. Check the time. If the hackathon entry is not submitted yet, go on only if a working version is online and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask. tan has asked for this feature.
3. Read `CLAUDE.md`, all of it. Its rules apply to every step below. Then read `docs/App Flow.md` ("S1 Welcome" and the S1 rows of the state and error tables), and `design/README.md` ("Rules for building it" and "1. Start and come back").
4. Copy `S1Back`, `S1New`, `S1Error` (each `.png` and `.html`), and `S1BackLaptop`, `S1NewLaptop`, `S1ErrorLaptop`, `S1RevealLaptop` from `../next/design/screens/` to `design/screens/`. The first three replace the older pictures. Copy `../next/design/art/tree-welcome.svg` to `design/art/`. Copy this file to `prompts/`. Look at every picture before you write code.

## What tan decided

- The title and the button are in the **middle** of the page, on a laptop and on a phone. The globe and the buildings are behind them.
- A dark tree stands behind the words. It is always the same drawing, `design/art/tree-welcome.svg`, and **never follows the player's height**. It shows no fruits.
- The guardians stand on the front hill, one on each side of the trunk.
- The slogan is **"Grow a World Tree through the stories of humanity"**. It is under the title.

## Build

1. In `index.html`, replace the words of `#pitch` with the slogan. Show it to new and returning players, in the heading font. Hide it on the reveal, during the opening, and when the game cannot load.
2. **Returning player:** title, slogan, height and guardian count such as "59 m · 8 guardians", then **Continue**. The guardians keep the look that the player chose, and face each other.
3. **New player:** title, slogan, the privacy message, then **Start**. The same dark tree, no seedling and no guardians.
4. **No connection and not loaded:** the globe and buildings fade, and there is no tree. The message takes the place of the slogan.
5. **First guardian:** on a laptop, the globe is in the middle with the guardian in it, then the line and the button, as in `S1RevealLaptop.png`. A phone keeps its present layout.
6. **The opening (F21), if it is built:** keep its scenes, lines and times. On a laptop, move it to the middle too, so that nothing jumps from one side to the other. It still ends with the seedling and tree it has now.
7. Take away the laptop rule that keeps the picture of S1 on the left half (`padding-left: 52%`). Check S6 and S7 first, because they may share these styles. They must look as they do now.
8. Remove code and styles that nothing uses any more.

Sizes, for a laptop window 1280 by 670. Scale them with the height of the window, so that a bigger window keeps the same picture:

| Part | Size and place |
|---|---|
| Globe | 85% of the window's height, in the middle, its centre a little above the middle |
| Dark tree | 86% of the window's height, its foot on the front hill |
| Title | 120 pixels, ending above the middle of the page. On a phone 80 |
| Slogan | 25 pixels, two lines. On a phone 22 |
| Button | 320 wide. On a phone 310 |
| Guardians | 150 wide, 330 to the left and 180 to the right of the middle. On a phone 116 wide, at the edges |

## Rules you must not break

- The words must always be easy to read. The tree is darker than the globe, and nothing gold is behind the text.
- Do not write a guardian's name or `id`, or a height, in the code. Do not change the backend, any `.sql` file or the security rule. Use no inline styles.
- The error messages, the notice about private windows, the gear and the keyboard focus must work as before.

## Tests

1. Add tests: the slogan shows for a new and a returning player, and not on the reveal; the same tree drawing shows at 0 m and at 59 m; one guardian is drawn when the player has one, and two when they have more; an error shows no tree.
2. Change an older test only where this design changed what it checks. Say which ones. Do not weaken or delete the others.
3. Run `npm test` and show the full output. Every test must pass.
4. Open the game and look at S1 as a new player, a returning player, on the reveal and with the backend blocked, at 360 by 640, 390 by 844, 1280 by 670 and 1920 by 950. Nothing overlaps, nothing is cut off and nothing scrolls sideways. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## Documents to change

- `docs/PRD.md`: a new row in the decisions log with the next free number and today's date, for the four points in "What tan decided". Also "6. Screens", point 1.
- `docs/App Flow.md`: "S1 Welcome" and J1.
- `docs/Implementation Plan.md`: add the task "**Claude:** put the title and button of the Welcome screen in the middle, with the tree behind (F01)" to the "only if there is time" list of Phase 6, and one test line for tan.
- `design/README.md`: the four S1 screens, with links to the laptop pictures; where `tree-wide` is used; the S1 line of "6. Laptop"; and `tree-welcome.svg` in "Other drawings".
- `prompts/README.md`: a row for 6F. `README.md`: the slogan, in place of the old line.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only the task that you added to `docs/Implementation Plan.md` for this prompt, and only if it is finished. Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed and new file, including the pictures in `design/`. Do not run `git add`, `git commit` or `git push` yourself.
5. **STOP.** tan looks at S1 on the public link. If tan wants it, next is `../next/6G_choose_guardians.md`. Wait for tan.
