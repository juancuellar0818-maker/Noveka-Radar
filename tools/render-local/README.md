# Render 3D local (Noveka)

Aquí vive lo que corre en el PC de Juan José (Ryzen 7 5700G, 16 GB RAM, RTX 4060 de 8 GB): el render de los planos 3D únicos de cada video. Modal solo compone el video final.

Estado: **Fase 1A, benchmark.** Solo mide qué tan rápido renderiza tu PC una escena 3D de prueba y con qué opción de GL. Todavía no se conecta a Supabase ni sube nada.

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
git checkout claude/project-thread-l30y4k
```
Si ya tienes el repo:
```powershell
cd <carpeta del repo>\Noveka-Radar
git fetch origin
git checkout claude/project-thread-l30y4k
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

## 5. Para las fases siguientes (todavía no)

El worker de la Fase 1C va a leer y escribir en Supabase con la llave `service_role`. Esa llave **solo** vive en un archivo `tools\render-local\.env` en tu PC:
```
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<la llave, solo aquí>
```
- El `.gitignore` de esta carpeta ya ignora `.env`: nunca se sube a git.
- No la pegues en el chat, ni en el frontend, ni en ningún archivo del repo. Se copia de Supabase → Project Settings → API.
- Para la Fase 1A no hace falta.
