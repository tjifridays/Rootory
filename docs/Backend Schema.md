# Backend Schema: World Tree Chronicles

*Version 1, 31 December 2026. Implements [PRD.md](PRD.md). Database: Postgres on Supabase (proposed, not yet confirmed by tan).*

## 1. When this is needed

**The P0 game needs no database.** Progress is saved in the browser (D07, F10) and questions ship as a file with the game (D12, F09). Everything here serves F16, accounts and synced progress, which is P2.

Build it only if the P0 game is already online and one of these is true:

- there is spare time before the 9:00 AM feature stop (D09), or
- the hackathon turns out to require a database, which moves F16 to P0 (PRD section 10, question 1). The [public Devpost page](https://evensonarisnord.devpost.com/) lists "Databases" only as a theme tag; its full rules were not readable when this was written, so check them.

| Stage | What to build | What the player gets |
|---|---|---|
| 0. First playable version | Browser save only | F10: progress survives a refresh |
| 1. Cloud copy | Anonymous sign-in, `start_sync()`, `game_saves` | Progress is also stored in the database |
| 2. Second device | `create_link_code()`, `redeem_link_code()` | F16: continue on another device |

If the database is unreachable, the game carries on with the browser save. It must never wait for the database before showing a question.

### Proposed choices to confirm

| Choice | Reason |
|---|---|
| Postgres on Supabase, not SQLite | It includes anonymous sign-in and per-row access rules, so no server code is needed |
| A one-time code links a second device | Anonymous sign-in alone does not meet F16. Supabase says an anonymous user [loses access on another device](https://supabase.com/docs/guides/auth/auth-anonymous), and D10 rules out email |
| Delete cloud progress after 12 months without play | Anonymous users are never deleted automatically |

## 2. Sign-in flow

### Turning on sync

1. The player starts and plays without signing in. Nothing is sent to the database.
2. The player chooses **Sync my progress** and sees the privacy notice that PRD section 7 requires.
3. When they accept, the game calls `supabase.auth.signInAnonymously()`. No name or email is asked for.
4. The game calls `start_sync()`, which creates a player and links this browser to it. Calling it again is safe.
5. The game inserts the current browser save into `game_saves`, then updates it after each answer. The browser save is always written first.

### Continuing on another device

1. On the first device, the player chooses **Add a device**. `create_link_code()` returns an 8-character code that works once, for 10 minutes.
2. On the second device, the player accepts the notice, signs in anonymously and types the code.
3. If the second device already has progress, the game warns that it will be replaced.
4. `redeem_link_code(code)` links the second device to the same player. The game then loads the cloud save.

Both devices now share one player. Each has its own sign-in, and no password is involved.

### When two devices disagree

Each save has an `id`, which identifies one game, and a `revision`, which goes up by 1 with every change. An update succeeds only if the revision is the one this device last saw:

```js
const { data } = await supabase
  .from('game_saves')
  .update(progress)              // progress columns only, never mode or id
  .eq('id', local.id)
  .eq('revision', local.revision)
  .select();
// An empty result means another device saved first: reload and apply this table.
```

| What the device finds in the cloud | What the game does |
|---|---|
| Same `id`, newer revision | Keep the save with more correct answers |
| Different `id` | Another device reset and started again: use the cloud save |
| No save, but this device had synced one | Another device reset: start a new game |
| No save, and this device never synced one | Insert the browser save |

### Reset, delete and lost access

- **Reset (F10)** deletes the browser save and the cloud save for the current mode. If the player is offline, the game remembers to delete the cloud save when it reconnects.
- **Delete my cloud data** calls `delete_my_data()`. It removes the player, all saves and the sign-ins of every linked device. The browser save stays until Reset.
- **Lost access:** if a player clears every linked browser, their cloud progress cannot be recovered, because nothing identifies them. The privacy notice should say so.

## 3. Tables

There are four tables. Only `game_saves` can be reached from the browser. The other three are in a `private` schema, which must not be added to the exposed schemas in Supabase's API settings.

```mermaid
erDiagram
    AUTH_USERS ||--o| PLAYER_DEVICES : "signs in as"
    PLAYERS ||--o{ PLAYER_DEVICES : "uses"
    PLAYERS ||--o| LINK_CODES : "has at most one"
    PLAYERS ||--o{ GAME_SAVES : "has one per mode"
```

`auth.users` belongs to Supabase. We do not create it or add columns to it.

### `private.players` (F16)

One row per person who turns on sync.

| Column | Type | Rules | Purpose |
|---|---|---|---|
| `id` | uuid | Primary key, generated | Identifies the player without personal details |
| `created_at` | timestamptz | Required, default now | Clean-up of unused players |

### `private.player_devices` (F16)

One row per linked browser.

| Column | Type | Rules | Purpose |
|---|---|---|---|
| `user_id` | uuid | Primary key, references `auth.users` | The browser's anonymous sign-in |
| `player_id` | uuid | Required, references `players` | The player this browser belongs to |
| `linked_at` | timestamptz | Required, default now | When it was linked |

### `private.link_codes` (F16)

The current code for adding a device.

| Column | Type | Rules | Purpose |
|---|---|---|---|
| `player_id` | uuid | Primary key, references `players` | A new code replaces the old one |
| `code` | text | Required, unique, 8 characters | What the player types |
| `expires_at` | timestamptz | Required, 10 minutes after creation | Codes stop working quickly |

### `public.game_saves` (F16, storing F01, F04, F05, F08, F09, F10, F13, F17)

One row per player and mode.

| Column | Type | Rules | Feature |
|---|---|---|---|
| `id` | uuid | Primary key, generated | F16: identifies this game |
| `player_id` | uuid | Required, references `players`, filled in automatically | F16 |
| `mode` | text | `demo` (default) or `classic` | F17 |
| `total_correct` | integer | 0 or more | F04: tree height comes from this |
| `animals` | text[] | 1 to 12 known animals, no repeats, in unlock order | F01, F05 |
| `cycle_correct` | smallint | 0 to 4, or 0 to 9 after a mistake | F05: progress to the next animal |
| `cycle_missed` | boolean | Default false | F05: the target is 10 instead of 5 |
| `highest_era` | smallint | 1 to 3 | F08, F13: eras open so far |
| `seen_question_ids` | text[] | At most 1,000, no empty entries | F09, F10: avoids repeating questions |
| `revision` | integer | Starts at 1, raised by the database | F16: detects conflicts |
| `created_at` | timestamptz | Default now | F16 |
| `updated_at` | timestamptz | Set by the database | F16: clean-up |

One more rule joins these columns: `total_correct` must be at least 5 for each unlocked animal after the first, plus `cycle_correct`. Impossible saves are refused.

**Calculated, never stored:** tree height, the next animal's target and the number of story pieces (F14). They follow from `total_correct`, `cycle_missed` and `mode`.

**Browser save (F10):** use the same names and values as `game_saves`, one entry per mode. `id` and `revision` stay empty until sync is on. Add a `version` number, and start a new game if the save is damaged.

### Relationships

| From | To | Type | When the parent is deleted |
|---|---|---|---|
| `player_devices.user_id` | `auth.users.id` | One to one | The device link is deleted |
| `player_devices.player_id` | `players.id` | Many devices to one player | The device links are deleted |
| `link_codes.player_id` | `players.id` | At most one code per player | The code is deleted |
| `game_saves.player_id` | `players.id` | One save per mode | The saves are deleted |

## 4. Who can read and change each table

| Table | Not signed in | Signed-in player | Database owner (tan) |
|---|---|---|---|
| `players` | Nothing | Nothing directly | Everything |
| `player_devices` | Nothing | Nothing directly | Everything |
| `link_codes` | Nothing | Nothing directly | Everything |
| `game_saves` | Nothing | Read, add, change and delete **their own** saves. Cannot change `id`, `player_id`, `mode`, `revision` or the dates | Everything |

Anonymous players count as signed in: Supabase gives them the `authenticated` role. The `anon` role means no sign-in at all.

Players affect the private tables only through these functions, which `anon` cannot call:

| Function | What it does | Feature |
|---|---|---|
| `start_sync()` | Creates the caller's player if there is none | F16 |
| `create_link_code()` | Returns a new code for the caller's player | F16 |
| `redeem_link_code(code)` | Links the caller's device to the code's player. If that leaves the caller's old player with no devices, it is deleted with its saves | F16 |
| `delete_my_data()` | Deletes the caller's player, saves and sign-ins | F16 |

**Known limits**

- A player can edit their own save to claim progress they did not earn. The game checks answers in the browser, so the database cannot tell. This is acceptable while leaderboards are out of scope.
- Supabase's Security Advisor will [flag these four functions](https://supabase.com/docs/guides/observability/advisors?queryGroups=lint&lint=0029_authenticated_security_definer_function_executable), because they run with the owner's rights. That is intended: each one acts only on the caller's own sign-in.

## 5. Indexes and unique rules

| Table | Index or rule | Why |
|---|---|---|
| `players` | Primary key `id` | Lookup |
| `player_devices` | Primary key `user_id` | A browser belongs to one player. Used by every access check |
| `player_devices` | Index on `player_id` | Finds a player's devices |
| `link_codes` | Primary key `player_id` | One active code per player |
| `link_codes` | Unique `code` | A code points to one player |
| `game_saves` | Primary key `id` | Lookup |
| `game_saves` | Unique (`player_id`, `mode`) | One save per mode. Also makes finding a player's saves fast |

## 6. Features and where their data lives

| Feature | Where its data lives |
|---|---|
| F01, F04, F05, F08, F10, F13, F17 | Browser save, copied to `game_saves` when sync is on |
| F02, F03, F06, F07, F09 | The question file shipped with the game. `game_saves` keeps only the IDs of seen questions |
| F11 | No data |
| F12 | Draft files on tan's computer. Only checked questions enter the question file |
| F14 | Text and pictures ship with the game. Pieces are calculated from tree height |
| F15 | The mute setting stays in the browser |
| F16 | `players`, `player_devices`, `link_codes`, `game_saves` |
| F18 | Text ships with the game |

Questions have no table on purpose. PRD section 7 puts checked questions in a file, and section 8 says play must not depend on an outside service.

## 7. Starter SQL (Postgres on Supabase)

**Before running it:** create a Supabase project and enable anonymous sign-ins in the [Auth settings](https://supabase.com/dashboard/project/_/auth/providers). Then paste the whole script into the SQL Editor and run it once. It either finishes or changes nothing.

```sql
begin;

-- ---------- Schema ----------
create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------- Tables ----------

-- F16
create table private.players (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- F16
create table private.player_devices (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  player_id uuid not null references private.players (id) on delete cascade,
  linked_at timestamptz not null default now()
);
create index player_devices_player_id_idx on private.player_devices (player_id);

-- F16
create table private.link_codes (
  player_id  uuid primary key references private.players (id) on delete cascade,
  code       text not null unique check (code ~ '^[0-9A-HJKMNP-TV-Z]{8}$'),
  expires_at timestamptz not null default now() + interval '10 minutes'
);

-- Finds the caller's player. Used by the access rules below.
create function private.current_player_id() returns uuid
language sql stable security definer set search_path = ''
as $$
  select player_id from private.player_devices where user_id = auth.uid()
$$;

create function private.has_repeats(items text[]) returns boolean
language sql immutable set search_path = ''
as $$
  select count(*) <> count(distinct item) from unnest(items) as item
$$;

-- F16, storing F01, F04, F05, F08, F09, F10, F13, F17
create table public.game_saves (
  id                uuid primary key default gen_random_uuid(),
  player_id         uuid not null default private.current_player_id()
                    references private.players (id) on delete cascade,
  mode              text not null default 'demo' check (mode in ('demo', 'classic')),
  total_correct     integer not null default 0 check (total_correct >= 0),
  animals           text[] not null,
  cycle_correct     smallint not null default 0,
  cycle_missed      boolean not null default false,
  highest_era       smallint not null default 1 check (highest_era between 1 and 3),
  seen_question_ids text[] not null default '{}',
  revision          integer not null default 1,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint one_save_per_mode unique (player_id, mode),
  constraint animals_valid check (
    cardinality(animals) between 1 and 12
    and animals <@ array['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
                         'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig']
    and not private.has_repeats(animals)
  ),
  constraint cycle_valid check (
    cycle_correct >= 0
    and cycle_correct < case when cycle_missed then 10 else 5 end
  ),
  constraint progress_possible check (
    total_correct >= 5 * (cardinality(animals) - 1) + cycle_correct
  ),
  constraint seen_questions_valid check (
    cardinality(seen_question_ids) <= 1000
    and array_position(seen_question_ids, null) is null
  )
);

-- Raises the revision on every change, so devices can detect conflicts.
create function private.bump_revision() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end
$$;

create trigger game_saves_bump_revision
before update on public.game_saves
for each row execute function private.bump_revision();

-- ---------- Functions the game can call (F16) ----------

create function public.start_sync() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me     uuid := auth.uid();
  player uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  -- Two open tabs must not create two players.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  player := private.current_player_id();
  if player is null then
    insert into private.players default values returning id into player;
    insert into private.player_devices (user_id, player_id) values (me, player);
  end if;
  return player;
end
$$;

create function public.create_link_code() returns text
language plpgsql security definer set search_path = ''
as $$
declare
  player   uuid := private.current_player_id();
  -- 32 symbols, without I, L, O and U, which are easy to misread
  symbols  constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  bytes    bytea := uuid_send(gen_random_uuid());
  new_code text := '';
  i        integer;
begin
  if player is null then raise exception 'Sync is not turned on'; end if;

  -- Bytes 6 and 8 of a UUID are not fully random, so they are skipped.
  foreach i in array array[0, 1, 2, 3, 4, 5, 9, 10] loop
    new_code := new_code || substr(symbols, (get_byte(bytes, i) & 31) + 1, 1);
  end loop;

  delete from private.link_codes where expires_at <= now();
  insert into private.link_codes (player_id, code) values (player, new_code)
  on conflict (player_id) do update
    set code = excluded.code, expires_at = excluded.expires_at;
  return new_code;
end
$$;

create function public.redeem_link_code(code text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me         uuid := auth.uid();
  -- Forgives lower case, spaces, hyphens, and O, I or L typed for 0 or 1.
  clean_code text := translate(upper(redeem_link_code.code), 'OIL -', '011');
  old_player uuid;
  new_player uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  -- Deleting the code as it is read means it works only once.
  delete from private.link_codes lc
  where lc.code = clean_code and lc.expires_at > now()
  returning lc.player_id into new_player;
  if new_player is null then raise exception 'Code is wrong or expired'; end if;

  old_player := private.current_player_id();
  insert into private.player_devices (user_id, player_id) values (me, new_player)
  on conflict (user_id) do update
    set player_id = excluded.player_id, linked_at = now();

  delete from private.players p
  where p.id = old_player
    and not exists (select 1 from private.player_devices d where d.player_id = p.id);
  return new_player;
end
$$;

create function public.delete_my_data() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me     uuid := auth.uid();
  player uuid := private.current_player_id();
begin
  if me is null then raise exception 'Not signed in'; end if;
  delete from auth.users
  where id = me
     or id in (select user_id from private.player_devices where player_id = player);
  delete from private.players where id = player;
end
$$;

-- ---------- Access rules ----------

alter table private.players        enable row level security;
alter table private.player_devices enable row level security;
alter table private.link_codes     enable row level security;
alter table public.game_saves      enable row level security;

revoke all on all tables in schema private from public, anon, authenticated;
revoke all on public.game_saves from public, anon, authenticated;

grant select, delete on public.game_saves to authenticated;
grant insert (mode, total_correct, animals, cycle_correct, cycle_missed,
              highest_era, seen_question_ids)
  on public.game_saves to authenticated;
grant update (total_correct, animals, cycle_correct, cycle_missed,
              highest_era, seen_question_ids)
  on public.game_saves to authenticated;

create policy "Read own saves" on public.game_saves
  for select to authenticated
  using (player_id = (select private.current_player_id()));
create policy "Add own saves" on public.game_saves
  for insert to authenticated
  with check (player_id = (select private.current_player_id()));
create policy "Change own saves" on public.game_saves
  for update to authenticated
  using (player_id = (select private.current_player_id()))
  with check (player_id = (select private.current_player_id()));
create policy "Delete own saves" on public.game_saves
  for delete to authenticated
  using (player_id = (select private.current_player_id()));

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.current_player_id(), private.has_repeats(text[])
  to authenticated;

revoke execute on function public.start_sync(), public.create_link_code(),
  public.redeem_link_code(text), public.delete_my_data()
  from public, anon;
grant execute on function public.start_sync(), public.create_link_code(),
  public.redeem_link_code(text), public.delete_my_data()
  to authenticated;

commit;
```

### Clean-up

Run this by hand about once a month. **Do not use the general example in Supabase's documentation**, which deletes anonymous users 30 days after they were created, even if they still play.

```sql
-- Players with no play in the last 12 months, and their sign-ins
with gone as (
  delete from private.players p
  where p.created_at < now() - interval '12 months'
    and not exists (
      select 1 from public.game_saves s
      where s.player_id = p.id and s.updated_at > now() - interval '12 months'
    )
  returning p.id
)
delete from auth.users
where id in (
  select d.user_id from private.player_devices d join gone on gone.id = d.player_id
);

-- Sign-ins that never finished turning on sync
delete from auth.users u
where u.is_anonymous
  and u.created_at < now() - interval '1 day'
  and not exists (select 1 from private.player_devices d where d.user_id = u.id);
```
