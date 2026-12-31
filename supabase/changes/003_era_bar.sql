-- Change 3 (F08): an era's progress bar moves with every completed question, from 40% on.
-- For the live project only: run it once, after change 2, then seed.sql, then tests.sql. A new project
-- gets all of this from schema.sql and must not run this file.
-- It changes no player's progress. It either finishes or changes nothing.

begin;

alter table public.modes add column progress_from integer not null default 40 check (progress_from between 1 and 100);
alter table public.modes alter column progress_from drop default, drop column progress_milestones;

-- The same as in schema.sql.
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
        -- Null until there is enough to show.
        'progress', (select x from private.era_percent(s, e.number) x where x >= m.progress_from))
        order by e.number)
      from public.eras e
      left join public.era_requirements r on r.era = e.number and r.mode = m.id
      where e.is_released),
    'save', the_save);
end $$;

commit;

select 'Change 3 is in. Now run seed.sql, then tests.sql' as result;
