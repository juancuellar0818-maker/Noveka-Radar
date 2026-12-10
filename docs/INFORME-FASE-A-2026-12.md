# Fase A: Anuncio Pro 3D (encuadre, variedad y texto), 10 dic 2026

Todo se midió en el PC de Juan José (RTX 4060, 8 GB). Cero gastos: objetos modelados por código, fuentes OFL, efectos de sonido propios.

## Resultado de los 3 anuncios de prueba

| Video | Nicho | Paleta / material / hero | Duración | Render GPU | s por s | Encuadre | Similitud máx. | Listo |
|---|---|---|---|---|---|---|---|---|
| pro3d-ferreteria | Ferretería (voz v6) | violeta / vidrio / prismas | 34,7 s | 44,7 s | 1,29 | 0 fallas en 1041 cuadros | 0 % (primero) | Sí |
| pro3d-celulares | Celulares (voz v4) | esmeralda / plástico mate / partículas | 26,8 s | 34,1 s | 1,27 | 0 fallas en 805 cuadros | 18 % (vs ferretería) | Sí |
| pro3d-restaurante | Restaurante de almuerzos (voz v2) | oro / neón / tela | 29,6 s | 39,2 s | 1,33 | 0 fallas en 887 cuadros | 9 % | Sí |

- VRAM: pico de 3,2 GB durante un render completo con 4 pestañas (límite: 7 GB). GPU al 46 % de media.
- Ningún video pasó de 10 minutos; el más largo tardó 45 s.
- Cada video: 11–12 movimientos de cámara distintos, 11 transiciones, 6 entradas de texto, 1 solo plano de interfaz (el celular con el chat) y la etiqueta "Ejemplo" una sola vez.
- Cuadro 0: ya hay sujeto, movimiento (giro rápido de entrada) y texto.

## Qué cambió

**A1. Encuadre** (`tools/render-local/src/pro/encuadre.js`, `escena.js`)
- La cámara se calcula en cada cuadro: proyecta la caja del sujeto y ajusta distancia y desplazamiento para que quede en su punto de la retícula.
- Zona segura: 8 % de margen, fuera del 20 % inferior y de la franja derecha de botones.
- El texto tiene su propia caja reservada y el sujeto nunca entra ahí.
- Objetos planos (celular, fichas, etiquetas, sobres) no pasan de ±30° respecto a la cámara. La única excepción es un giro completo de 0,55 s, que va marcado.
- El chequeo (`pro.mjs`) repite las mismas cuentas de la escena para cada cuadro. Si algo falla, `metricas.json` dice `"listo": false`. Los cuadros de transición y de giro completo quedan exentos porque ahí el movimiento es a propósito.

**A2. Variedad** (`catalogo.js`, `objetos.js`, `variacion.js`)
- Ya no hay set fijo de fichas: 34 nichos con sus objetos (60 modelos 3D hechos por código), por ejemplo panadería con pan, croissant, bandeja y horno.
- Opciones disponibles:
  - 8 o más paletas por nicho (incluye temporadas: navidad, amor y amistad, día de la madre)
  - 5 materiales
  - 12 cámaras
  - 11 transiciones
  - 7 heroes
  - 4 layouts
  - 6 entradas de texto
- Reglas de rotación:
  - No se repite paleta + material + hero en los últimos 10 videos.
  - Los 3 videos más recientes no comparten paleta ni hero.
  - Si las elecciones se parecen más de 20 % a alguno de los últimos 10, se cambia la semilla antes de renderizar.
- Medidor después del render (`render/preview/tools/similitud.mjs`): ahora compara forma **y** color. Con solo la forma, cualquier par de fondos oscuros con un objeto al centro salía "75 % igual" aunque fueran videos distintos.

**A3. Texto**
- Fuentes: Archivo Black más Instrument Serif itálica para la palabra clave, las dos con licencia OFL.
- Escala fija de 3 tamaños: 48, 72 y 112 px. Máximo 18 caracteres por línea; en layouts angostos, menos.
- El texto vive en la escena: es un plano 3D a la distancia del sujeto, toma el color de la luz principal con un degradado y lleva sombra suave hacia abajo a la derecha (la luz viene de arriba a la izquierda).
- Los objetos en primer plano pasan por delante con oclusión real.
- La palabra clave tiene brillo, y la palabra del CTA va extruida.
- 6 entradas: máscara, desenfoque a foco, letras que caen con resorte, barrido de luz, escala con estela y tracking que se cierra.
- Las frases van sincronizadas con los tiempos de la voz y hay una sola en pantalla.
- Color script: frío y desaturado en el problema, la paleta completa desde el giro.

**Salida por video** (`tools/render-local/out/pro3d/<nombre>/`)
- MP4 con voz y efectos de sonido en los cortes
- `portada.jpg`
- `hoja.png` (un cuadro cada 0,5 s)
- `encuadre.json`
- `metricas.json`: semilla y elecciones; es lo que irá a la columna `metricas`.

## Corregido durante las pruebas
- El restaurante salía quemado (gris claro) porque el telón del hero "tela" reflejaba la luz. Ahora es un telón mate oscuro y el video no tiene ningún cuadro pobre.
- Celulares salió con la misma paleta que ferretería y quedó 45 % parecido. Se agregó la regla de los 3 recientes y bajó a 18 %.
- El celular normal del nicho mostraba el chat en todos sus planos. Ahora el chat solo aparece en el plano de interfaz.
- El objeto que cruza en primer plano tapaba el texto demasiado tiempo. Ahora pasa rápido, al final del plano y por el borde de la caja de texto.

## Pendiente (no hecho en esta fase)
1. **Música y -14 LUFS.** El ffmpeg que trae Remotion no tiene `loudnorm` ni mezcla de pistas. Para medir y normalizar se necesita un ffmpeg completo (unos 100 MB, programa global), así que eso espera tu OK. Tampoco hay todavía una pista CC0 elegida.
2. **Versión de respaldo en Modal.** La plantilla vieja (NovekaAnuncioPro) no cumple todavía las reglas nuevas de encuadre y texto. Mientras tanto, el anuncio lo hace el PC. Falta llevar el mismo motor a Modal, o hacer que el respaldo use el plan y el chequeo.
3. **Guardar `metricas` en Supabase.** Hoy queda en `metricas.json`; el worker todavía no lo sube.
4. Dos frases quedan un poco fuera del rango de 1,2–2 s (la más corta dura 0,96 s y la más larga 2,4 s) porque la voz no da pausa.
5. Modelos 3D sencillos: son formas limpias, no fotorrealistas. Si quieres más detalle, se pueden sumar modelos CC0 descargados (Poly Haven o Kenney) y registrarlos en `assets/LICENSES.md`.
