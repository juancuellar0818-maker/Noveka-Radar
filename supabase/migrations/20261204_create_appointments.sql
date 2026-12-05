-- ============================================================================
-- NOVEKA: Tabla de Citas Agendadas desde la Web + Preparación Google Calendar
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

  -- Detalles de la cita y plan
  plan_selected text not null default 'Plan Noveka Avanzado',
  preferred_date date not null,
  preferred_time text not null check (char_length(trim(preferred_time)) >= 3),
  notes text,

  -- Estado y sincronización con Google Calendar (workflow horario en n8n)
  status text not null default 'pendiente_sync'
    check (status in ('pendiente_sync', 'programada', 'confirmada', 'completada', 'cancelada')),
  synced_to_calendar boolean not null default false,
  calendar_event_id text,
  synced_at timestamptz
);

-- Índice parcial para que el cron horario de n8n encuentre citas pendientes al instante
create index if not exists idx_appointments_pending_sync
  on public.appointments (preferred_date, created_at)
  where synced_to_calendar = false;

-- Activar Row Level Security (RLS)
alter table public.appointments enable row level security;

-- Política 1: INSERT público controlado desde el formulario web (solo estado inicial válido)
drop policy if exists "Public can schedule appointments" on public.appointments;
create policy "Public can schedule appointments"
  on public.appointments
  for insert
  to anon, authenticated
  with check (
    status = 'pendiente_sync'
    and synced_to_calendar = false
    and calendar_event_id is null
    and synced_at is null
    and char_length(trim(client_name)) >= 2
    and char_length(trim(business_name)) >= 2
    and char_length(trim(client_phone)) >= 7
    and client_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );

-- Política 2: Lectura exclusivamente para usuarios autenticados (Aliados Noveka)
drop policy if exists "Authenticated team can read appointments" on public.appointments;
create policy "Authenticated team can read appointments"
  on public.appointments
  for select
  to authenticated
  using (true);

-- Política 3: Actualización exclusivamente para usuarios autenticados (y service_role en n8n)
drop policy if exists "Authenticated team can update appointments" on public.appointments;
create policy "Authenticated team can update appointments"
  on public.appointments
  for update
  to authenticated
  using (true)
  with check (true);

-- Política 4: Eliminación exclusivamente para usuarios autenticados
drop policy if exists "Authenticated team can delete appointments" on public.appointments;
create policy "Authenticated team can delete appointments"
  on public.appointments
  for delete
  to authenticated
  using (true);
