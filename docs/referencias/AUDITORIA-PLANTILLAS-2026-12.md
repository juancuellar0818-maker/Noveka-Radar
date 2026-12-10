# Auditoría de plantillas de video y prueba de 3D (Fase 0, 2026-12-10)

Plan de Juan José por fases (anuncio pro, historias 2.5D, agentes). Esta es la Fase 0: auditoría sin renderizar videos nuevos (se leyeron los MP4 de las pruebas anteriores) y una prueba corta de tecnología 3D. Herramienta nueva: `render/preview/tools/contact-sheet.mjs` (hoja con un cuadro cada 0,5 s + reporte de planos quietos y cuadros pobres; gratis, usa el ffmpeg de Remotion).

## 1. Pipeline de render

- `render/render_app.py` (Modal): `cpu=4`, `memory=8192`, sin GPU. Corre `npx remotion render src/NovekaVideo.tsx NovekaVideo out.mp4 --props=…` sin `--gl` ni `--concurrency`. El MP4 lleva solo la voz: **no hay efectos de sonido** ni mezcla.
- `render/remotion/package.json`: solo `remotion` y `@remotion/cli` 4.0.242. Para 3D hacen falta `@remotion/three`, `three` y `@react-three/fiber` (y `@remotion/motion-blur` para el desenfoque de movimiento), y la regla del Diseñador "importar solo de react y remotion" debe cambiar.
- El bucket `video-renders` sigue sin migración (pendiente conocido).

## 2. Qué es plano, qué se repite y qué cuadros quedan vacíos

Medido con `contact-sheet.mjs` sobre los renders del 10 dic ("quieto" = nada cambia salvo, a lo sumo, el subtítulo).

### Anuncio F14 (`NovekaAnuncio.template.tsx`, prueba de ferretería, 28,5 s)
- **28 % del video en planos quietos de más de 1,2 s** (0–2,7 s, 9,6–11,5 s, 24,1–25,5 s, 26,6–28,5 s).
- **Gancho débil:** de 0 a 4 s solo se ve "¿Tienen" sobre negro; "rotomartillos?" entra a los 4 s porque espera esa palabra de la voz. Nada se mueve en el primer segundo.
- **Todo es 2D plano:** rejilla de fondo, celular pequeño (40 % del ancho) con un solo mensaje y mucha pantalla vacía; sin profundidad, sin luz, sin grano.
- **Cuadros casi vacíos:** el flujo arranca con un solo nodo abajo a la izquierda (19–20 s); el cierre pasa 2,5 s con una línea pequeña arriba (24–26,5 s) antes de "Comenta".
- **Repeticiones:** pie "Datos de ejemplo" en todas las escenas; tres barridos azules iguales; misma tipografía en todo (sin palabra serif de acento).
- El CTA trae una caja de comentario simulada (Juan José la prohibió en la Fase 1).

### Historias F12/F13 (`NovekaHistoria.template.tsx`, pruebas de galería y taller)
- **20–31 % en planos quietos de más de 1,2 s.** La cámara está limitada a 3 % (regla del 2026-12-08 contra el parpadeo), así que el paralaje casi no se ve.
- **Solo 3 capas** (pared, personaje, mostrador): no hay oclusores en primer plano, ni partículas, ni bruma, ni textura de papel/pared.
- Los personajes parpadean, pero **no respiran**; el cuerpo queda quieto entre cambios de gesto.
- **Props genéricos** por escenario (estantes, cuadros): faltan objetos que cuenten la historia.
- **Repeticiones:** "Historia de ejemplo · personajes ficticios" en todas las escenas (Juan José pide marcarlo una vez y declararlo en la descripción); el sello de serie también se repite.
- El cierre "link en la bio" se queda quieto 2–2,5 s.
- Un fundido deja ver dos escenas superpuestas por un instante (16,5 s en la serie).

### Plantilla v2 (explicativos)
- Celular persistente + fila "Piezas n/6" en todos los videos: es la base que Juan José rechazó para anuncios. Se mantiene para explicativos.

## 3. Prueba de tecnología 3D

Escena de 3 s, 1080×1920 a 30 fps: 5 fichas redondeadas de metal pulido y vidrio con icono de chat en relieve, luz azul y naranja, niebla de profundidad, cámara en órbita y dolly, y texto cinético con una palabra serif cursiva. Contenedor de nube con 4 vCPU y sin GPU (más lento que el Modal actual, que tiene 4 núcleos físicos = 8 vCPU).

| Render | Opciones | Resultado | Tiempo |
| :-- | :-- | :-- | :-- |
| 1 | three.js, `--gl=swangle` | Cuadros rotos: la imagen sale repetida en mosaico | 204 s |
| 2 | three.js, `--gl=angle`, 2 pestañas | Algunos cuadros bien, la mayoría en mosaico (76 fallas de QA) | 187 s |
| 3 | three.js, `--gl=angle`, `--concurrency=1` | **Correcto.** Sin parpadeo ni saltos (solo aviso de objetos tocando el borde, que es a propósito) | 209 s ≈ **66 s de render por segundo de video** |

CSS 3D (`perspective`, `rotateY`) no se volvió a renderizar por el tope de 3: ya falló el 2026-12-10 en este mismo contenedor (58 parpadeos en las escenas de chat del anuncio F14).

**Decisión propuesta: (a) three.js con `--gl=angle --concurrency=1`**, en un modelo híbrido para que el tiempo no se dispare:
- Una **librería de objetos 3D pre-renderizados** (fichas de chat, calendario, campana, carrito, engranaje; giros y acercamientos) que se renderiza **una sola vez** como video con transparencia y se reutiliza en todos los anuncios.
- **3D en vivo solo donde vende** (gancho y giro, unos 6 s por anuncio). El resto (tipografía, pantallas de UI inclinadas con transformaciones 2D, luz, grano y viñeta) va en la capa normal de Remotion, que es rápida y ya pasa el QA.
- Costo estimado en Modal (precio publicado: USD 0,0000131 por núcleo por segundo + memoria; plan gratis con USD 30 al mes): un anuncio 100 % 3D de 25 s ≈ 25–30 min ≈ USD 0,12; el híbrido debería quedar bajo USD 0,05. Son estimaciones: se miden en la Fase 1. En el PC de Juan José (RTX 4060) `--gl=angle` usa la GPU y debería ser mucho más rápido; sin medir.
- Desenfoque de movimiento (`@remotion/motion-blur`) solo sobre la capa de texto: sobre la capa 3D multiplicaría el tiempo por el número de muestras.
- Desenfoque de profundidad: dentro de WebGL (no con `filter`/`backdropFilter` de CSS, que ya parpadeó). Se prueba en la Fase 1.

## 4. Cambios necesarios antes de la Fase 1 (no hechos)

- `render/remotion/package.json`: agregar `@remotion/three`, `three`, `@react-three/fiber`, `@remotion/motion-blur` (versiones fijas, gratis).
- `render_app.py`: pasar `--gl=angle --concurrency=1` cuando el código usa 3D, y mezclar efectos de sonido generados localmente.
- `qa-video.mjs`: excepción del chequeo de bordes para objetos 3D que salen de cuadro a propósito, y nuevo chequeo de plano quieto > 1,2 s en anuncios.
