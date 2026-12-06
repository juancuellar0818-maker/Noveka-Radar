create table if not exists public.video_jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) default auth.uid(),
  status text not null default 'pending_script'
    check (status in ('pending_script','script_ready','code_ready','audio_uploaded','rendering','done','failed')),
  niche text not null,
  publish_channels text[] not null default '{}',
  angle text not null,
  format_type text not null default 'UI Código Problema-Solución',
  duration_seconds integer not null default 38 check (duration_seconds between 15 and 60),
  cta text,
  notes text,
  audio_url text,
  output_url text,
  error text
);

create table if not exists public.video_scripts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.video_jobs(id) on delete cascade,
  version integer not null default 1,
  script_json jsonb not null,
  voice_text text not null,
  unique (job_id, version)
);

create table if not exists public.video_code (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.video_jobs(id) on delete cascade,
  version integer not null default 1,
  render_stack text not null default 'Remotion (React + TypeScript)',
  filename text not null,
  code text not null,
  props_json jsonb not null default '{}'::jsonb,
  unique (job_id, version)
);

alter table public.video_jobs enable row level security;
alter table public.video_scripts enable row level security;
alter table public.video_code enable row level security;

create policy "jobs_select_team" on public.video_jobs for select to authenticated using (true);
create policy "jobs_insert_team" on public.video_jobs for insert to authenticated with check (created_by = auth.uid());
create policy "jobs_update_team" on public.video_jobs for update to authenticated using (true) with check (true);

create policy "scripts_select_team" on public.video_scripts for select to authenticated using (true);
create policy "code_select_team" on public.video_code for select to authenticated using (true);

insert into storage.buckets (id, name, public) values ('video-audio', 'video-audio', false) on conflict (id) do nothing;

create policy "audio_upload_team" on storage.objects for insert to authenticated with check (bucket_id = 'video-audio');
create policy "audio_read_team" on storage.objects for select to authenticated using (bucket_id = 'video-audio');
