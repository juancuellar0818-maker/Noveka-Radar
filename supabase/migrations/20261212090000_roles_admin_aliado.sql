-- Roles en /aliados: admin (solo Juan José) y aliado (equipo con acceso limitado).
-- Estado: APLICADA el 2026-12-12 con aprobación de Juan José. Colaboradores activados después.
--
-- Qué hace:
--  1. Crea public.is_noveka_admin(): perfil activo con el correo de Juan José.
--     El correo sale de profiles.email, que el usuario no puede editar (solo full_name y avatar_url).
--  2. Marca el perfil de Juan José con role = 'admin' (informativo; la regla real es el correo).
--  3. Estudio de Video (video_batches, video_briefs, video_jobs, video_scripts, video_code,
--     buckets video-audio y video-renders) y Métricas (social_posts, social_post_metrics,
--     social_account_metrics) pasan de "equipo activo" a "solo admin".
--  4. Radar (leads, lead_activities, message_templates, search_jobs, api_budget_control) y
--     chats (chat_conversations, chat_messages, cta_comment_events) siguen para todo el equipo activo.
--     appointments (Mi Calendario) ya era solo de Juan José.
--
-- n8n y Modal usan la service role y no pasan por RLS: no se afectan.

create or replace function public.is_noveka_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.is_active
      and lower(p.email) = 'juancuellar0818@gmail.com'
  );
$$;
revoke execute on function public.is_noveka_admin() from public, anon;
grant execute on function public.is_noveka_admin() to authenticated, service_role;

update public.profiles set role = 'admin'
 where lower(email) = 'juancuellar0818@gmail.com' and role is distinct from 'admin';

-- ───────────── Estudio de Video: solo admin ─────────────
alter policy "batches_insert_team" on public.video_batches
  with check (public.is_noveka_admin() and created_by = auth.uid());
alter policy "batches_select_team" on public.video_batches
  using (public.is_noveka_admin());
alter policy "batches_update_team" on public.video_batches
  using (public.is_noveka_admin()) with check (public.is_noveka_admin());

alter policy "briefs_delete_borrador" on public.video_briefs
  using (public.is_noveka_admin() and estado = any (array['borrador'::text, 'descartado'::text]));
alter policy "briefs_insert_team" on public.video_briefs
  with check (public.is_noveka_admin());
alter policy "briefs_select_team" on public.video_briefs
  using (public.is_noveka_admin());
alter policy "briefs_update_team" on public.video_briefs
  using (public.is_noveka_admin()) with check (public.is_noveka_admin());

alter policy "code_select_team" on public.video_code
  using (public.is_noveka_admin());
alter policy "scripts_select_team" on public.video_scripts
  using (public.is_noveka_admin());

alter policy "jobs_insert_team" on public.video_jobs
  with check (public.is_noveka_admin() and created_by = auth.uid());
alter policy "jobs_select_team" on public.video_jobs
  using (public.is_noveka_admin());
alter policy "jobs_update_team" on public.video_jobs
  using (public.is_noveka_admin()) with check (public.is_noveka_admin());

alter policy "audio_read_team" on storage.objects
  using (bucket_id = 'video-audio' and public.is_noveka_admin());
alter policy "audio_update_team" on storage.objects
  using (bucket_id = 'video-audio' and public.is_noveka_admin())
  with check (bucket_id = 'video-audio' and public.is_noveka_admin());
alter policy "audio_upload_team" on storage.objects
  with check (bucket_id = 'video-audio' and public.is_noveka_admin());
alter policy "renders_read_team" on storage.objects
  using (bucket_id = 'video-renders' and public.is_noveka_admin());
alter policy "renders_upload_team" on storage.objects
  with check (
    bucket_id = 'video-renders'
    and public.is_noveka_admin()
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.mp4$'
  );

-- ───────────── Métricas de videos: solo admin ─────────────
alter policy "social_account_metrics_select_team" on public.social_account_metrics
  using (public.is_noveka_admin());
alter policy "social_post_metrics_select_team" on public.social_post_metrics
  using (public.is_noveka_admin());
alter policy "social_posts_select_team" on public.social_posts
  using (public.is_noveka_admin());
alter policy "social_posts_update_team" on public.social_posts
  using (public.is_noveka_admin()) with check (public.is_noveka_admin());
-- social_post_latest es security_invoker y analytics_rankings es security invoker:
-- heredan estas reglas sin cambios.

-- ───────────── Activar a los colaboradores (correr DESPUÉS de lo anterior) ─────────────
-- Se hace aparte, con aprobación, por ejemplo:
--   update public.profiles set is_active = true where lower(email) in ('correo1', 'correo2');
