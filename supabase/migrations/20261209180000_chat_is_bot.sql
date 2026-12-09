-- Marca las conversaciones cuyo "cliente" es en realidad un bot (respuesta automática de otro negocio).
-- La escribe el flujo n8n del agente; la bandeja la muestra como etiqueta "Bot". RLS de la tabla no cambia.
alter table public.chat_conversations
  add column if not exists is_bot boolean not null default false;
comment on column public.chat_conversations.is_bot is 'true si el otro lado es un bot (detectado por el agente IA)';
