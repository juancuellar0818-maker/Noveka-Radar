-- PROPUESTA: NO APLICADA. Requiere el "sí" de Juan José.
-- Guarda, por video y versión, la predicción del panel, las objeciones y los aprendizajes para mostrarlos en /aliados/metricas.
-- Solo crea una tabla nueva: no cambia ni borra nada. Lo real sale de social_post_metrics por brief_id.

create table if not exists public.video_predicciones (
  id uuid primary key default gen_random_uuid(),
  pieza text not null,
  brief_id uuid references public.video_briefs(id) on delete set null,
  version text not null,
  prediccion jsonb not null default '{}'::jsonb,
  calibrado boolean not null default false,
  objeciones jsonb not null default '[]'::jsonb,
  aprendizajes jsonb not null default '[]'::jsonb,
  creado_en timestamptz not null default now(),
  unique (pieza, version)
);
create index if not exists video_predicciones_brief_idx on public.video_predicciones (brief_id);

alter table public.video_predicciones enable row level security;
revoke all on public.video_predicciones from anon;
grant select on public.video_predicciones to authenticated;

-- Lectura solo para el administrador, igual que el resto de métricas. Escribe solo la service role (script local).
create policy video_predicciones_select_admin on public.video_predicciones
  for select to authenticated using (public.is_noveka_admin());

comment on table public.video_predicciones is 'Predicción simulada del panel-100 por video y versión. calibrado=false: sirve para objeciones, no como pronóstico.';
