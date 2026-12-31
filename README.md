# Rootory

**Grow a World Tree through the stories of humanity**

**Play it here:** https://rootory-topaz.vercel.app/

It is free, works on phones and laptops, and needs no login.

Rootory is a history quiz that runs in the browser. You start with a World Tree and one random Chinese zodiac animal. Correct answers grow the tree, bring new guardians and open new eras. Every answer comes with a short explanation and a link to its source.

Its signature idea is **surprising timelines**: people who seem to belong to different ages were sometimes alive at the same time.

## How to play

| Do this | Get this |
|---|---|
| Start a game | A World Tree and one random guardian |
| Answer correctly | The tree grows 1 m |
| Get 5 right in a row | A new guardian, with a picture that you can share with friends |
| Tap a guardian in your Collection | Its legend, on the back of its card, and its place beside your tree |
| Make a mistake on the way | Your correct answers still count, but that guardian now needs 10 |
| Grow another 5 m, up to 20 m | A piece of the story puzzle, "The Silk Road" |
| Reach 10 m, 20 m, 30 m and so on | A golden fruit. After 50 m they grow further apart |
| Grow 3, 4, 5, 6 and 7 fruits | A new look for your guardians and fruits: Lotus pink, Peacock blue, Cinnabar, Imperial purple and Porcelain |
| Complete 40% of Era 1's questions, whatever the height of your tree | Era 2, Classical Empires |

**The quickest way to see the main features:** get 10 right in a row. That brings two new guardians, two story pieces and the first fruit, and opens Era 2.

- Press an answer, or use keys **1** to **4**. The first press counts.
- About one question in four is a special card: **Same time?** asks whether two people or things existed at the same time, and **Rumour or real?** asks whether a famous story is true.
- A wrong answer never shrinks the tree. That question comes back later, until you get it right. A question you got right does not repeat until you have completed them all.
- **Collection** shows your guardians, their looks and the story puzzle. Tap a guardian and press **Left** or **Right** to put it beside your tree. A new guardian always takes the right place. Press a look to change every guardian's colour. Press a piece to read its story and find its source.
- **Eras** lets you return to an earlier era. It shows how much of each open era you have completed. A short note also tells you when you reach 40, 70, 95 and 100%.
- **How to play** explains the game in four short steps. On a phone it is in the menu under the gear, just above Settings.
- **Share my tree**, in the Collection, makes a picture of your tree and guardians. A new guardian and a new fruit have their own pictures. Your device draws and copies them, and you choose who gets them. Nothing is uploaded by the game.
- Music starts at your first press, every button has a sound, and a short tune plays when something unlocks. Press the loudspeaker to mute it all. **Settings** has the same switch.
- Your progress is saved, so you can close the page and press **Continue** later in the same browser.

## How it is built

- **Website:** plain HTML, CSS and JavaScript, hosted on Vercel.
- **Backend:** a Supabase (Postgres) database holds the questions, rules, eras, guardians, story and progress. The rules run there as five functions, and the website draws the replies.
- **Players:** an anonymous sign-in, with no login screen.

| Folder | What is inside |
|---|---|
| `js/` | The website's code |
| `design/` | The [approved design](design/README.md): wireframes, drawings and colours |
| `supabase/` | The database, its content and its tests |
| `tests/` | The website's automatic tests, run with `npm test` |
| `tools/` | A script that gathers draft questions from Open Trivia Database. The game never uses it |
| `docs/` | [Requirements](docs/PRD.md), [screens](docs/App%20Flow.md), [technical design](docs/TRD.md), [backend](docs/Backend%20Schema.md) and [build plan](docs/Implementation%20Plan.md) |
| `prompts/` | The [prompts](prompts/README.md) used to build it with AI |

### Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer. There is nothing else to install and no build step.

| Task | Command, in the project folder |
|---|---|
| Play | `npx --yes serve .`, then open the address it prints |
| Test the website | `npm test` |

