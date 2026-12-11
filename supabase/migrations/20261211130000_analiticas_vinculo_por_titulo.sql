-- Analíticas: vínculo por título del brief (aprendido con datos reales, 2026-12-11)
-- La primera prueba con las 14 publicaciones reales mostró que el vínculo por horario se equivocaba (los videos
-- salen con minutos de diferencia) y que cada video sale en Instagram y TikTok. Ahora: URL, luego título, y el horario
-- solo como último recurso para publicaciones sin texto. Una misma pieza puede tener varias publicaciones.
-- Estado: aditiva (create or replace de una función y ajuste del check de link_source).

alter table public.social_posts drop constraint if exists social_posts_link_source_check;
alter table public.social_posts add constraint social_posts_link_source_check
  check (link_source in ('url','titulo','horario','manual'));

create or replace function public.analytics_ingest(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  r jsonb;
  v_post uuid;
  v_brief uuid;
  v_src text;
  v_cap timestamptz;
  n_posts int := 0; n_metrics int := 0; n_linked int := 0; n_acc int := 0;
begin
  for r in select * from jsonb_array_elements(coalesce(p->'posts', '[]'::jsonb)) loop
    if coalesce(r->>'external_id','') = '' or coalesce(r->>'platform','') not in ('instagram','tiktok','youtube','facebook','linkedin','other') then
      continue;
    end if;

    insert into public.social_posts (platform, account_id, external_id, zernio_post_id, url, caption, published_at, duration_seconds, last_synced_at)
    values (r->>'platform', nullif(r->>'account_id',''), r->>'external_id', nullif(r->>'zernio_post_id',''),
            nullif(r->>'url',''), left(nullif(r->>'caption',''), 2000),
            nullif(r->>'published_at','')::timestamptz, nullif(r->>'duration_seconds','')::numeric, now())
    on conflict (platform, external_id) do update set
      account_id = coalesce(excluded.account_id, social_posts.account_id),
      zernio_post_id = coalesce(excluded.zernio_post_id, social_posts.zernio_post_id),
      url = coalesce(excluded.url, social_posts.url),
      caption = coalesce(excluded.caption, social_posts.caption),
      published_at = coalesce(excluded.published_at, social_posts.published_at),
      duration_seconds = coalesce(excluded.duration_seconds, social_posts.duration_seconds),
      last_synced_at = now()
    returning id, brief_id into v_post, v_brief;
    n_posts := n_posts + 1;

    -- Vínculo automático con el brief (solo si todavía no tiene uno). Una misma pieza sale en Instagram y TikTok,
    -- así que varias publicaciones pueden quedar vinculadas al mismo brief.
    if v_brief is null then
      -- 1) por URL: published_url del brief igual a la URL de la publicación, o que contenga el id nativo.
      select b.id into v_brief from public.video_briefs b
      where b.published_url is not null
        and (b.published_url = nullif(r->>'url','') or position(r->>'external_id' in b.published_url) > 0)
      order by b.updated_at desc limit 1;
      v_src := 'url';
      -- 2) por título: la primera línea del texto publicado empieza con el título del brief (sin tildes ni mayúsculas).
      --    Solo si hay exactamente un brief que coincida.
      if v_brief is null and length(public.cta_norm(split_part(coalesce(r->>'caption',''), E'\n', 1))) >= 15 then
        select max(b.id::text)::uuid into v_brief from public.video_briefs b
        where length(public.cta_norm(b.titulo)) >= 15
          and public.cta_norm(split_part(r->>'caption', E'\n', 1)) like public.cta_norm(b.titulo) || '%'
        having count(*) = 1;
        v_src := 'titulo';
      end if;
      -- 3) por horario (solo si la publicación no trae texto): único brief de esa red programado a ±90 min.
      if v_brief is null and coalesce(r->>'caption','') = '' and nullif(r->>'published_at','') is not null then
        select max(b.id::text)::uuid into v_brief from public.video_briefs b
        where b.red = r->>'platform'
          and b.scheduled_at between (r->>'published_at')::timestamptz - interval '90 minutes'
                                 and (r->>'published_at')::timestamptz + interval '90 minutes'
          and not exists (select 1 from public.social_posts s where s.brief_id = b.id)
        having count(*) = 1;
        v_src := 'horario';
      end if;
      if v_brief is not null then
        update public.social_posts set brief_id = v_brief, link_source = v_src where id = v_post;
        update public.video_briefs set published_url = coalesce(published_url, nullif(r->>'url','')) where id = v_brief;
        n_linked := n_linked + 1;
      end if;
    end if;

    if jsonb_typeof(r->'metrics') = 'object' then
      v_cap := date_trunc('hour', coalesce(nullif(r->>'captured_at','')::timestamptz, now()));
      insert into public.social_post_metrics (post_id, captured_at, views, impressions, reach, likes, comments, shares, saves, clicks, follows,
                                              avg_watch_seconds, completion_rate, skip_rate, retention)
      values (v_post, v_cap,
        nullif(r#>>'{metrics,views}','')::bigint, nullif(r#>>'{metrics,impressions}','')::bigint, nullif(r#>>'{metrics,reach}','')::bigint,
        nullif(r#>>'{metrics,likes}','')::bigint, nullif(r#>>'{metrics,comments}','')::bigint, nullif(r#>>'{metrics,shares}','')::bigint,
        nullif(r#>>'{metrics,saves}','')::bigint, nullif(r#>>'{metrics,clicks}','')::bigint, nullif(r#>>'{metrics,follows}','')::bigint,
        nullif(r#>>'{metrics,avg_watch_seconds}','')::numeric,
        case when nullif(r#>>'{metrics,completion_rate}','') is null then null else least(1, greatest(0, (r#>>'{metrics,completion_rate}')::numeric)) end,
        nullif(r#>>'{metrics,skip_rate}','')::numeric,
        case when jsonb_typeof(r#>'{metrics,retention}') in ('array','object') then r#>'{metrics,retention}' end)
      on conflict (post_id, captured_at) do update set
        views = excluded.views, impressions = excluded.impressions, reach = excluded.reach, likes = excluded.likes,
        comments = excluded.comments, shares = excluded.shares, saves = excluded.saves, clicks = excluded.clicks,
        follows = excluded.follows, avg_watch_seconds = excluded.avg_watch_seconds,
        completion_rate = excluded.completion_rate, skip_rate = excluded.skip_rate, retention = excluded.retention;
      n_metrics := n_metrics + 1;
    end if;
  end loop;

  -- Resumen de la última medición dentro de video_briefs.metricas (compatibilidad con la columna existente).
  update public.video_briefs b set metricas = jsonb_build_object(
      'views', l.views, 'likes', l.likes, 'comments', l.comments, 'shares', l.shares, 'saves', l.saves,
      'captured_at', l.captured_at, 'fuente', 'analytics_ingest')
  from (
    select distinct on (brief_id) brief_id, views, likes, comments, shares, saves, captured_at
    from public.social_post_latest where brief_id is not null and captured_at is not null
    order by brief_id, captured_at desc
  ) l
  where b.id = l.brief_id;

  for r in select * from jsonb_array_elements(coalesce(p->'accounts', '[]'::jsonb)) loop
    if coalesce(r->>'account_id','') = '' or coalesce(r->>'day','') = ''
       or coalesce(r->>'platform','') not in ('instagram','tiktok','youtube','facebook','linkedin','other') then
      continue;
    end if;
    insert into public.social_account_metrics (platform, account_id, day, followers, followers_gained, followers_lost, profile_views, views, likes, comments, shares)
    values (r->>'platform', r->>'account_id', (r->>'day')::date,
      nullif(r->>'followers','')::bigint, nullif(r->>'followers_gained','')::bigint, nullif(r->>'followers_lost','')::bigint,
      nullif(r->>'profile_views','')::bigint, nullif(r->>'views','')::bigint, nullif(r->>'likes','')::bigint,
      nullif(r->>'comments','')::bigint, nullif(r->>'shares','')::bigint)
    on conflict (platform, account_id, day) do update set
      followers = coalesce(excluded.followers, social_account_metrics.followers),
      followers_gained = coalesce(excluded.followers_gained, social_account_metrics.followers_gained),
      followers_lost = coalesce(excluded.followers_lost, social_account_metrics.followers_lost),
      profile_views = coalesce(excluded.profile_views, social_account_metrics.profile_views),
      views = coalesce(excluded.views, social_account_metrics.views),
      likes = coalesce(excluded.likes, social_account_metrics.likes),
      comments = coalesce(excluded.comments, social_account_metrics.comments),
      shares = coalesce(excluded.shares, social_account_metrics.shares);
    n_acc := n_acc + 1;
  end loop;

  return jsonb_build_object('ok', true, 'posts', n_posts, 'metricas', n_metrics, 'vinculados_ahora', n_linked, 'cuentas_dia', n_acc);
end;
$$;


revoke execute on function public.analytics_ingest(jsonb) from public, anon, authenticated;
grant execute on function public.analytics_ingest(jsonb) to service_role;

-- Corrige vínculos por horario hechos con la regla anterior (solo en publicaciones de este sistema, no borra datos).
update public.social_posts set brief_id = null, link_source = null where link_source = 'horario';
