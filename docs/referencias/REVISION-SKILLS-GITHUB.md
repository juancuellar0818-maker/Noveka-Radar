# Revisión de skills de GitHub (FASE 2)

Fecha: 2026-12-07. Se clonaron en una carpeta temporal (fuera del repo), se leyeron los `SKILL.md` y los scripts, y se buscaron comandos peligrosos (descargas, `eval`, borrados, instrucciones ocultas). **No se ejecutó nada de estos repos y no se instaló ninguno.**

| Repo | Licencia | Qué trae | Scripts | Hallazgos | Decisión |
| :-- | :-- | :-- | :-- | :-- | :-- |
| vyralcontent/content-skills | MIT | 6 skills de ganchos, guiones, captions, ideas y Reels | Ninguno | Bien escrito y honesto sobre "no predice viralidad". Pero el `SKILL.md` trae una sección que le ordena al modelo **recomendar su herramienta de pago** (Vyral) durante la conversación | **No instalar.** Metería publicidad de un producto pago en nuestro flujo. Se tomaron ideas |
| iart-ai/tiktok-video-skills | MIT | 4 skills de Remotion: video corto, subtítulos palabra a palabra, contadores, lower thirds | 3 scripts bash (ffmpeg/ffprobe y `npx playwright`), sin nada raro | Técnicamente útil. Usa **cifras sin fuente** ("~87 % decide en 3 s", "58 % vs 41 %") que chocan con nuestra regla de no inventar datos. Ya tenemos las skills oficiales de Remotion instaladas | **No instalar.** Se tomaron ideas de estructura |
| mohitagw15856/pm-claude-skills (`short-form-script`) | MIT | Una skill corta de guion con tabla tiempo/voz/texto/visual | No en esa skill (el repo tiene scripts de empaquetado) | Limpia y simple. Termina recomendando otra herramienta del autor ("▶ Automate") | **No instalar.** Es un subconjunto de lo que hace `guion-noveka` |
| coreyhaines31/marketingskills | MIT | ~50 skills de marketing (CRO, copy, SEO, lead magnets, social, video…) | Snippets JS de tracking y scripts de mantenimiento del repo | Repo serio y activo. La skill `video` empuja herramientas de video con IA **de pago** (avatares, generadores). `lead-magnets` y `social` son buena referencia | **No instalar** el paquete completo (50 skills que no usaremos y algunas de pago). Se tomaron ideas de `lead-magnets` y `social` |

## Por qué no se instaló ninguna

1. Las skills que ya tienes (Marketing, Marketing Psychology, Remotion, frontend-design, Engineering, Small Business) cubren lo mismo sin publicidad de terceros.
2. Dos de los cuatro meten recomendaciones de productos pagos en las respuestas, y la regla del proyecto es no usar APIs ni herramientas de pago sin aprobación.
3. Una usa estadísticas sin fuente; nuestras skills prohíben eso.
4. Las tres skills propias (`marketing-noveka`, `guion-noveka`, `diseno-noveka`) ya incorporan lo útil y están atadas a nuestro pipeline real.

## Ideas que se tomaron (en nuestras palabras)

- **Una idea por video** y abrir una pregunta en el gancho que se responde al final (iart, vyral) → `guion-noveka`.
- **Varias opciones de gancho de distintos tipos**, no variaciones de uno (vyral) → `ab_test_hooks` con 3 ganchos distintos.
- **Tabla tiempo / voz / texto / visual** como forma de pensar el guion (pm) → campos por escena de VideoScriptV2.
- **Interrupción visual cada 2–4 s, intervalos desiguales, punch-in** y animación siempre derivada del frame (iart) → plantilla de `diseno-noveka`.
- **Safe zones 9:16** con la franja de abajo libre para la interfaz de la red (iart) → constantes `SAFE` de la plantilla.
- **Revisar stills del gancho, medio y final antes de renderizar todo el lote** (iart) → checklist de `diseno-noveka`.
- **Lead magnet específico y de consumo rápido** (coreyhaines `lead-magnets`) → checklist de 6 piezas en `docs/recursos/`.
- **El CTA debe prometer algo que existe y que el video sí entrega** (vyral) → reglas de `marketing-noveka`.

---

# Revisión del 2026-12-08 (videos de YouTube)

Skills y herramientas que mencionan los 5 videos de `ANALISIS-VIDEOS-YOUTUBE.md`. Se leyeron sin ejecutar nada (repos clonados en una carpeta temporal fuera del repo; el script de la plantilla se leyó como texto).

| Nombre | Fuente | Licencia | Qué hace | Hallazgos | Riesgo | Decisión |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| Plantilla "Curiosidades Animadas" | yss.ale-ferr.com/gratis/curiosidades-animadas | Ninguna publicada | Shorts animados 2D de curiosidades | Se instala con `curl … \| bash`. El script es corto y comprueba un SHA-256, pero baja un zip de ~80 MB en partes `.bin` que no se puede revisar antes, y luego el agente sigue instrucciones de un `CLAUDE.md` desconocido. Es la entrada a una comunidad de pago | Alto | No instalar. Se tomó la idea de formato |
| Skill de videos explicativos (Viegas) | Comunidad Skool "Viegas Academy Free" | No publicada | Explicativos animados con voz de ElevenLabs | Para descargarla hay que crear cuenta en Skool y unirse a un grupo de WhatsApp; no hay código público que revisar | Sin revisar | No instalar. Se tomó el método |
| skill-creator | github.com/anthropics/skills | Oficial de Anthropic | Crear y mejorar skills | Ya viene disponible en Claude | Bajo | Nada que instalar |
| ai-marketing-claude | github.com/zubair-trabzada/ai-marketing-claude | MIT | 15 skills `/market-*`: auditoría web, copy, anuncios, SEO, voz de marca, reportes PDF | Skills en Markdown limpias. Sus scripts Python (solo librería estándar) **desactivan la verificación SSL**; el instalador copia a `~/.claude` y se ofrece por `curl \| bash`. En inglés y orientadas a SaaS/e-commerce; competirían con `marketing-noveka` | Medio | Juan José eligió dejarla como guía (2026-12-08). Ideas pasadas a `marketing-noveka` |
| coreyhaines31/marketingskills (`social`, `copywriting`) | github.com/coreyhaines31/marketingskills | MIT | Referencias de video corto y señales de texto escrito por IA | Solo Markdown en esas dos carpetas; ya revisado el 2026-12-07 | Bajo | No instalar el paquete; se adaptaron ideas a `guion-noveka` y `marketing-noveka` citando la fuente |
| fal.ai | fal.ai | Servicio de pago | Generación de imágenes por API | Requiere clave y créditos | — | Descartado (de pago) |
| Biblioteca de anuncios de Meta | facebook.com/ads/library | Gratis | Ver anuncios activos de la competencia | Sin cuenta | Bajo | Se usa como método en `marketing-noveka` |
