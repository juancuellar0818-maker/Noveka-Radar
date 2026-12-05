-- ============================================================================
-- NOVEKA: Tabla public.appointments + Calendario Interno Exclusivo (sin GCal)
-- Script idempotente: crea la tabla si no existe o la extiende si ya existe.
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- Datos del cliente y negocio
  client_name text not null check (char_length(trim(client_name)) >= 2),
  client_email text not null check (client_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  client_phone text not null check (char_length(trim(client_phone)) >= 7),
  business_name text not null check (char_length(trim(business_name)) >= 2),
  city text,

  -- Agenda (zona horaria America/Bogota)
  plan_selected text not null default 'Plan Noveka Avanzado',
  preferred_date date not null,
  preferred_time text not null check (char_length(trim(preferred_time)) >= 3),
  duration_minutes integer not null default 30 check (duration_minutes between 15 and 240),

  -- Notas y control interno
  notes text,
  internal_notes text,
  source text not null default 'web_publica'
    check (source in ('web_publica', 'manual')),
  status text not null default 'pendiente'
);

-- Extender columnas si la tabla ya había sido creada previamente
alter table public.appointments
  add column if not exists duration_minutes integer not null default 30,
  add column if not exists internal_notes text,
  add column if not exists source text not null default 'web_publica';

-- Normalizar constraint de status (compatible con estados nuevos y previos)
alter table public.appointments drop constraint if exists appointments_status_check;
alter table public.appointments
  alter column status set default 'pendiente';
alter table public.appointments
  add constraint appointments_status_check
  check (status in ('pendiente', 'confirmada', 'completada', 'cancelada', 'pendiente_sync', 'programada'));

-- Índice para ordenar rápido por fecha y hora en el calendario interno
create index if not exists idx_appointments_date_time
  on public.appointments (preferred_date, preferred_time);

-- Activar Realtime en public.appointments (para ver citas web al instante)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'appointments'
  ) then
    alter publication supabase_realtime add table public.appointments;
  end if;
end $$;

-- Activar Row Level Security (RLS)
alter table public.appointments enable row level security;

-- Limpiar políticas anteriores si existen
drop policy if exists "Public can schedule appointments" on public.appointments;
drop policy if exists "Authenticated team can read appointments" on public.appointments;
drop policy if exists "Authenticated team can update appointments" on public.appointments;
drop policy if exists "Authenticated team can delete appointments" on public.appointments;
drop policy if exists "Owner full access to appointments" on public.appointments;

-- Política 1: INSERT público controlado desde la web (clientes sin cuenta)
create policy "Public can schedule appointments"
  on public.appointments
  for insert
  to anon, authenticated
  with check (
    status = 'pendiente'
    and source = 'web_publica'
    and internal_notes is null
    and char_length(trim(client_name)) >= 2
    and char_length(trim(business_name)) >= 2
    and char_length(trim(client_phone)) >= 7
    and client_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );

-- Política 2: Acceso exclusivo total (SELECT, INSERT manual, UPDATE, DELETE) SOLO para tu cuenta
create policy "Owner full access to appointments"
  on public.appointments
  for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('juancuellar0818@gmail.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('juancuellar0818@gmail.com'));
