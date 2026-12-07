-- FASE 3 · Lotes de 10 videos (video_batches + video_briefs)
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Flujo: lote (pendiente_briefs) → el agente marketing-noveka inserta 10 briefs (briefs_listos)
--        → el equipo aprueba en Aliados (approve_video_batch crea 10 video_jobs)
--        → guion + diseño + audio + render (video_jobs) → brief listo → programado → publicado.
--
-- Seguridad: RLS en todo. Las políticas usan public.is_noveka_team(); hoy equivale a
-- "usuario autenticado con perfil activo". Cuando en la FASE 5 se endurezcan profiles
-- y el registro de usuarios, estas tablas quedan protegidas sin tocarlas.

-- ───────────── Helper de equipo ─────────────
create or replace function public.is_noveka_team()
returns boolean
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_active
  );
$$;

revoke execute on function public.is_noveka_team() from public, anon;
grant execute on function public.is_noveka_team() to authenticated;

-- ───────────── updated_at automático ─────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ───────────── Lotes ─────────────
create table if not exists public.video_batches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) default auth.uid(),
  objetivo text not null check (char_length(objetivo) between 3 and 500),
  semana_inicio date,
  metrica_principal text,
  estrategia text,
  estado text not null default 'pendiente_briefs'
    check (estado in ('pendiente_briefs','briefs_listos','en_produccion','completado','cancelado'))
);

create index if not exists video_batches_created_at_idx on public.video_batches (created_at desc);

drop trigger if exists video_batches_updated_at on public.video_batches;
create trigger video_batches_updated_at before update on public.video_batches
  for each row execute function public.set_updated_at();

-- ───────────── Briefs (10 por lote) ─────────────
create table if not exists public.video_briefs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  batch_id uuid not null references public.video_batches(id) on delete cascade,
  posicion smallint not null check (posicion between 1 and 10),
  nicho text not null,
  angulo text not null,
  pilar smallint check (pilar between 1 and 5),
  formato text not null,                       -- uno de VIDEO_FORMAT_TYPES (src/types/videoStudio.ts)
  estilo_animacion text not null check (estilo_animacion in ('F1','F2','F3','F4','F5','F6')),
  objetivo text,
  titulo text not null,
  descripcion text,
  hashtags text[] not null default '{}',
  cta text,
  cta_keyword text,
  red text not null check (red in ('tiktok','instagram','youtube','facebook','linkedin')),
  scheduled_at timestamptz,
  duration_seconds integer not null default 35 check (duration_seconds between 15 and 60),
  notas_retencion text,
  por_que jsonb not null default '{}'::jsonb,
  estado text not null default 'borrador'
    check (estado in ('borrador','aprobado','descartado','en_produccion','listo','programado','publicado')),
  job_id uuid unique references public.video_jobs(id) on delete set null,
  published_url text,
  metricas jsonb not null default '{}'::jsonb,
  unique (batch_id, posicion)
);

create index if not exists video_briefs_batch_idx on public.video_briefs (batch_id, posicion);
create index if not exists video_briefs_scheduled_idx on public.video_briefs (scheduled_at) where estado = 'programado';

drop trigger if exists video_briefs_updated_at on public.video_briefs;
create trigger video_briefs_updated_at before update on public.video_briefs
  for each row execute function public.set_updated_at();

-- ───────────── RLS ─────────────
alter table public.video_batches enable row level security;
alter table public.video_briefs enable row level security;

create policy "batches_select_team" on public.video_batches for select to authenticated
  using (public.is_noveka_team());
create policy "batches_insert_team" on public.video_batches for insert to authenticated
  with check (public.is_noveka_team() and created_by = auth.uid());
create policy "batches_update_team" on public.video_batches for update to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

create policy "briefs_select_team" on public.video_briefs for select to authenticated
  using (public.is_noveka_team());
create policy "briefs_insert_team" on public.video_briefs for insert to authenticated
  with check (public.is_noveka_team());
create policy "briefs_update_team" on public.video_briefs for update to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());
create policy "briefs_delete_borrador" on public.video_briefs for delete to authenticated
  using (public.is_noveka_team() and estado in ('borrador','descartado'));

-- Sin políticas para anon: el público no ve ni escribe lotes ni briefs.

-- ───────────── Aprobar un lote (idempotente) ─────────────
-- Crea un video_job por cada brief no descartado que aún no tenga job.
-- Se puede llamar dos veces sin duplicar: los briefs con job_id se saltan.
create or replace function public.approve_video_batch(p_batch_id uuid)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_count integer := 0;
  v_job uuid;
  r record;
begin
  if not public.is_noveka_team() then
    raise exception 'No autorizado';
  end if;

  perform 1 from public.video_batches
   where id = p_batch_id and estado in ('briefs_listos','en_produccion')
   for update;
  if not found then
    raise exception 'El lote no existe o todavía no tiene briefs listos';
  end if;

  for r in
    select * from public.video_briefs
     where batch_id = p_batch_id
       and estado in ('borrador','aprobado')
       and job_id is null
     order by posicion
     for update
  loop
    insert into public.video_jobs (niche, angle, format_type, duration_seconds, cta, notes, publish_channels, status)
    values (
      r.nicho,
      r.angulo,
      r.formato,
      r.duration_seconds,
      r.cta,
      concat_ws(E'\n',
        'Lote ' || p_batch_id::text || ' · brief #' || r.posicion,
        'Estilo: ' || r.estilo_animacion,
        'Título: ' || r.titulo,
        nullif(r.notas_retencion, '')),
      array[case r.red
              when 'tiktok' then 'TikTok'
              when 'instagram' then 'Instagram Reels'
              when 'youtube' then 'YouTube Shorts'
              when 'facebook' then 'Facebook'
              else 'LinkedIn' end],
      'pending_script'
    )
    returning id into v_job;

    update public.video_briefs
       set job_id = v_job, estado = 'en_produccion'
     where id = r.id;

    v_count := v_count + 1;
  end loop;

  update public.video_batches set estado = 'en_produccion' where id = p_batch_id;
  return v_count;
end;
$$;

revoke execute on function public.approve_video_batch(uuid) from public, anon;
grant execute on function public.approve_video_batch(uuid) to authenticated;

-- ───────────── Sincronizar brief cuando el render termina ─────────────
create or replace function public.sync_brief_from_job()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if new.status = 'done' and old.status is distinct from 'done' then
    update public.video_briefs set estado = 'listo'
     where job_id = new.id and estado = 'en_produccion';

    -- Si todos los briefs vivos del lote están listos o más allá, el lote queda completado.
    update public.video_batches b set estado = 'completado'
     where b.id = (select batch_id from public.video_briefs where job_id = new.id)
       and b.estado = 'en_produccion'
       and not exists (
         select 1 from public.video_briefs x
          where x.batch_id = b.id
            and x.estado in ('borrador','aprobado','en_produccion'));
  end if;
  return new;
end;
$$;

drop trigger if exists video_jobs_sync_brief on public.video_jobs;
create trigger video_jobs_sync_brief after update of status on public.video_jobs
  for each row execute function public.sync_brief_from_job();

-- ───────────── Realtime ─────────────
-- La UI ya se suscribe a video_jobs, pero la tabla no estaba en la publicación.
do $$
declare t text;
begin
  foreach t in array array['video_jobs','video_batches','video_briefs'] loop
    if not exists (
      select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
