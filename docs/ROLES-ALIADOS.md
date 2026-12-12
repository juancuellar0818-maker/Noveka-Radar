# Roles del portal /aliados

| Rol | Quién | Ve |
|---|---|---|
| admin | Solo `juancuellar0818@gmail.com` | Todo: Radar, Mi Calendario, Estudio de Video, Plantillas, Bandeja, Métricas |
| aliado | Cualquier otra cuenta activa del equipo | Radar B2B y Bandeja de chats |

## Dónde se aplica

- **Datos (bloqueo real):** RLS en Supabase. `public.is_noveka_admin()` (perfil activo con el correo de Juan José) protege `video_*`, buckets `video-audio` y `video-renders`, `social_*` (métricas). Radar (`leads`, `lead_activities`, `message_templates`, `search_jobs`, `api_budget_control`) y chats (`chat_*`, `cta_comment_events`) siguen con `is_noveka_team()` / `chat_is_team()`. `appointments` ya era solo de Juan José. Migración: `supabase/migrations/20261212090000_roles_admin_aliado.sql`.
- **Pantalla:** `src/lib/access.ts` decide el rol por correo. `AlliesShell` muestra "Esta herramienta no está en tu cuenta" en rutas no permitidas y la isla flotante solo lista Radar y Bandeja para aliados. La sesión vive en el navegador (supabase-js), por eso no hay middleware de servidor: el bloqueo que importa es RLS.
- n8n y Modal usan service role: no les afecta.

## Agregar a un colaborador

1. La persona se registra en `/aliados/login` con su correo y lo confirma.
2. Su perfil nace inactivo (`profiles.is_active = false`): no ve nada.
3. Activarla (SQL con permisos de administrador, o pedírselo a Claude):
   `update public.profiles set is_active = true where lower(email) = 'correo@ejemplo.com';`
4. Queda como aliado automáticamente. Para quitarle el acceso: `is_active = false`.

Migración aplicada el 2026-12-12. Si se crea una tabla nueva de una herramienta solo de admin, su RLS debe usar `is_noveka_admin()`, no `is_noveka_team()`.
