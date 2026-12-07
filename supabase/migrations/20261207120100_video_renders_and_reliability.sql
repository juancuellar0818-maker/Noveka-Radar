-- FASE 3 · Bucket de renders + confiabilidad del render
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Contexto verificado el 2026-12-07 en el proyecto Noveka:
-- - El bucket video-renders YA existe en producción (privado) con la política renders_read_team,
--   pero no estaba en ninguna migración del repo. Esta migración lo deja versionado sin romper nada
--   (todo es idempotente).
-- - render_app.py sube el MP4 con la clave secreta (bypassa RLS), así que no hace falta política
--   de escritura para el equipo en video-renders.

-- ───────────── Bucket video-renders ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('video-renders', 'video-renders', false, 524288000, array['video/mp4'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'storage' and tablename = 'objects' and policyname = 'renders_read_team'
  ) then
    create policy "renders_read_team" on storage.objects for select to authenticated
      using (bucket_id = 'video-renders');
  end if;
end $$;

-- ───────────── Bucket video-audio: límites y reintento de subida ─────────────
-- Hoy la subida usa upsert:false y no hay política UPDATE: si una subida falla a medias
-- o hay que cambiar el audio, el archivo ya existe y no se puede reemplazar.
update storage.buckets
   set file_size_limit = 52428800,  -- 50 MB, igual que la validación del front
       allowed_mime_types = array['audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/wave','audio/mp4','audio/x-m4a']
 where id = 'video-audio';

do $$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'storage' and tablename = 'objects' and policyname = 'audio_update_team'
  ) then
    create policy "audio_update_team" on storage.objects for update to authenticated
      using (bucket_id = 'video-audio') with check (bucket_id = 'video-audio');
  end if;
end $$;

-- ───────────── Columnas de control del render ─────────────
alter table public.video_jobs
  add column if not exists render_started_at timestamptz,
  add column if not exists render_attempts integer not null default 0,
  add column if not exists render_claimed_at timestamptz;  -- lo marca render_app.py al tomar el job

-- ───────────── Renders atascados ─────────────
-- Modal corta la función a los 20 min (timeout=1200). Si el contenedor muere, nadie marca el
-- job como failed y queda en "rendering" para siempre. Esta función lo pasa a failed para que
-- se pueda reintentar. La llama la UI al cargar el Estudio (y opcionalmente pg_cron).
create or replace function public.fail_stale_video_renders(p_max_minutes integer default 25)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_count integer;
begin
  update public.video_jobs
     set status = 'failed',
         error = 'El render no terminó en ' || p_max_minutes || ' minutos. Puedes reintentarlo.',
         updated_at = now()
   where status = 'rendering'
     and coalesce(render_started_at, updated_at) < now() - make_interval(mins => p_max_minutes);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.fail_stale_video_renders(integer) from public, anon;
grant execute on function public.fail_stale_video_renders(integer) to authenticated;

-- ───────────── Iniciar render de forma atómica ─────────────
-- Reemplaza el UPDATE suelto del front: solo pasa a rendering si el job está en un estado
-- renderizable, tiene guion y código, y no supera 3 intentos. Dos clics seguidos no disparan dos renders.
create or replace function public.start_video_render(p_job_id uuid)
returns public.video_jobs
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_job public.video_jobs;
begin
  update public.video_jobs j
     set status = 'rendering',
         error = null,
         render_started_at = now(),
         render_claimed_at = null,
         render_attempts = j.render_attempts + 1,
         updated_at = now()
   where j.id = p_job_id
     and j.status in ('code_ready','audio_uploaded','failed')
     and j.render_attempts < 3
     and exists (select 1 from public.video_scripts s where s.job_id = j.id)
     and exists (select 1 from public.video_code c where c.job_id = j.id)
  returning j.* into v_job;

  if v_job.id is null then
    raise exception 'No se puede renderizar: el video no está listo, ya se está renderizando o superó 3 intentos';
  end if;
  return v_job;
end;
$$;

revoke execute on function public.start_video_render(uuid) from public, anon;
grant execute on function public.start_video_render(uuid) to authenticated;

-- Una versión nueva del código reinicia el contador de intentos.
create or replace function public.reset_render_attempts_on_new_code()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  update public.video_jobs set render_attempts = 0 where id = new.job_id;
  return new;
end;
$$;

drop trigger if exists video_code_reset_attempts on public.video_code;
create trigger video_code_reset_attempts after insert on public.video_code
  for each row execute function public.reset_render_attempts_on_new_code();

-- ───────────── Opcional: barrido automático cada 10 min con pg_cron ─────────────
-- pg_cron está disponible pero NO instalado en el proyecto. Activarlo solo si Juan José lo aprueba:
-- create extension if not exists pg_cron;
-- select cron.schedule('noveka-fail-stale-renders', '*/10 * * * *',
--   $$select public.fail_stale_video_renders(25)$$);
