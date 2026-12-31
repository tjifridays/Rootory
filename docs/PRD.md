# PRD: Rootory

*Version 2, 31 December 2026. Owner: tan.*
*Submission deadline: 1 January 2027, 12:45 PM Malaysia time (GMT+8).*

## 1. Summary

Rootory is a browser quiz game about global history for university students and curious adults. Each player starts with a World Tree and one random Chinese zodiac animal. Correct answers grow the tree, unlock more animals and open new eras. Every answer comes with an explanation of one or two sentences.

Its signature idea is **surprising timelines**: showing that people who seem to belong to different ages were alive at the same time. For example, the Qianlong Emperor and George Washington both died in 1799.

The questions, rules and progress live in an online database, so every part of the website is linked to a backend and nothing about the game is hardcoded.

The game is being built by one person in about 8 hours, with AI writing the code, for the [Evenson hackathon](https://evensonarisnord.devpost.com/).

## 2. Decisions log

All decisions were made on 31 December 2026, unless the row gives another date. "tan" means tan chose it. "Proposed" means it was added while writing this document and can still be changed.

| # | Decision | Reason | Source |
|---|---|---|---|
| D01 | The main users are university students and curious adults | Clear audience, and no features for children | tan |
| D02 | The focus is global history, connecting Asia and the West | History is usually taught one region at a time | tan |
| D03 | Use fun facts and "same time?" comparisons | History feels boring, so people give up | tan |
| D04 | Rumours appear only as "Rumour or real?" cards that reveal the truth | Keeps the fun without teaching false facts | tan |
| D05 | Use the faster Demo rules; keep the original rules as a later option | In the original rules, the second era takes 150 correct answers | tan |
| D06 | Tree growth, animal collection and explanations come first | These are the three must-haves | tan |
| D07 | ~~Save progress in the browser; add accounts only if time allows~~ | Replaced by D19 | tan |
| D08 | Build a website for phones and laptops, in English only | One version that opens from a link | tan |
| D09 | Stop adding features at 9:00 AM on 1 January, unless tan asks for one | Leaves time for fixes, the video and submission | tan |
| D10 | Collect no real names or emails, treat religious figures respectfully, and use only original or licensed art | Safety and privacy | tan |
| D11 | Find questions online from free sources | More than enough questions, each with a source | tan |
| D12 | Collect and check questions before they enter the database, instead of searching while someone plays | The game stays fast, and no unchecked fact reaches a player | Proposed |
| D13 | Two eras are P0, and the third era and story puzzle are P1 | A judge must see an era open, but the must-haves come first | Proposed |
| D14 | The game is called Rootory | Root + history, matching the World Tree. The GitHub repository and the folder on tan's laptop take the same name | tan |
| D15 | Claude finds the questions and checks each one against its source | tan does not want to check them by hand | tan |
| D16 | Open Trivia Database questions may be adapted, with credit | They are free to reuse under CC BY-SA 4.0 | tan |
| D17 | Host the game on Vercel's free Hobby plan | tan's choice. It replaces GitHub Pages, and still updates when tan pushes to GitHub | tan |
| D18 | ~~No database for the hackathon version~~ | Replaced by D19 | tan |
| D19 | Link every part of the frontend to a backend, with no hardcoding. Questions, answers, eras, animals, rules and progress come from the database | tan's choice | tan |
| D20 | Use Supabase's free plan in Singapore, with an anonymous sign-in and no login screen. The rules run inside the database | No server to run, and F11 and D10 still hold | tan approved the project; the rest is proposed |
| D21 | The game needs the internet, and shows a clear message if the backend cannot be reached | A built-in copy of the questions would be hardcoding | Proposed |
| D22 | When one thing changes, every related document, prompt and test is updated without tan asking | tan's standing rule, in `CLAUDE.md` | tan |
| D23 | Every platform and tool the game uses must be free of charge. Use free plans only, and add no payment card | tan's rule. GitHub, Vercel Hobby and Supabase Free already meet it | tan |
| D24 | The look is 剪纸 (Chinese paper-cut): gold shapes on an ocean blue-green world map, with a drawing for each of the 12 guardians. The wireframes in `design/` are the source of truth for the frontend | tan approved the wireframes, and chose **Delete my progress** above **Cancel** on S7 | tan |
| D25 | From 30 m the view climbs with the treetop and the ground is out of sight. A gold fruit grows at 50 m and another at 100 m (F19), built after the must-haves. S2 also gets a laptop layout | tan's choice. D30 replaces the fruit heights, and D33 replaces the laptop's tree | tan |
| D26 | Add a **Share my tree** button (F20) only if there is enough time, after prompts 6A and 6B. It copies a short message and the game's link | tan's choice. It lets players talk about the game with friends, which fits the hackathon's "Communication" tag | tan |
| D27 | The story puzzle (F14) joins the "only if there is time" list, right after Share my tree (F20) | tan's choice. The first piece appears after 5 right answers, so judges can see it quickly | tan |
| D28 | The story runs from east to west: Zhang Qian, the Mogao Caves, the Sogdians, and silk in Rome. The heading on S4 is "Story puzzle", and every title and text comes from the database. F14 was built on 1 January 2027, before Phase 6 was approved | The four parts join into one picture of the road from China to Rome. tan chose to start early | tan chose to start; the rest is proposed |
| D29 | Sound (F15) is on for a new player. The choice stays on the device as `rootory.sound`, and Reset keeps it. F15 was built on 1 January 2027, before Phase 6 was approved | It plays only when something unlocks, and Mute is always in sight on S2. It is a choice for the device, not part of the game | Proposed |
| D30 | Fruits (F19) grow much sooner: every 10 m up to 50 m, then every 20 m, then every 30 m, and so on without end. Enough fruits unlock a new look for every guardian: Jade at 3, Cinnabar at 5, Porcelain at 7. Fruits are never used up. Built on 1 January 2027, before Phase 6 was approved | tan's choice. A judge sees a fruit at 10 m, not 50 m. A look is a new colour of the same drawing | tan chose the heights and the looks |
| D31 | S8 announces a fruit before a new era. The chosen look stays on the device as `rootory.look`, and Reset puts it back to gold | At 10 m both come together, and "Enter Classical Empires" should lead straight to the question | Proposed |
| D32 | Each guardian gets a short legend, after a video that tan chose. Tapping an owned guardian zooms its card in and turns it over to show the story (F18). When a new guardian arrives, the player can choose **Share with friends**, which copies a message like F20 does. Decided on 1 January 2027, and built before the entry was submitted because tan asked for it | The legends are about helping others, not winning a race. A large card is easy to read | tan's choice. The written stories, and copying instead of social media buttons, are proposed |
| D33 | On a laptop, S2 to S5 show the same wide tree as the opening page, standing on the hills at every height, with the height written above it. A phone keeps the tall tree and its ruler. The wide tree shows its fruits on every screen. Decided on 1 January 2027 | tan's choice. The laptop has room for the whole tree | tan |
| D34 | A short opening (F21) links the guardian legends to the World Tree, then to history and the game. It plays once after **Start**, lasts about 12 seconds and can be skipped. The four lines are fixed wording in the code, like the pitch, and name no animal. Decided on 1 January 2027 | The legends bring light, seeds, rain and spring, which are what a tree needs. After Start, the guardians come from the backend and nothing new is stored. The 30-second goal in section 3 is kept by skipping: a player who watches it all may take a little longer | tan asked for it; the script and the details are proposed |
| D35 | The Welcome screen has a new look (F01). The title and the button are in the middle on every screen size, with the globe and the buildings behind them. A dark tree stands behind the words: always the same drawing, which never follows the player's height and shows no fruits. The guardians stand on the front hill, one on each side of the trunk. The slogan, under the title, is "Grow a World Tree through the stories of humanity". Decided on 1 January 2027 | tan's choice. The title is the first thing a visitor reads, and the height is still written there | tan |
| D36 | The player chooses which two guardians are on display (F22). At first they are the two most recently unlocked, with the newest on the right. Tapping an owned guardian in the Collection shows its story and two buttons, **Left** and **Right**. The pair is the same on every screen. When a new guardian arrives, only the one on the right changes, to the new one. The choice stays on the device as `rootory.pair`, and Reset clears it. Decided on 1 January 2027 | tan's choice. Players can show their favourites and still see each new guardian. Like the look (D31), it is a choice for the device, so the database does not change | tan chose the rules; how it is saved is proposed |
| D37 | On a phone, S2 and S3 show the tree at the top, and the question and answers below it use the full width. The tree is the same wide one as on a laptop, with its height beside it, so the tall tree and its ruler are gone. The gear opens a menu with Collection, Eras and Settings. This replaces the phone half of D25 and D33. Decided on 1 January 2027 | tan found the phone layout cramped: the tree took a third of the width, and pages were taller than the screen | tan |
| D38 | The Jade look is taken out. Three looks in traditional Chinese colours join Cinnabar and Porcelain: Lotus pink, Peacock blue and Imperial purple. This replaces the looks in D30. A player who wore Jade is back in gold until they choose again. Decided on 1 January 2027 | tan did not want jade. From the third fruit to the seventh, at 30 to 90 m, each fruit brings one new look | tan chose the colours; the fruit numbers are proposed |
| D39 | S2 and S3 show the game's name, Rootory, at the top left, with the era below it. On a laptop, S4 and S5 show it too, above the tree. The name is also the home button: it opens S1, keeps all progress, and **Continue** goes back to the same question or answer. Decided on 1 January 2027 | tan asked for the name on the answering page. Screenshots of the game then always carry its name | tan asked for the name and the home button; the place, and returning to the same question, are proposed |
| D40 | Sharing gives a PNG picture, not a message and a link. There are three: the tree with all 12 guardians (S4), a new guardian and a new fruit (S8). A phone opens its share menu, and a computer saves the file. The picture then also shows on the page, so that it reaches the player if the phone or an app cannot take a file. This replaces the copied message in D26 and D32. Decided on 1 January 2027 | tan's choice. A picture shows the tree and the animals. It carries the game's name but no address, as tan asked | tan chose the pictures; saving on a computer is proposed |
| D41 | The tree stays gold and gets a black edge. Its fruits take the colour of the guardians: the look that the player chose (F19), on every screen and in the shared pictures. In the gold look the fruits are gold too. Decided on 1 January 2027 | tan's choice, after a preview with a coloured tree and gold fruits | tan |
| D42 | The game has background music and a sound for every button (F23). The music is one original track for everyone, "Silk Road by Moonlight". Start, Continue and Next sound like a jade chime, the answers like a wood tap, and every other button like paper being cut. The music starts at the first press. Mute and the Sound switch cover everything, and it pauses while the player is in another tab or app. Decided on 1 January 2027 | tan's choice, after listening to samples. The song tan first wanted, from a TV clip, has no known title or permission, so an original piece takes its place. Everything is made in code, so there are no sound files and the security rule stays as it is | tan chose the track, the sounds, and one track for everyone; starting and pausing are proposed |
| D43 | Eras open by questions, not by the tree. Completing 40% of an era's own questions opens the next era (F08). A question is completed once it is answered right. It then waits until every question of the open eras and every special card is completed, and only then a new round starts. A wrong one comes back at random until it is right. The Eras screen shows an era's progress bar only from 40%, and the bar moves only at 40, 70, 95 and 100%. Tree height still brings fruits and story pieces, and guardians still come from right answers. This replaces the height and guardian needs of eras, in Demo and Classic. Decided on 1 January 2027 | tan's choice. Players see every question, and learn the ones they missed | tan chose the rules. Proposed: special cards do not count towards an era, a finished era hands over to an open one with questions left, and eras that were already open stay open |
| D44 | An era's progress bar still appears at 40%, and then moves with every completed question. This replaces the four steps of D43. Decided on 1 January 2027 | tan tested the game, and a bar that stood still at 40% looked broken | tan |
| D45 | The bar on the Eras screen shows from 0% on and moves with every completed question. The steps 40, 70, 95 and 100% belong to the question page: the answer that reaches one shows a small note with the era's bar for 6 seconds (S3). This replaces the bar rules of D43 and D44. Decided on 1 January 2027 | tan explained that the four steps were meant for the question page | tan chose the rule. Proposed: showing the bar from 0%, and a note that needs no press |
| D46 | Sharing copies the picture before it asks where to send it, and a computer also saves it. On a phone the picture on the page can then be pressed and held, to share or save it. Inside another app, or after a share menu that dropped the picture, the menu does not open again. The security rule now also allows pictures that the page itself makes (`blob:`), and still none from other websites. This adds to D40. Decided on 1 January 2027 | tan's choice, after trying it on an Android phone. A video showed that the share menu there took only the title, so WhatsApp got an empty message, and its copy button then emptied the clipboard | tan asked for the copy. The rest is proposed |
| D47 | A short tutorial, **How to play** (F24, S12), sits just above Settings in the phone's menu, and beside Eras on a laptop. Decided on 1 January 2027 | tan's choice. New players and judges learn the rules in a few seconds | tan. The four steps are proposed |
| D48 | Three improvements wait until after the hackathon, in this order: the third era (F13), a second story puzzle (F25) and an optional login (F26). F13 moves from P1 to P2, which changes D13. Decided on 1 January 2027 | The game is tested and the entry is due today. New features now could break it, and would make the screenshots and video out of date | tan, on Claude's suggestion |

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
| Rumour or real? | "Marie Antoinette said 'Let them eat cake.'" A rumour: Rousseau wrote the line when she was about nine, and it was [first linked to her in 1843](https://en.wikipedia.org/wiki/List_of_common_misconceptions_about_history) |

All three types count equally towards progress. About one question in four is a "Same time?" or "Rumour or real?" card. These cards can appear in any era.

### Rules

| Rule | Demo (used for the hackathon) | Classic (original design, later) |
|---|---|---|
| Tree growth | 1 m per correct answer | 1 m per 3 correct answers |
| Story puzzle piece | every 5 m | every 10 m |
| Era 2 opens at | 40% of Era 1's questions completed: 8 of 20 | The same |
| Era 3 opens at | 40% of Era 2's questions completed: 9 of 21 | The same |
| The question page announces an era's progress at | 40, 70, 95 and 100% | The same |
| Tree fruits grow at (F19) | Every 10 m up to 50 m, then every 20 m up to 100 m, then every 30 m, and 10 m more for each further 50 m: 10, 20, 30, 40, 50, 70, 90, 110, 140, 170, 210, 260 m… | The same (proposed) |
| Guardian looks (F19) | Lotus pink at 3 fruits, Peacock blue at 4, Cinnabar at 5, Imperial purple at 6, Porcelain at 7 | The same (proposed) |

**Animals, in both modes:**

- Five correct answers in a row unlock a random animal the player does not own.
- After a mistake, that animal needs 10 correct answers in total instead. Correct answers from before the mistake still count, and more mistakes do not raise the target.
- Each unlock resets the target to five. Progress stops once all 12 animals are owned.

A wrong answer never shrinks the tree.

**Questions and eras (D43), in both modes:**

- A question is completed once it is answered right. It does not come back until every question of the open eras and every special card is completed. Then a new round starts.
- A question answered wrong comes back at random until it is answered right.
- Only an era's own questions count towards its progress. Special cards belong to no era.
- When an era has no questions left, play moves to an open era that still has some. A player can also choose a finished era on the Eras screen and play it again.
- Tree height and guardians play no part in opening an era.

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
| F08 | Two eras | P0 | Era 2 opens when 40% of Era 1's questions are completed, whatever the tree's height. No question answered right repeats before the rest are done |
| F09 | Checked question bank | P0 | At least 15 standard questions per era, each checked against a source |
| F10 | Save and reset | P0 | Progress is saved in the database, survives a refresh and can be cleared |
| F11 | Works on phone and laptop | P0 | Playable on both from a public link, without logging in |
| F12 | Question collector | P1 | A script gathers draft questions and facts from the free sources in section 7 |
| F13 | Third era | P2 | Era 3 opens when 40% of Era 2's questions are completed, with 15 checked questions |
| F14 | Story puzzle, "The Silk Road" | P1 | Four pieces, one every 5 m, each revealing part of a picture, a short text and its source |
| F15 | Unlock animation and sound | P1 | Plays on unlock, with a mute button that is remembered. No movement for players who ask for reduced motion |
| F16 | Second device | P2 | A one-time code moves a player's progress to another device |
| F17 | Classic mode | P2 | The player can switch to the original rules |
| F18 | Animal legends | P2 | Each animal has a short story with a source. Tapping an owned guardian zooms in its card, with the story on the back. A new guardian can be shared with friends as a picture |
| F19 | Tree fruits and guardian looks | P1 | Gold fruits grow on the tree at the heights in section 4, each with a pop-up. With enough fruits, the player chooses a new look for all guardians in the Collection |
| F20 | Share my tree | P1 | One button shares a PNG picture with the tree, its height and the 12 guardians. A new fruit has its own picture |
| F21 | Opening animation | P1 | After Start, four short scenes link the legends, the World Tree, history and the game in about 12 seconds. It can be skipped at once, and is still for players who ask for reduced motion |
| F22 | Choose two guardians | P1 | In the Collection, the player puts an owned guardian on the left or on the right of the tree. The same two stand on Welcome and in the lantern, also after a refresh. A new guardian takes the right place |
| F23 | Background music and button sounds | P1 | One original track repeats quietly from the first press, and every button has a sound. The mute button and the Sound switch silence both |
| F24 | How to play | P1 | Four short steps with drawings explain answering, the tree, guardians and eras, with the backend's numbers |
| F25 | Second story puzzle | P2 | A second picture opens piece by piece, each with a short text and a checked source. Its topic and heights are not chosen yet |
| F26 | Optional login | P2 | A player who logs in continues the same tree on another device. Playing without a login still works. It changes the privacy promise in section 7, so tan must first choose how players log in |

### Eras

| Era | Asia | The West and its neighbours |
|---|---|---|
| 1. First Civilizations | Shang China, Indus Valley, Mesopotamia | Egypt, Minoan Crete |
| 2. Classical Empires | Qin and Han China, Maurya India, Persia | Greece, Rome |
| 3. Connected Worlds (P2) | Tang and Song China, Mongol Empire, Abbasid Baghdad | Byzantium, Vikings, medieval Europe |

### Starting facts for the special cards

| Fact | Status |
|---|---|
| Qianlong (1711–1799) and George Washington (1732–1799) died in the same year | Checked: [Qianlong](https://en.wikipedia.org/wiki/Qianlong_Emperor), [Washington](https://en.wikipedia.org/wiki/George_Washington) |
| Tang Xianzu (1550–1616) and Shakespeare (1564–1616) died in the same year | [Checked](https://en.wikipedia.org/wiki/Tang_Xianzu) |
| Confucius (551–479 BC) and the Buddha may have been alive at the same time | Use "may": the Buddha's dates are [estimates](https://www.worldhistory.org/article/493/the-dates-of-the-buddha/) |
| Confucius and Socrates lived at the same time | **False.** Socrates was born about 10 years after Confucius died. Works well as a trick question |
| Marie Antoinette said "Let them eat cake" | **False.** Use only as a rumour card. It replaces the Cixi and Coca-Cola fact, whose source did not mention Cixi |

## 6. Screens

1. **Welcome:** title, slogan and Start button in the middle, in front of a dark World Tree, then the first animal reveal.
2. **Game:** the tree and its height, the question, animal progress, and what opens the next era.
3. **Answer:** right or wrong, the explanation, the source link and a Next button. This appears on the Game screen.
4. **Collection:** 12 animal slots, each with a story on the back of its card once owned (F18), where the player can also put it on display (F22), plus Share my tree (F20) and the story puzzle (F14).
5. **Eras:** each era shown as locked or open. An open one has its progress bar, and a locked one says what opens it.

**Look:** dark background with glowing gold lines, and animals shown as mythic guardians in 剪纸 (Chinese paper-cut) style. [`design/`](../design/README.md) holds the approved wireframes, drawings and colours (D24).

## 7. Data and privacy

### What is stored

- The database keeps an anonymous ID with that player's progress: animals, correct answers, open eras and questions completed. The browser remembers the ID, whether sound is on, the chosen guardian look and the two guardians on display.
- The Welcome screen says this before the player presses Start.
- The game asks for no name, email, age or location, and includes no ads or tracking.
- **Share my tree** (F20) and **Share with friends** (F18, F20) make a picture on the player's device, with only the tree, its height, the guardians and the game's name. The game uploads it nowhere. The player decides who gets it.
- Vercel and Supabase may keep technical records, such as IP addresses and browser types.
- Players can delete their progress with the Reset button. Progress unused for 12 months is deleted (proposed).
- A player who clears their browser data cannot get their progress back.

### Free sources for questions

| Source | Use it for | Cost and access | Licence |
|---|---|---|---|
| [Open Trivia Database](https://opentdb.com/api_config.php) | Ready-made questions. It listed [411 in its History category](https://opentdb.com/api_count.php?category=23) when checked | Free, no key. Up to 50 questions per request, one request every 5 seconds | CC BY-SA 4.0: credit it and share adapted questions under the same licence |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access) | Birth and death dates, to find people who lived at the same time | Free | CC0: free to reuse |
| [Wikipedia](https://www.mediawiki.org/wiki/Wikimedia_APIs/Content_reuse) | Background for explanations, and links to original sources | Free | CC BY-SA 4.0: credit it, or write the text in your own words |
| [The Met Collection](https://metmuseum.github.io/) | Pictures of historical objects | Free | Use images marked open access (CC0) |

### How a question gets into the game

1. Claude, or the collector script (F12), gathers a draft from a source above.
2. The draft gets an era, a region, a short explanation and a source link. Open Trivia Database gives no explanations, so these must be added.
3. Claude opens the source and confirms that it supports the answer and the explanation. A question whose source cannot be opened or does not clearly support it is dropped.
4. Only checked questions are added to `supabase/seed.sql`, which is then run to update the database.

## 8. Quality requirements

- **Accuracy:** every question has a source that Claude has opened and checked (D15). Uncertain dates say "about" or "may".
- **Speed:** the first question can be answered within 30 seconds of opening the link.
- **Reliability:** each answer is saved before its result is shown. If the backend cannot be reached, the player sees a clear message, loses nothing and can try again.
- **No hardcoding:** changing a question, era, animal or rule in the database changes the game without changing the website.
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
| Wrong or misleading facts. AI can misread a source, and no person checks every question (D15) | Follow the four steps in section 7, and show the source link on every answer. If tan has 10 minutes, open the sources of the special cards |
| Checking questions takes too long | Check the special cards and Era 1 first, because every player sees them |
| The backend is down or paused during judging. Supabase pauses free projects after about 7 days of low activity | Open the public game and answer a few questions every day until judging ends |
| The backend takes longer to build than planned | It was written and tested before the build starts, so only the screens are left |
| Many players share one network, which limits new sign-ins | Raise the limit from 30 to 300 an hour during setup |
| Copyright problems | Use only the licences in section 7, or original work |

### Plan for the last hours (GMT+8, 1 January)

| Time | Work |
|---|---|
| 9:00 AM | Stop adding features |
| 9:00–10:00 AM | Fix bugs, finish the README and prepare screenshots with captions |
| 10:00–11:00 AM | Record, check and upload the video |
| 11:00–11:30 AM | Submit on Devpost |
| 11:30 AM–12:45 PM | Spare time for problems |

### Open questions

1. **Does the hackathon require a database?** Answered: tan reports that the rules do not mention one. The game uses one anyway, by tan's choice (D19). The page is still tagged "Databases" and "Communication", without saying what that means. Share my tree (F20) is planned for "Communication", if there is time.
2. **What does the submission form ask for?** Answered: tan reports that it needs a video, the live game link, and up to 15 screenshots with captions. The video must be shorter than 3 minutes, and each screenshot at most 5 MB.
3. **Is tan eligible?** Entrants must be above the legal age of majority where they live.
4. **What is the final name?** Answered: Rootory (D14). The GitHub repository takes the same name.
