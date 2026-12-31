-- Change 2 (F08): eras open by questions completed, and questions answered right wait for a new round.
-- For the live project only: run it once, after change 1, then seed.sql, then tests.sql. A new project
-- gets all of this from schema.sql and must not run this file.
-- Eras that are already open stay open. Questions a player has seen count as completed, because the old
-- rules did not keep which ones were right. It either finishes or changes nothing.

begin;

alter table public.modes add column progress_milestones integer[] not null default '{40,70,95,100}';
alter table public.modes alter column progress_milestones drop default;

alter table public.era_requirements
  add column percent integer not null default 40 check (percent between 1 and 100);
alter table public.era_requirements
  alter column percent drop default,
  drop column metres,
  drop column animals;

alter table public.game_saves add column completed_question_ids text[] not null default '{}';
update public.game_saves set completed_question_ids = seen_question_ids;

drop function private.choose_question(public.game_saves, public.modes);

-- The rest is the same as in schema.sql.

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

create function private.era_percent(s public.game_saves, p_era integer) returns integer
language sql stable set search_path = '' as $$
  select coalesce(100 * count(*) filter (where q.id = any (s.completed_question_ids))
    / nullif(count(*), 0), 0)::integer
  from public.questions q where q.era = p_era and q.is_active
$$;

revoke execute on function private.choose_question(public.game_saves, public.modes, boolean),
  private.era_percent(public.game_saves, integer) from public, anon, authenticated;

create or replace function private.game_json(who uuid, m public.modes) returns jsonb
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
        -- The latest milestone reached, or null before the first one.
        'progress', (select max(x) from unnest(m.progress_milestones) x
                     where x <= private.era_percent(s, e.number)))
        order by e.number)
      from public.eras e
      left join public.era_requirements r on r.era = e.number and r.mode = m.id
      where e.is_released),
    'save', the_save);
end $$;

create or replace function public.get_game(p_mode text default null) returns jsonb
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

create or replace function public.start_game(p_mode text default null) returns jsonb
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

create or replace function public.submit_answer(p_question_id text, p_choice integer,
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
    s.completed_question_ids := array_remove(s.completed_question_ids, q.id) || q.id;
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
    'source_url', q.source_url, 'credit', q.credit, 'unlocks', unlocks);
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

create or replace function public.play_era(p_era integer, p_mode text default null) returns jsonb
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

commit;

select 'Change 2 is in. Now run seed.sql, then tests.sql' as result;
