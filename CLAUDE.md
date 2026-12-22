# CLAUDE.md — Noveka Radar

Guía de trabajo para Claude en este repositorio. La arquitectura detallada está en `docs/CONTEXTO.md` (rutas, componentes, tablas, webhooks). Este archivo resume lo esencial y las reglas fijas. **No contiene secretos y nunca debe contenerlos.**

## Qué es Noveka

Agencia en Cali, Colombia: desarrollo web, automatización con IA, chatbots y CRM para negocios locales. Este repo es la plataforma `noveka-crm-radar`:

- `/` landing pública (`NovekaLandingPage`, `AppointmentModal` para agendar citas).
- `/aliados` portal privado: Radar B2B + CRM de leads, Mi Calendario, Estudio de Video, Plantillas web (`/aliados/plantillas`).

## Stack

- Next.js 15 (App Router), React 19, TypeScript estricto, Tailwind CSS. Despliegue en Vercel.
- Supabase: Auth, PostgreSQL, Realtime, RLS. Migraciones en `supabase/migrations/`.
- n8n en VPS Hostinger para automatizaciones y webhooks (todas las llamadas son `POST` JSON).
- Render de video: Remotion en `render/remotion/` y `render/render_app.py` sobre Modal. `render_app.py` escribe `video_code.code` tal cual como `src/NovekaVideo.tsx` y le pasa props `{hasAudio, audioFile, scenes}`.

Render 3D local (PC de Juan José, GPU): `tools/render-local/` (README con instalación; Fase 1A = `npm run benchmark`; Anuncio Pro 3D completo = `node pro.mjs <config>`, informe en `docs/INFORME-FASE-A-2026-12.md`). Modal solo compone.

Comandos: `npm run dev`, `npm run typecheck`, `npm run build`, `npm run lint`.

## Estudio de Video (pipeline)

- Tabla `video_jobs` con estados: `pending_script → script_ready → code_ready → audio_uploaded → rendering → done / failed`.
- Tablas relacionadas: `video_scripts`, `video_code`. Audio en el bucket `video-audio` (ruta `<jobId>/audio.<ext>`).
- Contrato de guion: `VideoScriptV2` en `src/types/videoStudio.ts`. Video vertical 9:16 a 30 fps.
- Los agentes de Marketing, Guionista y Diseñador producen JSON compatible con estas tablas.

Pendientes conocidos (revisión del commit b529cf7):
- La UI solo crea `video_jobs`, sube audio y dispara el render.
- La generación de guion y código en n8n no tiene contrato documentado.
- `render_app.py` sube a `video-renders`, pero ese bucket no existe en ninguna migración.
- `docs/CONTEXTO.md` aún describe el flujo viejo (Flujo 1 / Flujo 2 vía webhooks).

## Reglas fijas

1. **Sin APIs de pago** sin aprobación explícita de Juan José. Preferir herramientas gratuitas o locales.
2. **Nunca exponer secretos:** ni `service_role`, ni API keys, ni contenido de `.env.local`. No imprimirlos en consola ni en documentos. Solo variables públicas van con prefijo `NEXT_PUBLIC_`.
3. **Nada irreversible sin aprobación:** no hacer commit, push ni aplicar migraciones en Supabase sin un "sí" explícito. Mostrar el SQL y el diff antes.
4. **Pasos cortos y modulares**, no cambios masivos. Un cambio por rama.
5. **Mobile-first** (360–430 px), objetivos táctiles de al menos 44 px, contraste AA.
6. **Español de Colombia** en UI, documentos y guiones. Voz natural, sin frases hechas.
7. **Honestidad:** no inventar cifras, clientes ni testimonios. Todo número sin fuente se marca como SUPUESTO o "ejemplo".
8. **Datos personales:** la tabla `leads` solo se usa para contar; no exportar datos personales.
9. Mantener RLS en todas las tablas nuevas.

## Estética "Noveka Liquid Glass"

