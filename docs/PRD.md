# PRD: World Tree Chronicles

*Working title. Version 1, 31 December 2026. Owner: tan.*
*Submission deadline: 1 January 2027, 12:45 PM Malaysia time (GMT+8).*

## 1. Summary

World Tree Chronicles is a browser quiz game about global history for university students and curious adults. Each player starts with a World Tree and one random Chinese zodiac animal. Correct answers grow the tree, unlock more animals and open new eras. Every answer comes with an explanation of one or two sentences.

Its signature idea is **surprising timelines**: showing that people who seem to belong to different ages were alive at the same time. For example, the Qianlong Emperor and George Washington both died in 1799.

The game is being built by one person in about 8 hours for the [Evenson hackathon](https://evensonarisnord.devpost.com/).

## 2. Decisions log

All decisions were made on 31 December 2026. "tan" means tan chose it. "Proposed" means it was added while writing this document and can still be changed.

| # | Decision | Reason | Source |
|---|---|---|---|
| D01 | The main users are university students and curious adults | Clear audience, and no features for children | tan |
| D02 | The focus is global history, connecting Asia and the West | History is usually taught one region at a time | tan |
| D03 | Use fun facts and "same time?" comparisons | History feels boring, so people give up | tan |
| D04 | Rumours appear only as "Rumour or real?" cards that reveal the truth | Keeps the fun without teaching false facts | tan |
| D05 | Use the faster Demo rules; keep the original rules as a later option | In the original rules, the second era takes 150 correct answers | tan |
| D06 | Tree growth, animal collection and explanations come first | These are the three must-haves | tan |
| D07 | Save progress in the browser; add accounts only if time allows | Fastest and most reliable to build | tan |
| D08 | Build a website for phones and laptops, in English only | One version that opens from a link | tan |
| D09 | Stop adding features at 9:00 AM on 1 January, unless tan asks for one | Leaves time for fixes, the video and submission | tan |
| D10 | Collect no real names or emails, treat religious figures respectfully, and use only original or licensed art | Safety and privacy | tan |
| D11 | Find questions online from free sources | More than enough questions, each with a source | tan |
| D12 | Collect and check questions before release, instead of searching while someone plays | The game stays fast, and no unchecked fact reaches a player | Proposed |
| D13 | Two eras are P0, and the third era and story puzzle are P1 | A judge must see an era open, but the must-haves come first | Proposed |

## 3. Problem and target users

**Problem.** History is often taught one region at a time, as dates to memorise. People rarely learn what was happening in China while Rome was rising. It can also feel dull, so they give up.

**Main users:** university students and curious adults who want to learn something surprising in 5 to 10 minutes.

**Also important:** a hackathon judge, who needs to understand the game within about two minutes and without logging in.

**The game succeeds if:**

1. A new player answers their first question within 30 seconds of opening the site.
2. A player who answers 10 questions correctly in a row opens the second era.
3. Every question teaches something, whether the answer was right or wrong.
4. Every era includes both Asian and Western history.

## 4. Core loop

1. Start with a tree at 0 m and one random animal out of 12.
2. Answer a question.
3. See whether it was right, with a short explanation and a source link.
4. Watch the tree and animal progress update.
5. Open the next era and continue.

### Question types

| Type | Example |
|---|---|
| Standard | Four options about one event, person or place |
| Same time? | "Could Tang Xianzu and Shakespeare have met?" They were alive at the same time, and both died in 1616 |
| Rumour or real? | "Empress Dowager Cixi drank Coca-Cola." Almost certainly a rumour: she died in 1908, and Coke [reached mainland China in 1927](https://www.thatsmags.com/china/post/10648/china-chronicles-bite-the-wax-tadpole-chinas-weird-history-with-coke-1) |

All three types count equally towards progress. About one question in four is a "Same time?" or "Rumour or real?" card. These cards can appear in any era.

### Rules

| Rule | Demo (used for the hackathon) | Classic (original design, later) |
|---|---|---|
| Tree growth | 1 m per correct answer | 1 m per 3 correct answers |
| Story puzzle piece | every 5 m | every 10 m |
| Era 2 opens at | 10 m and 3 animals | 50 m and 9 animals |
| Era 3 opens at | 20 m and 5 animals | 100 m and 9 animals |

**Animals, in both modes:**

- Five correct answers in a row unlock a random animal the player does not own.
- After a mistake, that animal needs 10 correct answers in total instead. Correct answers from before the mistake still count, and more mistakes do not raise the target.
- Each unlock resets the target to five. Progress stops once all 12 animals are owned.

A wrong answer never shrinks the tree. An era opens only when both its height and its animal requirement are met.

## 5. Feature list

**P0** must be finished to submit. **P1** should be added if P0 works. **P2** is only for spare time or after the hackathon.

| ID | Feature | Priority | Done when |
|---|---|---|---|
| F01 | Start a game | P0 | The player gets a tree at 0 m and one random animal |
| F02 | Standard questions | P0 | Four options, one correct, and instant feedback |
| F03 | Explanations | P0 | Every answer shows one or two sentences and a source link |
| F04 | Tree growth | P0 | The tree visibly grows and shows its height |
| F05 | Animal collection | P0 | Animals unlock by the rules in section 4 and appear in the collection |
| F06 | "Same time?" cards | P0 | At least 6 checked cards appear during play |
| F07 | "Rumour or real?" cards | P0 | At least 4 checked cards, each revealing the truth and its source |
| F08 | Two eras | P0 | Era 2 opens at 10 m and 3 animals |
| F09 | Checked question bank | P0 | At least 15 standard questions per era, each checked against a source |
| F10 | Save and reset | P0 | Progress survives a refresh and can be cleared |
| F11 | Works on phone and laptop | P0 | Playable on both from a public link, without logging in |
| F12 | Question collector | P1 | A script gathers draft questions and facts from the free sources in section 7 |
| F13 | Third era | P1 | Era 3 opens at 20 m and 5 animals, with 15 checked questions |
| F14 | Story puzzle, "The Silk Road" | P1 | Four pieces, one every 5 m, each revealing part of a picture and a short text |
| F15 | Unlock animation and sound | P1 | Plays on unlock, with a mute button |
| F16 | Accounts and synced progress | P2 | A player can continue on another device |
| F17 | Classic mode | P2 | The player can switch to the original rules |
| F18 | Animal legends | P2 | Each animal has a short story |

### Eras

| Era | Asia | The West and its neighbours |
|---|---|---|
| 1. First Civilizations | Shang China, Indus Valley, Mesopotamia | Egypt, Minoan Crete |
| 2. Classical Empires | Qin and Han China, Maurya India, Persia | Greece, Rome |
| 3. Connected Worlds (P1) | Tang and Song China, Mongol Empire, Abbasid Baghdad | Byzantium, Vikings, medieval Europe |

### Starting facts for the special cards

| Fact | Status |
|---|---|
| Qianlong (1711–1799) and George Washington (1732–1799) died in the same year | Widely documented; add a source link |
| Tang Xianzu (1550–1616) and Shakespeare (1564–1616) died in the same year | [Checked](https://en.wikipedia.org/wiki/Tang_Xianzu) |
| Confucius (551–479 BC) and the Buddha may have been alive at the same time | Use "may": the Buddha's dates are [estimates](https://www.worldhistory.org/article/493/the-dates-of-the-buddha/) |
| Confucius and Socrates lived at the same time | **False.** Socrates was born about 10 years after Confucius died. Works well as a trick question |
| Cixi drank Coca-Cola | **Almost certainly false.** Use only as a rumour card |

## 6. Screens

1. **Welcome:** title, one-line pitch, Start button and the first animal reveal.
2. **Game:** the tree and its height, the question, animal progress, and what the next era needs.
3. **Answer:** right or wrong, the explanation, the source link and a Next button. This appears on the Game screen.
4. **Collection:** 12 animal slots, plus the story puzzle if F14 is built.
5. **Eras:** each era shown as locked or open, with its requirements.

**Look:** dark background with glowing gold lines, and animals shown as mythic guardians. Start with simple shapes or emoji, and improve them only if time allows.

## 7. Data and privacy

### What is stored

- Progress is saved only in the player's own browser: animals, correct answers, open eras and questions seen.
- The game asks for no name, email, age or location, and includes no ads or tracking.
- The hosting company may keep normal technical logs, such as IP addresses.
- Players can delete their progress with the Reset button.
- **If accounts (F16) are added:** use anonymous sign-in so that no email is collected, and add a short privacy notice first.

### Free sources for questions

| Source | Use it for | Cost and access | Licence |
|---|---|---|---|
| [Open Trivia Database](https://opentdb.com/api_config.php) | Ready-made questions. It listed [411 in its History category](https://opentdb.com/api_count.php?category=23) when checked | Free, no key. Up to 50 questions per request, one request every 5 seconds | CC BY-SA 4.0: credit it and share adapted questions under the same licence |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access) | Birth and death dates, to find people who lived at the same time | Free | CC0: free to reuse |
| [Wikipedia](https://www.mediawiki.org/wiki/Wikimedia_APIs/Content_reuse) | Background for explanations, and links to original sources | Free | CC BY-SA 4.0: credit it, or write the text in your own words |
| [The Met Collection](https://metmuseum.github.io/) | Pictures of historical objects | Free | Use images marked open access (CC0) |

### How a question gets into the game

1. The collector script (F12), or tan by hand, gathers a draft from a source above.
2. The draft gets an era, a region, a short explanation and a source link. Open Trivia Database gives no explanations, so these must be added.
3. A person opens the source and confirms the answer.
4. Only checked questions are saved in the game's question file.

## 8. Quality requirements

- **Accuracy:** every question has a source that a person has checked. Uncertain dates say "about" or "may".
- **Speed:** the first question can be answered within 30 seconds of opening the link.
- **Reliability:** if saved progress is damaged, a new game starts instead of an error. The game does not depend on any outside service during play.
- **Accessibility:** works by keyboard, has readable contrast, and shows right and wrong with text or icons as well as colour.
- **Respect:** no jokes at the expense of religious figures, cultures or victims of history.
- **Rules tested:** automatic tests cover the animal, tree and era rules, including 10 correct answers in a row opening Era 2.
- **Credits:** the README lists every source, licence and AI tool used.

## 9. Out of scope

- Multiplayer and leaderboards
- Payments
- Phone apps from an app store
- AI-written questions while someone is playing
- Live web searches while someone is playing
- Languages other than English
- Features aimed at children under 13

## 10. Risks and open questions

### Risks

| Risk | Response |
|---|---|
| Not enough time for one person | Finish P0 first. Cut in this order: visual polish, the Eras screen, then questions down to 12 per era |
| A late feature breaks the game | After 9:00 AM, add something only if tan asks and a working version is already online |
| Wrong or misleading facts | Follow the four steps in section 7 |
| Checking questions takes too long | Check the special cards and Era 1 first, because every player sees them |
| Copyright problems | Use only the licences in section 7, or original work |

### Plan for the last hours (GMT+8, 1 January)

| Time | Work |
|---|---|
| 9:00 AM | Stop adding features |
| 9:00–11:00 AM | Fix bugs, finish the README and record the video |
| 11:00–11:30 AM | Submit on Devpost |
| 11:30 AM–12:45 PM | Spare time for problems |

### Open questions

1. **Does the hackathon require a database?** Its page is tagged "Databases" and "Communication" but does not say what that means. If it is required, accounts (F16) move up to P0.
2. **What does the submission form ask for?** Check early whether it needs a video or a code link.
3. **Is tan eligible?** Entrants must be above the legal age of majority where they live.
4. **What is the final name?** "World Tree Chronicles" is a working title, and the repository is called AbandonED.
