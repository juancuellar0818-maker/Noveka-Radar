# Acabado de las historias 2.5D: referencia adaptada a tono cálido

Esta carpeta es una **copia** de `docs/anuncio-pro-v1/`, que sigue intacta en main. Los dos anuncios aprobados (celulares y comida rápida) son la vara de **acabado**: nitidez, coherencia entre frase e imagen, transiciones con motivo, cero bucles y ADN por video. Las historias no copian su estilo (motion graphics sobre fondo oscuro). Toman su nivel de terminado y lo pasan a un tono cálido y humano.

## Qué se toma igual del Anuncio Pro v1

| Regla del anuncio | Cómo queda en la historia |
| :-- | :-- |
| Storyboard obligatorio, una fila por plano | Una fila por beat: frase, zona del set, qué se ve y por qué, cámara, expresión, luz, transición |
| La imagen ilustra la frase | Si la frase nombra horno, servilleta, caja, vitrina o calle, el beat los muestra (chequeo automático) |
| Transiciones motivadas, sin fundidos | Puerta, vitrina, whip pan, match cut por objeto o por forma, pase por humo |
| Animación al largo exacto del plano, sin bucles | Cámara, gestos y props calculados sobre la duración del beat; cambios en la palabra exacta |
| Sin caché, recetas por semilla | Set, personajes y props dibujados desde código en cada render (receta de paleta por video) |
| ADN contra los últimos 10, regenerar lo que se parezca más de 20 % | Igual, con partes propias de historia: receta, protagonista, reparto, zonas, cámara, transiciones, color script, gestos, props |
| Contact sheet y reporte en cada entrega | Igual, más el % de tiempo con cámara en movimiento y los cambios de vista de cada personaje |

## Qué cambia: tono cálido

- **Paleta:** la base es la luz del lugar, no el fondo azul oscuro de la marca. Interiores ámbar y miel con lámparas colgantes; madrugada y noche en azul frío solo durante la lucha. Los acentos zafiro de Noveka aparecen en un solo lugar: la pantalla del celular en el giro.
- **Color script obligatorio:** frío y desaturado en la lucha, cálido y saturado después del giro. El cambio se nota en la piel de los personajes, no solo en el fondo.
- **Texto:** sin titulares de motion graphics. Una sola capa: subtítulos palabra por palabra, Archivo Black de 92 px, la palabra activa en dorado cálido `#FFD27A`, contorno oscuro suave para que se lean sobre cualquier fondo, en zona segura y sin tapar caras ni el objeto clave.
- **Ritmo:** más respiración que el anuncio. Beats de 2,5 a 7 s, cámara que casi nunca se detiene (más de 75 % del tiempo en movimiento) pero con movimientos lentos y suaves, curva `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Personajes vivos:** respiran, parpadean, mueven el peso, el pelo y el delantal tienen movimiento secundario, la mirada hace micro movimientos. Pieles colombianas reales con subtono cálido y rubor naranja, nunca rosado sobre piel morena.
- **Grano y viñeta suaves** (película cálida), bloom leve en lámparas y horno; profundidad de campo para guiar la mirada.
- **Cierre:** sin tarjeta de CTA. El personaje rompe la cuarta pared: "Sí, así lo armaron. Link en la bio."

## Chequeo de acabado antes de entregar (todo sí)

1. El nombre del negocio se lee completo y estable en el letrero.
2. Ningún personaje de espalda en cuadro, ninguna cara cortada por la mitad sin intención.
3. El objeto clave de cada beat se lee en la miniatura del storyboard.
4. Subtítulos legibles en el contact sheet, sin tapar caras.
5. Cero planos quietos de más de 4 s, cero fundidos, cero bucles.
6. ADN sin partes repetidas (más de 20 %) contra los últimos 10.
