-- Comentarios CTA: leer también las palabras de los guiones ya creados (video_scripts), no solo de video_briefs.
-- Motivo: el video del taller de motos (palabra TALLER) se creó sin brief, así que su palabra no estaba en la lista.
-- Solo reemplaza la función cta_comment_ingest (create or replace). No cambia tablas ni datos existentes.
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.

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
    select public.cta_norm(b.cta_keyword) as k from public.video_briefs b where b.cta_keyword is not null
    union
    select public.cta_norm(vs.script_json->'caption_and_hashtags'->>'cta_keyword') from public.video_scripts vs
    where vs.script_json->'caption_and_hashtags'->>'cta_keyword' is not null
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

revoke execute on function public.cta_comment_ingest(jsonb) from public, anon, authenticated;
grant execute on function public.cta_comment_ingest(jsonb) to service_role;
