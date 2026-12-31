-- Rootory backend: tables, game rules and the five functions the website calls.
-- Explained in docs/Backend Schema.md. Run once in a NEW Supabase project, then run seed.sql.
-- It either finishes or changes nothing.

begin;

create schema private;                        -- helpers the website cannot call
revoke all on schema private from public;

-- ---------- Content and rules: change these rows to change the game ----------

create table public.modes (
  id                          text primary key,
  name                        text not null,
  is_default                  boolean not null default false,
  correct_per_metre           integer not null check (correct_per_metre > 0),
  metres_per_piece            integer not null check (metres_per_piece > 0),
  animal_target               integer not null check (animal_target > 0),
  animal_target_after_mistake integer not null check (animal_target_after_mistake >= animal_target),
  special_every               integer not null check (special_every > 1),
  fruit_section_metres        integer not null check (fruit_section_metres > 0),
  fruit_step_metres           integer not null check (fruit_step_metres > 0),
  progress_milestones         integer[] not null  -- the percents of an era that S3 announces
);
create unique index one_default_mode on public.modes (is_default) where is_default;

create table public.eras (
  number       integer primary key check (number > 0),
  name         text not null,
  regions_asia text not null,
  regions_west text not null,
  is_released  boolean not null default false  -- false hides an era that is not ready
);

create table public.era_requirements (         -- F08: the tree and the guardians play no part
  mode    text not null references public.modes (id) on delete cascade,
  era     integer not null references public.eras (number) on delete cascade,
  percent integer not null check (percent between 1 and 100),  -- of the questions of the era before it
  primary key (mode, era)
);

create table public.animals (
  id                text primary key,
  position          integer not null unique,
  name              text not null,
  emoji             text not null,
  legend            text,                      -- F18
  legend_source_url text check (legend_source_url like 'https://%')
);

create table public.question_types (
  id              text primary key,
  label           text not null,
  is_special      boolean not null,
  shuffle_options boolean not null
);

create table public.questions (
  id                text primary key,
  type              text not null references public.question_types (id),
  era               integer references public.eras (number),  -- empty for special cards
  region            text not null check (region in ('asia', 'west', 'both')),
  prompt            text not null check (prompt <> ''),
  options           text[] not null check (cardinality(options) between 2 and 4),
  answer            integer not null,          -- 0 is the first option
  explanation       text not null check (explanation <> ''),
  source_url        text not null check (source_url like 'https://%'),
  second_source_url text check (second_source_url like 'https://%'),
  credit            text,
  checked_on        date not null,
  is_active         boolean not null default true,  -- false withdraws a question
  constraint answer_is_an_option check (answer >= 0 and answer < cardinality(options))
);

create table public.story_pieces (             -- F14, the story puzzle
  number     integer primary key check (number > 0),
  title      text not null,
  body       text not null,
  source_url text not null check (source_url like 'https://%'),
  checked_on date not null
);

create table public.guardian_looks (           -- F19: the colours that fruits unlock
  id            text primary key,              -- also in the name of the drawings
  position      integer not null unique,
  name          text not null,
  fruits_needed integer not null check (fruits_needed >= 0)  -- 0 is the look that everyone has
);

-- ---------- Progress: one row per player and mode ----------

create table public.game_saves (
  user_id           uuid not null references auth.users (id) on delete cascade,
  mode              text not null references public.modes (id),
  total_correct     integer not null default 0 check (total_correct >= 0),
  animals           text[] not null check (cardinality(animals) >= 1),
  cycle_correct     integer not null default 0 check (cycle_correct >= 0),
  cycle_missed      boolean not null default false,
  highest_era       integer not null default 1 references public.eras (number),
  current_era       integer not null default 1 references public.eras (number),
  since_special     integer not null default 0,
  seen_question_ids text[] not null default '{}',  -- answered right in this round, so not asked again yet
  question_id       text references public.questions (id) on delete set null,
  last_result       jsonb,                     -- lets a lost reply be sent again
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  completed_question_ids text[] not null default '{}',  -- ever answered right: an era's progress
  primary key (user_id, mode),
  check (current_era <= highest_era)
);

-- ---------- Helpers ----------

create function private.pick_mode(wanted text) returns public.modes
language plpgsql stable set search_path = '' as $$
declare m public.modes;
begin
  select * into m from public.modes
  where case when wanted is null then is_default else id = wanted end;
  if m.id is null then raise exception 'Unknown mode'; end if;
  return m;
end $$;

create function private.me() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in' using errcode = '28000'; end if;
  return auth.uid();
