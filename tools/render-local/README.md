# Render 3D local (Noveka)

Aquí vive lo que corre en el PC de Juan José (Ryzen 7 5700G, 16 GB RAM, RTX 4060 de 8 GB): el render de los planos 3D únicos de cada video. Modal solo compone el video final.

Estado (2026-12-10): benchmark hecho (Fase 1A), planos únicos y trabajador (1C). La librería 3D (1B) se eliminó: cada video arma su 3D desde cero. Anuncio Pro con storyboard: `node anuncio.mjs storyboards/<video>.json`. Resultado del benchmark en tu RTX 4060: `angle` con 4 pestañas, 2,7 s de render por segundo de video y 3,8 GB de VRAM.

## 1. Instalar (una sola vez)

1. **Node.js 22 LTS** (gratis): https://nodejs.org → "LTS" → instalador de Windows x64. Acepta las opciones por defecto. Abre una PowerShell nueva y revisa:
   ```powershell
   node -v
   ```
   Debe decir `v22.x` (sirve desde `v20`).
2. **Git** (si no lo tienes): https://git-scm.com/download/win.
3. **Driver de NVIDIA al día**: app NVIDIA (o GeForce Experience) → Controladores → descargar el último (Game Ready o Studio, cualquiera). Revisa que Windows ve la tarjeta:
   ```powershell
   nvidia-smi
   ```
   Debe mostrar "NVIDIA GeForce RTX 4060". Si dice que no encuentra el comando, reinstala el driver.
4. **Chrome para Remotion**: no hay que instalar nada. La primera vez que corras el benchmark, Remotion descarga su propio Chrome (unos 100 MB) dentro de esta carpeta.

## 2. Bajar el código

Si es la primera vez:
```powershell
cd $HOME\Documents
git clone https://github.com/juancuellar0818-maker/Noveka-Radar.git
cd Noveka-Radar
git checkout main
```
Si ya tienes el repo:
```powershell
cd <carpeta del repo>\Noveka-Radar
git fetch origin
git checkout main
git pull
```

## 3. Correr el benchmark

```powershell
cd tools\render-local
npm install
npm run benchmark
```

- Cierra juegos, editores de video y pestañas pesadas antes: comparten la GPU.
- Prueba, en orden: `angle` con 1, 2 y 4 pestañas y `vulkan` con 1. Cada prueba son 3 s de video a 1080×1920 y 30 fps. En total deberían ser pocos minutos (en la nube, sin GPU, una sola prueba tardó más de 10 minutos).
- Al hacer `npm install` pueden salir avisos de "vulnerabilities" y de "install-scripts" (esbuild): no afectan el benchmark, que corre solo en tu PC.
- La primera vez, el benchmark descarga el Chrome de Remotion (unos 85 MB) y lo descomprime con `tar` de Windows. Si una vez anterior quedó a medias, lo reutiliza o lo vuelve a bajar solo.
- Si Windows pregunta por el firewall para "chrome-headless-shell", puedes darle "Cancelar": no necesita red.

