-- FASE 5 · Endurecimiento de seguridad
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Qué arregla:
--  1. 4 funciones sin search_path fijo.
--  2. check_api_quota_and_cooldown y handle_new_user ejecutables por anon (SECURITY DEFINER).
--  3. Cualquier usuario registrado (no solo el equipo) podía leer y editar leads, perfiles,
--     plantillas y trabajos de video. Hoy hay 1 usuario; el riesgo es un registro nuevo.
--  4. Un usuario podía cambiarse el rol o reactivarse en profiles.
--
-- Antes de aplicar, confirmar en n8n que ningún workflow llama a check_api_quota_and_cooldown
-- con la clave anon (con la service key sigue funcionando).

-- ───────────── 1 y 2. Funciones ─────────────
alter function public.normalize_lead_data()      set search_path = public, pg_temp;
alter function public.sync_multi_branch_score()  set search_path = public, pg_temp;
alter function public.handle_new_user()          set search_path = public, pg_temp;
alter function public.check_api_quota_and_cooldown(boolean, numeric) set search_path = public, pg_temp;

revoke execute on function public.check_api_quota_and_cooldown(boolean, numeric) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ───────────── 3. Usuarios nuevos nacen inactivos ─────────────
-- El primer acceso de una persona nueva queda bloqueado hasta que un administrador la active.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url, is_active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'avatar_url',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ───────────── 4. profiles: cada quien ve el suyo y no puede subirse el rol ─────────────
drop policy if exists "Equipo Noveka acceso total profiles" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated
  using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

revoke insert, delete, truncate on public.profiles from anon, authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- ───────────── 5. Tablas del CRM: solo equipo activo ─────────────
drop policy if exists "Equipo Noveka acceso total leads" on public.leads;
create policy "leads_team" on public.leads for all to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

drop policy if exists "Equipo Noveka acceso total activities" on public.lead_activities;
create policy "lead_activities_team" on public.lead_activities for all to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

drop policy if exists "Equipo Noveka acceso total templates" on public.message_templates;
create policy "message_templates_team" on public.message_templates for all to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

drop policy if exists "Equipo Noveka lectura y disparo jobs" on public.search_jobs;
create policy "search_jobs_team" on public.search_jobs for all to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

drop policy if exists "Equipo Noveka lectura presupuesto" on public.api_budget_control;
create policy "api_budget_team_read" on public.api_budget_control for select to authenticated
  using (public.is_noveka_team());

-- ───────────── 6. Estudio de Video: solo equipo activo ─────────────
drop policy if exists "jobs_select_team" on public.video_jobs;
drop policy if exists "jobs_insert_team" on public.video_jobs;
drop policy if exists "jobs_update_team" on public.video_jobs;
create policy "jobs_select_team" on public.video_jobs for select to authenticated
  using (public.is_noveka_team());
create policy "jobs_insert_team" on public.video_jobs for insert to authenticated
  with check (public.is_noveka_team() and created_by = auth.uid());
create policy "jobs_update_team" on public.video_jobs for update to authenticated
  using (public.is_noveka_team()) with check (public.is_noveka_team());

drop policy if exists "scripts_select_team" on public.video_scripts;
create policy "scripts_select_team" on public.video_scripts for select to authenticated
  using (public.is_noveka_team());

drop policy if exists "code_select_team" on public.video_code;
create policy "code_select_team" on public.video_code for select to authenticated
  using (public.is_noveka_team());

-- Buckets de video: lo mismo.
drop policy if exists "audio_read_team" on storage.objects;
drop policy if exists "audio_upload_team" on storage.objects;
drop policy if exists "audio_update_team" on storage.objects;
drop policy if exists "renders_read_team" on storage.objects;
create policy "audio_read_team" on storage.objects for select to authenticated
  using (bucket_id = 'video-audio' and public.is_noveka_team());
create policy "audio_upload_team" on storage.objects for insert to authenticated
  with check (bucket_id = 'video-audio' and public.is_noveka_team());
create policy "audio_update_team" on storage.objects for update to authenticated
  using (bucket_id = 'video-audio' and public.is_noveka_team())
  with check (bucket_id = 'video-audio' and public.is_noveka_team());
create policy "renders_read_team" on storage.objects for select to authenticated
  using (bucket_id = 'video-renders' and public.is_noveka_team());

-- Fuera de esta migración (a mano en el panel de Supabase):
--  · Authentication → Providers → Email: desactivar "Allow new users to sign up" si el equipo ya está creado.
--  · Authentication → Passwords: activar protección contra contraseñas filtradas (requiere plan Pro).
--  · pg_trgm en el esquema public: moverlo a "extensions" solo tras revisar los índices que lo usan.
