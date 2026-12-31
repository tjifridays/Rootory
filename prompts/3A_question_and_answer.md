# 3A. Questions, answers and a growing tree

*Phase 3 · F02, F03, F04, F06, F07 · after 2A*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 3: Core feature"
3. `docs/App Flow.md`: "J2. Answer a question (P0)"; "J4. Recover from a mistake (P0)"; "S2 Game"; "S3 Answer"; "Keyboard and browser controls"; the S2 rows of "Loading states" and "Error states"
4. `docs/TRD.md`: "What happens when a player answers"; "Drawing without hardcoding"; "7. Security and privacy"
5. `design/README.md`: "Rules for building it"; "The tree"; "2. Answer questions"

## Build

1. Check the plan first. "You check: approved" for Phase 2 must be ticked. If not, tell tan and ask before you build anything.
2. Finish S2: the question, one button for each option, the tree and its height, guardian progress such as "3 of 5", and what the next era needs, such as "Era 2: 7 of 10 m, 2 of 3 guardians".
3. Shuffle the options only when `question.shuffle_options` is true. Keep that order while the question is on screen, and send the position in the **original** order.
4. Show the label from the backend above special cards, such as "Same time?".
5. Let keys 1–4 choose an answer. Ignore a key that has no matching option, and ignore all four while waiting or while S3 is showing.
6. When an answer is chosen, follow the TRD's seven steps in order: lock the buttons, show "Checking…", call `answer()`, and only then show the result. If it fails, show the message with **Try again**.
7. Build S3 as a panel on S2: a tick and "Correct", or a cross and "Not quite", then the right answer, the explanation, the source link, what changed, and **Next**. The question stays visible, and its answer buttons no longer work.
8. When `animal_target` goes up, show the J4 message with the real numbers.
9. Show the tree from its height, with the drawings in `design/art/tree-tall/`. It is a seedling at 0 m, every metre from 0 to 20 m visibly changes it, and it must still fit on the screen above 20 m.
10. **Next** shows the new question, which came with the result. Prompt 3B adds the announcements.

## Rules you must not break

- No hardcoding: no question, answer, animal, emoji, era name or game number in `js/`, `index.html` or `style.css`. Use what the backend sends.
- Never work out in the browser whether an answer is right, or how far the tree grew.
- Show the result only after the backend has replied.
- Right and wrong must never depend on colour alone.
- Source links: `https` only, with `target="_blank" rel="noopener noreferrer"`. Build them with DOM methods, never from HTML text.
- S3 keeps showing the answered question's own era, even if a new era just opened.

## Tests

1. Test the option order: all options are kept, the original position is sent, and an unshuffled card keeps its order.
2. Put the tree's measurements in `js/view.js`. Test that it grows at every metre from 0 to 20, and never outgrows the drawing area, even at 500 m.
3. Test the function that decides whether a link is allowed: `https` passes, while `http`, `javascript:` and empty text do not.
4. With the stand-in backend, test a second press, a failed answer followed by **Try again**, a reply without a `result`, and a reply without a `save`.
5. Run `npm test` and show the full output. Every test must pass, including the older ones.
6. Open the game and try this yourself: answer four questions, with at least one right and one wrong. The fourth is a special card. Press another option afterwards, use a number key, open a source link, and refresh halfway. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "build S2 fully: the question, its answer buttons, keys 1–4, the tree and its height, guardian progress such as "3 of 5", and what the next era needs (F02, F08)"
   - "show the "Same time?" and "Rumour or real?" cards with their label and two buttons (F06, F07)"
   - "build S3 Answer: "Correct" or "Not quite", the right answer, the explanation, the source link and **Next** (F03)"
   - "send each answer to the backend, ignore a second press, and offer **Try again** if the connection fails"
   - "draw the tree so that it visibly grows with each correct answer (F04)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **STOP.** Next is `prompts/3B_unlocks_and_collection.md`. Wait for tan.
