# Build prompts for Rootory

One file per piece of work, in the order below. The numbers follow the phases in [Implementation Plan.md](../docs/Implementation%20Plan.md): `3A` and `3B` are Phase 3. `4A1` and `4A2` are the plan's 4A must-haves, and `4B1` to `4B4` are its 4B extras.

## How to use one

1. Open the `Rootory` folder in VS Code and start a **new** Claude Code session there, so that old chats do not confuse it.
2. Paste this, with the right file name:

   ```text
   Read prompts/00_setup.md and do exactly what it says.
   ```

3. Read the report. Try the steps under **Please check**.
4. If something is wrong, say so in the same session. For a bug you find later, use `7B_fix_a_bug.md`.
5. Go on to the next file. Every prompt stops by itself and waits for you.

**At the end of a phase** (marked **Push** below), run the push commands from the report, do that phase's tests in the plan, and change `[ ]` to `[x]` on its "You check: approved" line. The next phase's first prompt looks for that tick.

**If a prompt changed a file in `supabase/`,** also run that file in the Supabase SQL Editor, then `supabase/tests.sql`.

Before the first prompt, get the latest files with the steps in [HOW-TO-PUSH.md](../docs/HOW-TO-PUSH.md).

**The files stay in step by themselves.** Every prompt follows the rule in `CLAUDE.md`: when one thing changes, the related documents, prompts and tests change with it. You do not need to ask.

## The order

### Must-haves: 14 prompts

The database and its rules are already online, so there is no prompt for them.

| # | Prompt | What you get | Then you |
|---|---|---|---|
| 1 | [00_setup.md](00_setup.md) | An almost empty page, with the security rule | Turn on anonymous sign-ins and raise their limit (plan, Phase 1) |
| 2 | [1A_connect_backend.md](1A_connect_backend.md) | Proof that the website can reach the database | **Push**, then put it on Vercel (plan, Phase 1) |
| 3 | [1B_public_link.md](1B_public_link.md) | The link in the documents. *Add your public link when you paste* | **Push**, test and approve Phase 1 |
| 4 | [2A_start_and_continue.md](2A_start_and_continue.md) | Start, meet your guardian, leave and continue | **Push**, test and approve Phase 2 |
| 5 | [3A_question_and_answer.md](3A_question_and_answer.md) | Questions, special cards, explanations and a growing tree | |
| 6 | [3B_unlocks_and_collection.md](3B_unlocks_and_collection.md) | New guardians, Era 2 and the Collection. **A game you could submit** | **Push**, test and approve Phase 3 |
| 7 | [4A1_settings_and_reset.md](4A1_settings_and_reset.md) | Settings and a safe reset | |
| 8 | [4A2_eras_screen.md](4A2_eras_screen.md) | The Eras screen. **Skip this one first if you are late** | **Push**, test and approve 4A |
| 9 | [5A_errors_and_two_tabs.md](5A_errors_and_two_tabs.md) | Lost connections, two tabs and load errors are handled | |
| 10 | [5B_security_and_question_review.md](5B_security_and_question_review.md) | A search for secrets and hardcoding, and a review of the wording | |
| 11 | [5C_readme_and_credits.md](5C_readme_and_credits.md) | The finished README, credits and privacy note | **Push**, test and approve Phase 5 |
| 12 | [6A_phone_and_keyboard.md](6A_phone_and_keyboard.md) | Works well on phones and by keyboard | **Push**, test and approve Phase 6 |
| 13 | [7A_final_check.md](7A_final_check.md) | Every must-have checked, with a list of bugs | **Push**, then test on a laptop and a phone |
| 14 | [7C_devpost_pack.md](7C_devpost_pack.md) | Description, video script, screenshots and captions. *Add the form's limits when you paste* | Record, upload and **submit by 11:30 AM** |

### Use when needed

| Prompt | When |
|---|---|
| [7B_fix_a_bug.md](7B_fix_a_bug.md) | Any time something is broken, once per bug. *Say what you did, saw and expected* |

### Optional: only before 9:00 AM, with a working version online

`6B` can follow `6A`. Then `6D` comes first, because it fits the hackathon's "Communication" tag, then `4B1`, because judges can see the first piece after 5 right answers, and `6C` after it. The `4B` prompts, including `4B1`, also need Phases 5 and 6 approved, and the order of the other two comes from the plan. Do one at a time, and push and test each before the next.

| Prompt | What you get |
|---|---|
| [6B_visual_polish.md](6B_visual_polish.md) | Every screen matches the approved design in `design/` |
| [6D_share_my_tree.md](6D_share_my_tree.md) | A button that copies a message to send to a friend (F20). Since D40 it shares a picture instead |
| [4B1_story_puzzle.md](4B1_story_puzzle.md) | The Silk Road picture (F14) |
| [6C_unlock_animation_and_sound.md](6C_unlock_animation_and_sound.md) | Animation, sound and mute (F15) |
| [4B3_question_collector.md](4B3_question_collector.md) | A script that gathers draft questions (F12) |
| [4B4_tree_fruits.md](4B4_tree_fruits.md) | Gold fruits on the tree from 10 m on, and the guardian looks that they unlock (F19) |
| [6E_opening_animation.md](6E_opening_animation.md) | A 12-second opening after Start, with a Skip button (F21). Do this last. *Read the script in `docs/Opening Animation.md` first, and change any line you like* |
| [6F_welcome_screen.md](6F_welcome_screen.md) | The Welcome screen with the title and button in the middle, and a dark tree behind them (F01) |
| [6G_choose_guardians.md](6G_choose_guardians.md) | The player chooses which two guardians stand beside the tree (F22) |

### After you have submitted

| Prompt | What you get |
|---|---|
| [4B2_third_era.md](4B2_third_era.md) | Era 3, with at least 15 new checked questions (F13) |
| [8A_second_device.md](8A_second_device.md) | Progress on a second device (F16) |
| [8B_classic_mode.md](8B_classic_mode.md) | The original, slower rules (F17) |
| [8C_animal_legends.md](8C_animal_legends.md) | A story on the back of each guardian's card, and Share with friends for a new guardian (F18). *Read the stories in `docs/Guardian Stories.md` first, and change any you like* |

The second story puzzle (F25) and the optional login (F26) are also planned, after the third era. They have no prompt yet.

## If you are late

- Finish the prompt you are on. Do not skip ahead.
- Leave out the optional prompts first, then `4A2`.
- Never skip Phase 3, Phase 5, the video hour or the submission.
- From Phase 3 onwards, the last approved version online is always good enough to submit.
