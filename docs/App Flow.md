# App Flow: Rootory

*Version 2, 31 December 2026. Implements [PRD.md](PRD.md). Data names come from [Backend Schema.md](Backend%20Schema.md).*

**How to use this:** build everything marked P0 first. P1 and P2 parts stay hidden until they are built, with no "coming soon" buttons. The numbers use Demo rules unless Classic is named. "Guardian" is the in-game word for an animal.

**Every number, name and emoji in the messages below is an example.** The real ones come from the backend with each reply, so changing the database changes the screen.

**How each screen looks** is in [`design/README.md`](../design/README.md). This document decides the buttons, the messages and what happens next.

## 1. Screens

S1 to S5 match the five screens in PRD section 6. The others are needed by features that the PRD lists without giving them a screen.

| # | Screen | Type | Purpose | Feature | Priority |
|---|---|---|---|---|---|
| S1 | Welcome | Full screen | Start or continue, and reveal the first guardian | F01, F10 | P0 |
| S2 | Game | Full screen | Tree, question, guardian progress, what opens the next era | F02, F04–F08 | P0 |
| S3 | Answer | Panel on S2 | Right or wrong, explanation, source | F03 | P0 |
| S4 | Collection | Full screen | 12 guardian slots, plus the story puzzle and Share my tree (P1) | F05, F14, F20 | P0 |
| S5 | Eras | Full screen | Open eras with their progress, and locked eras with what opens them | F08, F13 | P0, but first to cut after visual polish |
| S6 | Settings | Full screen | Sound, credits, reset, and later mode and second device | F10, F15–F17 | P0 |
| S7 | Confirm reset | Pop-up on S6 | Prevents deleting progress by accident | F10 | P0 |
| S8 | Unlock | Pop-up on S2 | Announces a guardian, story piece (P1), era or fruit (P1) | F05, F08, F14, F15, F19 | P0, animation and sound P1 |
| S9 | Guardian legend | Pop-up on S4 | One guardian's short story, on the back of its card, and its place beside the tree | F18, F22 | P2 |
| S10 | Move to another device | Pop-up on S6 | Shows the one-time code | F16 | P2 |
| S11 | Enter code | Pop-up on S6 or S1 | Brings progress to this device | F16 | P2 |
| S12 | How to play | Full screen | The game in four short steps | F24 | P1 |

## 2. Navigation map

### Playable version (P0 and P1)

```mermaid
flowchart TD
    S1["S1 Welcome"] -->|"Start, then Answer your first question"| S2["S2 Game"]
    S1 -->|Continue| S2
    S2 -->|Choose an answer| S3["S3 Answer"]
    S3 -->|"Next, nothing unlocked"| S2
    S3 -->|"Next, something unlocked"| S8["S8 Unlock"]
    S8 -->|"Continue or Enter era"| S2
    S2 <-->|"Collection / Back"| S4["S4 Collection"]
    S2 <-->|"Eras / Back"| S5["S5 Eras"]
    S5 -->|Play this era| S2
    S2 <-->|"Settings / Back"| S6["S6 Settings"]
    S1 <-->|"Settings / Back"| S6
    S2 <-->|"How to play / Back"| S12["S12 How to play"]
    S6 -->|Reset progress| S7["S7 Confirm reset"]
    S7 -->|Cancel| S6
    S7 -->|Delete my progress| S1
```

The game's name, and the Collection, Eras, How to play and Settings buttons, or the menu that holds them on a phone, also work while S3 is showing. **Back** always returns to where the player was, with the same question or answer still there.

### Additions for legends, Classic mode and a second device (P2)

```mermaid
flowchart TD
    S4["S4 Collection"] <-->|"Tap a guardian / Close"| S9["S9 Guardian legend"]
    S6["S6 Settings"] <-->|"Move to another device / Done"| S10["S10 Move to another device"]
    S6 -->|I have a code| S11["S11 Enter code"]
    S1["S1 Welcome"] -->|I have a code| S11
    S11 -->|Code accepted| S2["S2 Game"]
    S6 -->|"Rules, mode has a save"| S2
    S6 -->|"Rules, no save yet"| S1
```

Cancelling S11 returns to the screen it was opened from.

## 3. Main journeys

### J1. First question, in under 30 seconds (P0)

