# 6C. Optional: unlock animation, sound and mute

*Phase 6 · F15 (P1) · optional · after 6A*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 6: Polish" ("Tasks: only if there is time" and the F15 test)
3. `docs/TRD.md`: "8. Test plan"; "9. Gaps this document settles" (row F15, and the choice about sound)
4. `docs/App Flow.md`: "S2 Game"; "S6 Settings"; "S8 Unlock"

## Build

1. Check the time and the plan first. Go on only if 6A's tasks are ticked, a working version is online, and it is before 9:00 AM on 1 January (GMT+8). Otherwise tell tan and ask.
2. Create `js/sound.js`, which makes short tones with the browser's Web Audio. Use no sound files.
3. Play a short sound and a short animation when S8 opens.
4. Add **Mute** to S2 and **Sound on / off** to S6. Both change the same setting.
5. Save the setting in the browser as `rootory.sound`, from `js/sound.js`, so that Reset keeps it. It is a choice for this device, not game content. If storage is blocked, keep it in memory.
6. Turn the animation off for players whose device asks for reduced motion.

## Rules you must not break

- If sound is blocked or missing, the game carries on without an error.
- Buttons never wait for a sound or an animation.
- Do not touch the anonymous sign-in, `rootory.player`.

## Tests

1. Test that the setting is remembered, that Reset keeps it, and that a damaged setting falls back to sound on.
2. Test that nothing plays while muted, using a stand-in for Web Audio.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: unlock a guardian with sound on. Then mute, refresh, and unlock another. If you cannot hear sound, say so. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "add unlock animation, sound and a mute button (F15, P1)"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **Give tan the push commands.** Run `git status --short` and name every changed file from this phase, including the ones that earlier prompts changed. Do not run `git add`, `git commit` or `git push` yourself. If a file in `supabase/` changed, tell tan to run it in the SQL Editor first, then `supabase/tests.sql`.
5. **STOP.** tan pushes and does the F15 test. Next is `prompts/7A_final_check.md`, or another optional prompt before 9:00 AM. Wait for tan.
