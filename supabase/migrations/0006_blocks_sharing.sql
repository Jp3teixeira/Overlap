-- =============================================================================
-- 0006 — Treino por partes, "editado por" e partilha só de leitura
-- Só acrescenta (nada é apagado). Pode correr antes ou depois da 0005.
-- =============================================================================

-- 1) Partes do treino (inicial / fundamental / final). Cada item vive numa parte.
create type public.session_block as enum ('inicial', 'fundamental', 'final');

alter table public.training_session_exercises
  add column block public.session_block not null default 'fundamental';

-- Os itens que já existem: exercícios de aquecimento vão para a parte inicial.
update public.training_session_exercises t
set block = 'inicial'
from public.exercises e
where e.id = t.exercise_id
  and e.team_id = t.team_id
  and 'aquecimento' = any (e.tags);


-- 2) Quem mexeu por último no treino (para os 2 treinadores se alinharem).
alter table public.training_sessions
  add column updated_by uuid default auth.uid() references auth.users (id) on delete set null;

create or replace function public.set_updated_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$$;

create trigger training_sessions_updated_by before update on public.training_sessions
  for each row execute function public.set_updated_by();

-- Mexer no plano (juntar, tirar, minutos, ordem) conta como mexer no treino.
-- security invoker: a RLS de training_sessions aplica-se normalmente.
create or replace function public.touch_training_session()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.training_sessions
  set updated_at = now()
  where id = coalesce(new.session_id, old.session_id)
    and updated_at < now();
  return null;
end;
$$;

create trigger tse_touch_session after insert or update or delete on public.training_session_exercises
  for each row execute function public.touch_training_session();


-- 3) Partilha só de leitura por link. Sem token = não partilhado.
alter table public.training_sessions
  add column share_token uuid unique;

-- Lê um treino partilhado pelo token. security definer: quem tem o link não tem conta.
-- Devolve só o plano (sem dados de pessoas nem caminhos de imagens).
create or replace function public.get_shared_session(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'team_name', tm.name,
    'session', jsonb_build_object(
      'session_date', s.session_date,
      'start_time', s.start_time,
      'target_duration_min', s.target_duration_min,
      'objectives', s.objectives,
      'expected_players', s.expected_players,
      'space', s.space,
      'notes', s.notes,
      'status', s.status
    ),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'block', i.block,
        'duration_min', i.duration_min,
        'notes', i.notes,
        'custom_title', i.custom_title,
        'exercise', case when e.id is null then null else jsonb_build_object(
          'name', e.name,
          'tags', e.tags,
          'diagram', e.diagram,
          'description', e.description,
          'organization', e.organization,
          'objectives', e.objectives,
          'coaching_points', e.coaching_points,
          'success_criteria', e.success_criteria,
          'rules', e.rules,
          'variants', e.variants,
          'space', e.space,
          'equipment', e.equipment,
          'min_players', e.min_players,
          'max_players', e.max_players
        ) end
      ) order by i.position, i.created_at)
      from public.training_session_exercises i
      left join public.exercises e on e.id = i.exercise_id and e.team_id = i.team_id
      where i.session_id = s.id and i.team_id = s.team_id
    ), '[]'::jsonb)
  )
  from public.training_sessions s
  join public.teams tm on tm.id = s.team_id
  where p_token is not null and s.share_token = p_token;
$$;

revoke execute on function public.get_shared_session(uuid) from public;
grant  execute on function public.get_shared_session(uuid) to anon, authenticated;
