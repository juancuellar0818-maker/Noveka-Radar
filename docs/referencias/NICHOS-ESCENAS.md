# Nichos: 3 escenas, props y gancho propio (2026-12-11)

Complementa `NICHOS.md` (dolor, palabra CTA y ángulos). Aquí cada nicho trae **tres escenas listas** para la historia 2.5D (F12/F13) o el Anuncio Pro (F15), con los props que cuentan la historia y un gancho que solo sirve para ese nicho.

Cómo se lee cada escena:
- **Escenario**: clave de `ESCENARIOS` en `NovekaHistoria.template.tsx` (con rótulo si dice "rótulo").
- **Props**: los de `PropTipo` (frasco, vaso-sopa, reloj, postits, factura, celular-mesa, taza, cuaderno, caja, calendario). Máximo 3 por escena.
- **Luz**: ventana, lampara o pantalla (campo `luz` de la escena).
- **3D (Pro)**: ícono de la ficha protagonista para `ESTILO.icono` (chat, calendario, campana, carrito, engranaje).
- **Gancho**: primera frase, con conflicto, escrita para la voz (TTS). Ningún gancho promete cifras.

Reglas:
1. Ningún nicho se repite en la misma semana (ver franjas en `marketing-noveka/references/psicologia-y-horarios.md`).
2. Las tres escenas de un nicho no van en el mismo lote: una por lote, rotando A → B → C.
3. Los dolores son hipótesis de rutina, no estudios. Los nombres son ficticios.

## Ropa y boutique (TALLA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | 10 p. m., la clienta pregunta por la talla M y nadie contesta | ropa / lampara | celular-mesa, reloj, caja | chat | "Eran las diez de la noche y la blusa que ella quería estaba colgada ahí mismo." |
| B | Sábado de quincena: diez chats y una sola vendedora | ropa / ventana | postits, celular-mesa, taza | campana | "El sábado de quincena, Paola tenía una sola mano libre y diez chats abiertos." |
| C | La prenda separada que nadie recogió | ropa / ventana | caja, calendario, factura | calendario | "Le separó el vestido tres días y la clienta nunca volvió a escribir." |

## Celulares y accesorios (FORRO)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | "¿Tienes forro para el 15 Pro Max?" escrito de diez formas | celulares / pantalla | caja, celular-mesa, postits | chat | "Le preguntaron por el mismo forro de diez formas distintas, y las diez veces lo tenía." |
| B | Vitrina llena, mostrador con fila, chat sin abrir | celulares / lampara | celular-mesa, reloj, caja | campana | "Tenía la fila en el mostrador y el celular vibrando en el bolsillo." |
| C | Cliente que pide domicilio de un cargador a las 9 p. m. | celulares / pantalla | caja, factura, reloj | carrito | "A las nueve de la noche alguien necesitaba un cargador, y él ya estaba bajando la reja." |

## Videojuegos y consolas (CONSOLA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Le preguntan cuánto le dan por su consola usada | videojuegos / pantalla | caja, cuaderno, celular-mesa | engranaje | "Le mandaron la foto de una consola rayada y la pregunta de siempre: ¿cuánto me das?" |
| B | Lanzamiento de un juego: preguntas de reserva toda la noche | videojuegos / pantalla | calendario, postits, taza | calendario | "Faltaban dos días para el lanzamiento y la lista de reservas estaba en un papelito." |
| C | El gamer al que le decían que eso no era trabajo | videojuegos / lampara | cuaderno, taza, frasco | chat | "Le dijeron que jugar no era trabajo. Hoy tiene un local con su nombre." |

## Comidas rápidas (COMBO)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Viernes 8 p. m., treinta pedidos y uno sale sin salsa | comidarapida / lampara | factura, postits, reloj | carrito | "El viernes a las ocho, un pedido salió sin salsas y el cliente no volvió." |
| B | El domiciliario espera mientras el cajero copia la dirección | comidarapida / lampara | celular-mesa, factura, caja | chat | "El domiciliario tenía el casco puesto y la dirección todavía no estaba escrita." |
| C | Cierre: cuenta la caja y ve los mensajes que no alcanzó | comidarapida / pantalla | frasco, factura, celular-mesa | campana | "Contando la caja vio once mensajes que nunca alcanzó a contestar." |

