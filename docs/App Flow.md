# App Flow: World Tree Chronicles

*Version 1, 31 December 2026. Implements [PRD.md](PRD.md). Data names come from [Backend Schema.md](Backend%20Schema.md).*

**How to use this:** build everything marked P0 first. P1 and P2 parts stay hidden until they are built, with no "coming soon" buttons. The numbers use Demo rules unless Classic is named. "Guardian" is the in-game word for an animal.

## 1. Screens

S1 to S5 match the five screens in PRD section 6. The others are needed by features that the PRD lists without giving them a screen.

| # | Screen | Type | Purpose | Feature | Priority |
|---|---|---|---|---|---|
| S1 | Welcome | Full screen | Start or continue, and reveal the first guardian | F01, F10 | P0 |
| S2 | Game | Full screen | Tree, question, guardian progress, next era's needs | F02, F04–F08 | P0 |
| S3 | Answer | Panel on S2 | Right or wrong, explanation, source | F03 | P0 |
| S4 | Collection | Full screen | 12 guardian slots, plus the story puzzle (P1) | F05, F14 | P0 |
| S5 | Eras | Full screen | Open and locked eras, with requirements | F08, F13 | P0, but first to cut after visual polish |
| S6 | Settings | Full screen | Reset, credits, and later sound, mode and sync | F10, F15–F17 | P0 |
| S7 | Confirm reset | Pop-up on S6 | Prevents deleting progress by accident | F10 | P0 |
| S8 | Unlock | Pop-up on S2 | Announces a guardian, story piece (P1) or era | F05, F08, F14, F15 | P0, animation and sound P1 |
| S9 | Guardian legend | Pop-up on S4 | One guardian's short story | F18 | P2 |
| S10 | Sync notice | Pop-up on S6 or S1 | Privacy notice before any sign-in | F16 | P2 |
| S11 | Add a device | Pop-up on S6 | Shows the one-time code | F16 | P2 |
| S12 | Enter code | Pop-up on S6 or S1 | Links this device to existing progress | F16 | P2 |
| S13 | Confirm cloud delete | Pop-up on S6 | Prevents deleting cloud data by accident | F16 | P2 |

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
    S6 -->|Reset progress| S7["S7 Confirm reset"]
    S7 -->|Cancel| S6
    S7 -->|Delete my progress| S1
```

The Collection, Eras and Settings buttons also work while S3 is showing. **Back** always returns to where the player was, with the same question or answer still there.

### Additions for sync, legends and Classic mode (P2)

```mermaid
flowchart TD
    S4["S4 Collection"] <-->|"Tap a guardian / Close"| S9["S9 Guardian legend"]
    S6["S6 Settings"] -->|Sync my progress| S10["S10 Sync notice"]
    S6 -->|I have a code| S10
    S1["S1 Welcome"] -->|I have a code| S10
    S10 -->|"Accept, turning on sync"| S6
    S10 -->|"Accept, using a code"| S12["S12 Enter code"]
    S12 -->|Code accepted| S2["S2 Game"]
    S6 <-->|"Add a device / Done"| S11["S11 Add a device"]
    S6 -->|"Rules, mode has a save"| S2
    S6 -->|"Rules, no save yet"| S1
    S6 <-->|"Delete my cloud data / Cancel or finished"| S13["S13 Confirm cloud delete"]
