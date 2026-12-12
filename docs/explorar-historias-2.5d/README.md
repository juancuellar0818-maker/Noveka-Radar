# Exploración: historias 2.5D

Rama `explorar/historias-2.5d`, creada desde la etiqueta `motion-graphics-v-final-aprobado`. **No se fusiona a main.** Main sigue con motion graphics como estándar, y sus skills (`.claude/skills/`) y sus historias actuales no cambiaron.

**Qué es:** personajes 2D dibujados cuadro a cuadro dentro de un set 3D (three.js en Remotion), con una cámara que se mueve por el lugar al ritmo de la historia.

**Video de muestra:** [paso5/demo-panaderia-yolanda.mp4](paso5/demo-panaderia-yolanda.mp4). Son 45 s sin voz, con subtítulos palabra por palabra.

## Pasos

| Paso | Documento | Qué quedó |
| :-- | :-- | :-- |
| 0 | — | Etiqueta `motion-graphics-v-final-aprobado` en main (db1d3dc) y esta rama desde ella |
| 1 | [PASO-1.md](PASO-1.md) | Qué es 2.5D aquí: set 3D de panadería, personajes 2D con model sheet, prueba técnica |
| 2 | [PASO-2.md](PASO-2.md) | Storyboard por beats, cámara con intención, transiciones motivadas, color script, reporte automático y tiempos de render |
| 3 | [PASO-3.md](PASO-3.md) | Vistas 3/4 y perfil redibujadas, gestos en las tres vistas, vida (respiración, parpadeo, movimiento secundario), visemas; horno con boca hueca y letrero estable |
| 4 | [PASO-4.md](PASO-4.md) | Copias de las skills de guion, diseño y marketing solo para historias (`skills/explorar-historias-2.5d/`), recetas del set, ADN contra los últimos 10, referencia de acabado cálida |
| 5 | [PASO-5.md](PASO-5.md) | Demo sin voz con storyboard, contact sheet, reporte y métricas |

## Código

- `tools/render-local/src/historia25d/`:
  - `personaje2d.ts`: personajes;
  - `SetPanaderia.tsx`: set;
  - `receta.ts`: recetas de paleta;
  - `Props25D.tsx`: props;
  - `storyboard.ts`: tiempos, cámara, transiciones y color script;
  - `Historia25D.tsx`: composición y subtítulos;
  - `reporte.ts`: reporte y ADN;
  - `StoryboardTabla.tsx`, `ModelSheet.tsx`, `Prueba25D.tsx`.
- `tools/render-local/historia25d.mjs`: CLI.
- `tools/render-local/storyboards/historia25d/panaderia-yolanda.json`: storyboard de la demo.

```powershell
cd tools\render-local
node historia25d.mjs prueba
```
```powershell
node historia25d.mjs storyboard storyboards\historia25d\panaderia-yolanda.json
```
```powershell
node historia25d.mjs video storyboards\historia25d\panaderia-yolanda.json
```
La salida queda en `tools\render-local\out\historia25d\<id>\`. Con `--sin-historial` el video no entra a la rotación de ADN, y con `--sin-subtitulos` sale sin texto.

## Reglas que se respetaron

- Solo herramientas gratuitas y locales.
- Sin assets externos: todo se dibuja con código propio, así que no hay licencias nuevas en `assets/LICENSES.md`.
- Sin voz ni TTS.
- No se tocaron el flujo n8n, las columnas de `video_briefs`/`video_jobs`, Supabase ni `.env`.
- No se tocaron main ni la carpeta `prototipo-abogados/`.

## Cómo se guardó el MP4

El MP4 de la demo está **directo en git**, sin Git LFS ni enlace externo: pesa 11 MB comprimido (CRF 25), lejos del límite de 100 MB de GitHub. El render original (CRF 18, 47 MB) se puede rehacer con el comando `video`.

## Pendientes conocidos

- El inicio del dolly zoom se ve algo lavado detrás del vidrio.
- El celular de Brayan se ve pequeño en el giro.
- Hay un punto de brillo verdoso en la repisa del horno.
- Llevarlo a otros nichos: el set de panadería es el único construido. Las recetas cambian la paleta, no la distribución del local.
