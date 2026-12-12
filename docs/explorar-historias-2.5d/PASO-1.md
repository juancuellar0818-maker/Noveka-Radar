# Paso 1 · Qué es 2.5D en las historias de Noveka

Rama `explorar/historias-2.5d` (creada desde la etiqueta `motion-graphics-v-final-aprobado`). Nada de esto va a `main` ni cambia las skills de `main`.

## Definición

**2.5D = set 3D real + personajes 2D dibujados que viven dentro del set.** La cámara es una cámara 3D de verdad: entra por la puerta, recorre el lugar y cambia de zona al ritmo de la frase. Ya no es la "habitación en perspectiva" de las historias actuales (capas SVG con paralaje del 3 %).

| Pieza | Qué es | Cómo se cumple |
| :-- | :-- | :-- |
| Escenario | Set 3D del lugar con geometría, profundidad, luz y props del nicho | Receta en código (`SetPanaderia.tsx`): cajas, cilindros y esferas con texturas pintadas en canvas en cada render. Nada se baja ni se guarda renderizado. |
| Zonas | Fachada desde la calle → entrada → mostrador → vitrina → horno → estantería → trastienda (y casa de noche, pendiente) | `ZONAS` en el set, cada una con su punto de interés para que el storyboard diga "zona" y la cámara sepa a dónde ir. |
| Personajes | 2D, contorno limpio y cara expresiva (el estilo que ya gusta), montados como planos en el espacio | `personaje2d.ts` los dibuja cuadro a cuadro en canvas; `Personaje3D.tsx` los pone en el set. |
| Ocupan lugar real | Los props los tapan, sombra de contacto en el piso, reciben el color de la luz | Profundidad real (la vitrina tapa a Yolanda de la cintura para abajo), mancha de contacto bajo los pies, sombra recortada por la silueta y material con iluminación (la luz del horno los pinta de naranja). |
| Nunca de canto | El plano gira hacia la cámara en el eje vertical | Así nunca se ve la "hoja de papel" de lado. Lo que cambia con el ángulo es el dibujo. |
| Model sheet | Frente, 3/4 y perfil por personaje | La vista sale del ángulo cámara ↔ personaje: menos de 22° = frente, 22–62° = 3/4, más de 62° = perfil. Si la cámara pasa por detrás (más de 115°), el storyboard pone un corte (no hay vista de espalda). |
| Estilo del set | Colorido y cálido, estilizado, texturas suaves, luz con volumen, partículas, bruma | Baldosa terracota, azulejo verde agua, madera, ladrillo; haces de luz aditivos desde la vitrina y las lámparas; harina/polvo flotando; humo del horno; niebla de profundidad; bloom, profundidad de campo, viñeta y grano. |
| Hora del día | Mañana, día, tarde y noche cambian cielo, sol, relleno, lámparas y niebla | `PALETA_HORA`. El color script (Paso 2) ajusta saturación y calidez por beat. |

## Motor: three.js (confirmado con la regla del piloto)

La regla aprobada en el piloto fue: **solo un modelo 3D en pantalla → Blender Eevee; 3D con interfaz o 2D encima → three.js.** En las historias siempre hay 2D sobre el 3D (personajes dibujados que cambian de cara cada cuadro, el celular con su pantalla y los subtítulos palabra por palabra), así que va **three.js dentro de Remotion**, con la misma base del Anuncio Pro (`tools/render-local`, `@remotion/three`, postproceso). Blender queda fuera de las historias en esta exploración.

Ventaja práctica: el personaje se dibuja en canvas en el mismo cuadro en que se renderiza el 3D, sin pasar secuencias de PNG entre programas.

## Prueba técnica (hecha en tu RTX 4060)

`node historia25d.mjs prueba` en `tools/render-local` saca 3 tomas y 2 model sheets:

- `paso1/tomas-prueba.jpg`: (1) fachada de mañana desde la acera, (2) mostrador de día con Yolanda tapada por la vitrina y Brayan al lado del mostrador, (3) horno de noche en 3/4, iluminada por la boca del horno.
- `paso1/model-sheet-vistas.jpg`: 4 personajes (Yolanda, Brayan, Doña Marta, Don Éver) en frente, 3/4 y perfil.
- `paso1/model-sheet-expresiones.jpg`: 12 expresiones y gestos de Yolanda.

Tiempo: 2 a 3 s por cuadro fijo, contando la preparación de la escena (sin medir aún un video completo; eso va en el Paso 5).

## Lo que ya veo para corregir en los pasos siguientes

- Perfil: la boca y la oreja quedan muy al centro; se ve más como 3/4 forzado (Paso 3).
- Gesto "manos en la cabeza": un brazo queda escondido detrás de la cabeza (Paso 3).
- La luz del celular en la cara sale como una mancha gris; debe ser un brillo frío suave (Paso 3).
- Toma de fachada: el letrero se corta; es encuadre, se resuelve con el storyboard (Paso 2).
- Humo del horno casi no se ve; subir densidad (Paso 2, beat del pan quemado).
- Pendiente: zona "casa de noche" (un segundo set pequeño) para el cierre emocional.

## Piel y reparto

Tonos con subtono cálido (nunca el blanco papel de la plantilla actual): Yolanda afrocolombiana del Pacífico, Brayan trigueño, Doña Marta piel clara cálida, Don Éver moreno. Cabello y ropa locales: trenzas con aretes dorados, gorra, moño gris, gorro de panadero.

## Archivos nuevos (todos en la rama de exploración)

- `tools/render-local/src/historia25d/` (entrada propia `index.tsx`; no toca `src/index.tsx`)
- `tools/render-local/historia25d.mjs` (usa su propia carpeta `public-historia25d/`, vacía, para que el empaquetado no copie los 5 GB de `public/`)
