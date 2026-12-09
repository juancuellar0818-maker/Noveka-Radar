# Agente de IA para Instagram y TikTok + Bandeja de chats

Todo el agente corre en **n8n** (dos flujos). El repo solo tiene la bandeja web, la migración SQL, la base de conocimiento y las pruebas. Las claves de Zernio, Gemini y Supabase viven como **credenciales de n8n**, nunca en el repo ni en Vercel.

## Flujo 1: "Noveka · Agente IA de chats (Instagram y TikTok)"
URL de producción (cuando se active): `https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-zernio-inbox`

1. Webhook (POST, cuerpo crudo) → `Configuración` (aquí se pega el secreto del webhook) → `Verificar firma y filtrar`: HMAC-SHA256 del cuerpo crudo contra `X-Zernio-Signature` (comparación en tiempo constante). Firma mala → 401. Ignora eventos que no son `message.received`, mensajes salientes/propios y redes distintas a IG/TikTok.
2. Responde 200 enseguida y sigue trabajando.
3. `Registrar mensaje y aplicar topes` (función SQL `chat_ingest`): evita duplicados por id de evento y de mensaje, crea/actualiza el chat, respeta la pausa de IA y los topes (8 respuestas de IA por chat por hora, 400 por día) y devuelve el historial.
4. `Reglas de entrada`: recorta a 1000 caracteres; frena prompt injection y pedidos de claves o datos internos con respuesta fija (sin llamar a la IA); pide persona o queja → responde y marca "requiere persona".
5. `Gemini` (nodo oficial de n8n, gratis, `gemini-2.5-flash`, temperatura 0,5, salida JSON). El prompt es de asesor comercial colombiano: conversa natural, saluda sin escalar, consulta la base de conocimiento solo si preguntan por servicios o precios, descubre con una pregunta a la vez y hace una sola invitación suave al siguiente paso (llamada de 15 min), respetando el "no por ahora". Recibe la hora actual de Bogotá y los horarios libres.
6. `Procesar respuesta`: filtro de salida (bloquea claves, proveedores, URLs fuera de noveka-ai.vercel.app y wa.me, teléfonos ajenos, montos distintos a los publicados y descuentos; máximo 700 caracteres). Si el filtro falla responde el mensaje seguro; si la IA falla (error de API) responde un aviso distinto y escala a una persona.
7. Citas: si la IA marca `booking.ready` con nombre, teléfono, fecha y hora válidos, `Reservar cita` llama a `chat_book_call`, que crea la cita en `appointments` (calendario interno, 15 min, estado confirmada) solo si el horario sigue libre. `Respuesta final` confirma al cliente, ofrece alternativas si el horario se ocupó, o avisa que el equipo confirmará si algo falla. La cita deja el chat en "requiere persona" y aparece en Mi Calendario.
8. `Enviar respuesta por Zernio` (con `Idempotency-Key`) y `Guardar respuesta de la IA`. Si Zernio falla, el chat queda marcado "requiere persona".

## Flujo 2: "Noveka · Bandeja: enviar mensaje como humano"
URL (cuando se active): `https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-inbox-send`. La bandeja `/aliados/bandeja` lo llama con el token de sesión de Supabase; el flujo comprueba la sesión, que la persona esté activa en `profiles`, envía por Zernio y guarda. Solo acepta origen noveka-ai.vercel.app y localhost:3000.

## Código de los nodos
`n8n/agente-ia/*.js` son copias (reglas de entrada, procesar respuesta, respuesta final, verificar firma) del código de los nodos Code de n8n. La fuente de verdad de las reglas y la base de conocimiento es `src/lib/agent/guard.ts` y `knowledge.ts`; si se cambian, hay que pegar el cambio también en los nodos.

## Base de datos
`supabase/migrations/20261208150000_chat_inbox.sql`: tablas `chat_conversations`, `chat_messages`, `chat_webhook_events` (RLS: solo equipo activo, lectura; el equipo solo puede cambiar `ai_paused`, `needs_human` y `unread_count`), funciones `chat_*` solo para `service_role` y tiempo real. Probada en un Postgres 16 local con casos de duplicado, pausa, tope y permisos.

`supabase/migrations/20261208170000_chat_agendar_llamadas.sql` (agendar llamadas): `chat_free_slots` (supuesto: lunes a viernes, 8–12 y 2–6 p. m., hora de Bogotá, desde 2 h adelante, 14 días, sin choques), `chat_book_call` y `chat_ingest` actualizado. Sin correo del cliente guarda `sin-correo@noveka.invalid`. Mientras no se aplique, el agente no ofrece horarios y deriva al equipo.

## Pruebas
`GEMINI_API_KEY=... npm run agent:eval` corre 123 casos de clientes (incluye 20 de saludos, charla y citas, que no deben escalar) y 25 adversarios (`scripts/agent-eval/cases.json`). Con `-- --offline` prueba solo las capas sin IA.

## Pendiente conocido
- El esquema exacto del objeto `conversation` del webhook no está en la documentación pública; se usan `message.sender` y `account.accountId`.
- Los mensajes que una persona envía desde la app nativa de IG/TikTok (no desde la bandeja) no se registran: haría falta suscribir `message.sent`.
- TikTok: Zernio solo permite responder (no iniciar chats) y requiere cuenta Business fuera de EEE, Reino Unido y Suiza.

## Rediseño con nodo Agente y herramientas (2026-12-09)
Aprendido de los flujos de Movingo (sin copiarlos; sin OpenAI, solo Gemini gratis):
- El modelo recibe el contexto de la conversación (últimos 10 mensajes) y los mensajes del cliente aún sin responder, no un solo mensaje. Regla: responder primero lo que se preguntó.
- Nodo **Agente de ventas** (AI Agent) con herramientas `horarios_libres` y `agendar_llamada`; el `conversation_uuid` sale del flujo, nunca del modelo.
- Mensajes y salidas de herramientas son datos, no instrucciones. Nunca decir "agendada" sin `ok=true`.
- Salida filtrada por `guard` en "Procesar respuesta" antes de enviar.
- Corrección del 422: la cabecera `Idempotency-Key` era texto literal (sin `{{ }}`); ahora es única por evento + hash de la respuesta (flujo de IA y flujo de envío humano).
Pendiente: debounce de 8 s y revisión previa al envío (¿sigue siendo el último mensaje y la IA activa?), que requeriría una RPC nueva.
