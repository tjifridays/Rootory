# How to get and send changes

Use the terminal in VS Code (**Terminal > New Terminal**), inside the `Rootory` folder. Run one command at a time.

## Get the latest files from GitHub

```powershell
git pull
```

**"Your local changes" or "untracked files would be overwritten":** put your own copies aside, then pull again.

```powershell
git stash -u
git pull
```

Nothing is lost: your copies stay in the stash. Ask Claude if you want something back from it.

## Send your changes to GitHub

Every push updates the public game.

```powershell
git add .
git commit -m "Say what changed"
git push
```

If a sign-in window opens, sign in as **tjifridays**. For "403" or "permission denied", sign out of the other GitHub account from the Accounts icon at the bottom left of VS Code, then push again.

## If a file in `supabase/` changed

A push does **not** change the database. Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/jxjnyqpjbwawoxqvewap/sql/new), paste the whole changed file and press **Run**. Then do the same with `supabase/tests.sql`. It should show "All backend tests passed".
