-- Permite al equipo subir MP4 ya hechos al bucket video-renders (ruta <uuid>.mp4).
-- El render automático sigue subiendo con la clave secreta de Modal (no depende de esta política).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('video-renders', 'video-renders', false, 524288000, array['video/mp4'])
on conflict (id) do nothing;

drop policy if exists "renders_upload_team" on storage.objects;
create policy "renders_upload_team" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'video-renders'
    and public.is_noveka_team()
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.mp4$'
  );