## Restaurante elegante (RESERVA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Dos parejas llegan a la misma mesa reservada | elegante / lampara | calendario, cuaderno, taza | calendario | "Dos parejas llegaron a la misma mesa, y las dos tenían razón." |
| B | El chef recibe reservas por el celular entre plato y plato | elegante / ventana | celular-mesa, reloj, postits | chat | "El chef tenía las manos en la salsa y el celular sonando con una reserva." |
| C | La mesa de aniversario que quedó vacía porque no confirmaron | elegante / lampara | calendario, frasco, reloj | campana | "La mesa del aniversario estaba lista. Nadie llegó, y nadie avisó." |

## Barbería (CORTE)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Dos clientes llegan a la misma hora | barberia / lampara | reloj, calendario, celular-mesa | calendario | "A las seis llegaron dos clientes, y los dos decían que tenían la cita." |
| B | Corta con una mano y contesta el chat con la otra | barberia / ventana | celular-mesa, postits, taza | chat | "Con una mano tenía la máquina y con la otra contestaba un chat." |
| C | El sábado se le fueron tres clientes por no contestar | barberia / ventana | reloj, cuaderno, frasco | campana | "El sábado vio entrar el mensaje, pero tenía a alguien en la silla." |

## Ferretería (PIEZA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Foto de una pieza rota que nadie sabe cómo se llama | ferreteria / ventana | caja, celular-mesa, cuaderno | chat | "Le mandaron la foto de una pieza rota y la pregunta: ¿tiene de esto?" |
| B | El ferretero se sabe todo de memoria y no da abasto | ferreteria / lampara | caja, postits, factura | engranaje | "Don Ernesto se sabe once mil referencias de memoria, pero tiene una sola boca." |
| C | El maestro de obra que necesita material para mañana temprano | ferreteria / pantalla | factura, reloj, celular-mesa | carrito | "A las diez de la noche, un maestro de obra necesitaba cemento para las siete." |

## Droguería (RECETA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Foto de una fórmula médica a medianoche | tienda (rótulo "Droguería") / pantalla | factura, celular-mesa, reloj | chat | "A medianoche le llegó la foto de una fórmula y una mamá preguntando si había." |
| B | Fila en el mostrador y el teléfono sonando | tienda (rótulo) / lampara | caja, postits, celular-mesa | campana | "Tenía cinco personas en fila y el teléfono no paraba." |
| C | El regente que siempre pasa a una persona (nunca recomienda dosis el bot) | tienda (rótulo) / ventana | frasco, cuaderno, taza | engranaje | "Hay preguntas que ninguna máquina debería contestar sola, y él lo sabía." |

## Papelería (COPIAS)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Lista de útiles escolares por foto en enero | tienda (rótulo "Papelería") / ventana | cuaderno, caja, postits | carrito | "En enero le llegaron cuarenta listas de útiles por foto, todas el mismo día." |
| B | Impresiones urgentes que mandan por chat a las 6:50 a. m. | tienda (rótulo) / ventana | factura, reloj, celular-mesa | chat | "A las siete menos diez alguien necesitaba imprimir una tarea para las siete." |
| C | La dueña que fotocopia y contesta al mismo tiempo | tienda (rótulo) / lampara | cuaderno, taza, postits | campana | "Mientras la fotocopiadora calentaba, ella contestaba lo que alcanzaba." |

## Floristería (ROSAS)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Día de la Madre: cincuenta pedidos con dirección y tarjeta | tienda (rótulo "Floristería") / ventana | calendario, postits, caja | calendario | "El Día de la Madre tenía cincuenta arreglos y una tarjeta sin nombre." |
| B | Un arreglo que casi llega a la dirección equivocada | tienda (rótulo) / lampara | factura, celular-mesa, reloj | chat | "El ramo iba en camino a una dirección que nadie había confirmado." |
| C | Pedido de último minuto para una disculpa | tienda (rótulo) / pantalla | celular-mesa, taza, caja | campana | "Eran las ocho de la noche y alguien necesitaba pedir perdón con flores." |

