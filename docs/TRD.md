# TRD: Rootory

**Public link:** https://rootory-topaz.vercel.app/

**Database address:** https://jxjnyqpjbwawoxqvewap.supabase.co

*Version 2, 31 December 2026. Implements [PRD.md](PRD.md), [App Flow.md](App%20Flow.md) and [Backend Schema.md](Backend%20Schema.md).*

**In short:** the website is plain HTML, CSS and JavaScript on Vercel. The questions, rules and progress are in a Supabase database, and the rules run there too. The website sends the player's choice and draws the reply. Nothing about the game is hardcoded in the website.

## 1. Decisions

| # | Question | Answer | Effect |
|---|---|---|---|
| Q1 | Does the game use a database? | Yes, for everything. tan wants every part of the frontend linked to a backend, with no hardcoding. This replaces the earlier answer, "only for accounts" | Questions, rules, eras, animals and progress are in Supabase |
| Q2 | How comfortable is tan with JavaScript? | Beginner, with AI writing all the code | Few parts, no framework, and backend tests that run with one press |
| Q3 | Where is the game hosted? | Vercel's free Hobby plan | See section 3 |
| Q4 | What is the final name? | Rootory | It goes on S1, in the README and in the video |
| Q5 | Will tan check the P0 questions? | No, Claude finds and checks them | Each question records the day its source was checked |
| Q6 | May Open Trivia Database questions be adapted? | Yes, because they are free | Each one carries a credit and stays under CC BY-SA 4.0 |
| Q7 | Which licence should the code have? | None yet | Others may read the code but not reuse it. Adapted questions keep their own licence |
| Q8 | Which database service and region? | Supabase in Singapore. tan approved creating it on 31 December 2026 | Near tan. The region cannot be changed later |
| Q9 | How long is unused progress kept? | 12 months (proposed) | A clean-up that tan runs by hand |

## 2. Tech stack

