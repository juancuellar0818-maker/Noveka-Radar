-- Analíticas de Instagram y TikTok por video (estudio de qué funciona y qué no)
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Qué hace:
--  1. social_posts: una fila por publicación real en una red (id nativo único por red). Se vincula a
--     video_briefs (brief_id) automáticamente (por URL o por hora programada) o a mano desde la web.
--  2. social_post_metrics: serie de tiempo (una fila por publicación y por hora de sincronización):
--     vistas, alcance, me gusta, comentarios, compartidos, guardados, seguidores ganados, tiempo visto,
--     % que lo vio completo, curva de retención.
--  3. social_account_metrics: una fila por cuenta y día (seguidores, ganados, perdidos, visitas al perfil).
--  4. analytics_ingest(p): la llama n8n (service_role) con las filas ya normalizadas desde Zernio.
--  5. social_post_latest (vista): última medición de cada publicación + datos del brief + franja de Bogotá
--     + comentarios con palabra clave (cta_comment_events).
--  6. analytics_rankings(): JSON compacto de rankings por nicho, ángulo, pilar, red, estilo, formato,
--     franja, día y palabra CTA, con veredicto "funciona / neutro / flojo / pocos datos". Es lo que lee
--     la web (/aliados/metricas) y la skill marketing-noveka.
-- RLS: lectura solo para el equipo activo; escritura solo service_role (y el equipo puede vincular a mano
-- una publicación con un brief: únicamente las columnas brief_id y link_source). No toca tablas existentes
-- salvo video_briefs.published_url (solo si estaba vacío) y video_briefs.metricas (resumen de la última medición).

create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  platform text not null check (platform in ('instagram','tiktok','youtube','facebook','linkedin','other')),
  account_id text,
  external_id text not null,            -- id nativo de la red (o el de Zernio si no hay otro)
  zernio_post_id text,
  url text,
  caption text,
  published_at timestamptz,
  duration_seconds numeric,
  brief_id uuid references public.video_briefs(id) on delete set null,
  link_source text check (link_source in ('url','horario','manual')),
  last_synced_at timestamptz,
  unique (platform, external_id)
);
create index if not exists social_posts_brief_idx on public.social_posts (brief_id);
create index if not exists social_posts_published_idx on public.social_posts (published_at desc);

drop trigger if exists social_posts_updated_at on public.social_posts;
create trigger social_posts_updated_at before update on public.social_posts
  for each row execute function public.set_updated_at();

create table if not exists public.social_post_metrics (
  post_id uuid not null references public.social_posts(id) on delete cascade,
  captured_at timestamptz not null,
  views bigint,
  impressions bigint,
  reach bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  clicks bigint,
  follows bigint,                        -- seguidores ganados por esta publicación
  avg_watch_seconds numeric,
  completion_rate numeric check (completion_rate is null or completion_rate between 0 and 1),
  skip_rate numeric,
  retention jsonb,                       -- curva de retención tal como la entrega la red
  primary key (post_id, captured_at)
);
create index if not exists social_post_metrics_captured_idx on public.social_post_metrics (captured_at desc);

create table if not exists public.social_account_metrics (
  platform text not null check (platform in ('instagram','tiktok','youtube','facebook','linkedin','other')),
  account_id text not null,
  day date not null,
  followers bigint,
  followers_gained bigint,
  followers_lost bigint,
  profile_views bigint,
  views bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  primary key (platform, account_id, day)
);

-- ───────────── RLS ─────────────
alter table public.social_posts enable row level security;
alter table public.social_post_metrics enable row level security;
alter table public.social_account_metrics enable row level security;

create policy social_posts_select_team on public.social_posts
  for select to authenticated using (public.is_noveka_team());
create policy social_posts_update_team on public.social_posts
  for update to authenticated using (public.is_noveka_team()) with check (public.is_noveka_team());
revoke update on public.social_posts from authenticated;
grant update (brief_id, link_source) on public.social_posts to authenticated;

create policy social_post_metrics_select_team on public.social_post_metrics
  for select to authenticated using (public.is_noveka_team());
create policy social_account_metrics_select_team on public.social_account_metrics
  for select to authenticated using (public.is_noveka_team());
-- Sin políticas para anon. Insert/update/delete solo con service_role (n8n), que se salta RLS.

