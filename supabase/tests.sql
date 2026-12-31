-- Rootory backend tests. Paste into the Supabase SQL Editor and run, after schema.sql and seed.sql.
-- Everything happens inside a transaction that is undone at the end, so no data changes.
-- They expect the numbers in seed.sql: change a rule there, and change its test here too.
-- Success shows "All backend tests passed". A failure shows a red error that names the test.

begin;

create function pg_temp.sign_in(who uuid) returns void language plpgsql as $$
begin
  insert into auth.users (id) values (who) on conflict do nothing;
  perform set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', who::text, true);
end $$;

-- Answers the waiting question, right or wrong, and returns the reply.
create function pg_temp.play(want_right boolean, p_mode text default null) returns jsonb
language plpgsql as $$
declare q public.questions;
begin
  select * into q from public.questions
  where id = public.get_game(p_mode) #>> '{save,question,id}';
  return public.submit_answer(q.id,
    case when want_right then q.answer else (q.answer + 1) % cardinality(q.options) end, p_mode);
end $$;

create function pg_temp.play_many(n integer, want_right boolean, p_mode text default null)
returns jsonb language plpgsql as $$
declare g jsonb;
begin
  for i in 1..n loop g := pg_temp.play(want_right, p_mode); end loop;
  return g;
end $$;

create function pg_temp.ok(test text, passed boolean) returns void language plpgsql as $$
begin
  if passed is not true then raise exception 'FAILED: %', test; end if;
end $$;

