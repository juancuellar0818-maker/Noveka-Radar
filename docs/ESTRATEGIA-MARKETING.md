# Estrategia de marketing Noveka

Versión 1 · 2026-12-07 · Documento vivo: se revisa cada mes con los datos reales.

**Cómo leer este documento.** Todo número marcado **SUPUESTO** no sale de los datos de Noveka: es una hipótesis para arrancar y se reemplaza por el dato real apenas exista. Los números que sí son datos dicen de dónde salen.

---

## 0. Punto de partida (datos reales)

Conteo hecho el 2026-12-07 en Supabase (proyecto Noveka), **solo agregados**, sin exportar datos personales.

| Dato | Valor | Fuente |
| :-- | --: | :-- |
| Leads en el CRM | 130 | tabla `leads` |
| Creados entre | 2026-12-04 y 2026-12-07 | tabla `leads` |
| Etapa "Nuevo" / "Contactado" | 125 / 5 | tabla `leads` |
| Leads con último contacto registrado | 6 | `leads.last_contacted_at` |
| Prioridad Alta / Media | 112 / 18 | `leads.priority_tier` |
| Paquete recomendado Básico / Avanzado / Premium | 5 / 72 / 53 | `leads.recommended_package` |
| Citas agendadas (web o manual) | 0 | tabla `appointments` |
| Cierres registrados | No hay campo ni registro de cierres | — |

**Nichos con más leads:** clínicas dentales y odontología estética (24), tiendas de celulares y accesorios (23), veterinarias y mascotas (22), ferreterías, herramientas y construcción (16), muebles (12), restaurantes (8), calzado y ropa (11).

**Ciudades:** Cali 40, Bucaramanga 31, Pereira 23, Barranquilla 14, Bogotá 11, Medellín 11.

**Qué significa:**
- Los 130 leads son **prospectos que encontró el Radar** (salida en frío), no personas que llegaron por contenido. Hoy no hay ningún lead que haya llegado por video.
- Todavía no hay citas ni cierres registrados. Por eso **todas las metas de citas, cierres e ingresos son SUPUESTOS**.
- Falta medir de dónde llega cada cita. Sin eso no se puede saber si los videos funcionan (ver sección 6).

Precios publicados en la landing (dato de Noveka): Básico $990.000 COP pago único; Avanzado $2.490.000 COP pago único; Premium desde $4.990.000 COP + fee mensual (actualizados el 23 dic 2026; las proyecciones de ingresos de abajo usan los precios anteriores).

---

## 1. Metas a 30, 60 y 90 días

Dos motores trabajan juntos: **prospección con el Radar** (ya hay 130 leads) y **contenido en video** (lotes de 10). La prospección trae los primeros cierres; el video construye confianza y, con el tiempo, leads que llegan solos.

### Supuestos de conversión (todos SUPUESTO, se ajustan con datos reales)

| Paso | Supuesto | Por qué este valor |
| :-- | --: | :-- |
| Lead del Radar contactado que responde | 10–15 % SUPUESTO | Mensaje en frío por WhatsApp a negocios locales; conservador |
| Respuesta que agenda cita | 30–40 % SUPUESTO | Quien responde ya tiene interés |
| Cita que cierra | 20–25 % SUPUESTO | Primeras ventas, sin casos publicados todavía |
| Lead que llega por video, por cada 10 videos | 1–3 SUPUESTO | Cuenta nueva, sin historial |

### Metas

| Meta | 30 días (al 2027-01-06) | 60 días (al 2027-02-05) | 90 días (al 2027-03-07) |
| :-- | :-- | :-- | :-- |
| Videos publicados (acumulado) | 20 (2 lotes) | 40 | 60 |
| Leads del Radar contactados | 112 (todos los de prioridad Alta) | 200 SUPUESTO (nuevos escaneos) | 300 SUPUESTO |
| Conversaciones reales (respondieron) | 11–17 SUPUESTO | 20–30 SUPUESTO | 30–45 SUPUESTO |
| Citas agendadas (acumulado) | 4–6 SUPUESTO | 8–12 SUPUESTO | 14–20 SUPUESTO |
| Leads que llegaron por video (acumulado) | 2–5 SUPUESTO | 5–10 SUPUESTO | 10–20 SUPUESTO |
| Cierres (acumulado) | 1 SUPUESTO | 2–3 SUPUESTO | 4–5 SUPUESTO |
| Ingresos por paquete (acumulado) | 1 Básico o 1 Avanzado: $1,5–3,5 M COP SUPUESTO | + 1–2 Avanzado: $4,3–10,5 M COP SUPUESTO | 2 Básico + 2–3 Avanzado (o 1 Premium): $8,6–13,5 M COP SUPUESTO |
| Caso real publicado con permiso | — | 1 | 2 |

