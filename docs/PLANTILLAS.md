# Plantillas web (portal de aliados)

Herramienta en `/aliados/plantillas` para mostrar a prospectos 6 estilos de web distintos y usarlos de base al construir la web de un cliente. Usa la misma sesión de Supabase que el resto de `/aliados`. No usa APIs de pago, claves ni servicios nuevos. Los textos son de ejemplo y están marcados como DEMO / EJEMPLO.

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
| `liquid-glass` | Liquid glass / elegante | Manrope + Cormorant Garamond (cursiva) | Aura Estética (centro de estética) |

Cualquier negocio se puede ver con cualquier estilo (selector "Negocio de ejemplo"). La única plantilla que usa la estética Noveka Liquid Glass es `liquid-glass`; las otras cinco no la usan.

### Liquid glass / elegante (`liquid-glass`)
Mezcla del `oscuro-premium` (serif de alto contraste, acento champaña, sobriedad) con la identidad de Noveka (fondos `#05070B`/`#0B0F17`, aurora zafiro `#1D4ED8`/`#3B82F6`, paneles de vidrio con `backdrop-filter: blur(20px)` y bordes translúcidos de 1 px, curva `cubic-bezier(0.16, 1, 0.3, 1)`).
- Rasgos propios: encabezado flotante tipo píldora, títulos en Manrope con las dos últimas palabras en cursiva serif con degradado de marca, hero con foto dentro de un marco de vidrio y dos fichas flotantes, cinta con los nombres de los servicios, propuesta de valor en bento, servicios y preguntas con columna fija a la izquierda, contacto en un panel de vidrio grande.
- Escritorio a todo el ancho con `--gut` (sin zonas muertas). El bento se acomoda a 2, 3, 4 o 5 puntos sin dejar huecos.
- Fotos reales: `hero.image` va en el marco de vidrio; `gallery` arma un mosaico (la primera foto grande). Sin foto, el hero dibuja anillos de vidrio con las iniciales.
- Color de marca: botones con `--brand`; los textos de acento usan `--accent` (la marca mezclada con blanco) para que una marca oscura también se lea sobre el fondo azul noche.
- Miniaturas de la landing: `public/ejemplos/liquid-glass-desktop.webp` y `-movil.webp` (ver "Ilustraciones y capturas").

## Personalizar: paletas y logo (vista de cliente)
En `/ejemplos/[slug]` y `/demo/[slug]` la barra inferior tiene el botón **Personalizar**, que abre un panel ("Hazla tuya") con:
- **Colores:** 6 paletas curadas por estilo (más "Marca del ejemplo", que deja la marca original del negocio). Están en `src/plantillas/paletas.ts`. Cada una fija `--brand`/`--on-brand` y las variables propias del estilo (fondos, tintas, líneas; en Liquid glass, la aurora `--s1..s3`). Se aplican con un `<style>` de mayor especificidad (`[data-pal] > [class^="tpl-"]`), sin tocar los datos del negocio. Contraste AA (4.5:1) verificado con `node --experimental-strip-types scripts/check-paletas.mjs`; correrlo al agregar o cambiar una paleta.
- **Logo:** botón "Subir mi logo" (PNG, JPG, WEBP o SVG, hasta 3 MB; SVG hasta 200 KB y sin scripts). Todo ocurre en el navegador: la imagen se reduce con canvas y queda como data URL en `sessionStorage` (`noveka:tpl:logo`). No va a Supabase, ni a Storage, ni a ningún servidor; se borra al cerrar la pestaña. Se muestra siempre como `<img>` (un SVG no ejecuta scripts). Reemplaza las iniciales en el encabezado y el pie; casilla opcional "Mostrar también el nombre". En estilos oscuros (y en el pie del editorial) lleva una placa clara para que un logo oscuro o con fondo se lea.
- **Otro estilo:** enlaces a los demás estilos; la paleta (por estilo) y el logo se conservan en la sesión.
Código: `src/components/plantillas/` (`usePersonalizacion.ts`, `Personalizar.tsx`), `src/plantillas/personalizar/logo.ts`, `src/plantillas/comun/LogoImg.tsx`. Para que un estilo nuevo acepte paletas: usar variables CSS (con valor por defecto) para sus fondos y agregarlo a `PALETTES`; para el logo, usar `LogoImg` cuando exista `data.logo.customSrc`.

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

## Tabla de planes (opcional)
`src/plantillas/comun/Planes.tsx` dibuja la tabla si el negocio trae `plans`; si no, no aparece nada. Los 6 negocios de ejemplo la traen con la nota "Planes y precios de ejemplo". Las demos de prospectos (`/demo`) no la traen: no se inventan precios de un negocio real.
- Orden: del plan más completo al más sencillo. El recomendado (`featured`) va en el centro, más grande.
- Precios terminados en 9 y, debajo, el valor por día, semana, persona o sesión. El precio total siempre se ve junto a él.
- La etiqueta es "El que recomendamos". "El más vendido" solo se usa si el cliente tiene ventas que lo respalden.
- No se usan planes "señuelo" (un plan malo puesto para empujar otro).
- Cada estilo le da su aspecto con las variables `--pl-*`.

## Ilustraciones y capturas
- `public/ejemplos/arte/<negocio>.webp`: ilustración 3D propia de cada negocio de ejemplo. Las escenas están en `tools/arte-plantillas/escenas.glsl` y se dibujan con `node tools/arte-plantillas/render.mjs` (local, sin APIs).
- `public/ejemplos/<estilo>-desktop.webp` (1440×900) y `-movil.webp` (520 px de ancho): capturas de la portada. Tras cambiar una plantilla, con el sitio corriendo: `node tools/arte-plantillas/miniaturas.mjs http://localhost:3000`. Ambos scripts necesitan Playwright e ImageMagick.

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