-- F18: the reply has the story and source of each guardian that the player owns, and of no other.
create function pg_temp.own_legends(g jsonb, expected integer) returns boolean language sql as $$
  select count(*) filter (where a ->> 'legend' is not null) = expected
    and bool_and((a ->> 'legend' is not null) = ((g #> '{save,animals}') ? (a ->> 'id'))
      and (a ->> 'legend_source_url' is not null) = ((g #> '{save,animals}') ? (a ->> 'id')))
  from jsonb_array_elements(g -> 'animals') a
$$;

do $$
declare
  g jsonb; g2 jsonb; first_id text; last_id text; this_id text;
  same_seen text[] := '{}'; rumour_seen text[] := '{}'; kind text; n integer;
  fruit_heights integer[]; done text[] := '{}'; is_right boolean;
begin
  -- F09: the question bank
  perform pg_temp.ok('F09 at least 15 standard questions in each released era, from Asia and the West',
    not exists (select 1 from public.eras e where e.is_released and (
      (select count(*) from public.questions q where q.era = e.number and q.type = 'standard' and q.is_active) < 15
      or not exists (select 1 from public.questions q where q.era = e.number and q.region in ('asia','both') and q.is_active)
      or not exists (select 1 from public.questions q where q.era = e.number and q.region in ('west','both') and q.is_active))));
  perform pg_temp.ok('F09 standard questions have an era and 4 options, special cards have no era and 2',
    not exists (select 1 from public.questions q join public.question_types t on t.id = q.type
      where case when t.is_special then q.era is not null or cardinality(q.options) <> 2
                 else q.era is null or cardinality(q.options) <> 4 end));
  perform pg_temp.ok('F09 options within a question all differ',
    not exists (select 1 from public.questions q
      where (select count(distinct o) from unnest(q.options) o) <> cardinality(q.options)));
  perform pg_temp.ok('F09 no source was checked in the future',
    not exists (select 1 from public.questions where checked_on > current_date + 1));

  -- F18: guardian legends
  perform pg_temp.ok('F18 all 12 guardians have a story and an https source',
    (select count(*) from public.animals a where a.legend <> '' and a.legend_source_url like 'https://%') = 12
    and (select count(*) from public.animals) = 12);

  -- F01: a new game
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000001');
  perform pg_temp.ok('F01 a new player has no save', public.get_game() -> 'save' = 'null'::jsonb);
  g := public.start_game();
  perform pg_temp.ok('F01 0 m, one animal, Era 1', (g #>> '{save,height}')::int = 0
    and jsonb_array_length(g #> '{save,animals}') = 1 and (g #>> '{save,current_era}')::int = 1);
  perform pg_temp.ok('F18 a new player gets the story of the first guardian only', pg_temp.own_legends(g, 1));
  perform pg_temp.ok('F01 starting again keeps the same game', public.start_game() -> 'save' = g -> 'save');
  perform pg_temp.ok('the waiting question does not reveal its answer',
    not (g #> '{save,question}' ?| array['answer', 'explanation', 'source_url']));
  perform pg_temp.ok('F08 only released eras are listed', jsonb_array_length(g -> 'eras')
    = (select count(*) from public.eras where is_released));

  -- F02, F03: a double press or a repeated request counts once
  first_id := g #>> '{save,question,id}';
  g := pg_temp.play(true);
  perform pg_temp.ok('F03 the result has an explanation and a source',
    g #>> '{result,explanation}' <> '' and g #>> '{result,source_url}' like 'https://%');
  g2 := public.submit_answer(first_id, 0);
  perform pg_temp.ok('F02 the second press changes nothing and repeats the result',
    g2 -> 'save' = g -> 'save' and g2 -> 'result' = g -> 'result');

  -- F04, F05: 3 right, 1 wrong, 6 right, 1 right
  g := pg_temp.play_many(2, true);
  g := pg_temp.play(false);
  perform pg_temp.ok('F04 a wrong answer never shrinks the tree', (g #>> '{save,height}')::int = 3);
  perform pg_temp.ok('F05 progress is 3 of 10 after the mistake',
    (g #>> '{save,animal_progress}')::int = 3 and (g #>> '{save,animal_target}')::int = 10);
  g := pg_temp.play_many(6, true);
  perform pg_temp.ok('F05 no unlock at 9 of 10', jsonb_array_length(g #> '{save,animals}') = 1);
  g := pg_temp.play(true);
  perform pg_temp.ok('F05 the 10th unlocks one animal and the target returns to 5',
    jsonb_array_length(g #> '{save,animals}') = 2 and (g #>> '{save,animal_target}')::int = 5
    and g #>> '{result,unlocks,0,type}' = 'animal');

  perform pg_temp.ok('F08 a mistake and only 2 animals do not keep Era 2 closed',
    (g #>> '{save,highest_era}')::int = 2);
  g := pg_temp.play_many(5, true);

  -- F08: the judge's path, 10 right in a row
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000002');
  perform public.start_game();
  g := pg_temp.play_many(10, true);
  perform pg_temp.ok('F08 10 in a row (8 of the 20 Era 1 questions) opens Era 2, announced after the animal',
    (g #>> '{save,current_era}')::int = 2 and g #>> '{result,unlocks,0,type}' = 'animal'
    and g #>> '{result,unlocks,-1,type}' = 'era');
  perform pg_temp.ok('F18 with 3 guardians, a player gets those 3 stories', pg_temp.own_legends(g, 3));
  perform pg_temp.ok('F08 an era that is not released never opens',
    (pg_temp.play_many(15, true) #>> '{save,highest_era}')::int
      = (select max(number) from public.eras where is_released));

  -- F14: the story puzzle, 20 right in a row
  perform pg_temp.ok('F14 four pieces, numbered 1 to 4, each with a title and a text',
    (select array_agg(p.number order by p.number) from public.story_pieces p) = array[1, 2, 3, 4]
    and not exists (select 1 from public.story_pieces p where p.title = '' or p.body = ''));
  perform pg_temp.ok('F14 no source was checked in the future',
    not exists (select 1 from public.story_pieces p where p.checked_on > current_date + 1));
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000004');
  perform public.start_game();
  for i in 1..20 loop
    g := pg_temp.play(true);
    perform pg_temp.ok('F14 one piece at 5, 10, 15 and 20 m, and at no other height',
      jsonb_path_query_array(g, '$.result.unlocks[*] ? (@.type == "story").number')
        = case when i % 5 = 0 then jsonb_build_array(i / 5) else '[]' end);
    perform pg_temp.ok('F14 the save holds every piece so far, in order',
      jsonb_path_query_array(g, '$.save.story_pieces[*].number')
        = (select coalesce(jsonb_agg(x order by x), '[]') from generate_series(1, i / 5) x));
    if i = 10 then
      perform pg_temp.ok('F14, F19 at 10 m the order is guardian, piece, fruit, era',
        jsonb_path_query_array(g, '$.result.unlocks[*].type') = '["animal", "story", "fruit", "era"]');
    end if;
  end loop;
  perform pg_temp.ok('F14 a piece comes with its title, text and source',
    g #>> '{save,story_pieces,0,title}' <> '' and g #>> '{save,story_pieces,0,body}' <> ''
    and g #>> '{save,story_pieces,0,source_url}' like 'https://%');
  for i in 21..30 loop
    g := pg_temp.play(true);
    perform pg_temp.ok('F14 there is never a fifth piece',
      jsonb_array_length(g #> '{save,story_pieces}') = 4
      and not jsonb_path_exists(g, '$.result.unlocks[*] ? (@.type == "story")'));
  end loop;

  -- F19: fruits and guardian looks
  perform pg_temp.ok('F19 a new game has no fruit, and the first grows at 10 m',
    (select (f.grown, f.next_at) = (0, 10) from public.modes m, private.fruits(0, m) f where m.is_default));
  perform pg_temp.ok('F19 the first look needs no fruit, and the others need more and more',
    (select array_agg(l.fruits_needed order by l.position) from public.guardian_looks l) = array[0, 3, 4, 5, 6, 7]);
  perform pg_temp.ok('F19 the looks come with the game', jsonb_array_length(g -> 'looks') = 6
    and g #> '{looks,1}' = '{"id": "lotus", "name": "Lotus pink", "fruits_needed": 3}');
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000005');
  perform public.start_game();
  fruit_heights := '{}';
  for i in 1..215 loop
    g := pg_temp.play(true);
    if jsonb_path_exists(g, '$.result.unlocks[*] ? (@.type == "fruit")') then
      fruit_heights := fruit_heights || i;
      perform pg_temp.ok('F19 fruits are numbered in order, one at a time',
        jsonb_path_query_array(g, '$.result.unlocks[*] ? (@.type == "fruit").number')
          = jsonb_build_array(cardinality(fruit_heights)));
    end if;
    perform pg_temp.ok('F19 the save counts the fruits, and the next one is higher',
      (g #>> '{save,fruits}')::int = cardinality(fruit_heights) and (g #>> '{save,next_fruit}')::int > i);
  end loop;
  perform pg_temp.ok('F19 every 10 m up to 50, then every 20 m, then 30, then 40',
    fruit_heights = array[10, 20, 30, 40, 50, 70, 90, 110, 140, 170, 210]
    and (g #>> '{save,next_fruit}')::int = 260);
  g := pg_temp.play(false);
  perform pg_temp.ok('F19 a wrong answer grows no fruit and takes none away',
    (g #>> '{save,fruits}')::int = 11 and g #> '{result,unlocks}' = '[]');

  -- S5: switching eras
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000004');
  g := public.get_game();
  g := public.play_era(1);
  perform pg_temp.ok('S5 an open era can be played again', (g #>> '{save,current_era}')::int = 1
    and coalesce((g #>> '{save,question,era}')::int, 1) = 1);
  perform pg_temp.ok('S5 choosing the current era cannot skip a question',
    public.play_era(1) #> '{save,question}' = g #> '{save,question}');
  begin
    perform public.play_era(9);
    raise exception 'FAILED: S5 a locked era was opened';
  exception when raise_exception then
    if sqlerrm like 'FAILED%' then raise; end if;
  end;

  -- F08: the progress of an era on S5, and the milestones that S3 announces
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000006');
  g := public.start_game();
  perform pg_temp.ok('F08 Era 2 needs 40% of Era 1, and a new game is at 0%',
    (g #>> '{eras,1,percent_needed}')::int = 40 and (g #>> '{eras,0,progress}')::int = 0);
  n := 0;                                      -- Era 1 questions completed, of 20
  while n < 20 loop
    kind := g #>> '{save,question,type}';
    g := pg_temp.play(kind = 'standard');      -- every special card wrong: only the era's own questions count
    if kind = 'standard' then n := n + 1; end if;
    perform pg_temp.ok('F08 the progress moves with every completed question', (g #>> '{eras,0,progress}')::int = 5 * n);
    perform pg_temp.ok('F08 Era 2 opens at 40% and not before', (g #>> '{save,highest_era}')::int = case when n < 8 then 1 else 2 end);
    perform pg_temp.ok('F08 an answer announces 40, 70, 95 and 100% once, and nothing else', g #> '{result,progress}'
      = case when kind = 'standard' and 5 * n in (40, 70, 95, 100)
          then jsonb_build_object('era', 1, 'percent', 5 * n) else 'null' end);
    if n = 8 and (g #>> '{save,current_era}')::int = 2 then g := public.play_era(1); end if;
  end loop;

  -- F02: with mistakes, a question answered right waits, and one answered wrong comes back until it is right
  n := (select count(*) from public.questions q left join public.eras e on e.number = q.era
        where q.is_active and coalesce(e.is_released, true));
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000007');
  g := public.start_game();
  for i in 1..2000 loop
    exit when cardinality(done) = n;
    this_id := g #>> '{save,question,id}';
    perform pg_temp.ok('F02 nothing answered right repeats before everything is', this_id <> all (done));
    perform pg_temp.ok('F02 a question comes twice in a row only when it is the last one left',
      this_id is distinct from last_id or cardinality(done) = n - 1
      or (select count(*) from public.questions q where q.is_active and q.id <> all (done)
          and (q.era is null or q.era = (g #>> '{save,current_era}')::int)) = 1);
    last_id := this_id;
    is_right := random() < 0.6;
    g := pg_temp.play(is_right);
    if is_right then done := done || this_id; end if;
  end loop;
  perform pg_temp.ok('F02 every question of every open era was asked until it was right', cardinality(done) = n);
  perform pg_temp.ok('F08 every era is at 100%',
    not jsonb_path_exists(g, '$.eras[*] ? (@.progress != 100)'));
  g := pg_temp.play(false);
  perform pg_temp.ok('F08 progress never falls in a later round',
    not jsonb_path_exists(g, '$.eras[*] ? (@.progress != 100)'));

  -- S5: a finished era can be chosen while another still has questions
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000008');
  g := public.start_game();
  while (g #>> '{save,current_era}')::int = 1 loop g := pg_temp.play(true); end loop;
  while (g #>> '{save,current_era}')::int = 2 loop g := pg_temp.play(true); end loop;
  perform pg_temp.ok('F02 when Era 2 is finished, play returns to what is left of Era 1',
    (g #>> '{eras,1,progress}')::int = 100 and (g #>> '{eras,0,progress}')::int < 100
    and g #>> '{save,question,era}' = '1');
  g := public.play_era(2);
  perform pg_temp.ok('S5 a finished era can be played again', (g #>> '{save,current_era}')::int = 2);
  g := pg_temp.play_many(5, true);
  perform pg_temp.ok('S5 and play stays there', (g #>> '{save,current_era}')::int = 2);

  -- F06, F07, all animals, and two whole rounds of questions without a mistake
  last_id := null;
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000003');
  g := public.start_game();
  for i in 1..2 * n loop
    this_id := g #>> '{save,question,id}';
    kind := g #>> '{save,question,type}';
    if i % n = 1 then done := '{}'; end if;
    perform pg_temp.ok('F02 each question comes once in each round', this_id <> all (done));
    done := done || this_id;
    perform pg_temp.ok('F06 every fourth question is special, until only special cards are left',
      i > n or (kind <> 'standard') = (i % 4 = 0) or not exists (select 1 from public.questions q
        join public.eras e on e.number = q.era where e.is_released and q.is_active and q.id <> all (done)));
    perform pg_temp.ok('no question comes twice in a row', this_id is distinct from last_id);
    if i <= n and kind = 'same-time' then same_seen := same_seen || this_id; end if;
    if i <= n and kind = 'rumour' then rumour_seen := rumour_seen || this_id; end if;
    last_id := this_id;
    g := pg_temp.play(true);
  end loop;
  perform pg_temp.ok('F06 at least 6 different Same time? cards',
    (select count(distinct x) from unnest(same_seen) x) >= 6);
  perform pg_temp.ok('F07 at least 4 different Rumour or real? cards',
    (select count(distinct x) from unnest(rumour_seen) x) >= 4);
  perform pg_temp.ok('all animals are owned once each, with no extra unlock',
    (select count(distinct x) from jsonb_array_elements_text(g #> '{save,animals}') x)
      = (select count(*) from public.animals)
    and jsonb_array_length(g #> '{save,animals}') = (select count(*) from public.animals));

  -- Players are separate
  perform pg_temp.sign_in('00000000-0000-4000-8000-000000000001');
  perform pg_temp.ok('each player sees only their own game',
    (public.get_game() #>> '{save,height}')::int = 15);

  -- A withdrawn question is replaced
  this_id := public.get_game() #>> '{save,question,id}';
  update public.questions set is_active = false where id = this_id;
  perform pg_temp.ok('F09 a withdrawn question is replaced',
    public.get_game() #>> '{save,question,id}' is distinct from this_id);
  update public.questions set is_active = true where id = this_id;

  -- F17: Classic has its own save and rules
  perform public.start_game('classic');
  g := pg_temp.play_many(9, true, 'classic');
  perform pg_temp.ok('F17 Classic Era 2 is closed at 7 of the 20 Era 1 questions',
    (g #>> '{save,height}')::int = 3 and (g #>> '{save,highest_era}')::int = 1);
  g := pg_temp.play(true, 'classic');
  perform pg_temp.ok('F17, F08 and opens at 8, whatever the height',
    (g #>> '{save,height}')::int = 3 and (g #>> '{save,highest_era}')::int = 2);
  perform pg_temp.ok('F17 the Demo save is unchanged',
    (public.get_game() #>> '{save,height}')::int = 15);

  -- F10: reset
  g2 := public.get_game();
  g := public.reset_game();
  perform pg_temp.ok('F10 reset deletes this mode only', g -> 'save' = 'null'::jsonb
    and public.get_game('classic') -> 'save' <> 'null'::jsonb);
  perform pg_temp.ok('F10 answering after a reset in another tab is safe',
    public.submit_answer(g2 #>> '{save,question,id}', 0) -> 'save' = 'null'::jsonb);
end $$;

-- Access: what the website may and may not do
do $$
declare t text; f text; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    foreach t in array array['modes', 'eras', 'era_requirements', 'animals', 'question_types',
                             'questions', 'story_pieces', 'guardian_looks',
                             'game_saves'] loop
      if has_table_privilege(r, 'public.' || t, 'select, insert, update, delete, truncate') then
        raise exception 'FAILED: % can reach the table %', r, t;
      end if;
      if not (select relrowsecurity from pg_class where oid = ('public.' || t)::regclass) then
        raise exception 'FAILED: row level security is off on %', t;
      end if;
    end loop;
  end loop;
  foreach f in array array['get_game(text)', 'start_game(text)', 'submit_answer(text,integer,text)',
                           'play_era(integer,text)', 'reset_game(text)'] loop
    if has_function_privilege('anon', 'public.' || f, 'execute') then
      raise exception 'FAILED: someone who is not signed in can call %', f;
    end if;
    if not has_function_privilege('authenticated', 'public.' || f, 'execute') then
      raise exception 'FAILED: players cannot call %', f;
    end if;
  end loop;
  if has_schema_privilege('authenticated', 'private', 'usage') then
    raise exception 'FAILED: players can reach the private helpers';
  end if;
end $$;

rollback;

select 'All backend tests passed' as result;
