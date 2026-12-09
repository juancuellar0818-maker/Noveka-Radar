-- Agendar llamadas de 15 min desde el chat (agente IA) en el calendario interno de Noveka (public.appointments)
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Qué hace:
--  1. chat_time_to_minutes: convierte "10:00 AM" / "14:30" a minutos (mismo formato que usa el calendario).
--  2. chat_free_slots: próximos horarios libres. SUPUESTO a confirmar: lunes a viernes, horas de la agenda interna
--     (8, 9, 10, 11, 12, 2, 3, 4, 5 y 6 p. m.), hora de Bogotá, desde 2 horas después de "ahora" y hasta 14 días.
--     Evita choques con cualquier cita no cancelada (considera su duración).
--  3. chat_book_call: valida que el horario siga libre y crea la cita (estado "confirmada", fuente "manual",
--     plan "Diagnóstico ROI / Asesoría a Medida", 15 min). Si no hay correo guarda un correo marcador
--     sin-correo@noveka.invalid (la tabla exige uno). Marca el chat para que una persona lo vea. Es idempotente.
--  4. chat_ingest: igual que antes, pero ahora devuelve también free_slots para que el agente solo ofrezca horarios libres.
-- No cambia tablas ni políticas existentes; solo funciones (ejecutables únicamente por service_role).

create or replace function public.chat_time_to_minutes(t text)
returns integer
language plpgsql immutable
set search_path = public, pg_temp
as $$
declare m text[]; h int; mi int;
begin
  m := regexp_match(upper(btrim(coalesce(t, ''))), '^(\d{1,2}):(\d{2})\s*(AM|PM)?$');
  if m is null then return null; end if;
  h := m[1]::int; mi := m[2]::int;
  if m[3] = 'PM' and h < 12 then h := h + 12; end if;
  if m[3] = 'AM' and h = 12 then h := 0; end if;
  return h * 60 + mi;
end;
$$;

create or replace function public.chat_free_slots(p_limit integer default 8)
returns jsonb
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamp := (now() at time zone 'America/Bogota');
  v_day date;
  v_hour int;
  v_start int;
  v_out jsonb := '[]'::jsonb;
  v_n int := 0;
begin
  for v_day in select d::date from generate_series(v_now::date, v_now::date + 14, interval '1 day') d loop
    continue when extract(isodow from v_day) > 5;
    foreach v_hour in array array[8,9,10,11,12,14,15,16,17,18] loop
      exit when v_n >= p_limit;
      continue when (v_day + make_interval(hours => v_hour)) < v_now + interval '2 hours';
      v_start := v_hour * 60;
      continue when exists (
        select 1 from public.appointments a
        where a.preferred_date = v_day and a.status <> 'cancelada'
          and public.chat_time_to_minutes(a.preferred_time) is not null
          and public.chat_time_to_minutes(a.preferred_time) < v_start + 15
          and v_start < public.chat_time_to_minutes(a.preferred_time) + a.duration_minutes
      );
      v_out := v_out || jsonb_build_object('date', to_char(v_day, 'YYYY-MM-DD'), 'time', lpad(v_hour::text, 2, '0') || ':00');
      v_n := v_n + 1;
    end loop;
    exit when v_n >= p_limit;
  end loop;
  return v_out;
end;
$$;

create or replace function public.chat_book_call(p jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_conv public.chat_conversations;
  v_name text := btrim(coalesce(p->>'name', ''));
  v_phone text := btrim(coalesce(p->>'phone', ''));
  v_business text := coalesce(nullif(btrim(coalesce(p->>'business', '')), ''), 'Por confirmar');
  v_email text := lower(btrim(coalesce(p->>'email', '')));
  v_date date;
  v_time text := btrim(coalesce(p->>'time', ''));
  v_hour int;
  v_label text;
  v_slots jsonb;
  v_ok boolean;
  v_existing uuid;
begin
  select * into v_conv from public.chat_conversations where id = (p->>'conversation_uuid')::uuid;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_conversation'); end if;
  begin
    v_date := (p->>'date')::date;
  exception when others then
    return jsonb_build_object('ok', false, 'reason', 'bad_date', 'suggestions', public.chat_free_slots(3));
  end;
  if char_length(v_name) < 2 or char_length(regexp_replace(v_phone, '\D', '', 'g')) < 7 then
    return jsonb_build_object('ok', false, 'reason', 'missing_data');
  end if;
  if v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then v_email := 'sin-correo@noveka.invalid'; end if;
  if v_time !~ '^\d{2}:00$' then
    return jsonb_build_object('ok', false, 'reason', 'bad_time', 'suggestions', public.chat_free_slots(3));
  end if;
  v_hour := left(v_time, 2)::int;
  v_label := case when v_hour = 0 then '12:00 AM' when v_hour < 12 then lpad(v_hour::text, 2, '0') || ':00 AM'
                  when v_hour = 12 then '12:00 PM' else lpad((v_hour - 12)::text, 2, '0') || ':00 PM' end;

  select a.id into v_existing from public.appointments a
   where a.internal_notes like 'chat:' || v_conv.id::text || '%' and a.status <> 'cancelada'
     and a.preferred_date = v_date and a.preferred_time = v_label limit 1;
  if v_existing is not null then
    return jsonb_build_object('ok', true, 'date', to_char(v_date, 'YYYY-MM-DD'), 'time', v_time, 'duplicate', true);
  end if;

  v_slots := public.chat_free_slots(200);
  select exists (select 1 from jsonb_array_elements(v_slots) s where s->>'date' = to_char(v_date, 'YYYY-MM-DD') and s->>'time' = v_time) into v_ok;
  if not v_ok then
    return jsonb_build_object('ok', false, 'reason', 'slot_unavailable', 'suggestions', public.chat_free_slots(3));
  end if;

  insert into public.appointments (client_name, client_email, client_phone, business_name, plan_selected,
    preferred_date, preferred_time, duration_minutes, notes, internal_notes, source, status)
  values (left(v_name, 120), v_email, left(v_phone, 40), left(v_business, 120), 'Diagnóstico ROI / Asesoría a Medida',
    v_date, v_label, 15,
    'Llamada de 15 min agendada por el agente de IA desde ' || v_conv.platform || coalesce(' (@' || v_conv.participant_username || ')', '') || '.',
    'chat:' || v_conv.id::text || ' · Confirmar por llamada. Correo no entregado por el cliente: ' || (v_email = 'sin-correo@noveka.invalid')::text,
    'manual', 'confirmada');

  update public.chat_conversations set needs_human = true where id = v_conv.id;
  return jsonb_build_object('ok', true, 'date', to_char(v_date, 'YYYY-MM-DD'), 'time', v_time);
end;
$$;

-- chat_ingest (versión con free_slots)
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

  return jsonb_build_object('proceed', true, 'conversation_uuid', v_conv.id, 'account_id', v_conv.account_id, 'history', v_hist,
    'free_slots', public.chat_free_slots(8));
end;
$$;


revoke execute on function public.chat_time_to_minutes(text), public.chat_free_slots(integer), public.chat_book_call(jsonb), public.chat_ingest(jsonb)
  from public, anon, authenticated;
grant execute on function public.chat_time_to_minutes(text), public.chat_free_slots(integer), public.chat_book_call(jsonb), public.chat_ingest(jsonb)
  to service_role;
