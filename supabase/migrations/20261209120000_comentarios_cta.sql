-- Respuesta automática a comentarios con palabra CTA (Instagram y TikTok vía Zernio + n8n)
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Qué hace:
--  1. Tabla cta_comment_events: un registro por comentario que trae una palabra CTA (para contar cuántos llegan
--     y saber si se respondió). Solo guarda el id del autor (no nombre ni foto) y los primeros 300 caracteres del texto.
--  2. cta_comment_ingest(p): lo llama n8n. Detecta la palabra CTA comparando el comentario (sin tildes, sin importar
--     mayúsculas, palabra completa) con video_briefs.cta_keyword, así la lista se actualiza sola. Aplica las reglas:
--     evita duplicados (evento y comentario), no responde comentarios propios, respuestas a otros comentarios,
--     comentarios de más de 24 h, ni a quien ya recibió respuesta en esa publicación en 24 h; topes de 30 por hora y 200 por día.
--  3. cta_comment_mark(p): n8n marca si la respuesta se publicó o falló.
-- RLS: solo el equipo activo puede leer; las funciones solo las ejecuta service_role. No toca tablas existentes.

create table if not exists public.cta_comment_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_id text not null unique,
  platform text,
  account_id text,
  post_id text,
  comment_id text not null unique,
  author_id text,
  keyword text not null,
  comment_text text,
  status text not null default 'pending' check (status in ('pending','replied','skipped','failed')),
  reason text,
  replied_at timestamptz,
  reply_error text
);
create index if not exists cta_comment_events_created_idx on public.cta_comment_events (created_at desc);
create index if not exists cta_comment_events_author_idx on public.cta_comment_events (post_id, author_id, created_at desc);

alter table public.cta_comment_events enable row level security;
drop policy if exists cta_comment_events_team_read on public.cta_comment_events;
create policy cta_comment_events_team_read on public.cta_comment_events
  for select to authenticated using (public.chat_is_team());

create or replace function public.cta_norm(t text)
returns text
language sql immutable
set search_path = public, pg_temp
as $$
  select btrim(regexp_replace(upper(translate(coalesce(t, ''), 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN')), '[^A-Z0-9]+', ' ', 'g'));
$$;

create or replace function public.cta_comment_ingest(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_text text := left(coalesce(p->>'text', ''), 1000);
  v_norm text := public.cta_norm(v_text);
  v_kw text;
  v_id uuid;
  v_author text := nullif(p->>'author_id', '');
  v_post text := nullif(p->>'post_id', '');
  v_created timestamptz;
  v_skip text;
begin
  if coalesce(p->>'comment_id', '') = '' or coalesce(p->>'event_id', '') = '' then
    return jsonb_build_object('proceed', false, 'reason', 'sin_ids');
  end if;

  select k into v_kw from (
    select distinct public.cta_norm(b.cta_keyword) as k
    from public.video_briefs b
    where b.cta_keyword is not null
  ) s
  where k ~ '^[A-Z0-9]{3,20}$' and (' ' || v_norm || ' ') like ('% ' || k || ' %')
  order by k limit 1;
  if v_kw is null then
    return jsonb_build_object('proceed', false, 'reason', 'no_keyword');
  end if;

  begin
    v_created := nullif(p->>'created_at', '')::timestamptz;
  exception when others then v_created := null;
  end;

  begin
    insert into public.cta_comment_events (event_id, platform, account_id, post_id, comment_id, author_id, keyword, comment_text)
    values (p->>'event_id', p->>'platform', p->>'account_id', v_post, p->>'comment_id', v_author, v_kw, left(v_text, 300))
    returning id into v_id;
  exception when unique_violation then
    return jsonb_build_object('proceed', false, 'reason', 'duplicado');
  end;

  v_skip := case
    when coalesce((p->>'is_own')::boolean, false) then 'comentario propio'
    when coalesce((p->>'is_reply')::boolean, false) then 'es respuesta a otro comentario'
    when v_norm like '%ESCRIBEME AL DM%' then 'texto parecido a nuestra respuesta'
    when v_created is not null and v_created < now() - interval '24 hours' then 'comentario de hace más de 24 h'
    when (select count(*) from public.cta_comment_events where status in ('pending','replied') and created_at > now() - interval '1 hour' and id <> v_id) >= 30 then 'tope por hora'
    when (select count(*) from public.cta_comment_events where status in ('pending','replied') and created_at > now() - interval '1 day' and id <> v_id) >= 200 then 'tope por día'
    when v_author is not null and exists (
      select 1 from public.cta_comment_events e
      where e.id <> v_id and e.post_id is not distinct from v_post and e.author_id = v_author
        and e.status in ('pending','replied') and e.created_at > now() - interval '1 day') then 'ya se respondió a esta persona en la publicación'
    else null end;

  if v_skip is not null then
    update public.cta_comment_events set status = 'skipped', reason = v_skip where id = v_id;
    return jsonb_build_object('proceed', false, 'reason', v_skip, 'keyword', v_kw);
  end if;
  return jsonb_build_object('proceed', true, 'event_uuid', v_id, 'keyword', v_kw);
end;
$$;

create or replace function public.cta_comment_mark(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  update public.cta_comment_events set
    status = case when coalesce((p->>'ok')::boolean, false) then 'replied' else 'failed' end,
    replied_at = case when coalesce((p->>'ok')::boolean, false) then now() else null end,
    reply_error = case when coalesce((p->>'ok')::boolean, false) then null else left(coalesce(p->>'error', 'error'), 300) end
  where id = (p->>'event_uuid')::uuid;
  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.cta_norm(text), public.cta_comment_ingest(jsonb), public.cta_comment_mark(jsonb) from public, anon, authenticated;
grant execute on function public.cta_norm(text), public.cta_comment_ingest(jsonb), public.cta_comment_mark(jsonb) to service_role;
