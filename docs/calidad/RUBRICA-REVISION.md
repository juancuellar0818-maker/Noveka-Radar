# Rúbrica de revisión visual (calidad visual y audio, dic 2026)

La usa cada revisor (modelo Opus, uno por video). Se revisa con **contact sheet** (un cuadro cada 0,5 s, con el tiempo arriba a la izquierda) y **5–6 cuadros clave** a 1080×1920, uno por plano. Nunca el video completo.

Material por video: `tools/render-local/out/calidad/revision/<id>/` (`contact.png`, `clave-<seg>.png`, `cortes.json`) y la carpeta original del render (storyboard, plan, ADN en `metricas.json`).

## Criterios (1 a 5)

| Criterio | 1 | 3 | 5 |
|---|---|---|---|
| Profundidad y capas | Todo en un plano, fondo liso | Fondo + sujeto, algo de sombra | Primer plano, sujeto y fondo separados por paralaje, desenfoque, sombra de contacto |
| Luz y color | Plano, sin dirección de luz | Paleta coherente, luz genérica | Luz con dirección, luz de borde, degradados con grano, contraste guiado al sujeto |
| Calidad del movimiento | Lineal, sin peso, aparece/desaparece | Easing correcto, ritmo regular | Anticipación, peso, follow-through, cámara viva sin marear |
| Tipografía y legibilidad | Texto chico, choca con fondo o zona de botones | Legible, sin jerarquía | Jerarquía clara, contraste AA, palabra clave resaltada, en zona segura |
| Composición y encuadre | Sujeto perdido o cortado, vacíos muertos | Centrado correcto | Retícula clara, aire intencional, guía la mirada |
| Coherencia dicho/visto | Lo que se ve no ilustra lo que se dice | Ilustra a veces | Cada frase tiene su imagen exacta en el momento justo |
| Riqueza de detalle | Formas planas sin textura | Algún detalle | Microdetalle (textura, partículas, reflejos) sin ruido |
| Consistencia de marca | No parece Noveka | Paleta parcial | Liquid Glass coherente o identidad del formato clara y constante |
| Gancho (0–3 s) y cierre | Arranca vacío / cierra sin remate | Gancho correcto | Cuadro 0 con sujeto + movimiento + pregunta; cierre con remate y CTA claro |

## Qué entrega cada revisor

1. Tabla de puntajes con evidencia: cada puntaje cita el cuadro (`clave-12_88` o "contact 8.5 s").
2. Las 5 mejoras de mayor impacto, ordenadas por impacto/esfuerzo (alto/medio/bajo), con costo de render estimado.
3. Qué se queda simple a propósito y por qué.
4. Tabla por plano (Paso 2): plano, decisión (3D / 2D mejorado / dejar igual), técnica, costo de render, prioridad.

## Regla del 3D

El 3D se justifica solo con volumen, rotación, revelación en profundidad, luz que interactúa con el objeto o zoom de escala. Máximo 1 objeto 3D protagonista por plano, y debe ser el tema real del video. Si no, 2D mejorado: paralaje, sombra suave y de contacto, luz de borde, degradado con grano fino, bloom controlado, desenfoque de profundidad, barrido de luz, morphing, deriva de cámara, etiquetas limpias, easing con peso y anticipación, corrección de color.

## Referencias de costo de render (RTX 4060, medido)

| Formato | Render | Segundos de render por segundo de video |
|---|---|---|
| Dato curioso 2D (gatos-vision, 29 s) | 36,6 s | 1,25 |
| Anuncio motion (e1 trasteo, 22 s) | 45,1 s | 2,07 |
| Anuncio Pro 3D three.js (celulares, 27 s) | 32–34 s | 1,27 |
| Historia 2.5D three.js (arepas, 36 s, concurrencia 4) | 67,1 s | 1,87 |

Costo medido de efectos en la historia 2.5D (90 cuadros): completo 0,083 s/cuadro; sin sombras 0,075 (sombras ≈ +11 %); sin posproceso 0,074 (post ≈ +12 %); sin humo +5 %; sin partículas +2,5 %.
Regla práctica: un efecto 2D de CSS/SVG (sombra, degradado, grano, blur moderado) cuesta 1–5 % por plano; un desenfoque grande a pantalla completa o muchas capas con `filter: blur` cuesta 10–25 %; meter three.js en un plano que era 2D cuesta del orden de +0,5 a +1 s de render por segundo de ese plano.
