# Backend Schema: Rootory

*Version 2, 31 December 2026. Implements [PRD.md](PRD.md). Backend: Postgres on Supabase's free plan.*

**In short:** everything the game knows lives in the database, and so do the rules. The website calls five functions and draws what they return. It cannot read or change any table directly.

| File | What it holds | When to run it |
|---|---|---|
| [`supabase/schema.sql`](../supabase/schema.sql) | Tables, rules, functions and access | Once, in a new project |
| [`supabase/seed.sql`](../supabase/seed.sql) | **Master copy** of the questions, rules, eras, animals and story | After `schema.sql`, and after every change to it |
| [`supabase/changes/`](../supabase/changes/) | Later changes to the live project, numbered. `001_fruits_and_looks.sql` adds F19, and `002_era_progress.sql` opens eras by questions completed (D43). `003_era_bar.sql` and `004_era_milestones.sql` move an era's bar with every question and announce its milestones (D44, D45) | Once each, in the live project only |
| [`supabase/tests.sql`](../supabase/tests.sql) | Backend tests, undone at the end | After either file changes |

**Status on 31 December 2026:** the live project **Rootory** exists in Singapore, with all three files run and every test passed. Anonymous sign-ins (step 5) are on. The limit in step 6 is for tan to confirm, because only the dashboard shows it.

## 1. How it fits together

```mermaid
flowchart LR
    W["Website on Vercel"] -->|"backend.js"| F["Five functions"]
    F --> R["Rules, questions,<br/>eras, animals"]
    F <--> S["game_saves"]
    W -->|"press Start"| A["Anonymous sign-in"]
    A --> S
```

1. A new player presses **Start**. Supabase creates an anonymous sign-in, with no name or email, and the browser remembers it.
2. `start_game()` creates their save and chooses the first question.
3. `submit_answer()` checks each answer, applies the rules, saves, chooses the next question and returns the result. It all happens or none of it does.
4. When the player returns, `get_game()` loads their save.

## 2. Setting it up (once)

