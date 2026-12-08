# Evaluación: más clientes y entregas más rápidas

Versión 1 · 8 de diciembre de 2026 · Evaluación, no se instaló ni se cambió nada.

**Cómo leerlo.** No hay cifras de impacto inventadas: el impacto se describe como alto, medio o bajo y por qué. Los únicos números de Noveka salen de `docs/ESTRATEGIA-MARKETING.md` (conteo en Supabase del 7 de dic.). Las fuentes externas tienen fecha de consulta: 7 y 8 de dic. de 2026.

---

## 1. Resumen en 5 líneas

1. **El cuello de botella no es encontrar prospectos, es contactarlos.** El Radar ya trajo 130 leads; al 7 de dic. 125 seguían en "Nuevo", solo 6 tenían un contacto registrado y había 0 citas. Escanear más ahora solo agranda la pila.
2. **Ya tienen lo que casi ninguna agencia pequeña tiene:** 5 plantillas web listas y un Radar que sabe qué negocio no tiene web (`has_website`). Juntarlos da una "demo con su nombre" que se manda en el primer mensaje. Es lo que más recomiendo.
3. **No se sabe de dónde llega cada cita.** La landing guarda `source: "web_publica"` y nada más (sin UTM). Sin eso no se puede saber si los videos sirven.
4. **Entregar una web hoy es copiar archivos a mano** (pasos 1–7 de `docs/PLANTILLAS.md`). Con un formulario de brief y un "kit de arranque" se puede bajar a llenar datos y publicar.
5. **Antes del primer cliente de chatbot hay 3 cosas de reglas** que cambian el precio y el riesgo: Meta empezó a cobrar mensajes de servicio, la licencia de n8n tiene un límite y Vercel gratis puede no servir para webs de clientes (sección 5).

---

## 2. Qué hay hoy (revisión del repo, commit `caa11cf`)

| Pieza | Estado | Qué falta o está lento |
| :-- | :-- | :-- |
| Landing `/` | Soluciones, demo, calculadora, planes con precios públicos, sección Ejemplos de web, cita con `AppointmentModal` | No guarda de dónde viene la visita. Falta `NEXT_PUBLIC_SITE_URL` en Vercel (pendiente del informe del 7 de dic.). No hay caso real todavía (correcto: no se inventa). |
| `/ejemplos/[slug]` | 5 webs de ejemplo públicas | Son negocios inventados. Sirven para mostrar estilo, no para que el prospecto se vea a sí mismo. |
| Radar B2B (n8n + Serper) | Activo; puntaje, paquete sugerido, gancho con IA (`ai_hook`), `has_website` | Se contacta uno por uno desde el cajón del lead. No hay cola "a quién le escribo hoy" ni secuencia de seguimiento. |
| CRM | Etapas Nuevo → Ganado/Descartado, actividades, plantillas de WhatsApp, `next_followup_at` | No hay valor real de cierre ni motivo de pérdida; `next_followup_at` existe pero no hay vista "toca hoy". |
| Plantillas web `/aliados/plantillas` | 5 estilos × 5 negocios, mobile-first | Clonar para un cliente es manual. No hay formulario para que el cliente mande sus datos. |
| Estudio de Video | Skills, voz, render en Modal, publicación vía Zernio (n8n) | El recurso "6 piezas" existe en `/recursos/whatsapp-que-vende`. Las respuestas a "Comenta PALABRA" son manuales. |
| Seguridad | Migración de endurecimiento propuesta | Si no se aplicó, revisarla antes de dar acceso a otra persona al portal (informe del 7 de dic., hallazgos 1 y 2). |
| Cobros y facturas | No hay nada en el sistema | Cotización, anticipo, factura y recibo se hacen por fuera. |

---

## 3. Recomendaciones priorizadas

Esfuerzo: **S** = una tarde, **M** = 1–3 días, **L** = una semana o más. Impacto: juicio cualitativo, no medido.

### A. Conseguir clientes

