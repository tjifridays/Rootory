# CLAUDE.md: rules for AI coding agents

Read this first, every session. It is a summary: the documents in `docs/` hold the detail.

## What this app is

**Rootory** is a browser quiz game about global history, connecting Asia and the West, for university students and curious adults. Correct answers grow a World Tree, unlock Chinese zodiac animals and open new eras. Every answer shows a short explanation and a source link.

- It is a hackathon entry, due **1 January 2027, 12:45 PM Malaysia time (GMT+8)**. New features stop at 9:00 AM that day, unless tan asks for one.
- **tan** owns the project and is new to coding. AI writes all the code. Explain things in plain words, and give exact steps and commands for anything tan must do.
- "Guardian" is the in-game word for an animal. The project was once called AbandonED, so that name may still appear in folder names.

## Keep every file in step: always, without being asked

tan's standing rule: **when one thing changes, update every file it affects in the same piece of work.** Do not ask first, and do not leave it for later. This covers changes you make, changes tan asks for in the chat, and files tan edited by hand.

1. **At the start of a session,** run `git status --short` and `git diff`. If tan changed a file by hand, bring the related files into line with it.
2. **When something changes,** use the table below, then search the whole repository for the old name, number or wording. Skip `earlier-drafts/`, which is history.
3. **Record a real decision,** such as a new rule, feature or service, in the PRD's decisions log with the date.
4. **Before you report,** check that no file still says the old thing. List every file you updated under "Files kept in step".

| If this changes | Update these too |
|---|---|
| A feature, its priority or the scope | PRD, App Flow, Implementation Plan, the matching prompt, README |
| A game rule or number | `supabase/seed.sql`, `supabase/tests.sql`, PRD "Rules", App Flow examples, plan tests, README |
| A question, era, animal or story piece | `supabase/seed.sql`, and any document that gives the old count or name |
| A table or backend function | `supabase/schema.sql`, `supabase/tests.sql`, Backend Schema, TRD, `js/backend.js` |
| A screen, button or message | App Flow, the code and its tests, the prompt that builds it, and `design/README.md` if the layout changes |
| The look: a colour, size, drawing or layout | `design/`, `style.css`, the prompt that builds that screen, and the README credits if the art changes |
| A file, tool, library or service | TRD, this file, README, the prompts that name it |
| Privacy, data stored or security | PRD section 7, TRD section 7, README, the message on S1 |
| A prompt's name or order | `prompts/README.md`, the plan, and the prompts before and after it |
| The public link or database address | `js/config.js`, the security rule in `index.html` and its test, TRD, plan, README |

Two limits: never tick a "You check: approved" line, and never rewrite tan's own decision to match the code. If tan's new wish conflicts with an earlier decision, the newest wish wins and the log says so.

## Which document to read

| You need | Read |
|---|---|
| What to build now, and how tan will test it | `docs/Implementation Plan.md` |
| What a feature (F01–F23) must do, its priority, and what is out of scope | `docs/PRD.md` |
| Screens (S1–S11), buttons, messages, and empty and error states | `docs/App Flow.md` |
| How every screen looks: layout, colours, sizes, tree and guardian drawings | `design/README.md` |
| Files, how the website uses the backend, security and tests | `docs/TRD.md` |
| Tables, functions, access rules and how to change them | `docs/Backend Schema.md` |
| The questions, rules, eras, animals and story themselves | `supabase/seed.sql` |
| What supports each guardian's story. The same words are in `supabase/seed.sql`, so change both together | `docs/Guardian Stories.md` |
| The words and scenes of the opening animation (F21) | `docs/Opening Animation.md` |

Before a task, read its phase in the plan and the parts of the other documents that it names.

**If they disagree:** tan's latest message wins, then this file, then the document that owns the topic in the table above. If it is still unclear, the PRD wins. Fix the other files to match, and name the conflict in your report.

## Stack

- **Frontend:** plain HTML, CSS and JavaScript modules, with no framework and no build step. SVG drawings from `design/` for the tree and the guardians. The backend's emoji appears only if a drawing is missing.
- **Backend:** Supabase (Postgres) on its free plan. The game rules run inside the database, as five functions. Players get an anonymous sign-in with no login screen.
- **Hosting:** Vercel's free Hobby plan, which serves the files as they are. **Every push to `main` updates the public game.** Never add a folder called `public`, because Vercel would serve only that folder.
- **Tests:** Node.js 22 or newer for its built-in test runner, and `supabase/tests.sql` for the backend.

```text
index.html, style.css     the only page
js/                       draws the screens and sends the player's choices
js/backend.js             the only file that talks to the backend
js/remember.js            one choice kept on this device, such as sound, the guardian look or the pair on display
js/picture.js             the PNG pictures that a player shares
js/sound.js               when each sound plays, and this device's sound setting
js/music.js               the background music and the button sounds, worked out in code
js/config.js              the database address and public key
design/                   the approved look: wireframes, drawings, colours and sizes
vendor/supabase.js        a fixed copy of Supabase's library
supabase/schema.sql       tables, rules engine and access rules
supabase/seed.sql         master copy of the questions, rules, eras, animals and story
supabase/changes/         numbered changes to the live database, each run once
supabase/tests.sql        backend tests
tests/                    frontend tests
tools/collect.js          gathers draft questions into drafts/, run by hand. The game never loads it
```

