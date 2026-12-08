-- Bandeja de chats (Instagram y TikTok vía Zernio) + agente de IA
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
-- Las escrituras las hace solo n8n con la service_role (que ignora RLS), a través de las funciones chat_* de abajo.
-- El equipo (profiles.is_active) puede leer todo y cambiar únicamente ai_paused / needs_human / unread.

create or replace function public.chat_is_team()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active = true);
$$;
revoke execute on function public.chat_is_team() from public, anon;
grant execute on function public.chat_is_team() to authenticated;

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  zernio_conversation_id text not null unique,
  account_id text not null,
  platform text not null check (platform in ('instagram','tiktok','other')),
  participant_id text,
  participant_name text,
  participant_username text,
  participant_picture text,
  ai_paused boolean not null default false,
  needs_human boolean not null default false,
  unread_count integer not null default 0,
  last_message_at timestamptz not null default now(),
  last_message_preview text,
  created_at timestamptz not null default now()
);
create index if not exists chat_conversations_last_idx on public.chat_conversations (last_message_at desc);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  zernio_message_id text unique,
  direction text not null check (direction in ('in','out')),
  sender_type text not null check (sender_type in ('customer','ai','human')),
  sender_user_id uuid references auth.users(id) on delete set null,
  body text not null,
  escalated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_conv_idx on public.chat_messages (conversation_id, created_at);

-- Idempotencia del webhook: un evento de Zernio se procesa una sola vez.
create table if not exists public.chat_webhook_events (
  event_id text primary key,
  received_at timestamptz not null default now()
);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_webhook_events enable row level security;  -- sin políticas: solo service_role

create policy chat_conversations_select on public.chat_conversations for select to authenticated using (public.chat_is_team());
create policy chat_conversations_update on public.chat_conversations for update to authenticated
  using (public.chat_is_team()) with check (public.chat_is_team());
create policy chat_messages_select on public.chat_messages for select to authenticated using (public.chat_is_team());

revoke all on public.chat_conversations, public.chat_messages, public.chat_webhook_events from anon, authenticated;
grant select on public.chat_conversations, public.chat_messages to authenticated;
grant update (ai_paused, needs_human, unread_count) on public.chat_conversations to authenticated;

-- Tiempo real
alter publication supabase_realtime add table public.chat_conversations, public.chat_messages;

-- ───────────── Funciones para n8n (solo service_role) ─────────────
-- Toda la lógica de base de datos del agente vive aquí para que cada paso sea atómico.

-- 1) Entrada de un mensaje del cliente: idempotencia, conversación, mensaje, pausa y topes.
create or replace function public.chat_ingest(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_conv public.chat_conversations;
  v_text text := coalesce(nullif(btrim(p->>'text'), ''), null);
  v_sent timestamptz := coalesce((p->>'sent_at')::timestamptz, now());
  v_msg_id uuid;
  v_hist jsonb;
begin
  begin
    insert into public.chat_webhook_events(event_id) values (p->>'event_id');
  exception when unique_violation then
    return jsonb_build_object('proceed', false, 'reason', 'duplicate_event');
  end;

  insert into public.chat_conversations as c (
    zernio_conversation_id, account_id, platform, participant_id, participant_name,
    participant_username, participant_picture, last_message_at, last_message_preview, unread_count)
  values (
    p->>'conversation_id', p->>'account_id', coalesce(p->>'platform','other'), p->>'sender_id',
    coalesce(nullif(p->>'sender_name',''), nullif(p->>'sender_username','')),
    nullif(p->>'sender_username',''), nullif(p->>'sender_picture',''), v_sent,
    left(coalesce(v_text, '[adjunto]'), 120), 1)
  on conflict (zernio_conversation_id) do update set
    last_message_at = excluded.last_message_at,
    last_message_preview = excluded.last_message_preview,
    unread_count = c.unread_count + 1,
    participant_name = coalesce(c.participant_name, excluded.participant_name),
    participant_picture = coalesce(excluded.participant_picture, c.participant_picture)
  returning * into v_conv;

  insert into public.chat_messages(conversation_id, zernio_message_id, direction, sender_type, body, created_at)
  values (v_conv.id, nullif(p->>'message_id',''), 'in', 'customer', coalesce(v_text, '[adjunto sin texto]'), v_sent)
  on conflict (zernio_message_id) do nothing
  returning id into v_msg_id;
  if v_msg_id is null then
    return jsonb_build_object('proceed', false, 'reason', 'duplicate_message');
  end if;

  if v_text is null then
    update public.chat_conversations set needs_human = true where id = v_conv.id;
    return jsonb_build_object('proceed', false, 'reason', 'no_text');
  end if;
  if v_conv.ai_paused then
    return jsonb_build_object('proceed', false, 'reason', 'ai_paused');
  end if;

  if (select count(*) from public.chat_messages where conversation_id = v_conv.id and sender_type = 'ai' and created_at > now() - interval '1 hour') >= 8
     or (select count(*) from public.chat_messages where sender_type = 'ai' and created_at > now() - interval '1 day') >= 400 then
    update public.chat_conversations set needs_human = true where id = v_conv.id;
    return jsonb_build_object('proceed', false, 'reason', 'rate_limited');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('role', case when sender_type = 'customer' then 'customer' else 'assistant' end, 'text', body) order by created_at), '[]'::jsonb)
    into v_hist
  from (select sender_type, body, created_at from public.chat_messages
        where conversation_id = v_conv.id and id <> v_msg_id order by created_at desc limit 8) h;

  return jsonb_build_object('proceed', true, 'conversation_uuid', v_conv.id, 'account_id', v_conv.account_id, 'history', v_hist);