| # | Qué hacer | Esfuerzo | Impacto esperado | Riesgo |
| :-- | :-- | :-- | :-- | :-- |
| A1 | **Demo personalizada desde el Radar.** Botón en el lead: elige estilo según nicho, rellena nombre, ciudad, categoría y WhatsApp del negocio, y genera un link privado `/demo/<código>` marcado DEMO. Ese link va en el primer mensaje. | M | Alto: el prospecto ve *su* negocio, no un ejemplo genérico. Ataca justo a los leads sin web. | Usar el nombre de un negocio sin permiso: link no indexado (`noindex`), sin logo ni fotos suyas, aviso "demo sin compromiso", se borra a los 30 días. |
| A2 | **Cola diaria "toca hoy" + secuencia de 3 mensajes** (día 0 demo, día 3 pregunta corta, día 7 cierre amable). Usa `next_followup_at` que ya existe. Meta de proceso: X contactos al día que defina Juan José. | S–M | Alto: hoy el embudo se frena en el contacto, no en la búsqueda. | Enviar en masa desde WhatsApp personal puede hacer que bloqueen el número. Envío uno a uno con `wa.me` (como ya funciona), nunca automático desde el número propio. |
| A3 | **Medir de dónde llega cada cita:** guardar `utm_source`, `utm_content` y la página en `appointments`, y poner UTM a cada link de bio y de video. | S | Medio, pero desbloquea todo lo demás: sin esto no se sabe si el video o el Radar traen las citas. | Bajo. Cambio de código chico y una columna nueva (migración que hay que aprobar). |
| A4 | **Perfil de Empresa de Google para Noveka** con servicios, fotos reales de trabajo y link a la landing; pedir reseña a cada cliente al entregar. | S | Medio: búsquedas tipo "páginas web Cali". No hay dato propio todavía. | Reseñas: solo de clientes reales, sin incentivo a cambio de estrellas. |
| A5 | **Ofrecer el Perfil de Google como parte del paquete Básico** (crearlo o arreglarlo). Muchos leads del Radar salen de Google Maps, así que es fácil de mostrar con su propia ficha. | S | Medio: es un entregable rápido que se ve. | Bajo. Google lo da gratis; el trabajo es de Noveka. |
| A6 | **Propuesta en 1 página desde el lead** (paquete sugerido, precio público, plazos, qué incluye, anticipo), imprimible a PDF con el mismo botón de `/recursos/whatsapp-que-vende`. | S–M | Medio: acorta el paso cita → propuesta. | Bajo. No inventar plazos: usar los reales. |
| A7 | **Referidos simples:** al entregar, ofrecer un beneficio declarado (por ejemplo un mes de soporte) por cada negocio que cierre. Escrito en la propuesta. | S | Bajo al inicio (aún no hay clientes), crece con cada entrega. | Bajo. |
| A8 | **Responder "Comenta PALABRA" más rápido:** guardar respuestas rápidas en la app de WhatsApp Business y en Instagram, con el link al recurso. Automatizar DMs de Instagram queda para después. | S | Medio si los videos traen comentarios. | Las automatizaciones de DM no oficiales violan reglas de Meta; usar solo herramientas oficiales. |

**No recomiendo ahora:** comprar bases de datos, anuncios pagos (sin medición del punto A3 no se sabe si rinden) ni escanear más ciudades antes de contactar lo que ya hay.

### B. Entregar más rápido

| # | Qué hacer | Esfuerzo | Impacto esperado | Riesgo |
| :-- | :-- | :-- | :-- | :-- |
| B1 | **Formulario de brief del cliente** (nombre, servicios, horarios, WhatsApp, colores, fotos, FAQ). Con Tally gratis o con un formulario propio en `/aliados`. Al enviarse, n8n arma el borrador de `negocios/<cliente>.ts`. | M | Alto: quita la ronda de preguntas por chat, que suele ser lo más lento. | Datos del cliente: guardarlos en Supabase con RLS, no en hojas sueltas. |
| B2 | **Kit de arranque**: un repositorio plantilla (GitHub "template repository") con `src/plantillas` ya separado, un comando que recibe el archivo del negocio y el estilo, y lo deja listo para publicar. | M | Alto: el paso 7 de `docs/PLANTILLAS.md` deja de ser manual. | Mantener dos copias de las plantillas. Mitigar: el kit se genera desde este repo, no se edita a mano. |
| B3 | **Checklist de entrega** (dominio, correo del cliente, Perfil de Google, botón de WhatsApp probado en celular, contraste, velocidad, capturas, acta de entrega) en `docs/`. | S | Medio: menos idas y vueltas, nada se olvida. | Ninguno. |
| B4 | **Chatbot base por nicho en n8n**: un flujo con preguntas frecuentes, horarios, catálogo, agendar y paso a humano, que se copia y se ajusta con el brief. | L | Alto para los paquetes Avanzado/Premium. | Reglas de Meta y costos por mensaje (sección 5). Probar con un número de prueba. |
| B5 | **Bandeja de conversaciones para el cliente** (Chatwoot) para que el dueño vea y conteste lo que el bot no resolvió. | M–L | Medio: es lo que el cliente "ve" del servicio. | Hay que alojarlo y mantenerlo (servidor). Empezar con 1 cliente. |
| B6 | **Hosting de webs de clientes fuera de Vercel Hobby** (ver 5.3). Cloudflare Pages gratis para webs estáticas, o Vercel Pro si Juan José lo aprueba. | S | Bajo en velocidad, alto en riesgo evitado. | Cambiar de hosting después cuesta más que decidir ahora. |