1. The player opens the link and sees **S1** with the title, slogan and **Start** in the middle.
2. They press **Start**. The button shows "Starting…" while the backend signs them in without a name, creates a tree at 0 m, picks one random guardian and saves.
3. The opening (P1, F21) plays here for about 12 seconds, unless the player skips it.
4. S1 reveals the guardian: "The Tiger guards your tree."
5. They press **Answer your first question**.
6. **S2** shows the first Era 1 question, which arrived with the guardian. No login or tutorial comes first.

### J2. Answer a question (P0)

1. On **S2**, the player chooses an answer. The choice is final at once; there is no Submit button.
2. The chosen button shows "Checking…". The backend checks the answer and saves progress before anything is shown. Refreshing cannot undo a mistake or skip a question.
3. **S3** opens with the result, explanation and source link.
   - **Right:** the tree grows 1 m and guardian progress goes up by 1.
   - **Wrong:** the right answer is shown. The tree does not shrink, and guardian progress stays, but the target becomes 10.
4. The player presses **Next**.
5. If something unlocked, **S8** announces it. Otherwise S2 shows a new question, which arrived with the result, so there is no wait.

### J3. Open Era 2 with 10 right in a row (P0, the judge's path)

| Right answers | Tree | Guardians | What S8 announces |
|---|---|---|---|
| 0 | 0 m | 1 | |
| 5 | 5 m | 2 | New guardian, then story piece 1 (P1) |
| 10 | 10 m | 3 | New guardian, then story piece 2 (P1), then **Era 2: Classical Empires** |

The 4th and 8th questions are special cards, so ten right answers complete 8 of the 20 Era 1 questions. That is the 40% that opens Era 2.

1. After the 10th right answer, the player reads S3 and presses **Next**.
2. S8 shows each unlock in turn, always ending with the era.
3. They press **Enter Classical Empires**, and S2 shows an Era 2 question.

### J4. Recover from a mistake (P0)

1. The player has 3 of 5 towards a guardian and answers wrongly.
2. S3 says: "Your 3 correct answers still count. This guardian now needs 10." With nothing to keep yet, it says only: "This guardian now needs 10."
3. S2 shows **3 of 10**. More mistakes leave this unchanged.
4. After 7 more right answers, the guardian unlocks and the next target is 5 again.
5. The question they missed comes back at random until they answer it right. The mistake does not delay Era 2 by itself: only completed questions count.

### J5. Come back later (P0)

1. The player opens the link in the same browser.
2. **S1** shows their tree height and guardian count, with **Continue** instead of Start.
3. They press **Continue** and S2 shows the question that was waiting for them.

### J6. Look around, then return (P0)

1. From S2, the player opens **S4** to see their guardians, or **S5** to see the eras.
2. On S5 they can press **Play this era** on any open era, including an earlier one.
3. **Back** returns to the same question, so leaving is not a way to skip it.

### J7. Start again (P0)

1. From S2 or S1, the player opens **S6** and presses **Reset progress**.
2. **S7** says what will be lost: "Your 12 m tree and 3 guardians will be deleted. This cannot be undone."
3. They press **Delete my progress**. Once the backend confirms, they return to S1 as a new player.

### J8. Finish the story and open Era 3 (P1)

1. A story piece unlocks at 5, 10, 15 and 20 m. The fourth completes "The Silk Road", which S4 shows in full.
2. Era 3 opens when 40% of Era 2's questions are completed.
3. After the last era, play continues without an ending. The tree keeps growing, and guardians unlock until all 12 are owned. The whole tree always stays in view. Fruits grow from 10 m on (F19).

### J9. Continue on a second device (P2)

1. On the first device, the player presses **Move to another device** on S6. **S10** shows an 8-character code that lasts 10 minutes.
2. On the second device, they press **I have a code** on S1 or S6 and type it on **S11**. If this device has progress, S11 warns that it will be replaced **before** the code is sent.
3. They press **Continue here**. The progress moves to this device, and S2 opens. The first device then shows S1 as a new player.

## 4. What each screen shows and what every button does

Buttons without a label here (P1, P2) are P0.

### S1 Welcome