**Metas de proceso (estas sí dependen 100 % de Noveka):**
- Registrar en el CRM cada contacto, respuesta, cita y cierre el mismo día.
- Publicar 5 videos por semana.
- Revisar métricas cada viernes (sección 6).

---

## 2. Público y propuesta de valor

### Público

Dueños y administradores de negocios locales en Colombia que **venden o agendan por WhatsApp** y atienden ellos mismos o con 1–5 personas. Les pasa que:
- Responden tarde porque están atendiendo en el local.
- Pierden la cuenta de quién preguntó qué.
- No hacen seguimiento a quien dijo "déjame lo pienso".
- No tienen web, o tienen una que no les trae clientes.

No es para: empresas grandes con área de sistemas, ni negocios que no usan WhatsApp para vender.

### Propuesta de valor (versión honesta)

> **Tu WhatsApp contesta, cotiza y hace seguimiento aunque estés atendiendo. Tú ves en un tablero quién preguntó, qué pidió y en qué quedó.**

Pruebas que podemos mostrar hoy sin inventar nada:
- Demo propia del CRM y del Radar (producto real de Noveka).
- Proceso de trabajo y plazos reales de entrega.
- Precios públicos.

Pruebas que faltan y hay que conseguir: [testimonio real de cliente con nombre del negocio y resultado, usado con permiso]. Se consigue pidiéndolo al cerrar los primeros proyectos, a cambio de nada (o con un incentivo declarado públicamente).

---

## 3. Embudo

```
Video (TikTok / Reels / Shorts)
   │  CTA: "Comenta PALABRA" o "Link en el perfil"
   ▼
Respuesta por DM con el recurso prometido + link a la landing
   ▼
Landing (sección del nicho + demo + precios)
   ▼
Cita (formulario) o WhatsApp de Noveka
   ▼
Llamada de diagnóstico de 20–30 min → propuesta → cierre
```

Por qué así:
- **"Comenta PALABRA"** sacó muchos más comentarios por vista en los videos de referencia que "Escríbenos" (ver `docs/referencias/ANALISIS-VIDEOS.md`). Pedir un comentario cuesta menos que escribir por WhatsApp a un desconocido.
- Lo que se promete en el CTA **tiene que existir**: por ejemplo, una checklist PDF "Las 6 piezas de un WhatsApp que vende" hecha por Noveka. Si no existe, el CTA es "link en el perfil".
- Cada link lleva un parámetro de origen (por ejemplo `?utm_source=tiktok&utm_content=<id_video>`) para saber qué video trajo la cita.

---

## 4. Pilares de contenido

| # | Pilar | Qué cuenta | Formatos (F1–F6) | Objetivo |
| :-- | :-- | :-- | :-- | :-- |
| 1 | **Ventas que se pierden en WhatsApp** | Situaciones reales del día a día: el mensaje de las 10 p. m., la cotización que nadie siguió | F5 Antes/Después, F3 Historia | Que el dueño se reconozca |
| 2 | **Cómo funciona por dentro** | Desarmar un chatbot, un CRM o una web: qué pieza hace qué | F2 Lista acumulativa, F6 Tablero | Educar y ganar confianza |
| 3 | **Tu nicho, resuelto** | Un nicho por video: clínica, veterinaria, ferretería, tienda de celulares | F3 Historia, F5 Antes/Después | Que cada nicho sienta que es para él |
| 4 | **Detrás de Noveka** | El fundador, cómo se construye, plazos reales, casos reales cuando existan | F1 Caso real, F4 Presentador | Poner cara y credibilidad |
| 5 | **Mitos y opinión** | "Un bot de menú no es un bot", "no necesitas una app", sin exagerar | F4 Enemigo común | Diferenciarse y generar conversación |

Los formatos están descritos en `docs/referencias/FORMATOS-ANIMACION.md`.

---