**Qué me pegas:** el JSON que sale al final (también queda guardado en `tools\render-local\resultados\benchmark-<fecha>.json`). Los videos de prueba quedan en `tools\render-local\out\` por si quieres verlos.

Opciones extra (no hacen falta):
```powershell
npm run benchmark -- --gl=angle --concurrencia=1,2,4,6
npm run benchmark -- --incluir-software     # agrega el render por CPU, para comparar (lento)
npm run benchmark -- --segundos=6
```

## 4. Cómo leer el resultado

| Campo | Qué significa |
| :-- | :-- |
| `gpu_en_el_navegador` | La GPU que usó de verdad el Chrome de Remotion. Debe decir **NVIDIA GeForce RTX 4060**. Si dice "SwiftShader" es CPU (lento); si dice "AMD Radeon" está usando la gráfica integrada del Ryzen (ver abajo). |
| `segundos_render_por_segundo_de_video` | Cuánto tarda tu PC por cada segundo de video 3D. Con esto decidimos cuántos segundos de 3D único caben por video. |
| `ram_aumento_gb`, `vram_pico_mb` | Memoria que usó. El presupuesto es 12 GB de RAM y 8 GB de VRAM. La RAM es la del sistema completo (aproximada). |
| `cuadros_repetidos`, `saltos_bruscos`, `cuadros_rotos_vs_referencia` | Revisión automática: compara cada cuadro con el anterior y 5 cuadros con una referencia hecha cuadro por cuadro. `mosaico_o_rotos: true` = esa opción no sirve. |
| `veredicto` | `OK`, `REVISAR` o `FALLA`. |
| `recomendacion` | La opción más rápida que salió OK. |

**Si usa la gráfica integrada (AMD Radeon) en vez de la RTX:** el Ryzen 7 5700G trae gráfica integrada. Revisa que el monitor esté conectado a la tarjeta NVIDIA (no a la placa base) y en Windows: Configuración → Sistema → Pantalla → Gráficos → "Examinar" → agrega `tools\render-local\node_modules\.remotion\chrome-headless-shell\...\chrome-headless-shell.exe` → Opciones → **Alto rendimiento**. Vuelve a correr el benchmark.

## 5. Sonidos (una vez)

```powershell
cd toolsender-local
npm run sfx           # whoosh, tick, riser, impacto y grano → render/remotion/public/sfx y fx (segundos)
```
- Ya **no hay librería 3D**: desde el 2026-12-10 no se guardan piezas ni planos prerenderizados. Cada video modela, anima y renderiza sus elementos desde cero (ver la sección del Anuncio Pro).

## 6. Planos únicos a mano (sin Supabase)

```powershell
npm run plano -- --config=..\..\render\preview\tools\config-pro-ferreteria.json --voz=<voz.json del video> --salida=out\planos\prueba
```
Saca `gancho.mp4` y `giro.mp4` (1080×1920, opacos) y un JSON con el tiempo de render de cada uno.

## 7. El trabajador (worker): renderiza solo los planos de los videos pendientes

Necesita la llave `service_role`, que **solo** vive en un archivo `tools\render-local\.env` en tu PC:
```
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<la llave, solo aquí>
```
- El `.gitignore` de esta carpeta ya ignora `.env`: nunca se sube a git.
- No la pegues en el chat, ni en el frontend, ni en ningún archivo del repo. Se copia de Supabase → Project Settings → API (o API Keys → "secret").

Comandos:
```powershell
npm run worker -- --una-vez --simular   # solo muestra qué haría (no renderiza ni sube)
npm run worker -- --una-vez             # procesa lo pendiente una vez y termina
npm run worker                          # se queda revisando cada minuto (Ctrl+C para cerrar limpio)
```
Qué hace: busca videos en `code_ready` o `audio_uploaded` cuyo código sea Anuncio Pro, renderiza el gancho y el giro, los sube a `video-renders/planos3d/<video>/` (bucket que ya existe) y anota el estado en `video_briefs.metricas.render3d` (no cambia columnas). Si falla, reintenta a los 1, 5 y 15 minutos. Antes de renderizar revisa que haya al menos 4,5 GB de VRAM y 3 GB de RAM libres. Registro en `logs\worker-<fecha>.log`.

**Que corra solo al prender el PC (opcional):** Programador de tareas de Windows → Crear tarea básica → "Al iniciar sesión" → Iniciar un programa:
- Programa: `C:\Program Files\nodejs\node.exe`
- Argumentos: `worker.mjs`
- Iniciar en: la ruta completa de `tools
ender-local`

Si el PC está apagado, no pasa nada grave: Modal espera los planos hasta 75 minutos antes de la hora de publicación y, si no llegan, publica la versión de respaldo (con piezas de la librería) y lo anota en `metricas.render.version`.

## 8. Modal (composición en la nube)

La versión nueva de `render/render_app.py` (espera de planos, respaldo, costo por video) **no está desplegada**: cambia producción, así que espera tu OK. Cuando digas, se despliega con:
```powershell
cd render
python -m modal deploy render_app.py
```
Costo medido en una prueba real en Modal (2026-12-11): 183 s para un anuncio de 28,6 s con 4 CPU y 8 GB → **USD 0,013 por video** (precios de modal.com/pricing).

## 9. Anuncio Pro 3D completo en el PC (fase A)

```powershell
node pro.mjs pruebas/pro3d-ferreteria.json
```

Hace todo el video visual en tu GPU (sujeto 3D del nicho, texto dentro de la escena, transiciones, voz y efectos):

1. **Variación con semilla** (`src/pro/variacion.js`): paleta, material, hero, objetos, cámaras, transiciones, layouts y entradas de texto. Nunca repite la combinación paleta + material + hero de los últimos 10 videos, y si se parece más de 20 % a alguno, cambia de semilla antes de renderizar. El historial vive en `estado/historial-pro.json`.
2. **Guion de planos** (`src/pro/plan.js`): frases de 1,2–2 s con los tiempos de la voz, máximo 18 caracteres por línea, un sujeto por plano.
3. **Chequeo de encuadre** (`src/pro/encuadre.js` + `src/pro/escena.js`): revisa cada cuadro (recortes, descentrado, texto sobre el sujeto, objetos planos de canto). Si falla, `metricas.json` dice `"listo": false`.
4. **Salida** en `out/pro3d/<nombre>/`: MP4, `portada.jpg`, `hoja.png` (un cuadro cada 0,5 s), `encuadre.json`, `metricas.json` (lo que va a la columna `metricas` del video).

5. **Audio**: música propia (`node musica.mjs` la genera una vez en `public/musica/`) debajo de la voz; baja sola cuando hay voz y el volumen final queda en -14 LUFS (ffmpeg-static, dependencia local).

Opciones:
- `--cuadros=0,90,300`: solo fotos sueltas para revisar.
- `--sin-historial`: pruebas que no cuentan para la rotación.
- `--job=<uuid>`: guarda semilla y elecciones en `video_briefs.metricas.pro3d` (lee la llave del `.env`).
- `--ligero`: versión de respaldo sin GPU (mismo plan, encuadre y texto; sin vidrio ni desenfoque de lente). Para probarla en CPU: `$env:NOVEKA_GL="swangle"` antes del comando.
Objetos por nicho: `src/pro/catalogo.js` (34 nichos). Licencias: `assets/LICENSES.md`.

## 10. Anuncio Pro con storyboard (motion graphics, desde 2026-12-10)

```powershell
node anuncio.mjs storyboards\celulares.json            # storyboard → chequeos → render → informe
node anuncio.mjs storyboards\celulares.json --cuadros=40,200   # solo fotos sueltas para revisar
```
- El storyboard (`storyboards/<video>.json`) se escribe primero: frase exacta, visual, palabras que ilustra, porqué y relación con el plano anterior. Si un plano no ilustra su frase, no se renderiza nada.
- Salida en `out/anuncio/<video>/`: MP4 (música propia a -14 LUFS), `storyboard.png` y `storyboard.md`, `hoja.png` (un cuadro cada 0,5 s), `portada.jpg`, `plan.json` y `metricas.json` (ADN, coherencia, bucles, similitud, % de 3D).
- `--job=<uuid>` guarda las métricas en `video_briefs.metricas.anuncio`. `--sin-historial` para pruebas que no cuentan en la rotación (`estado/historial-anuncio.json`).
- Recetas y reglas: `.claude/skills/diseno-noveka/references/anuncio-pro.md`.

## Producción mixta Blender + three.js (experimento, 2026-12-10)

`node anuncio.mjs storyboards/<video>.json --mixto`

- El plan marca cada plano como `protagonista` (solo el objeto 3D en pantalla) o `con-interfaz` (3D con chat, mensajes, notificaciones, precio o texto en pantalla, y todo el 2D).
- Los protagonistas los rueda Blender 5.3.1 portable (`blender/`, fuera de git) con Eevee, como PNG con alfa, usando la misma cámara, luz y animación de three.js (`src/anuncio/camara3d.js`, `lib/blender.mjs`, `blender-pro/protagonista.py`). Remotion los compone encima del fondo y la sombra de three.js, con el titular y los subtítulos de siempre.
- Si Blender falla, se pasa de tiempo o de 7 GB de VRAM, ese plano lo hace three.js. El informe queda en `out/anuncio/<video>/blender.json` y en `metricas.json` (`produccion`).
- Sujetos con modelo Blender: tazón de tinte y tijeras. Prueba rápida de cuadros sueltos: `node blender-pro/prueba.mjs <plan.json> <carpeta> 0,60`.
