# Implementation Plan: Rootory

**Public link:** https://rootory-topaz.vercel.app/

*Version 2, 31 December 2026. Builds [PRD.md](PRD.md), [App Flow.md](App%20Flow.md), [TRD.md](TRD.md) and [Backend Schema.md](Backend%20Schema.md). All times are Malaysia time (GMT+8).*

**In short:** seven phases, in order. Phase 3 is the core feature: answer a question, learn from it, grow the tree and collect guardians. **No extra starts until you have approved Phase 3.** The questions, rules and progress live in an online database, which is already written and tested. The phases connect it and build the screens.

## How to use this plan

1. Give Claude the prompts for the phase, one at a time, in the order in [prompts/README.md](../prompts/README.md).
2. Claude does the tasks marked **Claude** and ticks them. You do the ones marked **You**.
3. Do the tests yourself. They need no coding. If one fails, tell Claude what you did and what you saw.
4. When every test passes, change `[ ]` to `[x]` on the **You check: approved** line. Then start the next phase.

**To put a phase online**, open `Desktop\AbandonED\Rootory` in VS Code and run these in the terminal, changing the message each time:

```powershell
git add .
git commit -m "Finish phase 1"
git push
```

From Phase 1 onwards, each push updates the game on Vercel by itself. Wait until the project on [vercel.com](https://vercel.com/dashboard) shows **Ready**, then refresh the public link with **Ctrl+F5**.

**If a file in `supabase/` changed,** a push is not enough. Run that file in the Supabase SQL Editor too, then `supabase/tests.sql`.

### Timetable

The times up to 9:00 AM are proposed. The rest come from the PRD.

| Phase | What you have at the end | Finish by |
|---|---|---|
| 1. Setup | A database with every question, and an almost empty page at a public link | 11:15 PM, 31 Dec |
| 2. Start and continue | A player can start, leave and continue, with no login | 11:45 PM |
| 3. Core feature | **A real, playable game**, with special cards and Era 2 | 12:45 AM, 1 Jan |
| 4. Other features | Reset and the Eras screen. All must-have features are in | 1:30 AM, then sleep |
| 5. Safety | Lost connections, bad links and privacy are handled | 8:00 AM |
| 6. Polish | Works well on phones and by keyboard, and looks good | 9:00 AM, feature stop |
| 7. Launch checks | Game checked and screenshots ready by 10:00 AM, video uploaded by 11:00 AM, entry submitted by 11:30 AM | 11:30 AM. Closes at 12:45 PM |

**If you are running late:** keep going on the current phase instead of skipping ahead. Cut in this order: visual polish, the Eras screen (S5), then questions. Never cut Phase 3, Phase 5, the video hour or the submission time. From Phase 3 onwards, the last approved version online is always something you can submit.

---

## Phase 1: Setup

**Goal:** the database is online, and publishing works, before there is a game to publish.

**Already done:** the documents, the whole backend in [`supabase/`](../supabase/), with 57 questions, and `js/backend.js`, which connects to it. The questions are 20 for Era 1, 21 for Era 2, 9 "Same time?" and 7 "Rumour or real?". This is more than F09, F06 and F07 ask for.

### Tasks

- [ ] **You:** get the latest files from GitHub, using [HOW-TO-PUSH.md](HOW-TO-PUSH.md).
- [x] **Claude:** create the Supabase project, load the tables, rules and questions, and run the backend tests there.
- [x] **You:** open [Sign In / Providers](https://supabase.com/dashboard/project/jxjnyqpjbwawoxqvewap/auth/providers) in Supabase, turn on **Allow anonymous sign-ins** and save.
- [x] **You:** open [Rate Limits](https://supabase.com/dashboard/project/jxjnyqpjbwawoxqvewap/auth/rate-limits), change the limit for anonymous sign-ins from 30 to **300** and save.
- [x] **You:** sign in to [Devpost](https://evensonarisnord.devpost.com/), join the hackathon, and read the rules. The submission form needs a video, the live game link, and screenshots with captions. Write down any limit on the video's length, where to upload it, and any limit on the number or size of screenshots. Check that you meet the age rule: above the legal age of majority where you live.
- [x] **Claude:** create `index.html`, `style.css`, `.gitignore`, `package.json` and `js/app.js`, as listed in TRD section 3.
- [x] **Claude:** add the security rule from TRD section 7 to `index.html` now, so that everything later is built to work with it.
- [x] **Claude:** show the title "Rootory" and a one-line pitch on a dark background.
- [x] **Claude:** connect the page to the backend, and check that it answers.
- [ ] **You:** push, then put the page online with Vercel's free plan:
  1. Go to [vercel.com](https://vercel.com/) and sign up, or log in, with **Continue with GitHub** as **tjifridays**. If it asks for a plan, choose **Hobby**, the free one for personal use.
  2. Choose **Add New > Project** and import **Rootory**. If it is not listed, let Vercel access that repository on GitHub.
  3. Set the framework preset to **Other**. Leave the other settings alone, with no environment variables, and press **Deploy**.
  4. Open the project and copy the short address under **Domains**. It ends in `.vercel.app`. This is your **public link** for the rest of the plan.
- [x] **You:** send Claude the public link. **Claude:** add it to this plan, the TRD and the README.

### Tests

- [x] In Supabase, open the **Rootory** project, then **Table Editor > questions**. You see 57 rows.
- [x] Open the public link in a **private window** on your laptop. You see "Rootory" on a dark background, not a 404 page or a Vercel login. If you see a login, you probably copied the long address of a single deployment. Use the one under **Domains**.
- [x] Open the same link on your phone. You see the same page.
- [x] Ask Claude to change one word on the page, then push. The public link shows the new word without you pressing anything on Vercel.
- [x] You have written down the video and screenshot limits, or that there are none.

- [x] **You check: approved**

---

## Phase 2: Start and continue (no login)

**Goal:** the game knows a returning player without asking who they are.

Players must not need to log in (F11). When they press **Start**, the backend gives their browser an anonymous ID and saves their game under it. This covers F01 and the saving half of F10.

### Tasks

- [x] **Claude:** build S1 Welcome for new players: **Start**, the guardian reveal, then **Answer your first question** (F01).
- [x] **Claude:** build S1 for returning players: tree height, guardian count and **Continue** (F10).
- [x] **Claude:** add a simple S2 Game screen that shows the era, the tree height and the guardian. Questions come in Phase 3.
- [x] **Claude:** show the loading and "cannot be reached" messages on S1, and the line about the anonymous ID.
- [x] **Claude:** write and run automatic tests that use a stand-in for the backend, and one that finds hardcoded game content.

### Tests

Use a normal window, not a private one, because private windows forget everything when closed.

- [x] Open the link and press **Start**. One guardian is revealed, with a line such as "The Tiger guards your tree."
- [x] In Supabase, open **Table Editor > game_saves**. There is a new row with your guardian. The website and the database are linked.
- [x] Refresh the page. You see **Continue**, 0 m, 1 guardian and the same animal as before.
- [x] Close the browser, open it again and return to the link. Your game is still there.
- [x] Open the link in a private window. You see **Start**, because that window is a new player.
- [x] At no point are you asked for a name, email or password.

- [x] **You check: approved**

---

## Phase 3: Core feature

**Goal:** the loop that makes Rootory a game: question, answer, explanation, taller tree, new guardian and new era (F02 to F08).

The rules already run in the backend. This phase draws what it sends.

### Tasks

- [x] **Claude:** build S2 fully: the question, its answer buttons, keys 1–4, the tree and its height, guardian progress such as "3 of 5", and what opens the next era (F02, F08).
- [x] **Claude:** show the "Same time?" and "Rumour or real?" cards with their label and two buttons (F06, F07).
- [x] **Claude:** build S3 Answer: "Correct" or "Not quite", the right answer, the explanation, the source link and **Next** (F03).
- [x] **Claude:** send each answer to the backend, ignore a second press, and offer **Try again** if the connection fails.
- [x] **Claude:** draw the tree so that it visibly grows with each correct answer (F04).
- [x] **Claude:** build S8 Unlock for guardians and eras, and S4 Collection with 12 slots (F05, F08).
- [x] **Claude:** send you a list of the right answers in the chat, so that you can test long winning runs.

### Tests

To start fresh, close any private windows and open the link in a new one.

- [X] Answer a question correctly. You see "Correct", an explanation and a source link, and the tree grows from 0 m to 1 m.
- [X] Answer one wrongly. You see "Not quite" and the right answer. The tree stays the same height.
- [X] After answering, press a different answer. Nothing changes.
- [X] Press the source link. It opens in a new tab, and the page is about the same topic.
- [X] Answer one question using only the keys 1–4.
- [X] Start fresh and play 8 questions. The 4th and 8th are special cards, with Yes/No or Rumour/Real buttons.
- [X] Start fresh. Get 5 right in a row. A new guardian is announced, and the Collection shows "2 of 12 guardians".
- [X] Start fresh. Get 3 right, then 1 wrong. Progress shows **3 of 10**, not 0. Get 7 more right, and a guardian unlocks. You are at 10 m with only 2 guardians, so Era 2 stays closed, and the screen says what is missing. *(Old rule. D43 replaced it: see the next line.)*
- [X] Get 5 more right in a row. Era 2 opens. *(Old rule, as above.)*
- [ ] After D43 is online: start fresh and answer a question wrong. It comes back later, and the ones you got right do not. Get 10 right in a row in a new game: Era 2 opens, and a note shows 40%, and so does **Eras**.
- [X] Start fresh and get 10 right in a row. "Classical Empires" is announced. Press **Enter Classical Empires**. The next standard question is about that era, such as Greece, Rome, Persia, Maurya India, or Qin and Han China.
- [X] Refresh halfway through. Your height, guardians and progress are unchanged.
- [X] **No hardcoding:** ask Claude for the steps to change one guardian's name for a moment. The game shows the new name after a refresh, without a push. Then change it back.
- [X] Play 5 questions on your phone. Everything fits without scrolling sideways.

- [X] **You check: approved**

> **Stop here until this is approved.** You now have a game that you could submit. Everything after this adds to it, and nothing after this may break it.

---

## Phase 4: Other features

**Goal:** finish every must-have (P0) feature. Optional extras come second.

### 4A. Must-have tasks

- [x] **Claude:** build S6 Settings and S7 Confirm reset, with **Cancel** selected first (the other half of F10).
- [x] **Claude:** build S5 Eras, with **Play this era** on open eras. This is the first screen to cut if you are late.
- [x] **Claude:** open eras by questions completed, with a progress bar on S5 and a note on S3 at 40, 70, 95 and 100%, and repeat no question before all are done (D43 to D45). Changes 2 to 4 in `supabase/changes/` put it online.

### 4A tests

- [X] Open Collection, Eras and Settings from a question, and press **Back** each time. The same question is still there.
- [X] With Era 2 open, use Eras to go back to Era 1, then to Era 2. Your height and guardians do not change.
- [X] Press **Reset progress**, then **Cancel**. Nothing is lost.
- [X] Press **Reset progress**, then **Delete my progress**, and refresh. You see **Start**, as a new player.

- [X] **You check: approved (4A, must-haves)**

### 4B. Optional extras (P1)

**Leave these for now and go to Phase 5.** The story puzzle (F14) is now in Phase 6, under "only if there is time". Come back only if Phases 5 and 6 are approved and it is before 9:00 AM. Add one at a time, in this order, and push each one separately so that it is easy to undo. Each one adds rows to `supabase/seed.sql`, which you then run.

- [x] **Claude:** question collector script (F12). Leave this late, because the questions you need already exist. *Test: Claude runs it once. Drafts appear in `drafts/`, and the game's questions are unchanged.*
- [x] **Claude:** tree fruits (F19), and the guardian looks that they unlock. The first fruit now comes at 10 m. *Test: `supabase/tests.sql` shows fruits unlocking at 10, 20, 30, 40, 50, 70 m and so on. In the game, a fruit appears at 10 m, and Lotus pink can be chosen at 30 m.*

- [ ] **You check: approved (4B, only if built)**

---

## Phase 5: Safety

**Goal:** a lost connection, a second tab or a strange browser cannot crash the game, lose progress or leak anything.

### Tasks

- [x] **Claude:** show every error message in App Flow section 5 that belongs to a P0 screen, each with a way to try again. Write and run automatic tests with a backend that fails.
- [x] **Claude:** when the browser cannot remember the player, show the App Flow message and let them play.
- [x] **Claude:** when two tabs are open, show the newest game without counting anything twice.
- [x] **Claude:** show "The game did not load" with a working **Try again** link if the website's files fail to load.
- [x] **Claude:** confirm that text from the database cannot run as code, that source links are `https` only, and that the security rule allows only this game and its database.
- [x] **Claude:** check that no game content is hardcoded, and that the live database gives players only the five functions.
- [x] **Claude:** search the whole repository for passwords, secret keys and personal email addresses. It is public, so there must be none.
- [x] **Claude:** reread all 57 questions for jokes or wording that disrespect a religion, a culture or victims of history.
- [x] **Claude:** finish the README: what the game is, how to play, every source and licence, the AI tools used, and the privacy note.
- [x] **Claude:** link **Credits and sources** on S6 to the README.
- [ ] **You (10 minutes, recommended):** open the source links of the 16 special cards and check that each agrees with its card. No person has checked them yet, and judges are likely to notice these cards most.

### Tests

- [X] Turn off your Wi-Fi and answer a question. You see a message with **Try again**. Turn Wi-Fi on and press it. The answer counts once.
- [X] Open the game in two tabs. Answer 2 questions in the first, then play in the second. The height includes every correct answer from both.
- [X] Reset in one tab, then answer in the other. You return to the Welcome screen, with no error.
- [X] Press F12, open the **Network** tab, refresh and play 3 questions. Every address starts with your public link or your Supabase address.
- [X] Press **Credits and sources**. The README opens in a new tab and names the sources and AI tools.
- [X] Run `supabase/tests.sql` in Supabase once more. It passes.

- [X] **You check: approved**

---

## Phase 6: Polish

**Goal:** easy to use first, then pretty.

### Tasks: do these first

- [x] **Claude:** make every screen fit small phones and laptops, with buttons that are easy to tap (F11).
- [x] **Claude:** make everything work by keyboard: a visible outline on the selected button, Escape to go back, and focus on the result after answering.
- [x] **Claude:** make the browser's Back button close Collection, Eras and Settings instead of leaving the game.
- [x] **Claude:** check that text is easy to read on the dark background, and that right and wrong never depend on colour alone.
- [x] **Claude:** add the empty-state messages from App Flow section 5, such as "All eras open. Keep growing your tree."

### Tasks: only if there is time

- [x] **Claude:** make every screen match the approved design in `design/`: colours, layout, tree and guardian drawings.
- [x] **Claude:** add the **Share my tree** button to the Collection (F20, P1). Do this first of the extras, after 6B, because it fits the hackathon's "Communication" tag.
- [x] **Claude:** story puzzle, "The Silk Road" (F14). Do this second, after Share my tree. It adds rows to `supabase/seed.sql`, which you then run.
- [x] **Claude:** add unlock animation, sound and a mute button (F15, P1).
- [x] **Claude:** add the opening animation (F21, P1). Do this last, and only with a working version online. The script is in [Opening Animation.md](Opening%20Animation.md), and the prompt is `prompts/6E_opening_animation.md`.
- [x] **Claude:** put the title and button of the Welcome screen in the middle, with the tree behind (F01). The prompt is `prompts/6F_welcome_screen.md`.
- [x] **Claude:** let the player choose the two guardians on display (F22, P1). The prompt is `prompts/6G_choose_guardians.md`.
- [x] **Claude:** give phones a roomier question screen and a menu under the gear (D37), change the guardian looks (D38), make the game's name the home button (D39), share pictures instead of a link (D40), and give the tree a black edge and fruits in the guardians' colour (D41). *After it is online, run `supabase/seed.sql` and then `supabase/tests.sql`.*
- [x] **Claude:** add background music and a sound for every button (F23, D42).
- [x] **Claude:** add **How to play** above Settings (F24, D47).

### Tests

- [X] Give the link to someone who has not seen the game, and say nothing. They answer their first question within 30 seconds.
- [X] On your phone, visit every screen. Nothing is cut off, and nothing scrolls sideways.
- [X] Put the mouse away and play from the start until Era 2 opens. You can always see which button is selected.
- [X] Open Collection and press the browser's Back button. You return to the game.
- [X] If F20 was built: open Collection, press **Share my tree**, and paste into a chat. You see your real height and guardian count, and the link opens the game.
- [X] If F14 was built: get 5 right answers in a row, and piece 1 appears. At 20 m the picture is complete.
- [X] If F15 was built: unlock a guardian and hear a sound. Mute, refresh and unlock another. It is silent.
- [X] If F21 was built: open the link in a private window and press **Start**. The opening plays and leads to your guardian. Do it again and press **Skip to your guardian**. You reach the first question within 30 seconds.
- [ ] After 6F: open the link on your laptop and on your phone. The title, slogan and button are in the middle with a dark tree behind them, and every word is easy to read. Your two newest guardians stand on the hill and face each other.
- [ ] If F22 was built: with at least 3 guardians, open Collection, tap one that is not on display and press **Left**. It is on the left in the lantern and, after a refresh, on the Welcome screen. Unlock another guardian: only the one on the right changes.
- [ ] If D37 was built: on your phone, the question and its answers fit without scrolling. Press the gear, open Collection, Eras, How to play and Settings in turn, and press **Back** each time. The same question is still there.
- [ ] If D40 was built: open Collection on your phone and press **Share my tree**. The share menu opens with a picture of your tree and guardians. After it closes, the same picture is on the page, with **Save picture**. Press and hold that picture: your phone offers to share or save it. Pasting into a chat works too. On your laptop, the picture is copied and saved in your downloads.
- [ ] If D41 was built: open Collection and choose another look. The guardians and the fruits change colour together. The tree stays gold, with a black edge.
- [ ] If D39 was built: answer a question, then press **Rootory** at the top left. The start page opens with your height and guardians. Press **Continue**, and the same answer is still there.
- [ ] If D38 was built: open Collection. The looks are Gold, Lotus pink, Peacock blue, Cinnabar, Imperial purple and Porcelain, and Jade is gone.
- [ ] If F23 was built: press **Continue** and the music starts. Continue, an answer and Settings each have their own sound. Press the loudspeaker and everything is silent. Try it on your phone too, with its silent switch off.
- [ ] If F24 was built: press the gear on your phone, then **How to play**. You see four short steps. Press **Back**, and the same question is still there. On your laptop, the button is beside **Eras**.

- [X] **You check: approved**

---

## Phase 7: Launch checks

**Goal:** submit by 11:30 AM. From 9:00 AM, only fix bugs. Add a feature only if you ask for one and a working version is already online.

### What the Devpost form needs

| Item | Who prepares it | Ready by |
|---|---|---|
| Live game link: the `.vercel.app` address under **Domains** | Online since Phase 1 | 10:00 AM |
| Screenshots of the game, 15 at most, up to 5 MB each | Claude | 10:00 AM |
| A caption for each screenshot | Claude | 10:00 AM |
| Video, shorter than 3 minutes | You, with Claude's script | 11:00 AM |

### Tasks

**9:00–10:00 AM: check the game and take screenshots**

- [x] **Claude:** run every automatic test one last time and send you the result.
- [ ] **You:** run `supabase/tests.sql` in Supabase one last time.
- [ ] **You:** push the final version, and wait for it to appear at the public link.
- [ ] **You:** do the tests below on the public link, not on your laptop's copy.
- [ ] **Claude:** fix any bug you find, then run the automatic tests again.
- [x] **Claude:** write the Devpost description and a video script that fits the length limit (shorter than 3 minutes). A suggested order is the problem, one "Same time?" card, a wrong answer that still teaches, then Era 2 opening.
- [x] **Claude:** once the bugs are fixed, take four screenshots of the final game and write a one-sentence caption for each: a question with the tree, a "Same time?" answer with its explanation, the Collection with several guardians, and Era 2 opening.
- [ ] **You:** check that each screenshot looks like the game online and that its caption is true.

**10:00–11:00 AM: make the video**

If bugs remain at 10:00 AM, record the last approved version anyway.

- [ ] **You:** read the script aloud once while playing, then record your screen and voice. Hide notifications and personal tabs first.
- [ ] **You:** watch it once from start to finish. Check the sound and the length.
- [ ] **You:** upload it by 11:00 AM where the form asks, and keep the link.

**11:00–11:30 AM: submit**

- [ ] **You:** add the live game link, the video, and the screenshots with their captions to the Devpost form. By 11:30 AM, press **Submit**. A saved draft is not a submission.

### Tests

- [X] In a private window on your laptop, go from **Start** to Era 2 without logging in and without errors.
- [X] Do the same on a real phone.
- [X] Refresh once in the middle. Your progress is kept.
- [X] Open the GitHub repository in a private window. It is public, and the README shows the credits.
- [ ] Open your video link in a private window. It plays to the end without signing in, you can hear it, and it is shorter than 3 minutes.
- [ ] Open your Devpost page. It says the project is submitted. The game link opens Rootory, the video plays, and every screenshot shows with the right caption.

- [ ] **You check: approved**

---

## Until judging ends

- [ ] **You:** open the public game and answer a few questions **every day**. Supabase pauses free databases after about 7 days of low activity, and the game would stop for the judges. If it is paused, open the project in Supabase and press **Resume project**.

## After the hackathon (P2)

Do not build these before submitting. The first three are the planned improvements, in this order (D48).

- [ ] **Claude:** third era, Connected Worlds (F13). It needs at least 15 new checked questions first. Use `prompts/4B2_third_era.md`. *Test: Era 3 opens when 40% of Era 2's questions are completed.*
- [ ] Second story puzzle (F25). Choose its topic first, then check a source for each piece. It has no prompt yet.
- [ ] Optional login (F26), so that a player can continue the same tree on another device. Playing without a login must still work. Choose how players log in first, because it changes the privacy promise. It has no prompt yet.
- [ ] Second device (F16), with a one-time code. It meets the same need as F26 without a login, so decide first whether both are needed. Follow [Backend Schema.md](Backend%20Schema.md), section 8.
- [ ] Classic mode with the original rules (F17).
- [x] Animal legends (F18), built early because tan asked: tap a guardian to read its story on the back of its card, and share a new guardian with friends. The stories are ready in [Guardian Stories.md](Guardian%20Stories.md). Use `prompts/8C_animal_legends.md`. *Test: tap an owned guardian. Its card zooms in, turns over and is easy to read. Unlock a guardian and press **Share with friends**. You get a picture of it.*

## Where each feature is built

| Feature | Phase | Feature | Phase |
|---|---|---|---|
| F01 Start a game | 2 | F10 Save and reset | 2 (save), 4A (reset) |
| F02 Standard questions | 3 | F11 Phone and laptop | 6, checked from Phase 1 |
| F03 Explanations | 3 | F12 Question collector | 4B, optional |
| F04 Tree growth | 3 | F13 Third era | After the hackathon |
| F05 Animal collection | 3 | F14 Story puzzle | 6, optional |
| F06 "Same time?" cards | 3 | F15 Animation and sound | 6, optional |
| F07 "Rumour or real?" cards | 3 | F16 Second device | After the hackathon |
| F08 Two eras | 3, Eras screen in 4A | F17 Classic mode | After the hackathon |
| F09 Checked question bank | 1, rechecked in 5 | F18 Animal legends | Built early, on 1 January 2027 |
| F19 Tree fruits | 4B, optional | F20 Share my tree | 6, optional |
| F21 Opening animation | 6, optional | F22 Choose two guardians | 6, optional |
| F23 Music and button sounds | 6, optional | F24 How to play | 6, optional |
| F25 Second story puzzle | After the hackathon | F26 Optional login | After the hackathon |