## 5. Ángulos por nicho

Nichos elegidos por cantidad de leads en el Radar (dato) y por el dolor de WhatsApp (criterio).

| Nicho | Dolor principal | Ángulo | Gancho de ejemplo (0–3 s) | Formato |
| :-- | :-- | :-- | :-- | :-- |
| Clínicas dentales / estética | Piden precio de diseño de sonrisa y nunca agendan | Del "¿cuánto cuesta?" a la cita de valoración | "Te preguntan el precio del diseño de sonrisa y no vuelven a escribir. Mira por qué." | F3, F5 |
| Tiendas de celulares y accesorios | Preguntan por un modelo, la respuesta llega tarde y compran en otro lado | Respuesta con disponibilidad y precio al instante | "Te escriben '¿tienes el cargador del iPhone 15?' y contestas una hora después." | F5, F2 |
| Veterinarias y tiendas de mascotas | Urgencias y citas mezcladas con preguntas de precio | Separar urgencias, agendar citas y recordar vacunas | "Tu veterinaria recibe 40 mensajes al día. ¿Cuál era la urgencia?" | F3, F6 |
| Ferreterías y construcción | Piden cotización de muchas piezas por foto | Cotizar desde la foto y el catálogo real | "Te mandan una foto de la pieza rota y nadie sabe cómo se llama." | F2, F5 |
| Muebles | Preguntan medidas y precio, comparan y desaparecen | Seguimiento al que dijo "lo pienso" | "Cotizaste el sofá el lunes. El cliente dijo 'lo pienso'. ¿Y luego?" | F5, F3 |
| Restaurantes | El cliente viene una vez y no vuelve | Menú digital y recordatorios para que vuelva | "Tu cliente comió, pagó y nunca más supiste de él." | F3 |
| Calzado y ropa | Preguntan talla y color por DM, se pierden en el chat | Catálogo y tallas respondidas al momento | "'¿Lo tienes en 38?' es la pregunta que más te cuesta plata." | F5, F2 |

Regla: **una sola idea por video.** Si el video habla de seguimiento, no habla también de la web.

La librería completa (más de 25 nichos, con escenario y personajes de la plantilla) está en `docs/referencias/NICHOS.md`.

---

## 6. Calendario semanal y horarios

### Semana tipo (5 videos; un lote de 10 = 2 semanas)

| Día | Pilar | Ejemplo |
| :-- | :-- | :-- |
| Lunes | 1. Ventas que se pierden | Antes/Después de un mensaje sin respuesta |
| Martes | 3. Tu nicho, resuelto | Veterinaria |
| Miércoles | 2. Cómo funciona por dentro | Las piezas de un chatbot que sí vende |
| Jueves | 3. Tu nicho, resuelto | Ferretería |
| Viernes | 4 o 5. Detrás de Noveka / Mitos | Opinión o proceso |
| Sábado | Revisión de métricas y preparación del siguiente lote | — |

### Horarios iniciales (hora Colombia, UTC−5) — **HIPÓTESIS a medir**

> **Actualizado el 2026-12-10:** las franjas vigentes son almuerzo 12:15, cena 7:45 p. m. y cierre 9:45 p. m., con fuentes y reglas en `.claude/skills/marketing-noveka/references/psicologia-y-horarios.md`. La tabla de abajo queda como historia.

| Franja | Hora | Por qué probarla |
| :-- | :-- | :-- |
| A | 6:30–8:00 a. m. | El dueño revisa el celular antes de abrir el negocio |
| B | 12:00–1:30 p. m. | Hora de almuerzo, pausa en la atención |
| C | 7:30–9:00 p. m. | Después de cerrar, más tiempo para ver videos completos |

Cómo probarlas: durante las primeras 2 semanas, rotar las tres franjas en la misma cantidad de videos (por ejemplo A-B-C-A-B y luego C-A-B-C-A) y comparar **retención y comentarios**, no solo vistas. Con 10 videos la comparación es orientativa; se confirma con 2–3 lotes.

---

## 7. Métricas por video y cuándo revisarlas