## Veterinaria (MASCOTA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Urgencia mezclada con preguntas de precio de vacunas | consultorio (rótulo "Veterinaria") / lampara | celular-mesa, reloj, cuaderno | campana | "Entre veinte preguntas por el precio de una vacuna, había una urgencia." |
| B | Recordatorio de vacuna que nadie hizo | consultorio (rótulo) / ventana | calendario, cuaderno, taza | calendario | "La vacuna de Lucas tocaba en marzo. Nadie se acordó." |
| C | La veterinaria que contesta después de turno | consultorio (rótulo) / pantalla | taza, celular-mesa, frasco | chat | "Terminó el turno a las nueve y todavía tenía el chat lleno de fotos de perros." |

## Taller de motos (MOTO)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | "¿Ya está mi moto?" diez veces al día | taller / ventana | celular-mesa, reloj, caja | chat | "Le preguntaron diez veces el mismo día si la moto ya estaba." |
| B | El repuesto que llegó y nadie avisó | taller / lampara | caja, factura, postits | campana | "El repuesto llegó el martes. El cliente se enteró el viernes." |
| C | Mensajero que necesita la moto para trabajar mañana | taller / pantalla | reloj, cuaderno, celular-mesa | engranaje | "Sin la moto, él no trabajaba. Y nadie le decía cuándo estaba." |

## Gimnasio (PLAN)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Preguntan el precio del plan y no vuelven | nuevo: gimnasio (o tienda con rótulo) / lampara | celular-mesa, cuaderno, frasco | chat | "Preguntó el precio del plan en enero y nadie le volvió a escribir." |
| B | Renovaciones vencidas que nadie recordó | nuevo: gimnasio / ventana | calendario, factura, postits | calendario | "Treinta planes vencieron el mismo mes y nadie llamó a nadie." |
| C | El entrenador que contesta entre series | nuevo: gimnasio / pantalla | reloj, celular-mesa, taza | campana | "Entre serie y serie, él contestaba lo que podía." |

## Academia (INSCRIBIR)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Preguntan horarios y se inscriben cuando ya no hay cupo | casa (rótulo "Academia") / ventana | calendario, cuaderno, postits | calendario | "Se quería inscribir, pero cuando le contestaron ya no había cupo." |
| B | La profesora de inglés que contesta después de clase | casa (rótulo) / lampara | cuaderno, taza, celular-mesa | chat | "Terminaba la última clase a las nueve y empezaba la otra jornada: el chat." |
| C | El papá que pregunta lo mismo que otros veinte | casa (rótulo) / pantalla | postits, celular-mesa, reloj | engranaje | "Veinte papás preguntaron la misma cosa la misma semana." |

## Inmobiliaria (ARRIENDO)
| | Escena | Escenario / luz | Props | Gancho |
| :-- | :-- | :-- | :-- | :-- |
| A | Cincuenta preguntas por el mismo apartamento | casa (rótulo "Inmobiliaria") / ventana | celular-mesa, cuaderno, calendario | "Por el mismo apartamento le escribieron cincuenta personas en un día." |
| B | La visita a la que nadie llegó | casa (rótulo) / ventana | calendario, reloj, caja | "Esperó cuarenta minutos en la puerta de un apartamento vacío." |
| C | El asesor que pierde el interesado bueno entre curiosos | casa (rótulo) / pantalla | postits, taza, celular-mesa | "Entre cuarenta curiosos había una familia que sí quería arrendar." |
3D (Pro): A chat, B calendario, C engranaje.