### C. Operación

| # | Qué hacer | Esfuerzo | Impacto | Riesgo |
| :-- | :-- | :-- | :-- | :-- |
| C1 | **Registrar el cierre de verdad:** valor real, fecha, paquete y motivo de pérdida en el lead. | S | Medio: sin esto las metas del documento de estrategia siguen siendo supuestos. | Bajo (columna nueva, migración a aprobar). |
| C2 | **Cobro de anticipo con link o QR** (Wompi, Bre-B/llave, transferencia). | S | Medio: menos fricción para arrancar. | Comisiones (tabla de herramientas). Confirmar con el contador. |
| C3 | **Factura electrónica** con el servicio gratuito de la DIAN si Noveka está obligada a facturar. | S | Necesario, no acelera ventas. | Confirmar con contador la obligación y el régimen. |
| C4 | **Contrato corto de 1 página** (alcance, plazos, anticipo, cambios, propiedad del dominio y del código, mensajes de WhatsApp a cargo de quién). | S | Medio: evita discusiones en entregas. | Revisarlo con un abogado una vez. |
| C5 | **Aplicar la migración de seguridad** del 7 de dic. si aún está pendiente, antes de sumar aliados al portal. | S | Evita que otro usuario vea los leads. | Ya analizado en `docs/INFORME-2026-12-07.md`. |

---

## 4. Tabla de herramientas

Consultadas el 7–8 de dic. de 2026. "Gratis" = sin pagar a hoy; los planes pueden cambiar.