-- ───────────── Franja de publicación en hora de Bogotá ─────────────
create or replace function public.analytics_franja(ts timestamptz)
returns text
language sql immutable
set search_path = public, pg_temp
as $$
  select case
    when ts is null then null
    when h >= 12 and h < 13.5 then 'almuerzo (12:00-13:30)'
    when h >= 18.5 and h < 21.5 then 'noche (18:30-21:30)'
    when h >= 21.5 and h < 23 then 'tarde-noche (21:30-23:00)'
    when h >= 5 and h < 12 then 'mañana (5:00-12:00)'
    when h >= 13.5 and h < 18.5 then 'tarde (13:30-18:30)'
    else 'madrugada (23:00-5:00)'
  end
  from (select extract(hour from ts at time zone 'America/Bogota')
             + extract(minute from ts at time zone 'America/Bogota') / 60.0 as h) t;
$$;

-- ───────────── Vista: última medición por publicación ─────────────
-- Interacción ponderada (SUPUESTO de trabajo): me gusta 1, comentario 2, compartido 3, guardado 3.
create or replace view public.social_post_latest
with (security_invoker = true) as
select
  p.id as post_id,
  p.platform, p.account_id, p.external_id, p.url, p.caption, p.published_at, p.duration_seconds,
  p.brief_id, p.link_source, p.last_synced_at,
  m.captured_at,
  m.views, m.impressions, m.reach, m.likes, m.comments, m.shares, m.saves, m.clicks, m.follows,
  m.avg_watch_seconds, m.completion_rate, m.skip_rate,
  (coalesce(m.likes,0) + 2*coalesce(m.comments,0) + 3*coalesce(m.shares,0) + 3*coalesce(m.saves,0)) as interaccion,
  b.titulo, b.nicho, b.angulo, b.pilar, b.formato, b.estilo_animacion, b.cta_keyword, b.scheduled_at,
  public.analytics_franja(coalesce(p.published_at, b.scheduled_at)) as franja,
  to_char(coalesce(p.published_at, b.scheduled_at) at time zone 'America/Bogota', 'ID') as dia_semana, -- 1 = lunes
  (select count(*) from public.cta_comment_events e
     where e.post_id in (p.external_id, p.zernio_post_id)) as cta_comentarios
from public.social_posts p
left join lateral (
  select * from public.social_post_metrics x where x.post_id = p.id order by x.captured_at desc limit 1
) m on true
left join public.video_briefs b on b.id = p.brief_id;

-- ───────────── Ingesta (n8n) ─────────────
-- p = { posts: [ {platform, account_id, external_id, zernio_post_id, url, caption, published_at,
--                 duration_seconds, captured_at, metrics:{views,impressions,reach,likes,comments,shares,saves,
--                 clicks,follows,avg_watch_seconds,completion_rate,skip_rate,retention}} ],
--       accounts: [ {platform, account_id, day, followers, followers_gained, followers_lost, profile_views,
--                    views, likes, comments, shares} ] }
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

    -- Vínculo automático con el brief (solo si todavía no tiene uno).
    if v_brief is null then
      -- 1) por URL: published_url del brief igual a la URL de la publicación, o que contenga el id nativo.
      select b.id into v_brief from public.video_briefs b
      where b.red = r->>'platform' and b.published_url is not null
        and (b.published_url = nullif(r->>'url','') or position(r->>'external_id' in b.published_url) > 0)
      order by b.updated_at desc limit 1;
      v_src := 'url';
      -- 2) por horario: único brief de esa red programado a ±3 h de la hora publicada y sin publicación vinculada.
      if v_brief is null and nullif(r->>'published_at','') is not null then
        select max(b.id::text)::uuid into v_brief from public.video_briefs b
        where b.red = r->>'platform'
          and b.scheduled_at between (r->>'published_at')::timestamptz - interval '3 hours'
                                 and (r->>'published_at')::timestamptz + interval '3 hours'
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