## Run and test

| Task | How |
|---|---|
| Play it on tan's laptop | In VS Code, right-click `index.html` and choose **Open with Live Server** (an extension). Refresh by hand after each change |
| Play it from a terminal | `npx --yes serve .` then open the address it prints |
| Test the frontend | `npm test` |
| Gather draft questions | `node tools/collect.js`. The drafts are unchecked, and `drafts/` stays off GitHub |
| Test the backend | Paste `supabase/tests.sql` into the Supabase SQL Editor and press **Run**. It should show "All backend tests passed", and it changes no data |

Opening `index.html` by double-clicking does not work. The laptop copy uses the same online database as the public game, so it needs the internet.

## Rules that must never break

1. **No hardcoding.** Questions, answers, explanations, sources, eras, animals, emoji, labels for question types, game numbers and progress come from the database. The frontend never holds a copy, a fallback copy or a rule such as "5 in a row". Messages use the numbers that the backend sends. Only layout, colours, drawings and fixed wording such as button names stay in the code. Find a guardian's drawing by the `id` that the backend sends, never by a list in the code.
2. **The backend decides.** Right or wrong, tree height, unlocks and the next question are worked out in the database. The frontend sends a choice and draws the reply.
3. **Only `js/backend.js` talks to Supabase,** and only through the five functions. Never give players direct access to a table, and never send the right answer before the player has chosen.
4. **No secrets.** The repository is public. Never put a password, token, secret key or personal email address in the code, documents, tests or commit messages. The Supabase address and **publishable** key are public and belong in `js/config.js`. Never ask for or use the secret key, the `service_role` key or the database password.
5. **No personal data.** Never ask for or store a name, email, age or location. Add no analytics, ads or tracking, and leave Vercel's Web Analytics and Speed Insights off.
6. **No other outside requests.** During play the page contacts only its own files and this project's Supabase address: no online fonts, CDNs or live searches. A source link that the player clicks is fine.
7. **Stay in scope.** Build only what the current prompt asks for. Build no P1 feature until tan approves the P0 work the plan puts before it, and no P2 feature before the hackathon entry is submitted. Suggest other ideas in the report. Updating related files is always in scope.
8. **No new frameworks or packages.** No React, TypeScript, Vite, CSS library or npm dependency, unless tan agrees first. `vendor/supabase.js` is the only library. Every platform, tool and plan must be free of charge: never suggest a paid plan, a trial that needs a card, or an upgrade.
9. **Keep the security rule.** Never loosen the Content-Security-Policy in `index.html`. Use no inline scripts or styles. Put text on the page with `textContent`, never `innerHTML`. Source links must be `https`, with `target="_blank" rel="noopener noreferrer"`.
10. **Protect progress.** Show a result only after the backend has saved it. If a request fails, keep the screen and offer **Try again**. Never call `localStorage.clear()`: the browser holds the player's anonymous sign-in, sound setting, guardian look and pair on display, under names that start with `rootory.`.
11. **No unchecked facts.** Add or change a question only after opening its source and confirming that it supports the answer and the explanation. Never invent a source or a `checked_on` date. Never rename or reuse a question ID once the game is online.
12. **Be respectful and legal.** No jokes at the expense of religions, cultures or victims of history. Use only original or properly licensed text, art and sound, and credit it in the README.
13. **Never fake a pass.** Do not delete, skip or weaken a test to make it pass. Do not say something works unless you ran it. Say plainly what you could not test.
14. **Ask before anything public or hard to undo.** Do not push, deploy, change the live database, delete tan's files or rewrite Git history unless tan asks. Changing a `.sql` file does not change the live game: say which file must be run, and give the steps.

## How to work: one prompt at a time

1. **Read** the prompt, this file and the matching part of the plan. If the previous phase is not marked approved, say so and ask before starting the next one.
2. **Do only that prompt.** Make the smallest change that completes it.
3. **Test.** Run `npm test`. If the change affects the screen, also open the game and try it. If it affects a `.sql` file, the backend tests must pass too. Fix what you broke.
4. **Keep the files in step,** as above.
5. **Tick** the finished **Claude** tasks in the plan. Leave tan's tasks and tests alone.
6. **Report** in the format below, then **stop** until tan replies.

If something is unclear, ask one short question and suggest an answer. If the same problem survives three attempts, stop and report what you tried.

## End-of-task report

Use this format every time, in plain words and under about 200 words. Write "None" instead of dropping a heading.

```text
**Done:** what now works, in one or two sentences, with the feature IDs
**Files changed:** each file, with a few words on why
**Files kept in step:** the documents, prompts or tests you updated to match
**Tests:** the command you ran and its result, such as "npm test: 9 passed, 0 failed", and what you tried by hand
**Not tested or not working:** be honest
**Please check:** the steps tan should try, and what they should see
**Decisions or conflicts:** anything you chose, or where the documents disagreed
**Next:** the next step in the plan. I have stopped and am waiting for you.
```

If a `.sql` file changed, say first which one tan must run in the Supabase SQL Editor. If there is something to put online, add the exact commands. Name the files instead of using `git add .`:

```powershell
git add <the files you changed>
git commit -m "<short description>"
git push
```