| Herramienta | Para qué | Licencia / condición | Costo | Fuente |
| :-- | :-- | :-- | :-- | :-- |
| Perfil de Empresa de Google | Ficha de Noveka y de clientes en Maps y Búsqueda | Servicio de Google | Gratis | [google.com/business](https://www.google.com/business/), [ayuda](https://support.google.com/business/answer/6003589) |
| WhatsApp Business (app) | Respuestas rápidas, etiquetas, catálogo para Noveka | Servicio de Meta | Gratis | App oficial |
| WhatsApp Business Platform (Cloud API) | Chatbots de clientes | Reglas de Meta. Desde el 15 ene. 2026 solo bots ligados a un negocio (soporte, citas, ventas); prohibidos asistentes de IA de propósito general | Desde el 1 oct. 2026: 1.000 mensajes de servicio gratis al mes por número, después se cobran; las plantillas utility dentro de la ventana ya se cobran. Colombia sube tarifas el 1 ene. 2027 | [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing), [respond.io sobre la política](https://respond.io/blog/whatsapp-chatbot-policy-2026) |
| n8n (autoalojado, ya lo usan) | Automatizaciones y bots | Sustainable Use License: se puede cobrar por crear y mantener flujos y correrlos en el n8n de Noveka; **no** se puede dar a los clientes acceso a ese n8n | Gratis autoalojado | [FAQ de licencia n8n](https://docs.n8n.io/n8n-community-license/community-license/license-faq) |
| Chatwoot Community | Bandeja de WhatsApp/web con paso a humano | MIT. Marca propia es de pago | Gratis autoalojado (servidor aparte) | [FAQ Chatwoot](https://developers.chatwoot.com/self-hosted/faq) |
| Evolution API | Conectar WhatsApp a n8n | Apache 2.0 con condiciones de marca (mantener logo y aviso de uso) | Gratis. Su modo gratis usa WhatsApp Web (Baileys), **no oficial: riesgo de bloqueo del número**. Usar solo con Cloud API oficial | [README](https://raw.githubusercontent.com/evolution-foundation/evolution-api/main/README.md) |
| Typebot | Constructor visual de bots | Functional Source License: todo permitido menos competir con Typebot; cada versión pasa a Apache 2.0 a los 2 años. No es claro si "agencia que vende bots" compite | Gratis autoalojado | [Blog Typebot](https://typebot.com/blog/typebot-is-now-fair-source) |
| Tally | Formulario de brief del cliente | Servicio | Plan gratis con formularios y respuestas ilimitados (uso justo). Pro: USD 29/mes (opcional, no necesario) | [Tally pricing](https://tally.so/help/plans-and-pricing) |
| Cal.diy | Agenda tipo Calendly propia | MIT, pero el proyecto lo recomienda para uso **no productivo**. Hoy ya tienen `AppointmentModal`: no hace falta | Gratis autoalojado | [GitHub cal.diy](https://github.com/calcom/cal.diy) |
| Cloudflare Pages | Hosting de webs de clientes | Términos de Cloudflare (la página de límites no menciona restricción comercial) | Gratis: 500 builds/mes, 100 proyectos, 100 dominios por proyecto | [Límites](https://developers.cloudflare.com/pages/platform/limits) |
| Vercel | Hosting (ya alojan Noveka) | Hobby: verificar en los términos el uso comercial antes de alojar clientes | Hobby gratis; Pro USD 20 por usuario al mes (**pago opcional**) | [Hobby](https://vercel.com/docs/plans/hobby), [términos](https://vercel.com/legal/terms) |
| Facturación gratuita DIAN | Factura electrónica | Servicio público; requiere RUT. Sin límite de documentos según la DIAN | Gratis, certificado de firma incluido (vigencia 2 años) | [DIAN](https://micrositios.dian.gov.co/sistema-de-facturacion-electronica/facturacion-gratuita-dian/) |
| Wompi (Bancolombia) | Cobrar anticipos con QR o pasarela | Servicio | QR Bancolombia/Nequi: 1 % por transacción (personas naturales). Plan general: 2,65 % + $700 + IVA | [Enter.co, 3 oct. 2026](https://www.enter.co/fintech/wompi-baja-la-tarifa-del-qr-al-1-y-amplia-los-pagos-desde-el-celular/) |

Revisadas y **no recomendadas por ahora**: Invoice Ninja (no pude confirmar la licencia actual en su documentación; además la factura en Colombia debe ir por la DIAN o un proveedor habilitado), Cal.com en la nube (ya tienen agenda propia).

---

## 5. Tres reglas que cambian precio y riesgo

1. **WhatsApp ya no es gratis para bots.** Desde el 1 oct. 2026 cada número tiene 1.000 mensajes de servicio gratis al mes y luego paga, y Colombia sube tarifas el 1 ene. 2027 ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)). Recomendación: que el costo de mensajes lo pague el cliente con su propia cuenta de Meta y que la propuesta lo diga claro.
2. **n8n:** Noveka puede correr los flujos de sus clientes en su n8n y cobrar por ello, pero no darles usuario en ese n8n ([FAQ](https://docs.n8n.io/n8n-community-license/community-license/license-faq)). El tablero que vea el cliente debe ser otro (CRM propio o Chatwoot).
3. **Hosting de webs de clientes:** antes de publicar la primera web de un cliente en el Vercel gratis, revisar los [términos de Vercel](https://vercel.com/legal/terms) sobre uso comercial del plan Hobby. Si no lo permite, usar Cloudflare Pages gratis o Vercel Pro (pago, requiere aprobación).

---

## 6. Top 5 recomendado y siguientes pasos

| Orden | Qué | Por qué primero | Siguiente paso concreto |
| :-- | :-- | :-- | :-- |
| 1 | **A2. Cola "toca hoy" + secuencia de 3 mensajes** | Hay 125 leads sin tocar; es lo más barato y no necesita nada nuevo afuera | Juan José define cuántos contactos al día. Yo agrego la vista "toca hoy" en el CRM y 3 plantillas de mensaje en `message_templates` (sin migración). |
| 2 | **A1. Demo personalizada desde el Radar** | Convierte las plantillas en argumento de venta para los leads sin web | Aprobar el enfoque (link privado, `noindex`, se borra a los 30 días). Construirlo en una rama: ruta `/demo/[codigo]` + botón en el cajón del lead. Necesita una tabla `demos` con RLS (migración a aprobar). |
| 3 | **A3 + C1. Medir origen y cierre** | Sin esto no se puede decidir entre video, Radar o Google | Mostrar SQL de 4 columnas (`utm_source`, `utm_content` en `appointments`; `won_value`, `lost_reason` en `leads`) para aprobación. Luego UTM en todos los links. |
| 4 | **B1 + B2. Brief del cliente + kit de arranque** | Cuando cierren los primeros, la entrega no debe frenar las ventas | Crear el formulario (Tally gratis o propio) y un flujo n8n que genere el archivo del negocio; repositorio plantilla para publicar. |
| 5 | **A4 + A5. Perfil de Google para Noveka y como entregable** | Gratis, rápido y sirve a la vez de captación y de producto | Juan José crea o reclama el perfil de Noveka (requiere su cuenta de Google). Yo dejo un checklist de configuración para usar con clientes. |

Antes de vender chatbots (B4): decidir quién paga los mensajes de Meta y dónde se alojan las webs (sección 5).
