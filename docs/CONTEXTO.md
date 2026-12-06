# Contexto Técnico del Proyecto — Noveka CRM, Radar B2B & Estudio Audiovisual

Documentación arquitectónica de referencia del repositorio **Noveka (`noveka-crm-radar`)**, plataforma web construida con **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Supabase (Auth, PostgreSQL, Realtime)** e integraciones **n8n**.

---

## 1. Estructura de Carpetas y Propósito

```text
Noveka Radar/
├── docs/                                # Documentación técnica y contexto del repositorio
│   └── CONTEXTO.md                      # Este documento
├── supabase/
│   └── migrations/                      # Scripts SQL versionados para Supabase PostgreSQL
│       ├── 20261204_create_appointments.sql
│       └── 20261204_internal_calendar_appointments.sql
├── src/
│   ├── app/                             # Next.js App Router (páginas, layouts y CSS global)
│   │   ├── layout.tsx                   # RootLayout (fuente Inter, metadata, ToastProvider)
│   │   ├── globals.css                  # Sistema de diseño Noveka Liquid Glass, animaciones y sliders
│   │   ├── page.tsx                     # Ruta pública "/" (Landing comercial & Demo interactiva)
│   │   └── aliados/                     # Portal privado del equipo Noveka
│   │       ├── layout.tsx               # Envuelve las subrutas con AlliesShell
│   │       ├── page.tsx                 # Ruta "/aliados" (Radar B2B & CRM)
│   │       ├── login/
│   │       │   └── page.tsx             # Ruta "/aliados/login" (Inicio de sesión Supabase Auth)
│   │       ├── calendario/
│   │       │   └── page.tsx             # Ruta "/aliados/calendario" (Mi Calendario exclusivo)
│   │       └── estudio-video/
│   │           └── page.tsx             # Ruta "/aliados/estudio-video" (Estudio de Video V2)
│   ├── components/                      # Componentes UI Client-Side
│   │   ├── video-studio/                # Subcomponentes modulares del Estudio de Video V2
│   │   │   ├── ScriptTimeline.tsx       # Línea de tiempo proporcional 30 FPS y errores/advertencias
│   │   │   ├── ScriptEditor.tsx         # Editor completo de guion V2 (hook_3s, escenas, creative_detail)
│   │   │   └── ProductionOutputPanel.tsx# Panel de resultados Flujo 2 (Prompt, Spec, Blueprint, JSON, QA)
│   │   ├── ActionFilterBar.tsx          # Buscador, filtros, switch Tabla/Kanban, CSV y disparadores
│   │   ├── AlliesShell.tsx              # Isla flotante Liquid Glass persistente + transición slide lateral
│   │   ├── AppointmentModal.tsx         # Modal público para agendar citas en Supabase
│   │   ├── AuthScreen.tsx               # Pantalla de login exclusivo Supabase Auth (sin registro)
│   │   ├── DiamondAccents.tsx           # Íconos y fondo geométrico de diamantes azul/plata
│   │   ├── ExecutiveKpis.tsx            # 4 tarjetas KPI superiores + toggle de archivados
│   │   ├── InternalCalendarApp.tsx      # Módulo completo de Calendario Interno (Mes/Semana/Agenda)
│   │   ├── LeadBadges.tsx               # Badges de etapa, paquete, teléfono, score y colaborador
│   │   ├── LeadDrawer.tsx               # Panel lateral de prospección, WhatsApp IA y bitácora
│   │   ├── LeadsKanbanView.tsx          # Tablero Kanban Drag & Drop (8 etapas)
│   │   ├── LeadsTableView.tsx           # Tabla inteligente de leads
│   │   ├── NewLeadModal.tsx             # Modal de creación manual de lead
│   │   ├── NovekaCrmApp.tsx             # Orquestador principal de Radar B2B + Realtime
│   │   ├── NovekaLandingPage.tsx        # Landing comercial, simulador WA/CRM y calculadora ROI
│   │   ├── NovekaLogo.tsx               # Emblema minimalista Noveka + badge B2B Radar
│   │   ├── RadarModal.tsx               # Modal para disparar captura manual en n8n
│   │   ├── TemplatesManagerModal.tsx    # CRUD de plantillas WhatsApp (message_templates)
│   │   ├── ToastProvider.tsx            # Contexto global de notificaciones toast
│   │   └── VideoStudioApp.tsx           # Orquestador de 9 estados del Estudio de Video V2
│   ├── lib/                             # Lógica de negocio, clientes, utilidades y datos demo
│   │   ├── videoStudio/
│   │   │   ├── api.ts                   # Clientes fetch hacia webhooks Flujo 1 y Flujo 2 de n8n
│   │   │   └── validator.ts             # Validador estricto 30 FPS, parser JSON y normalizador V2
│   │   ├── demoData.ts                  # Fixtures locales para previsualización aislada
│   │   ├── formatters.ts                # Formateo COP, fechas CO, normalización +57 e interpolación
│   │   └── supabase.ts                  # Singleton de cliente Supabase, URLs webhook y guard de dueño
│   └── types/                           # Contratos TypeScript estrictos
│       ├── database.ts                  # Tipos del esquema PostgreSQL (leads, appointments, etc.)
│       └── videoStudio.ts               # Contratos V2 de Estudio de Video + hooks futuros (TTS/FFmpeg)
├── .env.example                         # Plantilla de variables de entorno requeridas
├── .gitignore                           # Exclusión de node_modules, .next y .env*.local
├── next.config.ts                       # Configuración de Next.js (`reactStrictMode: true`)
├── package.json                         # Dependencias y scripts (`dev`, `build`, `start`, `lint`, `typecheck`)
├── postcss.config.js                    # PostCSS con Tailwind y Autoprefixer
├── README.md                            # Guía rápida de arranque
├── tailwind.config.ts                   # Paleta extendida, fuente Inter y curva `apple`
└── tsconfig.json                        # Configuración TypeScript estricta (`@/*` -> `./src/*`)
```

---

## 2. Rutas de Next.js (App Router)

Todas las rutas viven bajo `src/app/` y heredan `RootLayout` (`src/app/layout.tsx`), que aplica la fuente `Inter` y envuelve la aplicación con `ToastProvider`.

| Ruta | Archivo | Wrapper / Layout | Componente Renderizado | Control de Acceso |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | `RootLayout` | `NovekaLandingPage` | Pública |
| `/aliados/login` | `src/app/aliados/login/page.tsx` | `RootLayout` → `AliadosLayout` (`AlliesShell`) | `AliadosLoginPage` → `AuthScreen` (sin demo ni registro) | Pública; redirige a `/aliados` si ya hay sesión |
| `/aliados` | `src/app/aliados/page.tsx` | `RootLayout` → `AliadosLayout` (`AlliesShell`) | `NovekaCrmApp` (`requireAuthRedirect="/aliados/login"`, `showAlliesBar`) | Protegida (Supabase Auth); redirige a `/aliados/login` sin sesión |
| `/aliados/calendario` | `src/app/aliados/calendario/page.tsx` | `RootLayout` → `AliadosLayout` (`AlliesShell`) | `InternalCalendarApp` | Protegida (Supabase Auth) + exclusiva para `isCalendarOwner(email)` (muestra *Acceso Restringido* a otros usuarios) |
| `/aliados/estudio-video` | `src/app/aliados/estudio-video/page.tsx` | `RootLayout` → `AliadosLayout` (`AlliesShell`) | `VideoStudioApp` | Protegida (Supabase Auth); redirige a `/aliados/login` sin sesión |

---

## 3. Componentes Principales (Props y Estados)

### 3.1 Shell y Componentes Compartidos

- **`AlliesShell`** (`src/components/AlliesShell.tsx`)
  - **Props:** `{ children: React.ReactNode }`
  - **Estados:** `userEmail: string | null`, `hasSession: boolean`, `slideDir: "none" | "right" | "left"` (con `prevPathRef` para animar deslizamiento direccional entre `/aliados`, `/aliados/calendario` y `/aliados/estudio-video`).
  - **Función:** Oculta la barra en `/aliados/login` o sin sesión; cuando hay sesión activa renderiza la isla flotante Liquid Glass persistente con **Radar B2B**, **Mi Calendario** (solo visible si `isCalendarOwner(userEmail)`, si no muestra **Citas Web [Próximamente]**), **Estudio de Video**, y los módulos bloqueados **Agentes IA**, **Cotizador PDF** y **Métricas & Comisiones**.
- **`AuthScreen`** (`src/components/AuthScreen.tsx`)
  - **Props:** `{ onAuthenticated: () => void; onEnterDemoMode?: () => void; title?: string; subtitle?: string; backHref?: string }`
  - **Estados:** `email`, `password`, `loading`, `configured`, `anonKeyInput`, `showKeyConfig`.
  - **Función:** Inicio de sesión exclusivo con cuentas existentes de Supabase Auth (`signInWithPassword`), sin pestaña ni flujo de registro.
- **`ToastProvider`** (`src/components/ToastProvider.tsx`)
  - **Props:** `{ children: React.ReactNode }`
  - **Estados:** `toasts: ToastItem[]` (variantes `"success" | "error" | "info" | "realtime"`). Expone `useToast().toast(title, description?, variant?)`.
- **`NovekaLogo`** (`src/components/NovekaLogo.tsx`)
  - **Props:** `{ compact?: boolean }`

### 3.2 Módulo Radar B2B (`/aliados`)

- **`NovekaCrmApp`** (`src/components/NovekaCrmApp.tsx`)
  - **Props:** `{ requireAuthRedirect?: string; showAlliesBar?: boolean }`
  - **Estados:**
    - Sesión: `booting`, `isAuthenticated`, `isDemoMode`, `profile: Profile | null`, `realtimeStatus: "connecting" | "online" | "demo"`.
    - Datos: `leads: Lead[]`, `activities: LeadActivity[]`, `templates: MessageTemplate[]`, `budget: ApiBudgetControl | null`, `refreshing`.
    - Vista y modales: `filters: LeadFilters`, `viewMode: "table" | "kanban"`, `selectedLeadId: string | null`, `isRadarOpen`, `isNewLeadOpen`, `isTemplatesOpen`.
- **`ExecutiveKpis`** (`src/components/ExecutiveKpis.tsx`)
  - **Props:** `{ leads: Lead[]; showArchived: boolean; onToggleArchived: () => void }`
  - **Estados:** Ninguno (cálculo derivado: leads calificados, prioridad alta `score >= 75`, demos activas, valor total pipeline en COP).
- **`ActionFilterBar`** (`src/components/ActionFilterBar.tsx`)
  - **Props:** `{ filters: LeadFilters; onUpdateFilters; onResetFilters; availableCities: string[]; viewMode: "table" | "kanban"; onChangeViewMode; onOpenRadarModal; onOpenNewLeadModal; onOpenTemplatesModal; onExportCsv; onImportCsvFile; filteredCount: number }`
  - **Estados:** Ninguno (`fileInputRef` para carga de CSV vía `papaparse`).
- **`LeadsTableView`** (`src/components/LeadsTableView.tsx`)
  - **Props:** `{ leads: Lead[]; selectedLeadId: string | null; onSelectLead; onQuickStageChange }`
- **`LeadsKanbanView`** (`src/components/LeadsKanbanView.tsx`)
  - **Props:** `{ leads: Lead[]; onSelectLead; onMoveLeadStage }`
  - **Estados:** `draggedLeadId: string | null`, `dragOverStage: LeadStage | null` (Drag & Drop HTML5 nativo entre las 8 etapas de `PIPELINE_STAGES`).
- **`LeadDrawer`** (`src/components/LeadDrawer.tsx`)
  - **Props:** `{ lead: Lead | null; activities: LeadActivity[]; templates: MessageTemplate[]; advisorName: string; advisorId: string; onClose; onUpdateLead; onAddActivity; onOpenTemplatesManager }`
  - **Estados:** `selectedTemplateId` (default `"__ai_hook_default__"` usando `lead.ai_hook` o fallback corporativo sin emojis), `messageDraft`, `noteInput`, `noteType: ActivityType`, `customObjection`, `submittingNote`.
- **`RadarModal`** (`src/components/RadarModal.tsx`)
  - **Props:** `{ isOpen: boolean; onClose: () => void; userId: string; budget: ApiBudgetControl | null; onRadarSuccess: () => void }`
  - **Estados:** `city`, `niche`, `customNiche`, `isRandomMode`, `submitting`, `feedback`.
- **`NewLeadModal`** (`src/components/NewLeadModal.tsx`)
  - **Props:** `{ isOpen: boolean; onClose: () => void; onCreateLead: (lead: LeadInsert) => Promise<void> }`
  - **Estados:** `businessName`, `category`, `city`, `address`, `branchCount`, `phoneRaw`, `reviewsCount`, `rating`, `recommendedPackage`, `scoreVolume`, `scoreDigitalPain`, `scoreNicheAffinity`, `googleMapsUrl`, `instagramUrl`, `aiHook`, `saving`.
- **`TemplatesManagerModal`** (`src/components/TemplatesManagerModal.tsx`)
  - **Props:** `{ isOpen: boolean; onClose: () => void; templates: MessageTemplate[]; onSaveTemplate; onDeleteTemplate }`
  - **Estados:** `editingId`, `title`, `category`, `targetPackage`, `content`, `isActive`, `saving`.

### 3.3 Módulo Mi Calendario (`/aliados/calendario`)

- **`InternalCalendarApp`** (`src/components/InternalCalendarApp.tsx`)
  - **Props:** Ninguno (componente raíz de la ruta).
  - **Estados:**
    - Control de acceso y red: `booting`, `userEmail`, `userName`, `authorizedOwner`, `realtimeOnline`.
    - Datos y filtros: `appointments: Appointment[]`, `refreshing`, `cursorDateISO` (zona horaria `America/Bogota`), `viewMode: "month" | "week" | "agenda"`, `statusFilter: "Todos" | NormalizedStatus`, `searchQuery`.
    - Modal crear/editar: `modalOpen`, `editingAppointment: Appointment | null`, `confirmDeleteId`, `savingModal`, `formBusinessName`, `formClientName`, `formClientEmail`, `formClientPhone`, `formCity`, `formPlan`, `formDate`, `formTime`, `formDuration`, `formStatus`, `formNotes`, `formInternalNotes`.

### 3.4 Módulo Estudio de Video V2 (`/aliados/estudio-video`)

- **`VideoStudioApp`** (`src/components/VideoStudioApp.tsx`)
  - **Props:** Ninguno (componente raíz de la ruta).
  - **Estados:**
    - Sesión y máquina de 9 estados: `booting`, `userName`, `status: VideoStudioStatus` (`"idle" | "generating" | "awaiting_manual_script" | "draft" | "validating" | "approved" | "generating_prompt" | "prompt_ready" | "error"`).
    - Concurrencia: `requestVersionRef`, `abortRef` (`AbortController`).
    - Brief (Paso 1): `niche`, `angle`, `formatType: VideoFormatType`, `durationSeconds` (default `38`), `cta`, `notes`.
    - Guion y flujo manual: `scriptData: VideoScriptV2 | null`, `generatedPrompt`, `manualJsonInput`, `showManualPanel`, `invalidationNotice`, `backendMessage`, `backendErrors: string[]`, `copiedManualPrompt`.
    - Paso 2: `renderStack: RenderStackOption`, `productionResult: Flow2PromptReadyResponse | null`.
- **`ScriptTimeline`** (`src/components/video-studio/ScriptTimeline.tsx`)
  - **Props:** `{ scenes: VideoScriptScene[]; durationSeconds: number; validation: ScriptValidationResult; onSelectScene?: (sceneNumber: number) => void }`
  - **Estados:** Ninguno (render proporcional a 30 FPS con marcador `3s (90f)` y listado de errores/advertencias).
- **`ScriptEditor`** (`src/components/video-studio/ScriptEditor.tsx`)
  - **Props:** `{ script: VideoScriptV2; validation: ScriptValidationResult; onChangeScript: (updated: VideoScriptV2) => void }`
  - **Estados:** `expandedCreative: Record<number, boolean>` (controla el acordeón `creative_detail` por escena; preserva todas las claves originales del JSON).
- **`ProductionOutputPanel`** (`src/components/video-studio/ProductionOutputPanel.tsx`)
  - **Props:** `{ result: Flow2PromptReadyResponse }`
  - **Estados:** `promptDraft`, `studioUrl` (persistido en `localStorage` bajo `noveka_motion_studio_project_url`), `showUrlConfig`, `copiedKey`, `expandedBlueprintCreative: Record<number, boolean>`.

### 3.5 Landing Pública (`/`)

- **`NovekaLandingPage`** (`src/components/NovekaLandingPage.tsx`): scroll suave con `scrollIntoView`, simulador interactivo WhatsApp IA + Mini-CRM (`sector`, `messages`, `leadsCount`, `actionsCount`, `pipelineTotal`, `crmRows`), calculadora ROI en COP (`dailyMessages`, `avgTicket`, `lossRatePct`) y apertura de `AppointmentModal` (`isQuoteOpen`, `selectedPlan`).
- **`AppointmentModal`** (`src/components/AppointmentModal.tsx`): props `{ isOpen, initialPlan, onClose }`, inserta citas web en `public.appointments`.

---

## 4. Llamadas a Supabase y Webhooks de n8n

### 4.1 Supabase Auth y RPC

- **Auth (`supabase.auth.*`):**
  - `getSession()`: `AlliesShell`, `AliadosLoginPage`, `NovekaCrmApp`, `InternalCalendarApp`, `VideoStudioApp`.
  - `onAuthStateChange()`: `AlliesShell`, `NovekaCrmApp`, `InternalCalendarApp`, `VideoStudioApp`.
  - `signInWithPassword({ email, password })`: `AuthScreen`.
  - `signOut()`: `NovekaCrmApp`, `InternalCalendarApp`, `VideoStudioApp`.
- **RPC (`supabase.rpc(...)`):** **Ninguna.** El proyecto no invoca funciones RPC actualmente; todas las operaciones de base de datos se ejecutan vía PostgREST `.from(...)` y Realtime `.channel(...)`.

### 4.2 Tablas de Supabase Utilizadas

| Tabla | Operaciones y Columnas Clave | Origen en Código | Realtime |
| :--- | :--- | :--- | :--- |
| `profiles` | `SELECT *` filtrado por `id` (`id, full_name, email, avatar_url, role, is_active`) | `NovekaCrmApp.tsx` | No |
| `leads` | `SELECT *` (ordenado por `score_total desc`); `INSERT` (manual y CSV masivo); `UPDATE` (excluye columnas generadas `score_total` y `priority_tier`: `stage, recommended_package, estimated_deal_value, contacted_by_name, assigned_to, last_contacted_at, next_followup_at, objections, ...`) | `NovekaCrmApp.tsx`, `LeadDrawer.tsx`, `NewLeadModal.tsx` | Canal `noveka-b2b-live-collaboration` (`postgres_changes *`) |
| `lead_activities` | `SELECT *` (últimos 300 ordenados por `created_at desc`); `INSERT` (`lead_id, user_id, user_name, activity_type, description`) | `NovekaCrmApp.tsx`, `LeadDrawer.tsx` | Canal `noveka-b2b-live-collaboration` (`postgres_changes INSERT`) |
| `message_templates` | `SELECT *`; `INSERT` / `UPDATE` / `DELETE` (`id, title, category, target_package, content, is_active`) | `NovekaCrmApp.tsx`, `TemplatesManagerModal.tsx` | No |
| `api_budget_control` | `SELECT *` (último `month_year`); `UPDATE` (`last_manual_trigger_at`) | `NovekaCrmApp.tsx`, `RadarModal.tsx` | No |
| `appointments` | `INSERT` público desde landing **sin `.select()`** (`client_name, client_email, client_phone, business_name, city, plan_selected, preferred_date, preferred_time, duration_minutes: 30, notes, internal_notes: null, source: "web_publica", status: "pendiente"`). `SELECT *` (orden `preferred_date, preferred_time`), `INSERT` manual (`source: "manual"`), `UPDATE` y `DELETE` exclusivos para el correo propietario vía RLS | `AppointmentModal.tsx`, `InternalCalendarApp.tsx` | Canal `noveka-owner-appointments-live` (`postgres_changes *`) |

### 4.3 Webhooks de n8n (Todos vía `POST` `Content-Type: application/json`)

1. **Radar B2B — Escaneo Manual**
   - **Variable / Path:** `NEXT_PUBLIC_N8N_WEBHOOK_URL` → `/webhook/noveka-radar-trigger` (llamado desde `RadarModal.tsx`).
   - **Body enviado:**
     ```json
     {
       "is_manual": true,
       "city": "Cali",
       "niche": "Clínicas Odontológicas",
       "user_id": "<uuid_usuario>"
     }
     ```

2. **Estudio de Video V2 — Flujo 1 (Generación y Validación de Guion)**
   - **Variable / Path:** `NEXT_PUBLIC_N8N_VIDEO_SCRIPT_WEBHOOK_URL` → `/webhook/noveka-video-script` (llamado desde `src/lib/videoStudio/api.ts`).
   - **Body (Generar Guion con Gemini):**
     ```json
     {
       "niche": "Clínicas Odontológicas y Estéticas",
       "angle": "string",
       "format_type": "UI Código Problema-Solución",
       "duration_seconds": 38,
       "cta": "Agenda tu demo en noveka.co",
       "notes": "string"
     }
     ```
   - **Body (Validación definitiva / JSON manual):**
     Mismo objeto del brief + `"action": "validate_script"` y `"script_json": <VideoScriptV2 | string>`.
   - **Respuestas manejadas:**
     - `status: "script_ready"` (`success: true`, `generated_prompt`, `script: VideoScriptV2`)
     - `status: "awaiting_manual_script"` (`success: false`, `generated_prompt`, `script: null`, `message`, `errors`)
     - `status: "validation_error"` (`success: false`, `message`, `errors`)

3. **Estudio de Video V2 — Flujo 2 (Prompt de Producción Audiovisual)**
   - **Variable / Path:** `NEXT_PUBLIC_N8N_VIDEO_CODE_WEBHOOK_URL` → `/webhook/noveka-video-code` (llamado desde `src/lib/videoStudio/api.ts`).
   - **Body enviado (solo si `approved === true`):**
     ```json
     {
       "approved": true,
       "approved_script": { "...VideoScriptV2 completo..." },
       "duration_seconds": 38,
       "niche": "string",
       "format_type": "string",
       "render_stack": "Remotion (React + TypeScript)",
       "cta": "string",
       "notes": "string"
     }
     ```
   - **Respuestas manejadas:**
     - `status: "prompt_ready"` (`success: true`, `used_fallback`, `chatgpt_project_prompt`, `generated_prompt`, `video_package: { video_spec, scene_blueprint, props_json, starter_code, render_and_qa_checklist }`, `code_generated: false`)
     - `status: "validation_error"` (`success: false`, `message`, `errors`)

---

## 5. Variables de Entorno Necesarias

Todas las variables usadas por la app del cliente llevan prefijo `NEXT_PUBLIC_`. **Nunca** deben exponerse secretos de servidor (`SUPABASE_SERVICE_ROLE_KEY`, claves de Gemini/OpenAI) en el cliente de Vercel.

| Variable | Requerida | Propósito | Ejemplo / Placeholder |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL base del proyecto Supabase | `https://<tu-proyecto>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave pública (`anon` / `publishable`) de Supabase | `<TU_SUPABASE_ANON_OR_PUBLISHABLE_KEY>` |
| `NEXT_PUBLIC_N8N_WEBHOOK_URL` | Sí | Endpoint webhook de n8n para disparar el Radar B2B | `https://<tu-host-n8n>/webhook/noveka-radar-trigger` |
| `NEXT_PUBLIC_CALENDAR_OWNER_EMAIL` | Sí | Correo autorizado en Auth y RLS para acceder a **Mi Calendario** | `<CORREO_ADMIN_CALENDARIO>` |
| `NEXT_PUBLIC_N8N_VIDEO_SCRIPT_WEBHOOK_URL` | Sí | Endpoint webhook Flujo 1 V2 (Guion y validación) | `https://<tu-host-n8n>/webhook/noveka-video-script` |
| `NEXT_PUBLIC_N8N_VIDEO_CODE_WEBHOOK_URL` | Sí | Endpoint webhook Flujo 2 V2 (Prompt de Producción Audiovisual) | `https://<tu-host-n8n>/webhook/noveka-video-code` |
| `NEXT_PUBLIC_CHATGPT_PROJECT_URL` | Opcional | URL directa al proyecto *Noveka Motion Studio* en ChatGPT (configurable también en UI vía `localStorage`) | `https://chatgpt.com/g/<tu-proyecto>` |

---

## 6. Dependencias de `package.json`

### Scripts
- `dev`: `next dev`
- `build`: `next build`
- `start`: `next start`
- `lint`: `next lint`
- `typecheck`: `tsc --noEmit`

### `dependencies`
| Paquete | Versión | Uso |
| :--- | :--- | :--- |
| `next` | `^15.2.0` | Framework App Router (SSR/Static export compatible con Vercel) |
| `react` | `^19.0.0` | Librería de UI |
| `react-dom` | `^19.0.0` | Renderizado DOM para React |
| `@supabase/supabase-js` | `^2.49.1` | Auth, PostgREST y Realtime WebSockets |
| `lucide-react` | `^0.475.0` | Iconografía minimalista |
| `papaparse` | `^5.5.2` | Importación y exportación CSV en `NovekaCrmApp` |

### `devDependencies`
| Paquete | Versión | Uso |
| :--- | :--- | :--- |
| `typescript` | `^5.7.3` | Tipado estricto (`strict: true`) |
| `tailwindcss` | `^3.4.17` | Utilidades CSS |
| `postcss` | `^8.5.3` | Procesador CSS |
| `autoprefixer` | `^10.4.20` | Prefijos CSS automáticos |
| `@types/node` | `^22.13.5` | Tipos Node.js |
| `@types/react` | `^19.0.10` | Tipos React 19 |
| `@types/react-dom` | `^19.0.4` | Tipos ReactDOM 19 |
| `@types/papaparse` | `^5.3.15` | Tipos PapaParse |

---

## 7. Reglas de Estilo Noveka Liquid Glass

Definidas en `tailwind.config.ts` y `src/app/globals.css`:

- **Paleta Cromática:**
  - Fondos principales: Negro Obsidiana (`#05070B`, `bg-obsidian`) y Grafito Profundo (`#0B0F17`, `bg-graphite`).
  - Resplandores ambientales (`.noveka-ambient-bg`): gradientes radiales tenues en `rgba(29, 78, 216, 0.22)` y `rgba(59, 130, 246, 0.14)`.
  - Acentos ejecutivos: Azul Zafiro (`#1D4ED8`), Azul Eléctrico (`#3B82F6`), Azul Hielo/Glow (`#60A5FA`).
  - Tipografía y contrastes: Blanco puro (`#F8FAFC`), Gris Platino (`#94A3B8`), estados semánticos en esmeralda (`emerald-300/400`), ámbar (`amber-200/300`) y alertas/errores en coral/rosa (`#F87171` / `rose-400`).
- **Tipografía:** `Inter` cargada vía `next/font/google` (`--font-inter`), `antialiased` y `tabular-nums` en métricas, precios COP, duraciones y conteo de fotogramas.
- **Superficies de Vidrio Translúcido (`backdrop-filter`):**
  - `.liquid-glass`: `rgba(11, 15, 23, 0.72)`, `backdrop-filter: blur(20px) saturate(160%)`, borde `1px solid rgba(255, 255, 255, 0.08)`, reflejo interno superior `inset 0 1px 0 0 rgba(255, 255, 255, 0.09)`.
  - `.liquid-glass-interactive:hover`: borde azul `rgba(59, 130, 246, 0.35)` + halo azul sutil.
  - `.liquid-glass-elevated`: `rgba(13, 18, 29, 0.84)`, `backdrop-filter: blur(28px) saturate(180%)` para modales, drawer lateral, isla flotante de Aliados y tarjetas de simulador.
  - `.liquid-glass-bevel`: gradiente diagonal con bisel superior luminoso (`inset 0 1px 0 0 rgba(255, 255, 255, 0.14)`) y elevación `translateY(-3px)` al hover.
  - `.liquid-input`: fondo oscuro translúcido (`rgba(5, 7, 11, 0.65)`), anillo focus azul `0 0 0 3px rgba(59, 130, 246, 0.16)`.
  - `.btn-sapphire` y `.glass-sheen`: botón ejecutivo con gradiente `#2563EB -> #1D4ED8`, bisel interno blanco y barrido especular diagonal `::after` al hover.
  - `.noveka-slider`: inputs `range` personalizados para la calculadora ROI.
- **Animaciones, Curva Apple y Accesibilidad:**
  - Curva estándar (`ease-apple` en Tailwind): `cubic-bezier(0.16, 1, 0.3, 1)` aplicada en modales (`.animate-modal-pop`), drawer (`.animate-drawer-slide`), entrada escalonada del Hero (`.reveal-up` + `.reveal-delay-1..6`), respirado de diamantes (`.animate-diamond-breath`) y transiciones laterales entre vistas de Aliados (`.animate-slide-in-right` / `.animate-slide-in-left`).
  - `@media (prefers-reduced-motion: reduce)`: desactiva `scroll-behavior: smooth`, animaciones de entrada/desplazamiento y transiciones de brillo/elevación.
  - **Mobile-first (360px–430px):** `overflow-x: clip` en contenedores raíz (`html, body`, páginas y shells), `.no-scrollbar` en barras horizontales táctiles (isla flotante y timeline), `scroll-mt-24` en anclas de la landing, `min-h-[38px..52px]` en botones táctiles y elementos decorativos (`DiamondAccents`) marcados con `pointer-events-none` y `aria-hidden="true"`.