Opening `index.html` by double-clicking does not work, because browsers block JavaScript modules opened that way. The copy on your computer uses the same online database as the public game, so it needs the internet.

To test the backend, run [`supabase/tests.sql`](supabase/tests.sql) in the Supabase SQL Editor. To set up your own copy of the backend, follow [Backend Schema, section 2](docs/Backend%20Schema.md#2-setting-it-up-once).

## What's next

These are planned for after the hackathon, in this order. None of them is in the game yet.

1. **A third era, Connected Worlds,** with Tang and Song China, the Mongol Empire, Byzantium and the Vikings.
2. **A second story puzzle** to complete.
3. **An optional login,** so players can continue the same tree on another device. Playing without a login will stay possible.

## Privacy

The game asks for no name, email, age or location, and has no ads or tracking.

- **What is stored:** when you press **Start**, the database creates an anonymous ID and keeps your progress under it. Your browser remembers that ID, so clearing your browser data means losing your game. It also remembers whether sound is on, which look you chose and which two guardians are on display, and never sends that anywhere.
- **Technical records:** Vercel, which hosts the website, [collects visitors' IP addresses](https://vercel.com/legal/privacy-policy). Supabase, which runs the database, may keep the IP address and browser type with each sign-in.
- **Deleting it:** **Reset progress**, in Settings, deletes your progress. The anonymous ID stays until old ones are cleaned up.

## Credits and sources

- **Questions:** the facts come from [Wikipedia](https://en.wikipedia.org/) and the wording is original. The game links to a source page after every answer, and [`supabase/seed.sql`](supabase/seed.sql) lists them all.
- **Story puzzle:** the text is original, and its facts come from the Wikipedia pages on [Zhang Qian](https://en.wikipedia.org/wiki/Zhang_Qian), the [Mogao Caves](https://en.wikipedia.org/wiki/Mogao_Caves), [Sogdia](https://en.wikipedia.org/wiki/Sogdia) and the [Silk Road](https://en.wikipedia.org/wiki/Silk_Road), checked on 1 January 2027.
- **Opening:** the animals come from the guardian stories below, and the tree with nine worlds is [Yggdrasil](https://en.wikipedia.org/wiki/Yggdrasil) from Norse legend. Their meeting is Rootory's own idea.
- **Guardian stories:** these are legends, not history. The wording is original, and the idea comes from [this video](https://www.youtube.com/shorts/PlSwiTqIk7E) (in Chinese), which is also the only source for six of them. The others come from [Hong Kong 01](https://www.hk01.com/article/426559), [China Daily](https://www.chinadaily.com.cn/a/202301/22/WS63cc9316a31057c47ebab062_5.html), [Your Chinese Astrology](https://www.yourchineseastrology.com/zodiac/story/monkey.htm) and the Wikipedia pages on the [Chinese zodiac](https://en.wikipedia.org/wiki/Chinese_zodiac) and [Miao folk religion](https://en.wikipedia.org/wiki/Miao_folk_religion).
- **Library:** [supabase-js](https://github.com/supabase/supabase-js), version 2.121.0, unchanged, under the [MIT licence](vendor/SUPABASE-LICENSE.txt).
- **Art:** Claude drew the screens, the tree, the landmarks, the story picture and ten guardians, in the style of 剪纸 (Chinese paper-cut). tan made the Dragon and the Dog with ChatGPT by OpenAI, based on Claude's first drawings, and Claude traced them to match. The Jade, Cinnabar and Porcelain looks are the same drawings in other colours.
- **Sound:** the background music, "Silk Road by Moonlight", is an original piece. Claude wrote it in code, with the button sounds and the short unlock tune, and tan chose them. There are no recordings or sound files.
- **AI tools:** Claude by Anthropic wrote the documents, the code and the questions, and drew the art above. ChatGPT by OpenAI made the two pictures above.
- **Accuracy:** Claude compared each question, story piece and guardian story with its source. No person has checked them all.
- **Licence:** Rootory's own code, questions, story and art have no licence yet, so you may read them but not reuse them.
