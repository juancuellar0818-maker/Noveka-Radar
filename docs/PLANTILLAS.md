# Plantillas web (portal de aliados)

Herramienta en `/aliados/plantillas` para mostrar a prospectos 5 estilos de web distintos y usarlos de base al construir la web de un cliente. Usa la misma sesión de Supabase que el resto de `/aliados`. No usa APIs de pago, claves ni servicios nuevos. Los textos son de ejemplo y están marcados como DEMO / EJEMPLO.

## Rutas
- `/aliados/plantillas`: galería con selector de estilo, de negocio de ejemplo y de pantalla (móvil 390, tablet 820, escritorio 1280). La vista previa es un iframe escalado.
- `/aliados/plantillas/[slug]?negocio=<slug-negocio>`: vista previa a pantalla completa. Con `&embed=1` oculta los controles.

## Estilos
| slug | Estilo | Fuentes | Negocio de ejemplo |
|---|---|---|---|
| `minimalista` | Minimalista claro | DM Sans | Sonrisa Clara (odontología) |
| `editorial` | Editorial / revista | Newsreader + Work Sans | Fogón del Peñón (restaurante) |
| `oscuro-premium` | Oscuro premium | Cormorant Garamond + Manrope | Don Ernesto (barbería) |
| `juvenil` | Colorido / juvenil | Bricolage Grotesque + Nunito | Patitas Felices (veterinaria) |
| `organico` | Orgánico / artesanal | Fraunces + Karla | La Espiga (panadería) |

Cualquier negocio se puede ver con cualquier estilo (selector "Negocio de ejemplo"). Ninguna plantilla usa Noveka Liquid Glass; esa identidad es solo de la interfaz del portal.

## Estructura
```
src/plantillas/
  types.ts          contrato BusinessData (contenido) y metadatos de estilo
  registry.tsx      lista STYLES (estilo -> componente)
  fonts.ts          fuentes (next/font, autoalojadas en el build)
  comun/            utilidades: enlace de WhatsApp, variables de marca, animación al entrar, ícono
  estilos/*.tsx     un archivo por estilo: markup + CSS propio (sin textos del negocio)
  negocios/*.ts     un archivo de datos por negocio (sin estilos)
src/components/plantillas/   galería, vista previa, diálogo "Usar como base", guarda de sesión
```
Regla: el estilo nunca trae textos del negocio y el archivo de datos nunca trae estilos.

Cada plantilla incluye: hero, propuesta de valor, servicios, prueba social (etiqueta EJEMPLO), preguntas frecuentes (`<details>`), contacto con botón de WhatsApp (`wa.me`, sin API) y pie de página. Foco visible, objetivos táctiles de 44 px, `prefers-reduced-motion` respetado.

## Clonar para un cliente nuevo
1. Copiar `negocios/sonrisa-clara.ts` a `negocios/<cliente>.ts`.
2. Cambiar `slug`, `name`, `category`, `city`, `brand` (verificar contraste 4.5:1 entre `primary` y `onPrimary`), textos, servicios, FAQ, WhatsApp (solo dígitos con indicativo), dirección y redes. Poner `isDemo: false` solo cuando todo sea real.
3. Testimonios: solo reales y con permiso del cliente (`isExample: false`), o quitarlos.
4. Logo o fotos: optimizados en `public/plantillas/<cliente>/`, y rutas en `logo.src` y `hero.image`.
5. Registrar el negocio en `negocios/index.ts`.
6. Revisar `/aliados/plantillas/<estilo>?negocio=<cliente>` en móvil y escritorio.
7. Para una web independiente: copiar `src/plantillas/` (types, comun, fonts, el estilo elegido y el negocio) a un proyecto Next.js nuevo y renderizar el componente en `app/page.tsx`. El botón "Usar como base" de la galería muestra estos pasos.

## Agregar un estilo nuevo
1. Crear `estilos/MiEstilo.tsx` (componente cliente que recibe `{ data: BusinessData }`, usa `brandVars(data)`, `useReveal`, `whatsappHref(data)` y su propio CSS con prefijo único).
2. Si usa fuentes nuevas, declararlas en `fonts.ts`.
3. Sumarlo a `STYLES` en `registry.tsx` con nombre, resumen, paleta, tono y negocio por defecto. La galería y las rutas lo toman solas.