-- ───────────── Rankings (lo que lee la web y la skill) ─────────────
-- p_days: ventana por fecha de publicación. p_min_age_hours: no se juzgan videos muy recientes (las redes
-- tardan 24-48 h en asentar las métricas). Veredicto (SUPUESTOS de trabajo, ajustar con datos):
--   pocos datos: menos de 3 videos; funciona: mediana de vistas >= 1,25x la mediana general;
--   flojo: <= 0,6x; neutro: el resto.
create or replace function public.analytics_rankings(p_days int default 90, p_min_age_hours int default 48)
returns jsonb
language sql stable security invoker
set search_path = public, pg_temp
as $$
  with b as (
    select * from public.social_post_latest
    where views is not null
      and published_at >= now() - make_interval(days => greatest(p_days, 1))
      and published_at <= now() - make_interval(hours => greatest(p_min_age_hours, 0))
  ),
  overall as (select percentile_cont(0.5) within group (order by views) as med, count(*) as n from b),
  d as (
    select 'red' as dim, platform as valor, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b
    union all select 'nicho', nicho, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where nicho is not null
    union all select 'angulo', angulo, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where angulo is not null
    union all select 'pilar', 'pilar ' || pilar, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where pilar is not null
    union all select 'estilo_animacion', estilo_animacion, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where estilo_animacion is not null
    union all select 'formato', formato, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where formato is not null
    union all select 'franja', franja, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where franja is not null
    union all select 'dia_semana', (array['lunes','martes','miércoles','jueves','viernes','sábado','domingo'])[dia_semana::int],
                      post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where dia_semana is not null
    union all select 'palabra_cta', cta_keyword, post_id, views, interaccion, saves, shares, follows, completion_rate, cta_comentarios from b where cta_keyword is not null
  ),
  g as (
    select dim, valor,
      count(*) as videos,
      round(avg(views))::bigint as vistas_prom,
      round(percentile_cont(0.5) within group (order by views))::bigint as vistas_mediana,
      round((sum(interaccion)::numeric / nullif(sum(views),0)) * 100, 2) as interaccion_pct,
      round((sum(saves)::numeric / nullif(sum(views),0)) * 1000, 2) as guardados_por_mil,
      round((sum(shares)::numeric / nullif(sum(views),0)) * 1000, 2) as compartidos_por_mil,
      coalesce(sum(follows),0)::bigint as seguidores_ganados,
      round(avg(completion_rate)::numeric, 3) as completado_prom,
      coalesce(sum(cta_comentarios),0)::bigint as comentarios_palabra
    from d group by dim, valor
  ),
  v as (
    select g.*,
      case
        when videos < 3 then 'pocos datos'
        when o.med is null or o.med = 0 then 'neutro'
        when vistas_mediana >= 1.25 * o.med then 'funciona'
        when vistas_mediana <= 0.6 * o.med then 'flojo'
        else 'neutro' end as veredicto
    from g cross join overall o
  ),
  dims as (
    select dim, jsonb_agg(to_jsonb(v) - 'dim' order by vistas_mediana desc, videos desc) as filas from v group by dim
  ),
  top as (
    select jsonb_agg(jsonb_build_object('titulo', titulo, 'red', platform, 'nicho', nicho, 'angulo', angulo, 'estilo', estilo_animacion,
             'franja', franja, 'vistas', views, 'guardados', saves, 'compartidos', shares, 'url', url) order by views desc) as j
    from (select * from b order by views desc limit 5) x
  ),
  bottom as (
    select jsonb_agg(jsonb_build_object('titulo', titulo, 'red', platform, 'nicho', nicho, 'angulo', angulo, 'estilo', estilo_animacion,
             'franja', franja, 'vistas', views, 'guardados', saves, 'compartidos', shares, 'url', url) order by views asc) as j
    from (select * from b order by views asc limit 5) x
  )
  select jsonb_build_object(
    'generado_en', now(),
    'ventana_dias', p_days,
    'edad_minima_horas', p_min_age_hours,
    'videos_medidos', (select n from overall),
    'vistas_mediana_general', (select round(med) from overall),
    'sin_vincular_a_brief', (select count(*) from public.social_post_latest where brief_id is null and views is not null),
    'reglas_veredicto', 'pocos datos: <3 videos; funciona: mediana >=1,25x la general; flojo: <=0,6x (supuestos de trabajo)',
    'interaccion', 'me gusta + 2*comentarios + 3*compartidos + 3*guardados, sobre vistas (supuesto de trabajo)',
    'dimensiones', coalesce((select jsonb_object_agg(dim, filas) from dims), '{}'::jsonb),
    'mejores', coalesce((select j from top), '[]'::jsonb),
    'peores', coalesce((select j from bottom), '[]'::jsonb)
  );
$$;

revoke execute on function public.analytics_ingest(jsonb) from public, anon, authenticated;
grant execute on function public.analytics_ingest(jsonb) to service_role;
revoke execute on function public.analytics_rankings(int, int) from public, anon;
grant execute on function public.analytics_rankings(int, int) to authenticated, service_role;
