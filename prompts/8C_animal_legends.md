# 8C. Animal legends: story cards and Share with friends

*After the hackathon, or earlier if tan asks · F18 (P2)*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Guardian Stories.md`, all of it. **These are the stories to use.**
3. `docs/Implementation Plan.md`: "After the hackathon (P2)"
4. `docs/PRD.md`: "2. Decisions log" (the row about guardian story cards); "5. Feature list" (F18, F20); "7. Data and privacy"
5. `docs/App Flow.md`: "S4 Collection"; "S8 Unlock"; "S9 to S11 (P2)"; "Keyboard and browser controls"
6. `docs/TRD.md`: "8. Test plan" (rows F18 and F20)
7. `design/README.md`: "Rules for building it"; "Not drawn yet" (the story card)

## Build

### Before you start

1. Run `git status --short`. If another feature is half finished, tell tan and stop.
2. Check the plan. If the hackathon entry is not submitted yet, tell tan that this changes the Collection, the unlock pop-up and the database, so everything must be tested again before submitting. Ask once whether to go on, unless tan has already said yes in this session.

### The stories

3. Copy all 12 stories and their sources from `docs/Guardian Stories.md` into the `legend` and `legend_source_url` columns of `animals` in `supabase/seed.sql`, matched by `id`. Add both columns to its `on conflict` update too. **Copy word for word.** tan may have edited them, so do not rewrite, shorten or replace them. In SQL, write each apostrophe twice.
4. Do not change `supabase/schema.sql`. The columns exist, and the backend already sends the legends of owned guardians only.

### The story card (S9)

5. Turn each owned guardian on S4 into a button. Its name for screen readers is like "Tiger. Read its story". Locked places stay plain. If the backend sends no story for an owned guardian, that place stays plain too, so the game also works before `seed.sql` is run.
6. Under the guardians, add the line "Tap a guardian to read its story." Show it only when at least one can be pressed.
7. Pressing a guardian opens S9 over a dimmed S4. The card starts small, **grows to the middle of the screen and turns over once**, in about 0.6 seconds:
   - **Front:** the guardian's drawing and name, in the look it wears on S4.
   - **Back:** a small drawing, the name, the words "A legend", the story, the link "See the source (opens in a new tab)" and **Close**.
8. Make the back easy to read: story text of at least 18 pixels with a line height of about 1.6, on a plain dark paper. The card is at most 420 pixels wide and leaves 16 pixels at the sides of a phone. If a story is too tall for the screen, the card scrolls inside.
9. Do the movement with classes and `@keyframes` in `style.css` (`transform` and `backface-visibility`). For players who ask for reduced motion, show the back at once. Hide the front from screen readers.
10. **Close**, **Escape** and a press outside the card close S9 and return focus to the guardian that was pressed. While it is open, Tab stays on the link and **Close**. The browser's Back button closes S9 and S4 together, as it does for S7 and S6.

### Share with friends (S8)

11. When S8 announces a **new guardian**, add **Share with friends** above **Continue**. **Continue** stays the solid button and gets no extra step: sharing is a choice. Story pieces, eras and fruits do not get this button.
12. Pressing it copies this message and the game's link: "I found the Dragon in Rootory! I now have 3 of 12 guardians. Which one will guard your tree?" The name and both numbers come from the backend. Take the link from the page's own address, without anything after `?` or `#`.
13. Reuse the code of **Share my tree** (F20): the same copying, "Copied" for about 3 seconds, the box "Paste it to a friend:", and the text to select if copying fails. Make one shared function instead of a second copy. If F20 is not in the code, build that shared part now, following `prompts/6D_share_my_tree.md`, but do not add its button to S4.
14. After sharing, S8 stays open. The player presses **Continue** when ready.

### Credits

15. Add the story sources and the video to the README's credits.

## Rules you must not break

- **No hardcoding.** The stories come from the database. `docs/Guardian Stories.md` is for you, and the game never loads it. Put no story, animal name or number in `js/`.
- Call them legends, never history. No jokes at the expense of the traditions they come from.
- Never invent a source. If you think a story is wrong, tell tan instead of changing it.
- Share no ID or personal detail, and put no progress in the link. Contact no other website: no social media buttons, scripts or tracking. Copy only when the player presses the button.
- Do not loosen the security rule. Use no inline styles and no `innerHTML`.

## Tests

1. Add F18 to `supabase/tests.sql`: all 12 animals have a story that is not empty and an `https` source, and a player receives only the legends of guardians they own.
2. Add tests with the made-up animals of `tests/fake-backend.js`. Give at least one a story and leave one without.
   - S4: an owned guardian with a story is a button. A locked one, and one without a story, are not.
   - S9: it shows the story and an `https` link that opens in a new tab. **Close** and Escape return focus to the guardian.
   - S8: a guardian has **Share with friends**, and an era, a story piece and a fruit do not. The message has the backend's name and numbers. The link has nothing after `?` or `#`. If copying fails, the text is shown and **Continue** still works.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself at 360 and 1280 pixels wide: open a story by mouse and by keyboard, read the longest one, close it in each way, unlock a guardian, share it and paste the text. Try reduced motion too. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking. In `docs/App Flow.md` and `design/README.md`, take away the words that say this is not built yet.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** "Animal legends (F18)" in `docs/Implementation Plan.md`, only once all of it is finished and tested.
4. **Give tan the steps in this order:**
   1. Run `supabase/seed.sql` in the Supabase SQL Editor, then `supabase/tests.sql`. If `git status --short` shows that `supabase/schema.sql` also changed, stop and explain what is needed for it first.
   2. Push. Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself.
5. **STOP.** Wait for tan. If the entry is not submitted yet, next is the "Tests" list of Phase 7 in the plan, on the public link.