```

Cancelling S10 or S12 returns to the screen it was opened from.

## 3. Main journeys

### J1. First question, in under 30 seconds (P0)

1. The player opens the link and sees **S1** with the title, pitch and **Start**.
2. They press **Start**. The game creates a tree at 0 m, picks one random guardian and saves.
3. S1 reveals the guardian: "The Tiger guards your tree."
4. They press **Answer your first question**.
5. **S2** shows the first Era 1 question. No login, tutorial or loading step comes first.

### J2. Answer a question (P0)

1. On **S2**, the player chooses an answer. The choice is final at once; there is no Submit button.
2. The game updates and saves progress, including the question's ID, before showing anything. Refreshing cannot undo a mistake.
3. **S3** opens with the result, explanation and source link.
   - **Right:** the tree grows 1 m and guardian progress goes up by 1.
   - **Wrong:** the right answer is shown. The tree does not shrink, and guardian progress stays, but the target becomes 10.
4. The player presses **Next**.
5. If something unlocked, **S8** announces it. Otherwise S2 shows a new question.

### J3. Open Era 2 with 10 right in a row (P0, the judge's path)

| Right answers | Tree | Guardians | What S8 announces |
|---|---|---|---|
| 0 | 0 m | 1 | |
| 5 | 5 m | 2 | New guardian, then story piece 1 (P1) |
| 10 | 10 m | 3 | New guardian, then story piece 2 (P1), then **Era 2: Classical Empires** |

1. After the 10th right answer, the player reads S3 and presses **Next**.
2. S8 shows each unlock in turn, always ending with the era.
3. They press **Enter Classical Empires**, and S2 shows an Era 2 question.

### J4. Recover from a mistake (P0)

1. The player has 3 of 5 towards a guardian and answers wrongly.
2. S3 says: "Your 3 correct answers still count. This guardian now needs 10."
3. S2 shows **3 of 10**. More mistakes leave this unchanged.
4. After 7 more right answers, the guardian unlocks and the next target is 5 again.
5. If the tree reaches 10 m first, S2 shows what is still missing: "Era 2: 10 of 10 m, 2 of 3 guardians." The era opens with the third guardian.

### J5. Come back later (P0)

1. The player opens the link in the same browser.
2. **S1** shows their tree height and guardian count, with **Continue** instead of Start.
3. They press **Continue** and S2 shows a new question in the era they last played.

### J6. Look around, then return (P0)

1. From S2, the player opens **S4** to see their guardians, or **S5** to see the eras.
2. On S5 they can press **Play this era** on any open era, including an earlier one.
3. **Back** returns to the same question, so leaving is not a way to skip it.

### J7. Start again (P0)

1. From S2 or S1, the player opens **S6** and presses **Reset progress**.
2. **S7** says what will be lost: "Your 12 m tree and 3 guardians will be deleted. This cannot be undone."
3. They press **Delete my progress** and return to S1 as a new player.

### J8. Finish the story and open Era 3 (P1)

1. A story piece unlocks at 5, 10, 15 and 20 m. The fourth completes "The Silk Road", which S4 shows in full.
2. Era 3 opens at 20 m and 5 guardians. Twenty right answers in a row reach both together.
3. After the last era, play continues without an ending. The tree keeps growing, and guardians unlock until all 12 are owned.

### J9. Turn on sync (P2)

1. On S6, the player presses **Sync my progress**, and **S10** shows the privacy notice.
2. They press **Accept and continue**. The game signs in anonymously, calls `start_sync()` and copies the browser save to `game_saves`.
3. S6 shows "Sync is on". Each later answer is saved in the browser first, then in the cloud.

### J10. Continue on a second device (P2)

1. On the first device, the player presses **Add a device** on S6. **S11** shows an 8-character code that lasts 10 minutes.
2. On the second device, they press **I have a code** on S1 or S6, then accept S10.
3. On **S12**, they type the code. If this device has progress, S12 warns that it will be replaced **before** the code is sent.
4. They press **Link this device**. The cloud save loads and S2 opens.

### J11. Delete cloud data (P2)

1. On S6, the player presses **Delete my cloud data**, and **S13** explains that this unlinks every device.
2. They press **Delete cloud data**. S6 shows "Sync is off", and the progress in this browser stays.

## 4. What each screen shows and what every button does

Buttons without a label here (P1, P2) are P0.

### S1 Welcome

**Shows:** title, one-line pitch and World Tree. Returning players also see their height and guardian count.

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Start | No saved game | Creates and saves a new game | Guardian reveal on S1 |
| Answer your first question | After the reveal | Opens the first question | S2 |
| Continue | A saved game exists | Loads the save | S2 |
| Settings (gear) | Always | Opens settings | S6 |
| I have a code (P2) | No saved game | Starts linking this device | S10, then S12 |

### S2 Game

**Shows:** current era, tree and height, the question, guardian progress such as "3 of 5", and the next era's needs such as "7 of 10 m, 2 of 3 guardians".

| Button | What it does | Goes to |
|---|---|---|
| Four answer buttons (Standard) | Locks in the answer | S3 |
| Yes / No (Same time?) | Locks in the answer | S3 |
| Rumour / Real (Rumour or real?) | Locks in the answer | S3 |
| Collection | Opens the collection | S4 |
| Eras | Opens the era list | S5 |
| Settings (gear) | Opens settings | S6 |
| Mute (P1) | Turns sound on or off and remembers it | Stays on S2 |

### S3 Answer

**Shows:** a tick and "Correct", or a cross and "Not quite", so colour is never the only signal. Below it are the right answer, the explanation, the source link and what changed. The question stays visible, and its answer buttons no longer work.

| Button | What it does | Goes to |
|---|---|---|
| Source link | Opens the source in a new tab | Stays on S3 |
| Next | Moves on | S8 if something unlocked, otherwise S2 with a new question |

### S4 Collection

**Shows:** 12 slots in zodiac order and "3 of 12 guardians". Owned slots show the picture and name. Locked slots show an outline and "Locked".

| Button | What it does | Goes to |
|---|---|---|
| Back | Closes the collection | S2 or S3, as the player left it |
| Unlocked story piece (P1) | Shows that piece's text below the picture | Stays on S4 |
| Owned guardian (P2) | Opens its legend | S9 |

Locked slots are not buttons. Before F18 is built, owned guardians are not buttons either.

### S5 Eras

**Shows:** each era's name, regions and state. Locked eras list both requirements with current progress. Era 3 appears only once F13 is built.

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Play this era | On open eras | Switches era. Pressing it for the current era just closes S5 | S2 |
| Back | Always | Closes the list | S2 or S3, as the player left it |

Switching eras gives a new question from that era. If S3 or an unlock was waiting, the unlock is shown first.

**If S5 is cut for time:** remove the Eras button. S2 already shows the next era's needs, and S8 moves the player into each new era. Only returning to an earlier era is lost.

### S6 Settings

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Reset progress | Always; disabled with no saved game | Asks for confirmation | S7 |
| Credits and sources | Always | Opens the README's credits in a new tab | Stays on S6 |
| Back | Always | Closes settings | The screen it was opened from |
| Sound on / off (P1) | Always | Same setting as Mute on S2 | Stays on S6 |
| Rules: Demo / Classic (P2) | Always | Switches to that mode's own save. Neither save is lost | S2, or S1 if that mode has no save |
| Sync my progress (P2) | Sync is off | Starts turning on sync | S10 |
| I have a code (P2) | Sync is off | Starts linking this device | S10, then S12 |
| Add a device (P2) | Sync is on | Creates a code | S11 |
| Delete my cloud data (P2) | Sync is on | Asks for confirmation | S13 |

### S7 Confirm reset

| Button | What it does | Goes to |
|---|---|---|
| Cancel (selected first) | Changes nothing | S6 |
| Delete my progress | Deletes the browser save for the current mode, and its cloud save if sync is on. Keeps the sound setting | S1, as a new player |

### S8 Unlock

**Shows:** one unlock at a time, in this order: guardian, story piece (P1), era.

| Button | When it appears | What it does | Goes to |
|---|---|---|---|
| Continue | Guardian or story piece | Shows the next unlock, if any | S8 again, or S2 |
| Enter [era name] | New era | Makes it the current era | S2 with a question from that era |

Progress is saved before S8 appears, so refreshing here loses only the announcement.

### S9 to S13 (P2)

| Screen | Button | What it does | Goes to |
|---|---|---|---|
| S9 Guardian legend | Close | Closes the story | S4 |
| S10 Sync notice | Accept and continue | Signs in anonymously. When turning on sync, also calls `start_sync()` and uploads the save | S6, or S12 when using a code |
| S10 Sync notice | Not now | Signs in to nothing and sends nothing | S6 or S1 |
| S11 Add a device | Copy code | Copies the code and shows "Copied" | Stays on S11 |
| S11 Add a device | Get a new code | Replaces the old code, which stops working | Stays on S11 |
| S11 Add a device | Done | Closes the pop-up. The code works until it expires | S6 |
| S12 Enter code | Link this device | Calls `redeem_link_code()`, then loads the cloud save | S2 |
| S12 Enter code | Cancel | Changes nothing in this browser's progress | S6 or S1 |
| S13 Confirm cloud delete | Cancel (selected first) | Changes nothing | S6 |
| S13 Confirm cloud delete | Delete cloud data | Calls `delete_my_data()`, clears the browser save's `id` and `revision`, and turns sync off | S6 |

S10 must say what is stored, that unused cloud progress is deleted after 12 months (proposed in the schema), and that progress cannot be recovered if every linked browser is cleared.

### Keyboard and browser controls

- **Tab** and **Enter** reach every button. Keys **1–4** choose an answer.
- When S3 opens, focus moves to the result, so a screen reader reads it. **Next** is the following stop after the source link.
- **Escape** acts as Back, Cancel, Not now, Close or Done. On S8 it does nothing, so no unlock is missed.
- The browser's Back button closes S4, S5 or S6 instead of leaving the game.

## 5. Empty, loading and error states

Question text ships inside the game, so P0 has almost no loading during play.

### Empty states

| Screen | When | What the player sees |
|---|---|---|
| S1 | No saved game | The new-player version, with Start |
| S2 | Tree at 0 m | A seedling, "0 m" and "0 of 5" |
| S2 | Every question for this era has been seen | No message. That era's questions are shuffled and used again, and never the same one twice in a row |
| S2 | All 12 guardians owned | "All 12 guardians found" replaces the progress count |
| S2 | No more eras to open | "All eras open. Keep growing your tree." |
| S4 | Only the first guardian | 1 filled slot, 11 outlines, and "Get 5 right in a row to find your next guardian" |
| S4 | No story pieces (P1) | Four blank pieces and "First piece at 5 m" |
| S5 | Only Era 1 open | Era 2 locked, with progress towards both requirements |

### Loading states

| Screen | When | What the player sees |
|---|---|---|
| S1 | The site is opening | Title and dark background at once. Start works as soon as the game is ready |
| S2, S4, S8 | A picture is still loading | The guardian's emoji and name. Buttons never wait for pictures |
| S10, S11, S12, S13 | Waiting for the database (P2) | The pressed button shows "Working…" and cannot be pressed twice. After 10 seconds, the error message appears |
| S2 | Saving to the cloud (P2) | Nothing. Saving happens in the background and never delays a question |

### Error states

| Where | Problem | What the player sees and what the game does |
|---|---|---|
| S1 | Game or questions failed to load | "The game did not load. Check your connection." with **Try again**, which reloads the page |
| S1 | Saved game is damaged | "Your saved game could not be read, so you are starting fresh." with Start |
| S1, S2 | The browser cannot save, such as in some private windows | "Progress cannot be saved in this browser. You can still play." The message can be closed |
| S2 | One question is damaged | Nothing. The game skips it and shows another |
| S2, S4, S8 | A picture is missing | Its emoji and name stay in place |
| S3 | The source website is down | The new tab shows that site's error. The game and explanation are unaffected |
| S2 | The game is open in two tabs | The older tab reloads the latest save before its next question, so it does not overwrite progress |
| S10 | Sign-in or upload failed (P2) | "Sync could not be turned on. Your progress is still safe in this browser." with **Try again** |
| S11 | Code could not be created (P2) | "No code was created. Check your connection." with **Try again** |
| S11 | Code expired (P2) | "This code has expired." with **Get a new code** |
| S12 | Code wrong or expired (P2) | "That code is wrong or has expired. Get a new one on your other device." The typed code stays |
| S12 | No connection (P2) | "This device could not be linked. Check your connection." Browser progress is unchanged |
| S13 | Delete failed (P2) | "Your cloud data was not deleted. Try again." Never say it was deleted until the database confirms |
| S2 | Cloud save failed (P2) | No interruption. S6 shows "Last synced" with the time, and the game retries after the next answer |
| S2 | Another device saved first (P2) | The game applies the schema's "When two devices disagree" table, then says "Progress updated from your other device" if it changed |
| S7 | Reset while offline with sync on (P2) | Reset works at once. The cloud save is deleted on reconnecting |

## 6. Choices made here, and gaps to fix

### Proposed choices

The PRD and schema do not settle these. Each can be changed.

| # | Choice | Reason |
|---|---|---|
| A1 | Settings, Confirm reset and Unlock are added to the PRD's five screens | Reset and unlock messages are P0 but had no screen |
| A2 | An answer is final on the first press | Faster, and the PRD asks for instant feedback |
| A3 | Questions repeat once an era runs out, and repeats still count | See the first gap below |
| A4 | Players can return to earlier open eras | It gives the Eras screen a purpose. The current era is kept in the browser only, like the mute setting, so the database needs no change |
| A5 | Returning players see S1 with Continue | It shows their progress first, at the cost of one press |

### Gaps in the other documents

1. **Fifteen questions per era may not be enough (P0).** A player who makes a mistake towards both the second and third guardians needs 20 right answers to open Era 2. With one card in four being special, that uses about 15 standard questions, before counting any they got wrong. A3 stops them getting stuck. When an era runs out, remove its IDs from `seen_question_ids`.
2. **Deleting cloud data could wipe progress on a linked device (P2).** The schema says the browser save stays, but its "No save, but this device had synced one" rule would start a new game on the other device. Before using that rule, check that the device's sign-in still exists. If it does not, turn sync off and keep the browser save.