Steps 1 to 4 and 7 are done for the live project. They are here for anyone starting again.

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard), choose **New project**, name it **Rootory**, and pick **Southeast Asia (Singapore)** on the free plan. Let it create a strong database password, and keep that password out of this repository. The region cannot be changed later.
2. Open **SQL Editor**. Paste all of `supabase/schema.sql` and press **Run**. Supabase may warn that the script changes things; that is expected in a new project.
3. Do the same with `supabase/seed.sql`. It should show 57 questions, 12 animals, 2 open eras and 4 story pieces.
4. Do the same with `supabase/tests.sql`. It should show **All backend tests passed**.
5. Turn on **Allow anonymous sign-ins** under [Authentication > Sign In / Providers](https://supabase.com/dashboard/project/jxjnyqpjbwawoxqvewap/auth/providers).
6. Raise the limit for anonymous sign-ins from 30 to **300 per hour** under [Authentication > Rate Limits](https://supabase.com/dashboard/project/jxjnyqpjbwawoxqvewap/auth/rate-limits). Judges on one network share this limit.
7. Copy the project's address and its **publishable** key, which starts with `sb_publishable_`, into `js/config.js`. Never copy the secret key.

## 3. Tables

```mermaid
erDiagram
    MODES ||--o{ ERA_REQUIREMENTS : "sets"
    ERAS ||--o{ ERA_REQUIREMENTS : "needs"
    ERAS |o--o{ QUESTIONS : "contains"
    QUESTION_TYPES ||--o{ QUESTIONS : "describes"
    AUTH_USERS ||--o{ GAME_SAVES : "one per mode"
    MODES ||--o{ GAME_SAVES : "played in"
    QUESTIONS |o--o{ GAME_SAVES : "waiting question"
```

`auth.users` belongs to Supabase. We add no columns to it.

### Content and rules

| Table | One row for each | Main columns | Features |
|---|---|---|---|
| `modes` | Set of rules (Demo, Classic) | `correct_per_metre`, `metres_per_piece`, `animal_target`, `animal_target_after_mistake`, `special_every`, `fruit_section_metres`, `fruit_step_metres`, `progress_milestones`, `is_default` | F04, F05, F08, F14, F17, F19 |
| `eras` | Era | `name`, `regions_asia`, `regions_west`, `is_released` | F08, F13 |
| `era_requirements` | Era in a mode | `percent`, of the questions of the era before it | F08, F13, F17 |
| `animals` | Guardian | `position`, `name`, `emoji`, and `legend` for F18 | F01, F05, F18 |
| `guardian_looks` | Look that fruits unlock. Its drawings are `design/guardians/<animal>-<look>.svg` and `<animal>-dark-<look>.svg` | `position`, `name`, `fruits_needed` (0 for the original gold) | F19 |
| `question_types` | Kind of question | `label`, `is_special`, `shuffle_options` | F02, F06, F07 |
| `questions` | Question | See below | F02, F03, F06, F07, F09 |
| `story_pieces` | Piece of the story puzzle, "The Silk Road". Its part of the picture is `design/story/<number>.svg` | `title`, `body`, `source_url`, `checked_on` | F14 |

**`questions`**

| Column | Rules |
|---|---|
| `id` | Never renamed or reused after release, for example `era1-001` |
| `type` | `standard`, `same-time` or `rumour` |
| `era` | Empty for special cards, which appear in any era |
| `region` | `asia`, `west` or `both` |
| `prompt`, `explanation` | Not empty |
| `options` | 4 for standard questions, 2 for special cards |
| `answer` | Position of the right option, **counting from 0** |
| `source_url` | `https` only. `second_source_url` is for our records |
| `credit` | For example `Open Trivia Database, CC BY-SA 4.0`, or empty |
| `checked_on` | The day the source was opened and confirmed |
| `is_active` | False withdraws the question without deleting it |

### Progress: `game_saves`

One row per player and mode. Only the functions can write to it.

| Column | Meaning |
|---|---|
| `user_id`, `mode` | Primary key. The row is deleted with the player's sign-in |
| `total_correct` | The tree's height comes from this |
| `animals` | Owned guardians, in unlock order |
| `cycle_correct`, `cycle_missed` | Progress to the next guardian, and whether a mistake raised the target |
| `highest_era`, `current_era` | Eras open so far, and the one being played |
| `since_special`, `seen_question_ids` | Used to choose the next question. The list holds the questions answered right in this round |
| `completed_question_ids` | Questions ever answered right. An era's progress comes from it, so a new round never lowers it |
| `question_id` | The question waiting for an answer, so a refresh cannot skip it |
| `last_result` | The last reply, sent again if the connection dropped before it arrived |

**Calculated, never stored:** tree height, the next guardian's target, the number of story pieces, the number of fruits and an era's progress.

## 4. The five functions

Each one needs a signed-in player and works only on that player's own save. `p_mode` is optional, and the default mode is used without it.

| Function | What it does | Used by |
|---|---|---|
| `get_game(p_mode)` | Loads the game. `save` is `null` if there is none | S1 |
| `start_game(p_mode)` | Creates a game: 0 m, one random guardian and a question. Keeps an existing game | S1 |
| `submit_answer(p_question_id, p_choice, p_mode)` | Checks the answer, applies the rules and saves | S2, S3 |
| `play_era(p_era, p_mode)` | Switches to an open era. Refuses a locked one | S5 |
| `reset_game(p_mode)` | Deletes the save for that mode | S7 |

Every function returns the whole game, so the website never has to work anything out:

```js
{
  mode: { id, name, metres_per_piece, animal_target, story_piece_count },
  animals: [{ id, name, emoji, legend, legend_source_url }],       // in zodiac order
  looks: [{ id, name, fruits_needed }],                            // F19
  eras: [{ number, name, regions_asia, regions_west, percent_needed,
           progress }],   // released only. progress is a percent
  save: null, /* or */ {
    height, total_correct, animals: ['tiger'],
    animal_progress, animal_target,                                // "3 of 5"
    highest_era, current_era,
    fruits, next_fruit,                                            // how many, and the height of the next
    story_pieces: [{ number, title, body, source_url }],
    question: { id, type, label, era, prompt, options, shuffle_options }  // no answer
  },
  result: { question_id, correct, choice, answer, explanation, source_url, credit,
            unlocks: [{ type: 'animal', id }, { type: 'story', number },
                      { type: 'fruit', number }, { type: 'era', number }],
            progress: { era, percent } }   // only when this answer reached a milestone, otherwise null
}
```

`result` comes only from `submit_answer`. It is `null` when the question was already replaced, for example in an old tab: draw the returned game instead. `answer` and `p_choice` count from 0 **in the original order of `options`**, so the website must remember that order when it shuffles.

**Rules built into the functions**

- Sending the same answer twice counts once and returns the same result. **Try again** is therefore always safe.
- Every `special_every`th question is a special card. A question answered right waits until every question of the open eras and every special card is answered right. A wrong one stays in the draw. The same one comes twice in a row only when it is the last one left.
- When an era has none left, play moves to an open era that has. If none has, the remaining special cards come one after another, and then a new round starts. `play_era` on a finished era replays it.
- An era opens when `percent` of the active questions of the era before it are completed and it is released. Special cards, tree height and guardians do not count. The current era switches at once.
- Unlocks come in the order the screens show them: guardian, story piece, fruit, era.
- After a fruit at height `h`, the next one grows `fruit_step_metres` × (1 + `h` ÷ `fruit_section_metres`, rounded down) higher. With 10 and 50: 10, 20, 30, 40, 50, 70, 90, 110, 140, 170, 210 m, and so on.

## 5. Who can do what

| | Not signed in | Player | tan, in the dashboard |
|---|---|---|---|
| Every table | Nothing | Nothing directly | Everything |
| The five functions | Nothing | Their own game only | Everything |
| Helpers in the `private` schema | Nothing | Nothing | Everything |

- Anonymous players have Supabase's `authenticated` role. `anon` means no sign-in at all.
- Supabase's Security Advisor will [list the five functions](https://supabase.com/docs/guides/observability/advisors?queryGroups=lint&lint=0029_authenticated_security_definer_function_executable), because they run with the owner's rights. It may also note that the tables have no access policy. Both are intended: the functions are the only way in.
- Players cannot fake their progress, because the database checks each answer. They can still look up answers in this public repository. That is acceptable without a leaderboard or prize.

## 6. Changing things

| To change | Do this |
|---|---|
| A question, rule, era, animal or story piece | Edit `supabase/seed.sql`, run it in the SQL Editor, then run `supabase/tests.sql`. Players see it from their next question, with no push needed. Push as well, so that GitHub matches |
| A table or function, once people have played | Add a small numbered script in `supabase/changes/`, such as `001_link_codes.sql`, and run it once. Update `schema.sql` to match, for anyone starting fresh. Never run `schema.sql` again on the live project |

Do not edit rows in Supabase's Table Editor. The next run of `seed.sql` would undo it, and the documents would not match.

**Withdraw a question:** add its ID to the list at the end of `seed.sql` and run the file. Do not delete it from the file.

## 7. Limits and upkeep

- **Pausing:** Supabase [pauses free projects](https://supabase.com/docs/guides/platform/free-project-pausing) after about 7 days of low activity, and the game stops until tan presses **Resume project**. **Until judging ends, open the public game and answer a few questions every day.** Supabase emails a warning about a week before.
- **Free plan:** [two projects, 500 MB and 50,000 players a month](https://supabase.com/docs/guides/platform/billing-on-supabase). One save takes only a few kilobytes at most.
- **Lost access:** a player who clears their browser data cannot get their progress back, because nothing identifies them.
- **Clean-up:** anonymous players are never deleted automatically. About once a month, run this. It also deletes their saves.

```sql
delete from auth.users u
where u.is_anonymous
  and u.created_at < now() - interval '1 day'
  and not exists (
    select 1 from public.game_saves s
    where s.user_id = u.id and s.updated_at > now() - interval '12 months');
```

## 8. Later: a second device (F16, P2)

Progress is already online, so F16 only needs a way to reach it from another browser. Plan: a new `link_codes` table and two functions. One gives an 8-character code that works once, for 10 minutes. The other **moves** the save to the device that enters the code. Write it as a script in `supabase/changes/` after the hackathon.
