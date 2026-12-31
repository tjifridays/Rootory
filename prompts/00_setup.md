# 00. Setup: an almost empty page

*Phase 1 · F11 begins · first prompt*

Do only this prompt, for the browser game Rootory in this folder.

## Read first

1. `CLAUDE.md`, all of it. Its rules apply to every step below.
2. `docs/Implementation Plan.md`: "Phase 1: Setup"
3. `docs/TRD.md`: "2. Tech stack"; "3. Architecture"; "4. Settings"; "7. Security and privacy" (the content rule)
4. `docs/PRD.md`: "1. Summary"; "6. Screens" (for the pitch and the look)

## Build

1. Run `node --version`. If Node.js is missing or older than 22, give tan the exact steps to install the LTS version from nodejs.org, ask them to restart VS Code, and stop there. Nothing can be tested without it.
2. Check that `supabase/`, `vendor/supabase.js`, `js/backend.js` and `js/config.js` exist. If not, tan has not pulled the latest files: point to `docs/HOW-TO-PUSH.md` and stop.
3. Create `package.json` exactly as TRD section 3 gives it. Do not run `npm install`.
4. Create `.gitignore` with `drafts/`, `node_modules/` and `.vercel/`.
5. Create `index.html`: English language, UTF-8, a viewport tag for phones, the title "Rootory", the Content-Security-Policy copied exactly from TRD section 7, a link to `./style.css`, `./vendor/supabase.js` loaded with `defer`, and then `./js/app.js` loaded as a module.
6. Put the title "Rootory" and a one-line pitch in the HTML itself, so that they show before any JavaScript runs.
7. Create `style.css`: a dark background, light text that is easy to read, and gold as the accent colour. Use the device's own fonts.
8. Create `js/app.js` with only what the page needs now. A short comment is enough.

## Rules you must not break

- Keep the security rule exactly as written. No inline `<script>`, `<style>` or `style="…"`.
- No packages, online fonts, CDNs or analytics. Do not edit `vendor/supabase.js`.
- Create only the files named here.
- Use relative paths such as `./js/app.js`, with capitals that match the file names exactly. Windows forgives a mismatch, but Vercel does not.
- Never create a folder called `public`.
- Do not change anything in `supabase/`.

## Tests

1. Write `tests/page.test.js`. It reads the files and checks that the security rule is the TRD's text, that its `connect-src` is exactly `SUPABASE_URL` from `js/config.js`, that `index.html` has no inline script or style, that every local file it names exists with the same capitals, that it loads nothing from another website, and that no `public` folder exists.
2. In the same file, check that `SUPABASE_PUBLISHABLE_KEY` starts with `sb_publishable_`, and that no tracked file contains a key starting with `sb_secret_`. Build that search text from two parts, so that the test does not find itself.
3. Run `npm test` and show the full output. Every test must pass, including the older ones.
4. Open the game and try this yourself: the title and pitch show on a dark background, at laptop width and at 360 pixels wide, with no sideways scrolling. With Live Server, one blocked-script message in the console is expected, because the security rule stops its automatic reload. If you have no way to open a browser here, say "not tested in a browser" in the report and put these steps under **Please check**. Do not install a browser tool.

## When you finish

1. **Keep the files in step,** as `CLAUDE.md` says: update every file that your change affects, without asking.
2. **Report** in the end-of-task format from `CLAUDE.md`. Under **Tests**, paste the real output.
3. **Tick** only these tasks in `docs/Implementation Plan.md`, and only if they are finished:
   - "create `index.html`, `style.css`, `.gitignore`, `package.json` and `js/app.js`, as listed in TRD section 3"
   - "add the security rule from TRD section 7 to `index.html` now, so that everything later is built to work with it"
   - "show the title "Rootory" and a one-line pitch on a dark background"

   Leave tan's tasks, tan's tests and every "You check: approved" line alone.
4. **STOP.** Next is `prompts/1A_connect_backend.md`. tan first turns on anonymous sign-ins and raises their limit, using the links in Phase 1 of the plan. Wait for tan.
