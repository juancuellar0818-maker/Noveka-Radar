# Paso 3 · Personajes colombianos y vivos

Código: `tools/render-local/src/historia25d/personaje2d.ts` (dibujo en canvas, cuadro a cuadro, sin imágenes guardadas). Hojas en `paso3/`.

## Vistas redibujadas (lo que pidió Juan José)

Antes, la 3/4 y el perfil eran la vista de frente con la cara corrida. Ahora cada vista tiene su propio dibujo.

| Parte | 3/4 | Perfil |
| :-- | :-- | :-- |
| Cabeza | Mandíbula marcada; la nariz asoma por el contorno; el ojo lejano es más angosto y queda junto al borde | Silueta propia: frente, entrecejo, nariz, labios y mentón en el contorno; un ojo de lado |
| Oreja | Al costado de la cabeza, del lado de la nuca, con su forma y pliegue (ya no una "c" en la mejilla) | Al centro de la cabeza |
| Torso | Girado y más angosto, hombro cercano adelante, línea central que muestra el giro | De lado: pecho adelante, espalda atrás |
| Brazos | El brazo lejano queda medio oculto detrás del pecho; si el gesto lo trae adelante, el antebrazo pasa por delante | Un solo brazo a la vista; el otro solo asoma cuando la mano queda adelante (bandeja, amasar) |
| Piernas y pies | Zapatos en diagonal, pierna lejana más oscura | De lado, una delante de la otra; al caminar se mueven adelante y atrás |
| Pelo | La nuca a un lado: el pelo baja hasta detrás de la oreja; trenzas pegadas con sus surcos; las trenzas largas cuelgan por la espalda | El pelo cubre la mitad de atrás; las trenzas caen por la espalda |
| Accesorios | Gorra con la visera en diagonal hacia donde mira; gafas con un lente angosto y patilla a la oreja; gorro de panadero y delantal girados (moño de la cinta en la espalda) | Visera recta hacia adelante; un lente de lado con patilla; delantal que cuelga del pecho |

El perfil quedó natural en el model sheet y en la demo (Yolanda en el horno), así que se usan las tres vistas. La vista sale del ángulo real entre cámara y personaje: frente por debajo de 22°, 3/4 entre 22° y 62°, perfil por encima de 62°. Nunca de espalda dentro del cuadro (el reporte lo revisa).

## Otros arreglos pedidos

- **Manos en la cabeza:** los dos brazos se ven completos, porque ahora se dibujan encima de la cabeza. En 3/4 el brazo lejano pasa por detrás de la cara y solo asoma la mano; en perfil el codo va hacia atrás.
- **Luz del celular:** es un tinte suave del color de la pantalla (mezcla *soft light*), que sale de abajo y de adelante. Ya no deja la mancha gris de antes.
- **Humo del horno:** visible, con mezcla normal y más denso.

## Vida

- Respiración (el torso sube y baja), parpadeo cada ~3,5 s y micro movimientos de mirada.
- El peso se mece en reposo y la cabeza se inclina un poco.
- Movimiento secundario: trenzas, delantal, rebote y brazos al caminar.
- 10 expresiones (neutral, feliz, preocupado, estresado, cansado, sorpresa, alivio, duda, triste, orgullo).
- 9 gestos con el cuerpo (abajo, cabeza, celebrar, celular, hombros, señalar, amasar, bandeja, brazos cruzados), cada uno dibujado en las tres vistas.
- Los gestos entran en la palabra exacta con una transición de 0,35 s.
- Visemas listos para lip sync (X A E I O U M F y `visemasDePalabra`). En la demo sin voz la boca va cerrada.

## Reparto (pieles reales con subtono cálido, rubor naranja)

- Yolanda: afro del Pacífico, trenzas, delantal.
- Brayan: trigueño, gorra.
- Doña Marta: mestiza de piel clara cálida, moño gris, gafas.
- Don Éver: moreno, gorro, bigote.
- Jhon: afro, joven.
- Lucía: pelo ondulado.

## También en este paso (set)

- **Horno con boca hueca de verdad:**
  - el muro frontal está extruido con el arco calado y deja un túnel de 0,55 m con hollín;
  - adentro hay brasas en el piso y en la pared de fondo, con luz propia;
  - la bandeja sale de adentro del horno en la palabra "abrir".
- **Letrero:** el nombre completo va en 2 líneas ("PANADERÍA / YOLY") en un letrero más angosto, para que quepa en cuadro vertical. Ya no titila: antes cada pestaña de render podía dibujarlo con otra fuente (la de respaldo o una "negrita" sintética), así que el tamaño saltaba entre cuadros. Ahora la escena espera a que cargue la fuente, usa el peso que la fuente sí trae y ajusta cada línea al ancho.
