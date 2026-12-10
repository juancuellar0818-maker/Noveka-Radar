# Respuesta automática a comentarios con palabra CTA

Flujo n8n **"Noveka · Responder comentarios con palabra CTA (Instagram y TikTok)"** (id `4ZILu8AArH4dz2b3`, **sin activar**). `n8n/comentarios-cta/flujo-sdk.ts.txt` es el código con el que se creó.

## Cómo funciona
1. Webhook `POST https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-zernio-comments`. Verifica la firma `X-Zernio-Signature` (HMAC-SHA256 del cuerpo crudo). Solo procesa el evento `comment.received` de Instagram y TikTok.
2. `cta_comment_ingest` (Supabase) busca una palabra CTA completa en el comentario (sin importar mayúsculas ni tildes). La lista sale de `video_briefs.cta_keyword`, así que se actualiza sola al crear briefs.
3. Reglas: no responde comentarios propios, respuestas a otros comentarios, comentarios de más de 24 h, textos parecidos a nuestra respuesta, ni a la misma persona dos veces en la misma publicación en 24 h; no repite el mismo comentario ni el mismo evento. Topes: 30 por hora y 200 por día.
4. Responde con una de 3 variantes cortas de "Escríbeme al DM y te cuento más" y registra el resultado en `cta_comment_events` (replied, skipped con motivo, failed con error).

## Activar
1. En Zernio, crear un webhook con la URL de arriba y el evento `comment.received`; copiar su secreto.
2. Pegar el secreto en el nodo **Configuración** del flujo.
3. Activar el flujo. Revisar la primera ejecución real (ver "Por verificar").

## Por verificar con el primer comentario real
La documentación pública de Zernio confirma el evento `comment.received`, la firma y que Instagram y TikTok permiten responder comentarios, pero no publica el JSON del evento ni la ruta exacta de respuesta. El flujo lee varios nombres posibles de campos y, si no encuentra los ids, ignora el evento y deja en la ejecución las claves recibidas. La respuesta usa `POST /v1/inbox/comments/{postId}` con `accountId`, `commentId` y `message`; si falla, queda `failed` con el error en `cta_comment_events.reply_error`.

## Límites de las redes
- Instagram: se puede responder; no se pueden crear comentarios nuevos en publicaciones ajenas.
- TikTok: solo cuentas conectadas con TikTok for Business (las conectadas con la app de desarrollador devuelven `PLATFORM_LIMITATION`). El evento de TikTok trae solo el id del autor.

## Contar comentarios CTA
```sql
select keyword, status, count(*) from public.cta_comment_events
where created_at > now() - interval '7 days' group by 1, 2 order by 3 desc;
```

## Pendientes (revisión del 2026-12-10)
- **La promesa del video no se cumple sola.** Los videos dicen "Comenta PALABRA y te paso la checklist", pero este flujo responde en público "Escríbeme al DM" y el agente de DM no conoce la checklist ni las palabras. Hoy la persona tiene que escribir por DM y alguien del equipo mandarle la checklist a mano.
- **Propuesta (sin hacer, requiere aprobación):** usar la respuesta privada de Instagram (Meta permite **un** DM a quien comentó, dentro de 7 días; [documentación](https://developers.facebook.com/docs/instagram-platform/private-replies/)) para mandar de una vez el enlace `https://noveka-ai.vercel.app/recursos/whatsapp-que-vende` y una sola pregunta ("¿qué tipo de negocio tienes?"). Si contesta, sigue el agente de DM. Falta confirmar si Zernio expone la respuesta privada.
- Mientras tanto, las skills de guion y marketing piden un CTA honesto: "…y te la paso por DM" o "…y te escribimos por DM", no "te llega sola".
