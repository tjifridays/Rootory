# 7C. Devpost text, video script and screenshots

*Phase 7 · after the bugs are fixed · screenshots by 10:00 AM*

**tan: add this when you paste.**

```text
Video length limit: shorter than 3 minutes
Screenshot limits (number and size): 15 at most, size not known yet
```

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 7: Launch checks"
3. `docs/PRD.md`: "1. Summary"; "3. Problem and target users"
4. `README.md`

## Build

1. If tan did not give the screenshot file size limit, ask for it once. The video must be shorter than 3 minutes, so plan for about 2 minutes 30 seconds at most.
2. Write the Devpost description in `submission/devpost.md`: the problem, what Rootory does, how it was built, the AI tools used, and what comes next. Keep it honest and in plain words.
3. Write the video script in `submission/video-script.md`, with what to show and what to say side by side. Use the plan's order: the problem, one "Same time?" card, a wrong answer that still teaches, then Era 2 opening. Give the length in seconds at a normal speaking pace.
4. Take four screenshots of the final game, at laptop size: a question with the tree, a "Same time?" answer with its explanation, the Collection with several guardians, and Era 2 opening. Save them in `submission/`.
5. If you cannot take screenshots here, give tan exact steps for each one with **Windows+Shift+S**, including how to reach that screen.
6. Write one true sentence as a caption for each screenshot, in `submission/devpost.md`.

## Rules you must not break

- Do not change the game.
- Claim only features that work in the version online. Do not say that a person checked the facts, or that anyone has used the game, unless tan tells you so.
- Screenshots come from the real game. Never draw or edit one, and show no personal tabs or notifications.
- Install nothing. Do not submit anything on Devpost: tan does that.

## Tests

1. No new automatic tests are needed. If the code has not changed since the last `npm test`, use that result and say so. Otherwise run it and show the output.
2. Read the script at about 140 words a minute, and show the word count and length against the limit.
3. Check each caption and claim against the game, and list any that you could not confirm.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "write the Devpost description and a video script that fits the length limit"
   - "once the bugs are fixed, take four screenshots of the final game and write a one-sentence caption for each: a question with the tree, a "Same time?" answer with its explanation, the Collection with several guardians, and Era 2 opening"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Say where the files are.** They are for the form, so `submission/` does not need to be pushed.
5. **STOP.** tan records the video, uploads it by 11:00 AM, and presses **Submit** by 11:30 AM. The form closes at 12:45 PM. Wait for tan.