| Métrica | Qué dice en lenguaje simple | Dónde se ve |
| :-- | :-- | :-- |
| Vistas | Cuánta gente vio el inicio | Analítica de TikTok / Instagram |
| % que pasa de los 3 s (o retención en el segundo 3) | Si el gancho funciona | Curva de retención |
| Tiempo promedio de visualización y % que lo ve completo | Si la historia mantiene la atención | Analítica del video |
| Compartidos y guardados | Si el contenido es útil para otros | Analítica del video |
| Comentarios con la palabra clave | Cuánta gente pidió el recurso (intención real) | Conteo manual |
| Visitas al perfil y clics al link | Si el video lleva hacia Noveka | Analítica del perfil |
| Citas y conversaciones atribuidas | Si el video trae negocio | Supabase (`appointments.source` + UTM) |

**Cuándo revisar:**
- **48 horas después de publicar:** vistazo rápido a retención en 3 s y comentarios. Sirve para corregir el gancho del siguiente video, no para juzgar el video.
- **Cada viernes:** tabla del lote (los 5 de la semana). Qué formato, nicho y hora rindieron mejor.
- **Cada mes:** decidir qué formatos y nichos se quedan, y actualizar las metas de este documento con datos reales.

Sugerencia para FASE 3: guardar estas métricas por video en Supabase (en `video_briefs` o en una tabla de métricas) para comparar lotes sin hojas de cálculo sueltas.

---

## 8. Revisión de honestidad de la landing (evidence-check + dark-pattern-check)

Revisión de `src/components/NovekaLandingPage.tsx`. Criterio: cada afirmación debe ser verdadera hoy y, si tiene número, debe tener fuente. Los cambios se aplican en la FASE 4.

### 8.1 Afirmaciones con número o promesa

| Texto actual (cita) | Dónde | Evidencia | Grado | Problema | Versión honesta | Lo que tiene que ser verdad |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| "+42% Incremento promedio en cierres" | Barra de métricas del hero | No hay datos de Noveka: 0 citas y ningún cierre registrado | D (sin respaldo) | Cifra inventada presentada como resultado promedio | Quitarla. Reemplazo: "Seguimiento automático a 24 h y 72 h" (es una función, no un resultado) | Que esa función exista en el plan ofrecido |
| "< 3 seg Tiempo de respuesta IA en WhatsApp" | Barra de métricas del hero | Sin medición publicada | C como mucho (no está en el registro de evidencia) | Número preciso sin medición | "Responde en segundos, también de noche" solo si se midió; si no, "Responde al momento, a cualquier hora" | Medición real del tiempo de respuesta del bot en producción |
| "4 a 7 días Despliegue web inicial" | Barra de métricas y Plan Básico | Plazo operativo de Noveka | Depende del historial | Correcto si así ha sido | "Web lista en 4 a 7 días hábiles (plazo estimado)" | Que los proyectos entregados lo cumplan |
| "100% Soporte remoto en toda Colombia" | Barra de métricas y footer | Descripción del servicio | Sin problema si es cierto | El "100%" parece métrica sin serlo | "Soporte remoto en toda Colombia" | Que se atienda en cualquier ciudad |
| "El 78% de los compradores elige al primero que responde" | Sección Soluciones, tarjeta 2 | No está en el registro de evidencia de la skill; no se cita fuente | C como mucho | Estadística sin fuente | "Si respondes tarde, el cliente sigue buscando y le compra al que contestó primero." (sin número) | — (es una afirmación general, sin cifra) |
| "0% intervención manual" | Pie del demo interactivo | Contradice los planes, que incluyen pase a humano | D | Promesa absoluta falsa | "Seguimiento automático; tú entras cuando el cliente lo necesita" | Que exista el pase a humano |
| "máquina de ventas 24/7" | Titular del hero | Exageración de marketing | — | Promete ventas, no atención | "Tu WhatsApp atiende 24/7, aunque estés ocupado" | Que el bot funcione 24/7 |
| "en tiempo récord" | Subtítulo del hero | Vago | — | No dice nada medible | "en 4 a 15 días según el plan" | Plazos reales de cada plan |

### 8.2 Calculadora de ROI

Lo que hace hoy el código: mensajes diarios × 26 días × % de pérdida × **0,25** (fijo, no se muestra) = oportunidades perdidas; la ganancia es el **50 %** de eso ("Conservador 50 %"); el tiempo de recuperación usa un costo fijo de **$3.000.000** y nunca baja de **4 días** ni sube de 90.