- Fondos `#05070B` y `#0B0F17`.
- Acentos `#1D4ED8`, `#3B82F6`, `#60A5FA`.
- Textos `#F8FAFC` y `#94A3B8`.
- Bordes translúcidos de 1 px, `backdrop-filter: blur(20px)`.
- Curva de animación `cubic-bezier(0.16, 1, 0.3, 1)`; respetar `prefers-reduced-motion`.
- Clases existentes en `src/app/globals.css`: `.liquid-glass`, `.liquid-glass-elevated`, `.liquid-input`, `.btn-sapphire`.

## Documentación

- `docs/CONTEXTO.md`: arquitectura, webhooks n8n y tablas.
- `docs/ESTRATEGIA-MARKETING.md`: metas 30/60/90, embudo, pilares, nichos, horarios, métricas y revisión de honestidad de la landing.
- `docs/ANALITICAS-VIDEOS.md`: métricas de IG y TikTok por video (Zernio → Supabase → `/aliados/metricas`), cómo se vinculan a los briefs y cómo las lee la skill de marketing.
- `docs/ROLES-ALIADOS.md`: roles admin (solo Juan José) y aliado (Radar + chats), RLS y cómo activar colaboradores.
- `docs/PLANTILLAS.md`: herramienta Plantillas web (5 estilos, rutas, cómo clonar y agregar estilos).
- `docs/referencias/ANALISIS-VIDEOS.md`: análisis de los 4 TikToks de referencia.
- `docs/referencias/ANALISIS-VIDEOS-YOUTUBE.md`: 5 videos de YouTube sobre contenido con Claude (2026-12-08) y qué se tomó.
- `docs/anuncio-pro-v1/`: referencia de calidad del formato anuncio (estándar oficial, etiqueta `anuncio-pro-v1-aprobado`).
- `docs/referencias/FORMATOS-ANIMACION.md`: formatos F1–F14 que usa el agente Diseñador (F13 serie, F14 anuncio motion graphics).
- `docs/referencias/NICHOS.md`: librería de más de 30 nichos (dolor, escenario, reparto, palabra CTA y ángulo por tono).
- `docs/referencias/INVESTIGACION-VIDEO-2026-12.md`: qué premia cada red (con fuentes y nivel de evidencia) y diagnóstico del lote de 10 historias (10 dic 2026).
- `docs/referencias/AUDITORIA-PLANTILLAS-2026-12.md`: auditoría de plantillas (planos quietos, cuadros vacíos) y prueba de 3D (three.js con `--gl=angle --concurrency=1`).
- `docs/referencias/REVISION-SKILLS-GITHUB.md`: revisión de skills de terceros (riesgo, licencia, decisión).
- `docs/recursos/checklist-6-piezas.md`: recurso gratis del CTA "Comenta PALABRA".

## Agentes (skills del proyecto en `.claude/skills/`)

1. `marketing-noveka`: contexto del lote → estrategia + 10 briefs (JSON).
2. `guion-noveka`: brief → `script_json` (tonos conmovedor, maravilla y técnico; CTA "Comenta PALABRA y te decimos cómo") (VideoScriptV2, pasa `validator.ts`) + `voice_text`. Lee `references/perfil-voz.md` y `references/correcciones.md`; cada corrección de Juan José se agrega a ese archivo.
3. `diseno-noveka`: brief + guion → archivo Remotion completo para `video_code.code` + `props_json`. Parte de `templates/NovekaVideo.template.tsx` (probada: typecheck y render a 30 fps). Formato 2 (historias de emprendedores, cartoon 2.5D): `templates/NovekaHistoria.template.tsx` con `"plantilla": "historia"` en la config de `armar.mjs`. Modo serie (F13, "mejoradas con Noveka", link en la bio) en la misma plantilla. Formato 3 (F14): anuncio motion graphics en `templates/NovekaAnuncio.template.tsx` con `"plantilla": "anuncio"`. Todo video pasa `render/preview/tools/qa-video.mjs` antes de entregarse.
4. `diseno-historias` (borrador, rama `estilo/historias-v2`): historias cartoon de 45 a 60 s con cámara de varios ángulos, personajes propios y set recorrible. Modos con y sin Noveka. Render: `node historia.mjs videos-historias/<id>` en `tools/render-local`.
