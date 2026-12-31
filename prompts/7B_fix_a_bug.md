# 7B. Fix one bug

*Phase 7, or any time · reusable · one bug each time*

**tan: add this when you paste.**

```text
What I did:
What I saw:
What I expected:
Where: laptop or phone, public link or my own copy
```

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. The part of the plan, `docs/App Flow.md` or `docs/TRD.md` that describes what should happen. Name the section in your report.
3. The code and tests for that part

## Build

1. Read tan's description. If you cannot tell what happened, ask one short question and stop.
2. Make the bug happen again, in a test or in the game, before you change anything. If you cannot, say what you tried.
3. Find the real cause and explain it in one or two plain sentences.
4. Make the smallest change that fixes it. Fix nothing else, and list other problems in the report.
5. If the fix would take a large change after 9:00 AM on 1 January, or the same problem survives three attempts, stop. Tell tan whether the version online is still good enough to submit.

## Rules you must not break

- One bug only. No new features and no tidying.
- Never delete, skip or weaken a test.
- Progress saved before the fix must still load after it. A backend fix goes in `supabase/changes/`, as Backend Schema section 6 says, and tan runs it.
- Keep the security rule and the game's numbers as they are.

## Tests

1. Write a test that fails because of the bug, and show it failing. If the bug is only visual, describe it before and after instead.
2. Show the same test passing after the fix.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only in Phase 7, when tan says no bugs are left:
   - "fix any bug you find, then run the automatic tests again"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes and repeats the steps that failed on the public link. Wait for tan.
