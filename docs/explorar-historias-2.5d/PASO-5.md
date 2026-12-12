# Paso 5 · Demo sin voz: "Yolanda y la servilleta perdida"

- **Nicho:** panadería de barrio en Cali. Es el negocio que se pidió en el brief y además sirve para la historia: los pedidos llegan por WhatsApp a cualquier hora, el horno no espera y el olvido de un pedido se ve en pantalla (una servilleta, una bandeja quemada).
- **Duración:** 45,0 s (1.349 cuadros a 30 fps), 100 palabras a 2,5 palabras/s, 10 beats.
- **Sin voz ni TTS.** No se gastaron créditos de ElevenLabs.
- **Subtítulos:** palabra por palabra, en grupos de 3. Archivo Black de 92 px, palabra activa en dorado cálido, contorno oscuro. Van en la zona segura (arriba, centro o abajo, según el beat) para no tapar caras ni el objeto clave.

## Archivos (`paso5/`)

| Archivo | Qué es |
| :-- | :-- |
| `demo-panaderia-yolanda.mp4` | El video (11 MB, H.264 CRF 25, comprimido desde el render CRF 18 de 47 MB) |
| `storyboard.jpg` | Tabla del storyboard con 2 miniaturas reales por beat |
| `contact-sheet.jpg` | Un cuadro cada 0,5 s (90 cuadros) |
| `reporte.json` | Reporte completo (zonas, ángulos, movimiento, coherencia, vistas, transiciones, render) |
| `metricas.json` | ADN del video y comparación con los últimos 10 |

## Reporte

| Medida | Resultado | Regla |
| :-- | :-- | :-- |
| Zonas del set | 5 (calle, entrada, mostrador, vitrina, horno) | ≥ 4 ✓ |
| Ángulos distintos | 18 | — |
| Tiempo con la cámara en movimiento | 80,2 % | — |
| Plano quieto más largo | 2,8 s | ≤ 4 s ✓ |
| Hoja de contactos | 0 planos quietos de más de 1,2 s, 0 cuadros pobres | ✓ |
| Transiciones | puerta, barrido (whip pan), humo, 2 match cuts y 4 continuas | sin fundidos ✓ |
| Coherencia frase ↔ imagen | 10 de 10 beats | ✓ |
| Personajes de espalda en cuadro | ninguno | ✓ |
| Render | 89,3 s (0,066 s por cuadro), `--gl=angle`, 4 pestañas | — |
| VRAM máxima | 5.536 MB de toda la GPU (Windows ya usa ~2,6 GB en reposo) | ≤ 8 GB ✓ |
| ADN contra los últimos 10 | primer video del historial, sin comparación todavía | — |

### Coherencia por beat

| Beat | Frase | Zona | Por qué ese plano |
| :-- | :-- | :-- | :-- |
| b1 | Cinco de la mañana. Yolanda ya huele a pandebono. | calle → entrada | Presenta el lugar y a la protagonista antes de que amanezca |
| b2 | Pero el celular no para: audios, pedidos, «¿me guarda seis?» | mostrador | Se ve el celular en su mano y su cara cambiando mientras camina |
| b3 | Contesta uno, anota otro en una servilleta… | mostrador (detalle) | La servilleta es lo que va a fallar: se muestra de cerca para reconocerla después |
| b4 | …y al abrir el horno, la bandeja salió negra. | horno | La boca del horno en cuadro; la bandeja quemada sale de adentro en "abrir" |
| b5 | De noche encontró la servilleta: los pandebonos de doña Marta… | mostrador | La grúa revela el local vacío y después la servilleta |
| b6 | Le quedó mal a la vecina de toda la vida. | mostrador | El punto más bajo: push-in lento sin cortar |
| b7 | Brayan le mostró un asistente de Noveka que contesta el WhatsApp y anota cada pedido. | mostrador | El giro llega por el celular: rack focus del celular de Brayan a la cara de Yolanda |
| b8 | Ella vuelve a lo suyo: hornear. | mostrador | La órbita la pone en el centro, con las manos en la masa |
| b9 | Al otro día, la caja de doña Marta fue la primera en salir. | calle → vitrina → mostrador | Clímax con dolly zoom a través de la vitrina; la caja en sus manos |
| b10 | Sí, así lo armaron. Link en la bio. | mostrador | Cuarta pared: ella gira a mirar a cámara y señala en "Link" |

Noveka aparece en 1 sola frase, dentro del giro (b7).

### Cambios de vista del personaje (9, todos en un corte o durante un movimiento)

| Tiempo | Quién | Cambio | Cuándo |
| :-- | :-- | :-- | :-- |
| 4,0 s | Yolanda | frente → 3/4 | en el corte |
| 6,7 s | Yolanda | 3/4 → frente | en el movimiento |
| 11,4 s | Yolanda | frente → perfil | en el corte (horno) |
| 15,2 s | Yolanda | perfil → frente | en el corte |
| 26,1 s | Brayan | 3/4 → perfil | en el corte |
| 32,3 s | Yolanda | frente → 3/4 | en el corte |
| 33,0 s | Yolanda | 3/4 → frente | en el movimiento (órbita) |
| 34,5 s | Yolanda | frente → 3/4 | en el movimiento (órbita) |
| 35,0 s | Yolanda | 3/4 → frente | en el corte |

## Correcciones después de la revisión (12 dic)

- **Dolly zoom lavado:** los haces de luz aditivos se apilaban al mirar desde la calle con tele. Ahora se apagan en esos planos, y el vidrio de la fachada es más transparente.
- **Celular de Brayan pequeño:** gesto nuevo `mostrar-celular`. Brayan estira el brazo y el celular sale 1,3 veces más grande, con el chat legible (mensaje → respuesta automática → pedido anotado). El plano arranca apuntando al celular.
- **Punto verde en la repisa del horno:** el brillo duro del metal pasaba de 1,0 y el ajuste de saturación lo volvía verde. Ahora el metal es satinado.
- Las tres reglas quedaron en la skill `diseno-historias25d` (regla 11) para no repetirlas.
- Render final: 104,8 s, VRAM máxima 4,8 GB, cámara en movimiento el 82 % del tiempo, coherencia 10 de 10.