end $$;

-- Chooses the next question and stores it in the save, so a refresh cannot skip it.
-- A question answered right waits until every open question is done. One answered wrong stays in the draw.
-- When an era has none left, play moves to an open era that has. After play_era, p_stay replays the era instead.
create function private.choose_question(s public.game_saves, m public.modes, p_stay boolean default false)
returns public.game_saves
language plpgsql volatile set search_path = '' as $$
declare
  standard  text[];                            -- still to answer in this era
  special   text[];                            -- still to answer, in any era
  other_era integer;
  pool      text[];
  last_id   text := s.question_id;
begin
  for attempt in 1..2 loop
    select coalesce(array_agg(q.id) filter (where not t.is_special and q.era = s.current_era), '{}'),
           coalesce(array_agg(q.id) filter (where t.is_special), '{}'),
           min(q.era) filter (where not t.is_special and q.era <= s.highest_era and q.era <> s.current_era)
    into standard, special, other_era
    from public.questions q join public.question_types t on t.id = q.type
    where q.is_active and q.id <> all (s.seen_question_ids);

    exit when cardinality(standard) > 0 or (other_era is null and cardinality(special) > 0);
    if other_era is null then
      s.seen_question_ids := '{}';             -- all answered: a new round
    elsif p_stay then
      s.seen_question_ids := array(
        select id from unnest(s.seen_question_ids) id
        where id not in (select q.id from public.questions q where q.era = s.current_era));
    else
      s.current_era := other_era;
    end if;
  end loop;
  if cardinality(standard) + cardinality(special) = 0 then
    raise exception 'Era % has no questions', s.current_era;
  end if;

  -- The same question comes twice in a row only when it is the last one left.
  pool := case when s.since_special >= m.special_every - 1 then special else standard end;
  pool := array_remove(pool, last_id);
  if cardinality(pool) = 0 then pool := array_remove(standard, last_id); end if;
  if cardinality(pool) = 0 then pool := array_remove(special, last_id); end if;
  if cardinality(pool) = 0 then pool := array[last_id]; end if;

  s.question_id := pool[1 + floor(random() * cardinality(pool))::integer];
  return s;
end $$;

-- F08. How much of an era the player has completed: its own questions, answered right at least once.
create function private.era_percent(s public.game_saves, p_era integer) returns integer
language sql stable set search_path = '' as $$
  select coalesce(100 * count(*) filter (where q.id = any (s.completed_question_ids))
    / nullif(count(*), 0), 0)::integer
  from public.questions q where q.era = p_era and q.is_active
$$;

-- F19. Fruits grow every step metres in the first section, every 2 steps in the second, and so on.
-- Gives how many have grown at this height, and where the next one grows.
create function private.fruits(height integer, m public.modes, out grown integer, out next_at integer)
language plpgsql immutable set search_path = '' as $$
begin
  grown := 0;
  next_at := m.fruit_step_metres;
  while next_at <= height loop
    grown := grown + 1;
    next_at := next_at + m.fruit_step_metres * (1 + next_at / m.fruit_section_metres);
  end loop;
end $$;

-- Everything the website needs to draw. The right answer is never included.
create function private.game_json(who uuid, m public.modes) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  s        public.game_saves;
  h        integer;
  fruit    record;
  the_save jsonb;
begin
  select * into s from public.game_saves where user_id = who and mode = m.id;
  if s.user_id is not null then
    h := s.total_correct / m.correct_per_metre;
    select * into fruit from private.fruits(h, m);
    the_save := jsonb_build_object(
      'height', h,
      'total_correct', s.total_correct,
      'animals', to_jsonb(s.animals),
      'animal_progress', s.cycle_correct,
      'animal_target', case when s.cycle_missed then m.animal_target_after_mistake
                            else m.animal_target end,
      'highest_era', s.highest_era,
      'current_era', s.current_era,
      'fruits', fruit.grown,
      'next_fruit', fruit.next_at,
      'story_pieces', (select coalesce(jsonb_agg(jsonb_build_object(
          'number', p.number, 'title', p.title, 'body', p.body, 'source_url', p.source_url)
          order by p.number), '[]')
        from public.story_pieces p where p.number <= h / m.metres_per_piece),
      'question', (select jsonb_build_object(
          'id', q.id, 'type', q.type, 'label', t.label, 'era', q.era, 'prompt', q.prompt,
          'options', to_jsonb(q.options), 'shuffle_options', t.shuffle_options)
        from public.questions q join public.question_types t on t.id = q.type
        where q.id = s.question_id));
  end if;

  return jsonb_build_object(
    'mode', jsonb_build_object('id', m.id, 'name', m.name,
      'metres_per_piece', m.metres_per_piece, 'animal_target', m.animal_target,
      'story_piece_count', (select count(*) from public.story_pieces)),
    'animals', (select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name,
        'emoji', a.emoji,
        'legend', case when a.id = any (s.animals) then a.legend end,
        'legend_source_url', case when a.id = any (s.animals) then a.legend_source_url end)
        order by a.position) from public.animals a),
    'looks', (select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'name', l.name,
        'fruits_needed', l.fruits_needed) order by l.position), '[]') from public.guardian_looks l),
    'eras', (select jsonb_agg(jsonb_build_object('number', e.number, 'name', e.name,
        'regions_asia', e.regions_asia, 'regions_west', e.regions_west,
        'percent_needed', coalesce(r.percent, 0),
        'progress', private.era_percent(s, e.number))
        order by e.number)
      from public.eras e
      left join public.era_requirements r on r.era = e.number and r.mode = m.id
      where e.is_released),
    'save', the_save);