end;
$$;

-- 2) Guardar la respuesta de la IA (o marcar para persona si no se pudo enviar).
create or replace function public.chat_save_reply(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid := (p->>'conversation_uuid')::uuid;
  v_ok boolean := coalesce((p->>'ok')::boolean, false);
  v_esc boolean := coalesce((p->>'escalate')::boolean, false);
begin
  if v_ok then
    insert into public.chat_messages(conversation_id, zernio_message_id, direction, sender_type, body, escalated)
    values (v_id, nullif(p->>'zernio_message_id',''), 'out', 'ai', p->>'body', v_esc)
    on conflict (zernio_message_id) do nothing;
    update public.chat_conversations set
      last_message_at = now(), last_message_preview = left(p->>'body', 120),
      needs_human = needs_human or v_esc
    where id = v_id;
  else
    update public.chat_conversations set needs_human = true where id = v_id;
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- 3) Envío humano desde la web: comprueba que quien envía es del equipo activo.
create or replace function public.chat_prepare_human_send(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_conv public.chat_conversations;
begin
  if not exists (select 1 from public.profiles where id = (p->>'user_id')::uuid and is_active = true) then
    return jsonb_build_object('allowed', false);
  end if;
  select * into v_conv from public.chat_conversations where id = (p->>'conversation_uuid')::uuid;
  if not found then return jsonb_build_object('allowed', false); end if;
  return jsonb_build_object('allowed', true, 'zernio_conversation_id', v_conv.zernio_conversation_id, 'account_id', v_conv.account_id);
end;
$$;

create or replace function public.chat_save_human(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_id uuid := (p->>'conversation_uuid')::uuid;
begin
  insert into public.chat_messages(conversation_id, zernio_message_id, direction, sender_type, sender_user_id, body)
  values (v_id, nullif(p->>'zernio_message_id',''), 'out', 'human', (p->>'user_id')::uuid, p->>'body')
  on conflict (zernio_message_id) do nothing;
  update public.chat_conversations set
    last_message_at = now(), last_message_preview = left(p->>'body', 120),
    needs_human = false, unread_count = 0,
    ai_paused = ai_paused or coalesce((p->>'pause_ai')::boolean, false)
  where id = v_id;
  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.chat_ingest(jsonb), public.chat_save_reply(jsonb),
  public.chat_prepare_human_send(jsonb), public.chat_save_human(jsonb) from public, anon, authenticated;
grant execute on function public.chat_ingest(jsonb), public.chat_save_reply(jsonb),
  public.chat_prepare_human_send(jsonb), public.chat_save_human(jsonb) to service_role;
