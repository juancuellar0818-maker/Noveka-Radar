# Análisis de 5 videos de YouTube sobre contenido con Claude (2026-12-08)

Videos que pasó Juan José para mejorar las skills `marketing-noveka`, `guion-noveka` y `diseno-noveka`. Se leyó la transcripción completa de cada uno desde YouTube (panel "Mostrar transcripción"), en el navegador del computador de Juan José. Aquí va un resumen en nuestras palabras y qué se tomó; no se copian textos de los autores.

| # | Video | Canal | Tema |
| :-- | :-- | :-- | :-- |
| 1 | [Así creo Shorts de 13M de visitas con Claude en 10 minutos](https://www.youtube.com/watch?v=Rm0NqteeDKM) | Ale Ferr | Shorts animados 2D de datos curiosos con humor |
| 2 | [Una cuenta nueva, 20.000 visitas en 24 h: vídeos animados hechos con IA](https://www.youtube.com/watch?v=Rxq1vAuJA_s) | Viegas Estudio | Videos explicativos "cómo funciona por dentro" para cualquier negocio |
| 3 | [Creé un equipo de Marketing con Agentes de IA: Claude Code](https://www.youtube.com/watch?v=n9eGIlbRbQU) | Lorena Bordonaba | Estructura de proyecto, agentes, comandos y skills |
| 4 | [Claude Code: crea tu equipo completo de marketing con IA](https://www.youtube.com/watch?v=gGxI3tICCk0) | Mariano Greggi | Auditoría de marketing y anuncios de la competencia |
| 5 | [Así uso Claude para escribir guiones virales en YouTube](https://www.youtube.com/watch?v=nEy5b8Prnd0) | Carlosyt | Skill de guion con la voz propia y corrección continua |

Las cifras de vistas que dan los autores (13 M, 20.000 en 24 h) son suyas y no se verificaron; no se usan como argumento.

## 1. Shorts animados de curiosidades (Ale Ferr)

- **Formato:** personaje 2D cómico + un dato curioso con remate gracioso, mucho movimiento y color. Escenario, cámara y colores cambian en cada video para que no se vean iguales.
- **Flujo:** Claude propone 5 ideas → guion → voz en ElevenLabs → Claude anima con personajes, fondos, transiciones y subtítulos, y sugiere título y descripción.
- **Tomado:** estructura `dato-curioso` (guion), variar escenario/cámara/colores por video (diseño), proponer ideas antes de producir.
- **No tomado:** su plantilla (ver revisión de skills: riesgo alto).

## 2. Videos explicativos para cualquier negocio (Viegas)

- **Por qué funcionan:** responden algo que la gente ya se preguntó, se entienden a la primera y dejan un "no lo sabía": se guardan y se comparten. Sirven a cualquier oficio (fontanero, dentista, mecánico, electricista, panadería).
- **Embudo:** el video animado **atrae** audiencia de un nicho; los videos donde sale la persona **convierten**.
- **Guion:** segunda persona; abre con el error que casi todos cometen; explica la causa paso a paso; cierra con la solución concreta y un CTA corto ("si no se va, llama a un profesional"); cita una fuente con autoridad cuando hay dato.
- **Producción:** proponer 3 ganchos y aprobar el guion **antes** de generar la voz; generar una sola toma (dos tomas gastan el doble de créditos). Plan gratis de ElevenLabs ≈ 10.000 caracteres al mes.
- **Tomado:** estructuras `explicativo` y `error-comun`, embudo atraer/confiar/convertir, aprobación de gancho antes de voz, escena F11 (diagrama paso a paso), fondo con luces desenfocadas para dar profundidad.

## 3. Equipo de marketing con agentes (Lorena Bordonaba)

- Proyecto con carpetas de contexto (estrategia, marca, plantillas) en texto plano, un `CLAUDE.md` que explica cada carpeta, agentes por tarea, comandos que encadenan agentes y skills creadas con `skill-creator`.
- Advierte usar solo MCP oficiales y fiables.
- **Tomado:** ya lo tenemos (CLAUDE.md, docs/, 3 skills). Se reforzó que cada skill lea sus referencias antes de trabajar.
- **No tomado:** fal.ai (de pago).

## 4. Auditoría de marketing y anuncios (Mariano Greggi)

- Usa Claude en el navegador sobre la **Biblioteca de anuncios de Meta**: top 10 de la competencia, cuáles tienen varias versiones (señal de que funcionan), tiempo activo, formato, gancho, CTA y copy; luego una suite de comandos `/market` para auditar web, SEO, conversión y voz de marca.
- **Tomado:** paso de competencia en la Biblioteca de anuncios (gratis) en `marketing-noveka`.
- **No tomado:** la suite `ai-marketing-claude` (Juan José eligió dejarla como guía el 2026-12-08).

## 5. Guiones con tu voz (Carlosyt)

- Pedirle a la IA "escríbeme un guion" da algo genérico. Lo que funciona es una skill con perfil de voz (cómo hablas, a quién, tu autoridad, tus historias, tus reglas) y **corregir siempre dentro del sistema** para que no repita errores.
- Con un video de referencia: analizar tesis, ángulo y estructura, y anotar qué le falta que tú sí aportas. Nunca traducir el guion de otro.
- **Tomado:** `guion-noveka/references/perfil-voz.md`, `correcciones.md` (memoria de correcciones de Juan José) y el protocolo de video de referencia.