| Part | Choice | Why |
|---|---|---|
| Screens | HTML, CSS and plain JavaScript modules | The files you edit are the files that run, with no build step to break |
| Tree and guardians | SVG files in `design/`, shown as images | Approved by tan (PRD D24), small, sharp at every size, and allowed by the security rule |
| Content, rules and progress | Postgres on [Supabase](https://supabase.com/docs), free plan | One place to change anything, with no separate server to run |
| Backend code | Five functions inside the database | Free, tested, and players cannot see answers early or fake progress |
| Players | Supabase anonymous sign-in | No login screen, name or email |
| Library | `vendor/supabase.js`: `@supabase/supabase-js` 2.121.0, MIT licence, unchanged | A fixed copy, so nothing loads from a CDN and there is no `npm install` |
| Tests | Node.js's built-in test runner, and `supabase/tests.sql` | Nothing to install except Node.js |
| Hosting | [Vercel, Hobby plan](https://vercel.com/docs/plans/hobby) | Free for [personal or non-commercial use](https://vercel.com/legal/terms), and updates when you push |

**What this gives up:** the game needs the internet and Supabase to be working. If either is down, players see a message with **Try again**, not a copy of the game. A built-in copy would be hardcoding.

**Not used:** React, TypeScript, Vite, CSS libraries, online fonts and Vercel server functions.

## 3. Architecture

```mermaid
flowchart LR
    A["app.js<br/>current screen, clicks"] --> V["screens.js<br/>draws S1 to S8"]
    V --> W["view.js<br/>small calculations"]
    A --> S["sound.js<br/>all sound, mute"]
    S --> M["music.js<br/>instruments, notes"]
    A <--> B["backend.js<br/>sign-in, five calls"]
    B <-->|"internet"| F["Five functions<br/>rules and questions"]
    F <--> D[("Supabase database")]
```

```text
index.html            the only page
style.css
package.json          {"private": true, "type": "module", "scripts": {"test": "node --test"}}
js/
  app.js              current screen, clicks, keyboard, Back button
  screens.js          one drawing function per screen
  view.js             option order, tree measurements, link check, message text
  backend.js          the only file that talks to Supabase (already written)
  config.js           settings, section 4 (already written)
  remember.js         one choice kept on this device, or in memory if storage is blocked
  picture.js          the PNG pictures that players share, drawn on their device (F20)
  sound.js            when each sound plays, and this device's sound setting (F15, F23)
  music.js            the background music and the button sounds, worked out in code (F23)
design/               approved look: wireframes, SVG drawings, colours
vendor/supabase.js    the library, never edited (already added)
supabase/
  schema.sql          tables, rules, functions, access (already written)
  seed.sql            questions, rules, eras, animals, story (already written)
  tests.sql           backend tests (already written)
  changes/            later changes to a live database
tests/                frontend tests
tools/collect.js      F12, run by hand and never loaded by the game
drafts/               F12 output, listed in .gitignore
```

**Four rules keep this simple:**

1. Only `backend.js` talks to Supabase. Only `app.js` calls `backend.js`.
2. `view.js` never touches the page or the backend, so tests can run it directly.
3. No question, era, animal, emoji or game number is written in `js/`, `index.html` or `style.css`.
4. P1 and P2 files are added when their feature is built, not before.

### Running and publishing

- **On your laptop:** install the Live Server extension in VS Code, right-click `index.html` and choose **Open with Live Server**. Double-clicking the file does not work. Refresh by hand after each change: the security rule blocks Live Server's automatic reload. The laptop copy uses the same online database as the public game.
- **Tests:** Claude runs `npm test` after each change. The backend tests run in the Supabase SQL Editor.
- **Online:** import the GitHub repository into Vercel once, with the framework preset **Other** and no build command. Vercel then [serves the files as they are](https://vercel.com/docs/builds/configure-a-build#skip-build-step), and every push to `main` updates the website. **A push does not update the database:** run the changed `.sql` file as well.
- **Which address to share:** the short `.vercel.app` address under **Domains**. Each deployment also gets its own long address, which [may ask visitors to log in](https://vercel.com/docs/deployment-protection), so never submit that one.
- **Do not add a folder called `public`.** Vercel would serve only that folder instead of the game.
- **File paths:** use relative ones such as `./js/app.js`. Match capitals exactly: Windows ignores the difference, but the online version does not.

## 4. Settings

**Environment variables: none.** Vercel fills them in only during a build or on a server, and this website has neither. The settings are public values in `js/config.js`:

| Name | Purpose |
|---|---|
| `SUPABASE_URL` | The database's address |
| `SUPABASE_PUBLISHABLE_KEY` | Identifies this project to Supabase |
| `CREDITS_URL` | Where **Credits and sources** on S6 goes: the credits in this repository's README |

Supabase says the [publishable key is safe in web pages](https://supabase.com/docs/guides/getting-started/api-keys). The access rules protect the data, not this key. **Never put these in the repository or the website:** the Supabase secret key, the older `service_role` key, or the database password. The game needs none of them.

Every game setting, such as metres per answer, is a row in the database. See `supabase/seed.sql`.

## 5. How the website uses the backend

The functions and their replies are described in [Backend Schema.md](Backend%20Schema.md), section 4. `js/backend.js` turns them into these calls. On 31 December 2026 it was tried in a real browser with the security rule on, against the real project: sign-in, `load()`, `start()`, `answer()` and `reset()` all worked.

| Call | When | Returns |
|---|---|---|
| `connect()` | Once, when the page opens | The object with the calls below |
| `load()` | The page opens | The game, or `null` for a browser with no sign-in. Contacts nobody in that case |
| `start()` | **Start** is pressed | A new game. Signs in first if needed |
| `answer(questionId, choice)` | An option is pressed | The game and `result` |
| `playEra(era)` | **Play this era** | The game |
| `reset()` | **Delete my progress** | The game, with `save` as `null` |
| `canRemember()` | Once, after `connect()` | `false` if the browser blocks `localStorage`. It writes and removes `rootory.test`, and contacts nobody |

`load()` also returns a game whose `save` is `null` after a reset. Treat both cases as a new player. A call that fails, takes over 10 seconds in total or brings back something that is not a game throws an error.

If `connect()` itself fails, `vendor/supabase.js` did not load, so S1 shows "The game did not load" with a link that reloads the page. If no script loads, `index.html` holds the same message, and a CSS animation reveals it after 12 seconds.

### What happens when a player answers

1. Disable the answer buttons at once, and mark the chosen one as "Checking…".
2. Call `answer()` with the option's position in the **original** order, not the shuffled one.
3. If it fails, show the App Flow message with **Try again**, which sends the same answer. This is safe: the backend counts it once.
4. If `save` is `null`, another tab reset the game: go to S1.
5. If `result` is `null`, this tab was out of date: draw the question that came back.
6. Otherwise show S3 for the answered question, with the new height and progress. Mark `result.choice` as the player's answer: another tab may have answered first. Keep the new question for later.
7. On **Next**, show each unlock on S8 in the order given, then draw the new question. It is already in the reply, so this needs no waiting.

If a player refreshes on S3 or S8, they see the next question. Only the announcement is lost.

### Drawing without hardcoding

| Text on screen | Built from |
|---|---|
| "3 of 5" | `save.animal_progress`, `save.animal_target` |
| "3 of 12 guardians" | `save.animals.length`, `animals.length` |
| "Era 2 opens at 40% of Era 1" | `percent_needed` of the entry in `eras` after `save.highest_era` |
| The bar on S5, "Questions completed 70%" | `progress` of the era |
| The note on S3, "Era 1: … 70%" | `result.progress`, when the answer reached a milestone |
| "All eras open" | No entry in `eras` after `save.highest_era` |
| "Your 3 correct answers still count. This guardian now needs 10." | Shown when `animal_target` rises after an answer |
| "The Tiger guards your tree." | The `animals` entry for `save.animals[0]` |

**Drawings:** a guardian's file is `design/guardians/` + the animal's `id` + `.svg`, with `-dark` or `-locked` before `.svg` for the other two versions. The tree's file is named after its height. `design/README.md` says which file to use when the tree is very tall. If a guardian has no file, show its `emoji`. The code holds no list of animals.

Shuffle options only when `question.shuffle_options` is true, and keep the same order while the question is on screen.

## 6. Network requests

During play the browser contacts two places: the game's own address on Vercel, and the project's Supabase address.

| Method and route at `SUPABASE_URL` | Made by |
|---|---|
| `POST /auth/v1/signup` | `start()`, once per new player |
| `POST /auth/v1/token?grant_type=refresh_token` | Automatic, keeps the player signed in |
| `POST /rest/v1/rpc/<function>` | The five functions |

### Question collector (F12, P1)

Only `tools/collect.js` contacts these, on tan's computer. The game never does. Run it with `node tools/collect.js`. Each run makes one request to Open Trivia Database and saves up to 50 drafts in a new file in `drafts/`. A draft has the columns of the `questions` table, with its era, region, explanation, source and check date left empty.

The Open Trivia Database limits were checked again on 1 January 2027 and had not changed. Wikidata was tried that day and gave no answer within 60 seconds, so the script uses only the first service. The others are ideas for later.

| Service | Route | Limit or rule |
|---|---|---|
| Open Trivia Database | `GET https://opentdb.com/api.php` with `category=23` (History) | 50 questions per request, one request every 5 seconds |
| Wikidata | `GET https://query.wikidata.org/sparql` | Identify the script with a User-Agent. Use the repository's address, not an email |
| Wikipedia | `GET https://en.wikipedia.org/w/api.php` | Same as Wikidata |
| The Met | `GET https://collectionapi.metmuseum.org/public/collection/v1/search` and `/objects/{id}` | Use only objects marked public domain |

## 7. Security and privacy

| Risk | What we do |
|---|---|
| Someone reads or changes another player's progress | No table can be reached from the website. Each function uses the caller's own sign-in |
| Someone changes the questions or rules | Only tan can, in the Supabase dashboard |
| A secret is published | The repository holds only the address and publishable key |
| Text from the database runs as code | Put text on the page with `textContent`, never `innerHTML` |
| The page contacts something unexpected | The content rule below allows only the game's files and this one Supabase address |
| A source link misuses the game's tab | Accept only `https://` links, and add `target="_blank" rel="noopener noreferrer"` |
| Someone creates many fake players | Supabase limits anonymous sign-ins for each network address. No CAPTCHA for the hackathon, because it adds another outside service |
| AI-written code contains a mistake | Run the tests before each push, and do the hand tests on the public link |

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src https://jxjnyqpjbwawoxqvewap.supabase.co; base-uri 'none'; form-action 'none'">
```

The Supabase address must be the exact `SUPABASE_URL` in `js/config.js`. A test checks that they match. Load the library before the game, with `<script src="./vendor/supabase.js" defer></script>`.

**Sign-in limit.** Supabase allows [30 anonymous sign-ins per hour from one network address](https://supabase.com/docs/guides/auth/auth-anonymous) unless tan raises it. A whole campus or judging room may share one address, so the setup raises it to 300.

**Privacy**

- The game asks for no name, email, age or location, and has no analytics, ads or tracking.
- The database keeps an anonymous ID and that player's progress. S1 says so before **Start**.
- The browser keeps the anonymous sign-in in `localStorage`, under `rootory.player`, and this device's sound setting (`on` or `off`) under `rootory.sound`. The chosen guardian look is under `rootory.look`. The two guardians on display are under `rootory.pair`, as the left `id`, the right `id` and the number of guardians owned when the player chose. All three go through `js/remember.js`. Reset keeps the sound setting and clears the look and the pair. Never use `localStorage.clear()`.
- Vercel [collects visitors' IP addresses](https://vercel.com/legal/privacy-policy), and Supabase may keep the IP address and browser type with each sign-in. Say so in the README. Leave Vercel's Web Analytics and Speed Insights off.
- Reset deletes the progress. The anonymous ID stays until the clean-up in Backend Schema section 7.

## 8. Test plan

**Backend** tests are in `supabase/tests.sql`, already written. **Auto** tests run with `npm test`, using a stand-in for the backend. **Hand** tests are done on the public link. All P0 tests must pass before submitting.

| ID | Priority | Type | Passes when |
|---|---|---|---|
| F01 | P0 | Backend | A new game has 0 m, exactly 1 guardian and Era 1. Starting again keeps the same game |
| F02 | P0 | Backend, Hand | A second press changes nothing. By hand: one answer by mouse and one with keys 1–4 |
| F03 | P0 | Backend, Hand | Right and wrong answers both show the right answer, an explanation and a source link that opens in a new tab |
| F04 | P0 | Backend, Hand | The tree grows from 0 m to 1 m, and a wrong answer never shrinks it |
| F05 | P0 | Backend | 3 right, 1 wrong, 6 right unlocks nothing and the target is 10. One more right unlocks one guardian, and the target returns to 5 |
| F06, F07 | P0 | Backend | Every fourth question is special until an era's questions run out, with at least 6 different "Same time?" and 4 different "Rumour or real?" cards |
| F08 | P0 | Backend | Era 2 opens at 8 of the 20 Era 1 questions, with a mistake and 2 guardians too, and wrong special cards do not matter. The progress moves with every completed question, and an answer announces 40, 70, 95 and 100% once. No question answered right repeats before all are done, and a wrong one comes back until it is right. `tests/eras.test.js` checks the bar on S5 and the note on S3 |
| F09 | P0 | Backend | At least 15 standard questions per released era, from Asia and the West, each complete. A withdrawn question is replaced |
| F10 | P0 | Backend, Hand | Progress survives a refresh. After a reset, S1 shows Start |
| F11 | P0 | Hand | A phone and a laptop both reach Era 2 from the public link, without logging in or scrolling sideways |
| F12 | P1 | Auto, Hand | `tests/collect.test.js` turns an example reply into a draft. When run, drafts appear in `drafts/`, each with its credit, and `supabase/seed.sql` is unchanged |
| F13 | P2 | Backend | Era 3 opens when 40% of Era 2's questions are completed |
| F14 | P1 | Backend | Pieces unlock at 5, 10, 15 and 20 m, and there is never a fifth. At 10 m the order is guardian, piece, fruit, era. `tests/story.test.js` checks S4 and S8 |
| F15 | P1 | Auto, Hand | An unlock plays sound and animation. After muting and refreshing, it is silent. `tests/sound.test.js` checks the setting, Reset, and blocked or missing sound |
| F16 | P2 | Backend, Hand | A code moves the save to a second browser, and works only once |
| F17 | P2 | Backend | Classic Era 2 opens at 8 of the 20 Era 1 questions, at 3 m. The Demo save is unchanged |
| F18 | P2 | Backend, Auto, Hand | All 12 animals have a story and an `https` source, and players receive only those of guardians they own. An owned guardian opens its card, and Close and Escape return to it. **Share with friends** appears for a new guardian and a new fruit. `tests/legend.test.js` checks S4, S8 and S9, and that `seed.sql` matches `docs/Guardian Stories.md` |
| F19 | P1 | Backend, Auto | Fruits unlock at 10, 20, 30, 40, 50, 70, 90, 110, 140, 170 and 210 m, once each. At 10 m the order is guardian, piece, fruit, era. `tests/fruit.test.js` checks S2, S4 and S8, the colour of the fruits, and that every look has its drawings |
| F20 | P1 | Auto, Hand | The three pictures have the backend's height, guardians and look, and only the picture is shared, without a message or a link. It is copied before the share menu opens, and a slow clipboard waits for 1 second at most (D46). A computer copies and saves it, and a failure can be tried again. After the press the picture is on the page as an `img`, so that a phone offers to share or save it when it is held. Its `blob:` address is why the security rule allows `blob:` for pictures only. Inside another app, or after a menu that closed in under half a second, the share menu stays closed. `tests/share.test.js` checks this. By hand: the share menu opens on a real phone |
| F21 | P1 | Auto, Hand | After Start, the opening leads to the guardian reveal when it ends, when it is skipped and with Escape. A late end changes nothing. A returning player never sees it. `tests/opening.test.js` checks this. By hand: a new player who skips it answers the first question within 30 seconds |
| F22 | P1 | Auto, Hand | The newest two guardians are on display until the player chooses. S1, S2 and S4 show the same pair on the same sides, also after a refresh. A new guardian changes only the right one. A damaged choice gives the newest two, and Reset clears it. `tests/pair.test.js` checks this |
| F23 | P1 | Auto, Hand | The first press starts the music, each kind of button is marked with its sound, and Mute and the Sound switch silence everything. `tests/music.test.js` checks this. By hand: listen on a laptop and on a phone, and switch to another tab |
| F24 | P1 | Auto, Hand | How to play has four steps with the backend's numbers, and Back returns to the same question. `tests/menu.test.js` checks this. By hand: read it on a phone and on a laptop |

The backend tests also cover owning all 12 guardians, running out of questions, separate players, locked eras and access rules. F13, F16, F25 and F26 tests are added with their features.

### Extra checks before submitting

1. **No hardcoding (auto):** no file in `js/` contains a question, an animal's name, an emoji from the database or an era's name.
2. **Backend down (auto and hand):** a failed call keeps the screen, shows the message and works after **Try again**.
3. **Speed (hand):** someone who has not seen the game answers their first question within 30 seconds.
4. **Keyboard and contrast (auto and hand):** `tests/keyboard.test.js` checks Escape, Back and the pop-ups, `tests/menu.test.js` checks the phone's menu, `tests/home.test.js` checks the home button, and `tests/contrast.test.js` checks the text colours. By hand, play from S1 to Era 2 without a mouse, with visible focus throughout.
5. **Outside requests (hand):** the browser's Network tab shows only the game's own address and its Supabase address.
6. **Live database (hand):** `supabase/tests.sql` passes in the real project after the last change.

## 9. Gaps this document settles

| Gap | Choice here |
|---|---|
| A refresh on the Era 2 announcement could leave a player in Era 1 | The era switches when it opens, not on the button |
| No rule for how special cards are mixed in | Every fourth question, set by `special_every` in the database |
| "Same time?" has only Yes and No, but one starting fact is "may" | That fact is not used as a card |
| Era 3 has no questions yet | `is_released` keeps it hidden |
| Sound needs licensed files | Make every sound in code with the browser's Web Audio (`js/sound.js`, `js/music.js`). The security rule then needs no exception for sound files |
