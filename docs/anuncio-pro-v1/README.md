# Anuncio Pro v1 (formato aprobado, 2026-12-10)

Formato oficial de los anuncios de Noveka: storyboard obligatorio, 2D elegante con 3D puntual, sin caché de modelos, cero reciclaje. Estos dos anuncios son la **referencia de calidad**.

## Qué hay aquí

| Archivo | Qué es |
| :-- | :-- |
| `celulares.mp4`, `comida-rapida.mp4` | Los dos videos aprobados |
| `hoja-*.png` | Contact sheet (un cuadro cada 0,5 s) |
| `storyboard-*.png` / `.md` | Hoja del storyboard por plano, con el chequeo de coherencia |
| `entrada-storyboard-*.json` | Lo que escribe el diseñador (frase, visual, ancla, porqué, relación) |
| `adn-*.json` | ADN: semilla, paleta, tipografía, transiciones, movimientos |
| `metricas-*.json` | Reporte completo: % de 3D y 2D, coherencia, bucles, similitud, ADN contra los anteriores, audio, tiempo de render |

## Resultados

| | Celulares | Comida rápida |
| :-- | :-- | :-- |
| Duración | 27,1 s | 29,8 s |
| Tiempo 3D / 2D | 36 % / 64 % | 33 % / 67 % |
| Coherencia por plano | 11 de 11 | 12 de 12 |
| Bucles y saltos | ninguno | ninguno |
| Similitud entre los dos | 7 % | 8 % |
| Audio | -14,4 LUFS | -14,2 LUFS |
| Render | 47 s | 52 s |

## Versiones

- Remotion 4.0.242 y `@remotion/three` 4.0.242
- three 0.171.0, `@react-three/fiber` 8.17.10, `@react-three/drei` 9.122.0, `@react-three/postprocessing` 2.19.1
- React 18.3.1, Node 26.13, ffmpeg-static 5.3.0
- GPU: RTX 4060 (8 GB), `--gl=angle`, 4 pestañas, 6 GB de VRAM como máximo

## Volver a renderizar

```powershell
cd tools\render-local
$env:REMOTION_CHROME = "$PWD\node_modules\.remotion\chrome-headless-shell\win64\chrome-headless-shell-win64\chrome-headless-shell.exe"
node anuncio.mjs storyboards\celulares.json --sin-historial
node anuncio.mjs storyboards\comida-rapida.json --sin-historial
```
Sale en `tools\render-local\out\anuncio\<video>\`. Con `--sin-historial` no cuenta en la rotación de los últimos 10. Las voces están en `render/preview/voces/`.

## Restaurar esta versión

```powershell
git checkout anuncio-pro-v1-aprobado
```
La rama `respaldo/anuncio-pro-v1` apunta a la misma etiqueta y **no se modifica nunca**.