**Shows:** the title, the slogan "Grow a World Tree through the stories of humanity" and one button, in the middle on a phone and on a laptop. Behind them are the globe, the buildings and a dark tree. The tree is always the same drawing: it does not follow the player's height and shows no fruits. Returning players also see their height and guardian count, such as "59 m · 8 guardians", above **Continue**, and the two guardians on display on the front hill, one on each side of the trunk (F22). These are the newest two, unless the player chose others on S9. A player with one guardian sees only that one. New players see no guardians and, above Start: "No login. Your progress is saved online with an anonymous ID."

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Start | No saved game | Signs in anonymously, then creates and saves a new game | The opening (F21), then the guardian reveal on S1 |
| Skip to your guardian (P1, F21) | During the opening | Ends the opening | Guardian reveal on S1 |
| Answer your first question | After the reveal | Opens the first question | S2 |
| Continue | A saved game exists, or the player came from the game's name on S2 to S5 | Loads the save, or goes back to where the player was | S2 or S3 |
| Settings (gear) | As soon as the backend replies or cannot be reached. Cannot be pressed during "Starting…" | Opens settings | S6 |
| I have a code (P2) | No saved game | Asks for the code | S11 |

**The opening (P1, F21)** comes between "Starting…" and the guardian reveal, for a new game only. Four short scenes with one line each link the guardian legends to the World Tree, then to history and the game. The script is in [Opening Animation.md](Opening%20Animation.md). The slogan and the gear are hidden. After about 12 seconds the reveal opens by itself. **Skip to your guardian** and **Escape** open it at once. With reduced motion, all four lines stand still until the button is pressed. A refresh shows S1 with **Continue**.

**The guardian reveal** hides the title and the slogan. On a laptop, the guardian is inside the globe in the middle. On a phone, the globe is at the top and the seedling stands on the hill.

**If the game cannot load,** the message takes the place of the slogan, the globe and the buildings fade, and there is no tree.

### S2 Game

**Shows:** the game's name, current era, tree with its fruits, height, the two guardians on display (the same as on S1, on the same sides), the question, guardian progress such as "3 of 5", and what opens the next era, such as "Era 2 opens at 40% of Era 1". Progress towards it is not shown here. Each option shows its number, which is also its key.