## Estética y uñas (UNAS)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Foto de un diseño de Pinterest: "¿cuánto vale?" | barberia (rótulo "Uñas") / lampara | celular-mesa, frasco, postits | chat | "Le mandaron una foto de Pinterest y la pregunta: ¿cuánto vale esto?" |
| B | Cancelan sin avisar y la silla queda vacía | barberia (rótulo) / ventana | calendario, reloj, taza | calendario | "La cita de las cuatro no llegó, y la de las cinco tampoco avisó." |
| C | La manicurista que trabaja desde la casa y contesta con las uñas mojadas | casa / lampara | frasco, celular-mesa, cuaderno | campana | "Tenía el esmalte fresco en las manos de una clienta y el celular vibrando." |

## Panadería (HORNO)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Encargo de buñuelos para mañana a las 7 | panaderia / ventana | caja, reloj, cuaderno | calendario | "A las nueve de la noche le encargaron cien buñuelos para las siete." |
| B | El panadero que madruga a las 4 y ve los chats a las 4 | panaderia / lampara | taza, celular-mesa, frasco | chat | "A las cuatro de la mañana, antes que el horno, prendía el celular." |
| C | La torta de cumpleaños sin confirmar el nombre | panaderia (rótulo "Pastelería") / ventana | caja, calendario, postits | campana | "La torta estaba lista, pero nadie confirmó cómo se escribía el nombre." |

## Tienda de mascotas (CROQUETA)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Preguntan marca y peso del bulto de concentrado | tienda (rótulo "Mascotas") / ventana | caja, factura, celular-mesa | carrito | "Le preguntaron por el concentrado de siempre, pero no sabían cuál era el de siempre." |
| B | El bulto se acaba y el cliente compra en otro lado | tienda (rótulo) / lampara | caja, calendario, cuaderno | calendario | "El bulto se acabó un domingo y el cliente compró en otro lado." |
| C | La que empezó vendiendo concentrado desde la casa | casa / lampara | caja, cuaderno, taza | chat | "Empezó vendiendo concentrado desde la sala de la casa." |

## Fotógrafo (SESION)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | Cotizaciones de bodas que llegan mientras edita | casa (rótulo "Estudio") / pantalla | taza, celular-mesa, cuaderno | chat | "Editaba una boda a la una de la mañana y le llegó otra cotización." |
| B | Dos sesiones el mismo sábado | casa (rótulo) / ventana | calendario, reloj, postits | calendario | "Agendó dos sesiones el mismo sábado a la misma hora." |
| C | El cliente que pregunta "¿ya están las fotos?" | casa (rótulo) / pantalla | caja, celular-mesa, reloj | campana | "Le preguntaron cinco veces si ya estaban las fotos, y él seguía editando." |

## Restaurante de almuerzos (MENU)
| | Escena | Escenario / luz | Props | 3D | Gancho |
| :-- | :-- | :-- | :-- | :-- | :-- |
| A | "¿Qué hay de menú hoy?" cuarenta veces | restaurante / ventana | vaso-sopa, celular-mesa, postits | chat | "Antes de las doce le preguntaron cuarenta veces qué había de almuerzo." |
| B | Pedidos de oficina mal anotados | restaurante / lampara | factura, vaso-sopa, reloj | carrito | "De doce almuerzos para la oficina, llegaron once." |
| C | Doña Luz y su corrientazo de veinte años | restaurante / ventana | vaso-sopa, taza, cuaderno | campana | "Doña Luz lleva veinte años sirviendo el mismo sancocho, y ahora el celular no la deja." |

## Qué elige el Diseñador por franja

| Franja | Formato | Estilo de escena Pro | Objetos 3D |
| :-- | :-- | :-- | :-- |
| Almuerzo (15–25 s) | Anuncio Pro F15 | hook → problema → giro → prueba → cierre | Ficha del nicho (columna 3D), cinta espiral en el cierre, barras solo si hay dato real |
| Noche (40–60 s) | Historia 2.5D F12/F13 | — (capas 2.5D) | Ninguno 3D; props del nicho y luz de la escena |
| Tarde-noche (25–45 s) | Técnica (Pro con nodos del flujo) o historia corta | hook → problema → flujo → prueba → cierre | Fichas chat → engranaje → calendario (mensaje → IA → cita) |
