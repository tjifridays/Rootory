# 6E. Optional: opening animation

*Phase 6 · F21 (P1) · optional · the last extra, after everything else works*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Opening Animation.md`, all of it. **This is the script to use.**
3. `docs/PRD.md`: "2. Decisions log" (D34); "3. Problem and target users"; "5. Feature list" (row F21)
4. `docs/App Flow.md`: "J1. First question"; "S1 Welcome"; "Keyboard and browser controls"
5. `docs/TRD.md`: "8. Test plan" (row F21)
6. `design/README.md`: "Rules for building it"; "S1 First guardian"; "Not drawn yet" (the opening)

## Build

### Before you start

1. Run `git status --short`. If another feature is half finished, tell tan and stop.
2. Check the time and the plan. If the hackathon entry is not submitted yet, go on only if a working version is online and it is before 9:00 AM on 1 January (GMT+8). Also tell tan that this changes what happens after **Start**, which every judge presses, so Start must be tested again on the public link. Ask once whether to go on, unless tan has already said yes in this session.

### When it plays

3. Add a step to S1 between "Starting…" and the guardian reveal. When `backend.start()` succeeds, show the opening, then the reveal exactly as it is now. The game is already saved by then.
4. A returning player never sees it. A refresh during the opening shows S1 with **Continue**, as today. Save nothing new on the device. After a reset, Start plays it again.
5. If Start fails, show today's error message and no opening.

### What it shows

6. Build the four scenes from the table in `docs/Opening Animation.md`, about 12 seconds in all. Use its English lines word for word. The number of animals in line 1 is `game.animals.length`, and the text is made in `js/view.js`.
7. Draw every guardian in `game.animals`, in the order that the backend sends, with the code that already draws guardians. Never write an animal's name or `id` in the code, and do not try to match an animal to its gift.
8. Reuse the drawings in `design/art/`: the seedling, the big tree and its shadow, the landmarks and the hills. Make the crack, seed, rain and nine lights from simple shapes with classes in `style.css`. Download nothing, and add no picture or sound file.
9. Move things with `@keyframes` on `opacity` and `transform` only. No flashing, no shaking. Each line stays readable for its whole scene, in text of at least 20 pixels, and never overlaps a drawing that makes it hard to read.
10. Hide the pitch and the gear during the opening.

### Skipping it

11. Show one button from the first moment, near the thumb, where Start was: **Skip to your guardian**. It opens the reveal at once. **Escape** does the same.
12. When the last scene ends, open the reveal by itself. Use the `animationend` event of the last scene, so that the times are written only in `style.css`. If that event never comes, the button still works, so nobody gets stuck.
13. Whichever comes first wins: an end that arrives after a skip must change nothing.
14. For players who ask for reduced motion, show no movement: the grown tree, all four lines in order, and the same button. It waits for the press.

## Rules you must not break

- **Start must stay safe.** An error in the opening, or a drawing that does not load, must never stop the player from reaching the reveal.
- Do not change the backend, any `.sql` file or the security rule. Use no inline styles and no `innerHTML`.
- The lines are fixed wording, like the pitch. Put no legend, animal name, era or game number in the code.
- Call them legends, never history.
- Hide the moving drawings from screen readers. Keep the four lines as ordinary text that can be read at once.

## Tests

1. Add `tests/opening.test.js`, with the made-up animals of `tests/fake-backend.js`:
   - Start leads to the opening, then to the reveal, when the last scene ends, when the button is pressed, and when Escape is pressed.
   - A skip followed by a late end changes nothing, even once the player is on S2.
   - The number in line 1 follows the number of animals from the backend.
   - A returning player and a failed Start show no opening.
2. Older tests that press Start now meet the opening first. Make them skip it. Do not delete or weaken what they check.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself at 360 and 1280 pixels wide: watch it once to the end, skip it by mouse, by Tab and Enter, and by Escape, then refresh in the middle. Try reduced motion too. Measure the time from opening the page to the first question, both watching and skipping, and report both. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking. In `docs/App Flow.md`, `docs/Opening Animation.md` and `design/README.md`, take away the words that say this is not built yet. Add Yggdrasil to the README's credits.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only this task in `docs/Implementation Plan.md`, and only if it is finished:
   - "add the opening animation (F21, P1)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself.
5. **STOP.** tan pushes and does the F21 test on the public link. If the entry is not submitted yet, next is the "Tests" list of Phase 7 in the plan. Wait for tan.