| Elemento | Problema | Versión honesta | Lo que tiene que ser verdad |
| :-- | :-- | :-- | :-- |
| Factor 0,25 y 26 días ocultos | El usuario no ve cómo se calcula | Mostrar "Supuestos del cálculo" debajo del resultado con cada factor | — |
| "Conservador 50 %" | Llama conservador a un porcentaje sin fuente | "Supongamos que recuperas la mitad (es una suposición, no una promesa)" | — |
| Recuperación con costo fijo y piso de 4 días | El resultado no depende del plan elegido y nunca muestra más de 90 días | Calcular con el precio del plan seleccionado y sin límites artificiales | — |
| Título "Diagnóstico financiero en vivo" | Suena a análisis real del negocio | "Estimación rápida" | — |

### 8.3 Demo y botón flotante

| Elemento | Problema | Versión honesta | Lo que tiene que ser verdad |
| :-- | :-- | :-- | :-- |
| Precios y promesas dentro del demo ("desde $1.200.000", "menos de 35 minutos", "10% OFF") | Pueden leerse como datos reales de clientes | Etiqueta visible "Simulación con datos de ejemplo" | Que sea simulación (lo es) |
| Teléfonos parciales "+57 318 640…" en el demo | Parecen de personas reales | Usar formato claramente ficticio o la etiqueta de ejemplo | — |
| Botón flotante con ícono de WhatsApp que abre el formulario de citas | El ícono promete WhatsApp y entrega otra cosa (falla la prueba de verdad) | O ícono de calendario con texto "Agendar", o que abra WhatsApp de verdad | Número de WhatsApp real de Noveka (pendiente, no se inventa) |

### 8.4 Pruebas éticas (para los elementos con problema)

| Elemento | Transparencia | Reversión | Verdad |
| :-- | :-- | :-- | :-- |
| "+42%" | Falla: no resiste decir "este número no viene de clientes" | No aplica | Falla |
| "< 3 seg" | No se puede saber hasta medir | No aplica | No se puede saber |
| "78%" | Falla sin fuente | No aplica | No se puede saber |
| "0% intervención manual" | Falla | No aplica | Falla |
| Calculadora | Falla mientras los supuestos estén ocultos | No aplica | Pasa si se muestran los supuestos |
| Botón flotante | Falla | Pasa (se puede cerrar) | Falla |

### 8.5 Marco de reglas

| Elemento | Fila | EE. UU. | UE | Reino Unido | Severidad |
| :-- | :-- | :-- | :-- | :-- | :-- |
| Cifras sin respaldo ("+42%", "78%", "0%") | Afirmación engañosa (no hay fila DP específica; prueba de verdad fallida) | US-1 FTC Act §5 (leído 2026-10-03) | EU-1 arts. 6-7 (leído 2026-10-03) | UK-1 (leído 2026-10-03) | Alta si la cifra es falsa |
| Testimonios futuros | DP-04 | US-2, US-3 (leído 2026-10-03) | EU-1 | UK-1 | Alta si son inventados o con incentivo oculto |

Noveka vende en Colombia. El registro de la skill no cubre la ley colombiana; las reglas sobre publicidad engañosa y protección al consumidor (Superintendencia de Industria y Comercio) deben revisarse aparte.

> No es asesoría legal. Reglas leídas el 2026-10-03; volver a revisar cualquier regla leída hace más de 6 meses.

### 8.6 Reglas para los videos (vale para los tres agentes)

- Ninguna cifra de resultados ("vende 40 % más") sin dato real de un cliente con permiso.
- Ningún cliente, logo ni testimonio inventado. Si es ejemplo, en pantalla dice "ejemplo".
- CTA de palabra clave solo si el recurso prometido existe.
- Nada de falsa urgencia ("solo hoy", "últimos 3 cupos") si no es cierto.
- Opiniones fuertes sí, afirmaciones falsas no ("los CRM murieron" no; "un bot de menú no es un bot" sí, porque se explica).

---

## 9. Pendientes que dependen de Juan José

1. Número de WhatsApp oficial de Noveka (botón flotante y CTA).
2. ¿Hay clientes o proyectos ya entregados? Si los hay: paquete, plazo real y si darían permiso para un caso o testimonio.
3. Recurso gratuito para el CTA "Comenta PALABRA" (por ejemplo la checklist de las 6 piezas): confirmar que lo creamos.
