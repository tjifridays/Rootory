-- Change 1 (F19): tree fruits and guardian looks. For the live project only: run it once, then seed.sql,
-- then tests.sql. A new project gets all of this from schema.sql and must not run this file.
-- It changes no player's progress. It either finishes or changes nothing.

begin;

alter table public.modes
  add column fruit_section_metres integer not null default 50 check (fruit_section_metres > 0),
  add column fruit_step_metres    integer not null default 10 check (fruit_step_metres > 0);
alter table public.modes
  alter column fruit_section_metres drop default,
  alter column fruit_step_metres drop default;

create table public.guardian_looks (           -- F19: the colours that fruits unlock
  id            text primary key,              -- also in the name of the drawings
  position      integer not null unique,
  name          text not null,
  fruits_needed integer not null check (fruits_needed >= 0)  -- 0 is the look that everyone has
);
alter table public.guardian_looks enable row level security;
revoke all on public.guardian_looks from public, anon, authenticated;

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
revoke execute on function private.fruits(integer, public.modes) from public, anon, authenticated;

-- The next two are the same as in schema.sql, and replace the old ones.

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
        'metres_needed', coalesce(r.metres, 0), 'animals_needed', coalesce(r.animals, 1))
        order by e.number)
      from public.eras e
      left join public.era_requirements r on r.era = e.number and r.mode = m.id
      where e.is_released),
    'save', the_save);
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
    if found and new_height >= need.metres and cardinality(s.animals) >= need.animals then
      s.highest_era := need.era;
      s.current_era := need.era;
      unlocks := unlocks || jsonb_build_object('type', 'era', 'number', need.era);
    end if;
  end if;

  s.last_result := jsonb_build_object('question_id', q.id, 'correct', correct,
    'choice', p_choice, 'answer', q.answer, 'explanation', q.explanation,
    'source_url', q.source_url, 'credit', q.credit, 'unlocks', unlocks);
  if q.id <> all (s.seen_question_ids) then
    s.seen_question_ids := s.seen_question_ids || q.id;
  end if;
  s.since_special := case when special then 0 else s.since_special + 1 end;
  s := private.choose_question(s, m);

  update public.game_saves set
    total_correct = s.total_correct, animals = s.animals, cycle_correct = s.cycle_correct,
    cycle_missed = s.cycle_missed, highest_era = s.highest_era, current_era = s.current_era,
    since_special = s.since_special, seen_question_ids = s.seen_question_ids,
    question_id = s.question_id, last_result = s.last_result, updated_at = now()
  where user_id = who and mode = m.id;

  return private.game_json(who, m) || jsonb_build_object('result', s.last_result);
end $$;

commit;

select 'Change 1 is in. Now run seed.sql, then tests.sql' as result;