end $$;

-- ---------- The five functions the website calls ----------

-- Loads the game. "save" is null for a new player.
create function public.get_game(p_mode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.me();
  m   public.modes := private.pick_mode(p_mode);
  s   public.game_saves;
begin
  select * into s from public.game_saves where user_id = who and mode = m.id for update;
  -- The waiting question was withdrawn or deleted: choose another.
  if found and not exists (
      select 1 from public.questions where id = s.question_id and is_active) then
    s := private.choose_question(s, m);
    update public.game_saves
    set question_id = s.question_id, seen_question_ids = s.seen_question_ids,
      current_era = s.current_era
    where user_id = who and mode = m.id;
  end if;
  return private.game_json(who, m);
end $$;

-- F01. Calling it again keeps the existing game.
create function public.start_game(p_mode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.me();
  m   public.modes := private.pick_mode(p_mode);
  s   public.game_saves;
begin
  select who, m.id, 0, array[a.id], 0, false, 1, 1, 0, '{}'::text[], null, null, now(), now(), '{}'::text[]
  into s from public.animals a order by random() limit 1;
  s := private.choose_question(s, m);
  insert into public.game_saves values (s.*) on conflict (user_id, mode) do nothing;
  return private.game_json(who, m);
end $$;

-- F02 to F08, F13, F14, F19. Checks the answer, applies the rules and saves, all or nothing.
create function public.submit_answer(p_question_id text, p_choice integer,
                                     p_mode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who        uuid := private.me();
  m          public.modes := private.pick_mode(p_mode);
  s          public.game_saves;
  q          public.questions;
  special    boolean;
  correct    boolean;
  animals_all integer := (select count(*) from public.animals);
  target     integer;
  old_height integer;
  new_height integer;
  new_animal text;
  need       public.era_requirements;
  old_percent integer;
  milestone  integer;
  unlocks    jsonb := '[]';
begin
  select * into s from public.game_saves where user_id = who and mode = m.id for update;

  -- Reset in another tab, a double press, an old tab, or a retry after a lost reply:
  -- change nothing, and repeat the last result if it was for this question.
  if s.user_id is null or s.question_id is distinct from p_question_id then
    return private.game_json(who, m) || jsonb_build_object('result',
      case when s.last_result ->> 'question_id' = p_question_id then s.last_result end);
  end if;

  select * into q from public.questions where id = p_question_id;
  if p_choice is null or p_choice < 0 or p_choice >= cardinality(q.options) then
    raise exception 'Choice is not one of the options';
  end if;
  select is_special into special from public.question_types where id = q.type;

  correct := p_choice = q.answer;
  old_height := s.total_correct / m.correct_per_metre;

  if cardinality(s.animals) < animals_all then
    if correct then
      s.cycle_correct := s.cycle_correct + 1;
      target := case when s.cycle_missed then m.animal_target_after_mistake
                     else m.animal_target end;
      if s.cycle_correct >= target then
        select a.id into new_animal from public.animals a
        where a.id <> all (s.animals) order by random() limit 1;
        s.animals := s.animals || new_animal;
        s.cycle_correct := 0;
        s.cycle_missed := false;
        unlocks := unlocks || jsonb_build_object('type', 'animal', 'id', new_animal);
      end if;
    else
      s.cycle_missed := true;
    end if;
  end if;

  if correct then
    s.seen_question_ids := array_remove(s.seen_question_ids, q.id) || q.id;
    old_percent := private.era_percent(s, q.era);
    s.completed_question_ids := array_remove(s.completed_question_ids, q.id) || q.id;
    select max(x) into milestone from unnest(m.progress_milestones) x
    where x > old_percent and x <= private.era_percent(s, q.era);
    s.total_correct := s.total_correct + 1;
    new_height := s.total_correct / m.correct_per_metre;

    unlocks := unlocks || (select coalesce(jsonb_agg(
        jsonb_build_object('type', 'story', 'number', p.number) order by p.number), '[]')
      from public.story_pieces p
      where p.number > old_height / m.metres_per_piece
        and p.number <= new_height / m.metres_per_piece);

    unlocks := unlocks || (select coalesce(jsonb_agg(
        jsonb_build_object('type', 'fruit', 'number', n) order by n), '[]')
      from generate_series((select grown from private.fruits(old_height, m)) + 1,
                           (select grown from private.fruits(new_height, m))) n);

    select r.* into need from public.era_requirements r join public.eras e on e.number = r.era
    where r.mode = m.id and r.era = s.highest_era + 1 and e.is_released;
    if found and private.era_percent(s, s.highest_era) >= need.percent then
      s.highest_era := need.era;
      s.current_era := need.era;
      unlocks := unlocks || jsonb_build_object('type', 'era', 'number', need.era);
    end if;
  end if;

  s.last_result := jsonb_build_object('question_id', q.id, 'correct', correct,
    'choice', p_choice, 'answer', q.answer, 'explanation', q.explanation,
    'source_url', q.source_url, 'credit', q.credit, 'unlocks', unlocks,
    -- The milestone that this answer reached in the question's own era, or null.
    'progress', case when milestone is not null
      then jsonb_build_object('era', q.era, 'percent', milestone) end);
  s.since_special := case when special then 0 else s.since_special + 1 end;
  s := private.choose_question(s, m);

  update public.game_saves set
    total_correct = s.total_correct, animals = s.animals, cycle_correct = s.cycle_correct,
    cycle_missed = s.cycle_missed, highest_era = s.highest_era, current_era = s.current_era,
    since_special = s.since_special, seen_question_ids = s.seen_question_ids,
    completed_question_ids = s.completed_question_ids,
    question_id = s.question_id, last_result = s.last_result, updated_at = now()
  where user_id = who and mode = m.id;

  return private.game_json(who, m) || jsonb_build_object('result', s.last_result);
end $$;

-- S5: switch to an open era. The current era changes nothing, so it cannot skip a question.
create function public.play_era(p_era integer, p_mode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.me();
  m   public.modes := private.pick_mode(p_mode);
  s   public.game_saves;
begin
  select * into s from public.game_saves where user_id = who and mode = m.id for update;
  if s.user_id is not null and p_era is distinct from s.current_era then
    if p_era is null or p_era < 1 or p_era > s.highest_era then
      raise exception 'This era is locked';
    end if;
    s.current_era := p_era;
    s := private.choose_question(s, m, true);
    update public.game_saves set current_era = s.current_era, question_id = s.question_id,
      seen_question_ids = s.seen_question_ids, updated_at = now()
    where user_id = who and mode = m.id;
  end if;
  return private.game_json(who, m);
end $$;

-- F10. Deletes this mode's progress.
create function public.reset_game(p_mode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.me();
  m   public.modes := private.pick_mode(p_mode);
begin
  delete from public.game_saves where user_id = who and mode = m.id;
  return private.game_json(who, m);
end $$;

-- ---------- Access: the website can call the five functions and nothing else ----------

alter table public.modes            enable row level security;
alter table public.eras             enable row level security;
alter table public.era_requirements enable row level security;
alter table public.animals          enable row level security;
alter table public.question_types   enable row level security;
alter table public.questions        enable row level security;
alter table public.story_pieces     enable row level security;
alter table public.guardian_looks   enable row level security;
alter table public.game_saves       enable row level security;

revoke all on public.modes, public.eras, public.era_requirements, public.animals,
  public.question_types, public.questions, public.story_pieces,
  public.guardian_looks, public.game_saves
  from public, anon, authenticated;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.get_game(text), public.start_game(text),
  public.submit_answer(text, integer, text), public.play_era(integer, text),
  public.reset_game(text) from public, anon;
grant execute on function public.get_game(text), public.start_game(text),
  public.submit_answer(text, integer, text), public.play_era(integer, text),
  public.reset_game(text) to authenticated;

commit;