| Button | What it does | Goes to |
|---|---|---|
| Four answer buttons (Standard) | Locks in the answer | S3 |
| Yes / No (Same time?), under the card's label | Locks in the answer | S3 |
| Rumour / Real (Rumour or real?), under the card's label | Locks in the answer | S3 |
| Collection | Opens the collection. Cannot be pressed while an answer is being checked | S4 |
| Eras | Opens the era list. Cannot be pressed while an answer is being checked | S5 |
| How to play | Opens the tutorial. Cannot be pressed while an answer is being checked | S12 |
| Settings (gear) | Opens settings. Cannot be pressed while an answer is being checked | S6 |
| Rootory (the game's name, top left) | Opens the start page. Progress stays, and **Continue** returns to the same question or answer, with any unlock still to come. Cannot be pressed while an answer is being checked | S1 |
| Menu (gear, on a phone) | Opens a short list under the gear: Collection, Eras, How to play and Settings. It takes the place of the four buttons above. The gear, a tap outside, **Escape** or the browser's Back button closes it. Cannot be pressed while an answer is being checked | Stays on S2, or S4, S5, S6 or S12 |
| Mute / Unmute (loudspeaker, left of the gear) | Turns all sound on or off, with the music (F23), and remembers it on this device. Cannot be pressed while an answer is being checked | Stays on S2 |

### S3 Answer

**Shows:** a tick and "Correct", or a cross and "Not quite", so colour is never the only signal. Below it are the right answer, the explanation, the source link and what changed. The question stays visible, and the result takes the place of its answer buttons. When the answer brings its era to 40, 70, 95 or 100%, a small note with the era's name and its bar pops up at the top for 6 seconds, or until Next for a player who asked for reduced motion (D45). It needs no press and blocks no button.

| Button | What it does | Goes to |
|---|---|---|
| Source link | Opens the source in a new tab | Stays on S3 |
| Next | Moves on | S8 if something unlocked, otherwise S2 with a new question |

### S4 Collection

**Shows:** 12 slots in zodiac order and "3 of 12 guardians". Owned slots show the picture and name. Locked slots show an outline and "Locked". The two guardians on display have a small gold label, "Left" or "Right" (P1, F22). With only one guardian there is no label.

**Guardian looks (P1, F19)** are below the 12 guardians and above Share my tree. The text says "No fruits yet. The first one grows at 10 m." or "3 fruits. The next one grows at 40 m." Below it is one card for each look, shown on the guardian on the right of the tree. A look still to unlock says "Needs 5 fruits" and is not a button. If the database has no looks, S4 leaves this part out.

**The story puzzle (P1)** is below Share my tree, under the heading "Story puzzle". It is one picture in four parts, with "2 of 4 pieces. Next piece at 15 m" above it. Pieces still to find are blank, with a lock. Below the picture it says "Press a piece to read its story." With all four, the parts join and the text says "4 of 4 pieces. The picture is complete." If the database has no story, S4 has no puzzle.

| Button | What it does | Goes to |
|---|---|---|
| Back | Closes the collection | S2 or S3, as the player left it |
| Share my tree (P1) | Shares a PNG picture of the tree, its height and all 12 guardians, with locked ones as outlines. A phone copies and saves the picture, and then opens its share menu. After it, a box shows the picture itself, with "Your picture is copied and in your downloads. If it did not arrive, add it to the chat as a photo." and a **Save picture** button. An iPhone or iPad only copies it, because its own question about the download would cover the share menu: "Your picture is copied. If it did not arrive, press Save picture or take a screenshot of it." A phone or an app's own browser that cannot share files shows the same box at once, with "Your picture is copied. Press Save picture or take a screenshot of it." If the picture could not be copied, the box says only what did work, or "This is your picture." After **Save picture**, the box says "Look for the picture in your downloads. If it is not there, take a screenshot of it here." A computer copies and saves the picture, the button says "Saved" for a few seconds, and the box shows it with "Your picture is copied and in your downloads. Send it to a friend!" Before that, the line below the button says "Makes a picture of your tree and guardians." | Stays on S4 |
| Unlocked look (P1) | Changes the colour of all the player's guardians, and of the fruits on the tree, at once, here and on every other screen. This device remembers it | Stays on S4 |
| Unlocked story piece (P1) | Outlines that piece, and shows its title, text and source link below the picture. The link opens in a new tab. A piece without a drawing shows its title in its place | Stays on S4 |
| Owned guardian (P2) | Zooms in its card and turns it over to show its legend. Its two places beside the tree are on the card too (P1, F22). A line below the guardians says "Tap a guardian to read its story or put it on display." | S9 |

Locked slots are not buttons, and neither is an owned guardian whose story the backend does not send. If none can be pressed, the line is left out.

### S5 Eras

**Shows:** each era's name, regions and state: "Playing now", "Open" or "Locked". An open era has a bar, "Questions completed", from 0% on. It moves with every completed question. A locked era says "Opens when you complete 40% of Era 1". Era 3 appears only once it is released in the database (F13).

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Play this era | On open eras | Switches era, once the backend has saved it. Pressing it for the current era just closes S5 | S2 |
| Back | Always. Cannot be pressed during "Working…" | Closes the list | S2 or S3, as the player left it |

While the backend saves the switch, the button says "Working…". Switching eras gives a new question from that era. If S3 or an unlock was waiting, the unlock is shown first.

**If S5 is cut for time:** remove the Eras button. S2 already says what opens the next era, and S8 moves the player into each new era. Only returning to an earlier era is lost.

### S6 Settings

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Sound on / Sound off | Always, first | Same setting as Mute on S2. The row shows the setting now, and "Press to turn it off" or "Press to turn it on" | Stays on S6 |
| Credits and sources | Always, above Reset progress | Opens the README's credits in a new tab | Stays on S6 |
| Reset progress | Always. Disabled with no saved game ("There is no saved game to delete"), or if the backend cannot be reached (the S1 message appears instead) | Asks for confirmation | S7 |
| Back | Always | Closes settings | The screen it was opened from |
| Rules: Demo / Classic (P2) | Always | Switches to that mode's own save. Neither save is lost | S2, or S1 if that mode has no save |
| Move to another device (P2) | A saved game exists | Creates a code | S10 |
| I have a code (P2) | Always | Asks for the code | S11 |

### S7 Confirm reset

**Delete my progress** is above **Cancel**, as an outline. **Cancel** is the solid button and is selected first.

| Button | What it does | Goes to |
|---|---|---|
| Cancel (selected first) | Changes nothing. Cannot be pressed during "Working…" | S6 |
| Delete my progress | Deletes the current mode's progress from the database. Keeps the sound setting, and puts the guardians back in gold | S1, as a new player |

### S8 Unlock

**Shows:** one unlock at a time, in this order: guardian, story piece (P1), fruit (P1), era. A guardian comes with its drawing, its name and "You now have 3 of 12 guardians." A story piece comes with its part of the picture, "New story piece", its title and its text. An era comes with "Era 2 is open", its name and its regions in Asia and the West. A fruit (F19) comes with "Your tree is 30 m tall", "A fruit has grown!" and "The next one grows at 40 m." If it unlocks a look, it also says "New look for your guardians: Lotus pink. Choose it in your Collection."

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Share with friends (F18, F20) | Guardian or fruit, above Continue | Shares a PNG picture of the new guardian, or of the tree with its new fruit. Then it works like Share my tree on S4 | Stays on S8 |
| Continue | Guardian, story piece or fruit | Shows the next unlock, if any | S8 again, or S2 |
| Enter [era name] | New era | Makes it the current era. The button says **Continue** instead if the player has just chosen another era on S5 | S2 with a question from the current era |

**Sounds (F15, F23).** The background music starts at the player's first press and repeats. Start, Continue, Next, Try again and Enter an era sound like a jade chime, the answers and their keys like a wood tap, and every other button like paper being cut. Mute, or Sound off in Settings, silences all of it. The music pauses while the player is in another tab or app.

Each unlock plays four short notes, unless sound is off, and its picture grows into place in just over half a second. **Continue** works from the start. There is no movement on a device that asks for reduced motion.

Progress is saved before S8 appears, so refreshing here loses only the announcement.

### S12 How to play (F24)

Four short steps, each with a small drawing: Answer, Grow your tree, Collect guardians, and Open new eras. The number of right answers for a guardian and the percent that opens an era come from the backend. **Back** returns to the same question or answer.

### S9 to S11 (P2)

**S9 shows:** the guardian's card, which grows to the middle of the screen and turns over once. The front has the drawing and name. The back has a small drawing, the name, "A legend", the story, "See the source (opens in a new tab)", "Select a place beside the tree" with **Left** and **Right** (P1, F22), and **Close**. If a story is too tall for the screen, the card scrolls inside. With reduced motion, the back appears at once. The stories are written in [Guardian Stories.md](Guardian%20Stories.md) and come from the database.

| Screen | Button | What it does | Goes to |
|---|---|---|---|
| S9 Guardian legend | See the source | Opens the source in a new tab | Stays on S9 |
| S9 Guardian legend | Left, Right (P1, F22) | Puts this guardian on that side of the tree, here and on S1, S2 and S4. This device remembers it. Each button says who is there, such as "Now: Tiger". The place that this guardian has is gold, with a tick and "On display", and pressing it changes nothing. If this guardian was on the other side, the two change places | Stays on S9 |
| S9 Guardian legend | Close, or a press outside the card | Closes the story | S4 |
| S10 Move to another device | Copy code | Copies the code and shows "Copied" | Stays on S10 |
| S10 Move to another device | Get a new code | Replaces the old code, which stops working | Stays on S10 |
| S10 Move to another device | Done | Closes the pop-up. The code works until it expires | S6 |
| S11 Enter code | Continue here | Moves the progress to this device | S2 |
| S11 Enter code | Cancel | Changes nothing | S6 or S1 |

**The guardians on display (P1, F22):** without a choice, the newest is on the right and the second newest on the left. After a choice, a new guardian takes the right place and the left one stays. Reset clears the choice. If the saved choice is damaged, the newest two are shown. With one guardian, S9 shows a tick and "On display" in place of the two buttons. Screen readers hear "On display, left" after the guardian's name on S4, and "The Rabbit is on the left now." after a change.

### Keyboard and browser controls

- **Tab** and **Enter** reach every button. Keys **1–4** choose an answer.
- When S3 opens, focus moves to the result, so a screen reader reads it. **Next** is the following stop after the source link. If an answer could not be sent, focus moves to **Try again**.
- On S7, S8, S9 (P2) and the phone's menu, Tab stays inside the pop-up, and keys 1–4 do nothing. When a screen, S7, S9 or the menu closes, focus returns to the button that opened it. On a phone, that is the gear. After S8, it moves to the next question.
- **Escape** acts as Back, Cancel, Close or Done. During the opening it skips to the guardian. On S8 it does nothing, so no unlock is missed. It also does nothing while a button shows "Working…".
- The browser's Back button closes S4, S5, S6, S12 or the phone's menu instead of leaving the game. On S7 it closes S7 and S6 together, and deletes nothing. On S9 (P2) it closes S9 and S4 together.

## 5. Empty, loading and error states

The website and the database are separate, so each answer takes one short trip over the internet. The next question comes back with the result.

### Empty states

| Screen | When | What the player sees |
|---|---|---|
| S1 | No saved game | The new-player version, with Start |
| S2 | Tree at 0 m | A seedling, "0 m" and "0 of 5" |
| S2 | Every question for this era is completed | No message. Play moves to an open era that still has questions, then to the special cards that are left |
| S2 | Every question of every open era is completed | No message. A new round starts, with the questions shuffled. The same one comes twice in a row only when it is the last one left |
| S2 | All 12 guardians owned | "All 12 guardians found" replaces the progress count |
| S2 | No more eras to open | "All eras open. Keep growing your tree." |
| S4 | Only the first guardian | 1 filled slot, 11 outlines, and "Get 5 right in a row to find your next guardian". After a mistake it counts what is left instead: "Get 7 more right to find your next guardian" |
| S4 | No story pieces (P1) | Four blank pieces and "First piece at 5 m" |
| S5 | Only Era 1 open | Era 1 has its bar, from 0% on. Era 2 is locked, with what opens it |

### Loading states

| Screen | When | What the player sees |
|---|---|---|
| S1 | The site is opening | Title and dark background at once. Start or Continue appears as soon as the backend replies |
| S1 | Start was pressed | "Starting…" on the button, which cannot be pressed twice |
| S2 | An answer was chosen | "Checking…" on that button. No other answer can be pressed |
| S5, S7 | Waiting for the backend | "Working…" on the pressed button |
| S10, S11 | Waiting for the backend (P2) | "Working…" on the pressed button |

After 10 seconds without a reply, the matching error message below appears.

### Error states

| Where | Problem | What the player sees and what the game does |
|---|---|---|
| S1 | The website's files failed to load | "The game did not load. Check your connection." with **Try again**, which reloads the page. If the files are only slow, the message appears after 12 seconds and goes away once they load |
| S1 | The backend cannot be reached | "Rootory cannot be reached right now. Your progress is safe." with **Try again**. Never show Start here, because a returning player might think their game is gone |
| S1 | Start failed | "Your game could not start. Check your connection and try again." Start works again |
| S1 | Too many new players on one network | "Many people are joining from your network. Please try again in a few minutes." |
| S2 | An answer could not be sent | "Your answer could not be sent. Your progress is safe." with **Try again**, which sends the same answer. It counts only once |
| S5, S7 | Switching era or resetting failed | "That did not work. Nothing was changed on this screen. Try again." Never say that progress was deleted until the backend confirms |
| S1, S2 | The browser cannot remember the player, such as in some private windows | "This browser will forget your game when you close it. You can still play." with **Close**. Browsers that delete everything only when closed, such as most private windows, cannot be recognised, so they show no message |
| S2 | The game is open in two tabs | The older tab shows the newest game after its next answer. If both tabs answer the same question, the first answer counts, and both show it. Nothing is counted twice |
| S2 | The game was reset in another tab | S1, as a new player |
| S2 | A question was withdrawn | Nothing. The backend chooses another |
| S4, S8 | The picture could not be made (P1) | "The picture could not be made. Press the button to try again." |
| S3 | The source website is down | The new tab shows that site's error. The game is unaffected |
| S10 | Code could not be created (P2) | "No code was created. Check your connection." with **Try again** |
| S10 | Code expired (P2) | "This code has expired." with **Get a new code** |
| S11 | Code wrong or expired (P2) | "That code is wrong or has expired. Get a new one on your other device." The typed code stays |

## 6. Choices made here, and gaps to fix

### Proposed choices

The PRD and schema do not settle these. Each can be changed.

| # | Choice | Reason |
|---|---|---|
| A1 | Settings, Confirm reset and Unlock are added to the PRD's five screens | Reset and unlock messages are P0 but had no screen |
| A2 | An answer is final on the first press | Faster, and the PRD asks for instant feedback |
| A3 | Questions answered right repeat only in a new round (D43). Repeats still count for the tree and the guardians | The tree can always keep growing |
| A4 | Players can return to earlier open eras | It gives the Eras screen a purpose |
| A5 | Returning players see S1 with Continue | It shows their progress first, at the cost of one press |

### Known limit

**A new round can come before all 12 guardians.** The two open eras and the special cards hold 57 questions. After the last one, a new round starts (A3), so nobody gets stuck.
