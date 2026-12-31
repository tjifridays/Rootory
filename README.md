# Rootory

**Grow a World Tree by learning the history of Asia, the West and the world between them.**

> **In progress:** the plan, the database and the questions are ready. The game's screens are being built. **Public link:** https://rootory-topaz.vercel.app/

Rootory is a history quiz that runs in the browser. You start with a World Tree and one random Chinese zodiac animal. Correct answers grow the tree, bring new guardians and open new eras. Every answer comes with a short explanation and a link to its source.

Its signature idea is **surprising timelines**: people who seem to belong to different ages were sometimes alive at the same time.

## How to play

| Do this | Get this |
|---|---|
| Start a game | A World Tree and one random guardian |
| Answer correctly | The tree grows 1 m |
| Get 5 right in a row | A new guardian |
| Make a mistake on the way | Your correct answers still count, but that guardian now needs 10 |
| Reach 10 m with 3 guardians | Era 2, Classical Empires |

## How it is built

- **Website:** plain HTML, CSS and JavaScript, hosted on Vercel.
- **Backend:** a Supabase (Postgres) database holds the questions, rules, eras, guardians and progress. The rules run there as five functions, and the website draws the replies.
- **Players:** an anonymous sign-in, with no login screen.

| Folder | What is inside |
|---|---|
| `js/` | The website's code |
| `design/` | The [approved design](design/README.md): wireframes, drawings and colours |
| `supabase/` | The database, its content and its tests |
| `tests/` | The website's automatic tests, run with `npm test` |
| `docs/` | [Requirements](docs/PRD.md), [screens](docs/App%20Flow.md), [technical design](docs/TRD.md), [backend](docs/Backend%20Schema.md) and [build plan](docs/Implementation%20Plan.md) |
| `prompts/` | The [prompts](prompts/README.md) used to build it with AI |

To set up your own copy of the backend, follow [Backend Schema, section 2](docs/Backend%20Schema.md#2-setting-it-up-once).

## Privacy

The game asks for no name, email, age or location, and has no ads or tracking. The database stores an anonymous ID and your progress. Vercel, which hosts the website, collects visitors' IP addresses, and Supabase, which runs the database, may keep the IP address and browser type with each sign-in. **Reset progress** deletes your progress.

## Credits and sources

- **Questions:** the facts come from Wikipedia and the wording is original. Every question's source page is listed in [`supabase/seed.sql`](supabase/seed.sql).
- **Library:** [supabase-js](https://github.com/supabase/supabase-js), MIT licence, in `vendor/`.
- **Art:** Claude drew the screens, the tree, the landmarks and ten guardians, in the style of 剪纸 (Chinese paper-cut). tan made the Dragon and the Dog with ChatGPT by OpenAI, based on Claude's first drawings, and Claude traced them to match.
- **AI:** Claude by Anthropic wrote the documents, the code and the questions, and compared each question with its source. No person has checked them all.
- **Licence:** none yet for the code, so you may read it but not reuse it.
