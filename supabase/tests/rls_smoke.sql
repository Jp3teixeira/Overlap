-- =============================================================================
-- Overlap — teste rápido de segurança (RLS)
-- Correr no SQL Editor do Supabase DEPOIS do bootstrap (equipa + membros criados).
-- Tudo corre dentro de uma transação com ROLLBACK: não deixa dados nenhuns.
-- Resultado esperado: 4 mensagens "PASS" e nenhum "FAIL".
-- Correr sempre que mexeres em políticas ou criares tabelas novas.
-- =============================================================================
begin;

select set_config('test.team_id',
  (select id::text from public.teams order by created_at limit 1), true);
select set_config('test.member_id',
  (select user_id::text from public.team_members
   where team_id = current_setting('test.team_id')::uuid and role in ('owner', 'coach')
   limit 1), true);

-- A) Visitante anónimo: não pode ler nada
set local role anon;
do $$ begin
  begin
    perform 1 from public.exercises limit 1;
    raise exception 'FAIL A: anónimo conseguiu ler exercícios';
  exception when insufficient_privilege then
    raise notice 'PASS A: anónimo sem acesso';
  end;
end $$;
reset role;

-- B) Utilizador autenticado que NÃO é da equipa: não vê nem escreve nada
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}';
do $$
declare n int; t text;
begin
  foreach t in array array['teams', 'team_members', 'exercises',
                           'training_sessions', 'training_session_exercises'] loop
    execute format('select count(*) from public.%I', t) into n;
    if n <> 0 then raise exception 'FAIL B: estranho vê % linhas em %', n, t; end if;
  end loop;
  begin
    insert into public.exercises (team_id, name, tags)
    values (current_setting('test.team_id')::uuid, 'Intruso', '{aquecimento}');
    raise exception 'FAIL B: estranho inseriu um exercício';
  exception when insufficient_privilege then null;
  end;
  raise notice 'PASS B: estranho não vê nem escreve nada';
end $$;
reset role;

-- C) Treinador da equipa: lê e escreve exercícios, treinos e o plano do treino
set local role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub', current_setting('test.member_id'), 'role', 'authenticated')::text, true);
do $$
declare eid uuid; sid uuid;
begin
  insert into public.exercises (team_id, name, tags)
  values (current_setting('test.team_id')::uuid, 'Exercício Teste', '{aquecimento}') returning id into eid;
  insert into public.training_sessions (team_id, session_date)
  values (current_setting('test.team_id')::uuid, current_date) returning id into sid;
  insert into public.training_session_exercises (team_id, session_id, exercise_id, position, duration_min)
  values (current_setting('test.team_id')::uuid, sid, eid, 0, 15);
  if (select count(*) from public.training_session_exercises where session_id = sid) <> 1 then
    raise exception 'FAIL C: treinador não vê o plano do treino';
  end if;
  raise notice 'PASS C: treinador lê e escreve exercícios e treinos';
end $$;
reset role;

-- D) Partilha por link (0006): quem tem o token lê só aquele plano; sem token, nada
select set_config('test.share_token', gen_random_uuid()::text, true);
update public.training_sessions set share_token = current_setting('test.share_token')::uuid
where id = (select id from public.training_sessions
            where team_id = current_setting('test.team_id')::uuid order by created_at desc limit 1);
set local role anon;
do $$ begin
  if public.get_shared_session(current_setting('test.share_token')::uuid) is null then
    raise exception 'FAIL D: o link partilhado não devolve o treino';
  end if;
  if public.get_shared_session(gen_random_uuid()) is not null then
    raise exception 'FAIL D: um token qualquer devolveu um treino';
  end if;
  begin
    perform 1 from public.training_sessions limit 1;
    raise exception 'FAIL D: anónimo leu a tabela de treinos';
  exception when insufficient_privilege then null;
  end;
  raise notice 'PASS D: link partilhado só abre aquele treino';
end $$;
reset role;

rollback;
