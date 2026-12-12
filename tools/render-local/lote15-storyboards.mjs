// Arma los 15 storyboards del lote desde docs/explorar-historias-2.5d/lote-15/lote15.mjs y la voz real.
// Cámara: presets por zona y movimiento (calibrados en la demo de la panadería), con variación por semilla.
// Regla de esta herramienta: cuando la frase habla de un objeto (celular o nota), el plano TERMINA en ese
// objeto, legible (dicho = visto). Personajes ficticios; textos de chats y notas de ejemplo.
import fs from "node:fs";
import path from "node:path";

const r2 = (x) => Math.round(x * 100) / 100;
const V = (a) => a.map(r2);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ───── textos de ejemplo por video (chats, notas, objetos) ─────
// b = índice de beat (1..10). nota: {estilo, lineas, falla: "cae"|"borra"|undefined, pos?}
export const EXTRA = {
  "jugos-marleny": {
    chats: { 2: { titulo: "Paseo Jamundí", burbujas: [{ t: "Hola Marleny, buenas" }, { t: "30 salpicones para el paseo, sin azúcar" }, { t: "Pasamos a las 3 p. m." }] } },
    notas: { 3: { estilo: "vaso", lineas: ["30 salpi", "sin azúc", "3 pm"], falla: "cae" } },
    objetos: { 4: [{ clase: "caneca", pos: [-0.7, 0, -2.5] }], 9: [{ clase: "vasos", pos: [2.1, 0.585, -0.6] }], 10: [{ clase: "vasos", pos: [2.1, 0.585, -0.6] }] },
  },
  "tamales-rubiela": {
    chats: { 2: { titulo: "Pedidos del 31", burbujas: [{ t: "Doña Rubiela, 10 tamales para el 31" }, { t: "Y 20 más para mi cuñada" }, { t: "Listo, mija", mia: true }] } },
    notas: { 3: { estilo: "cuaderno", lineas: ["Familia Peña 20", "Familia Gómez 20", "31 dic, 7 a. m."], falla: "borra" }, 5: { estilo: "cuaderno", lineas: ["Familia Peña 20", "Familia Gómez 20", "31 dic, 7 a. m."], falla: "borra" } },
    objetos: { 9: [{ clase: "tamales", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "tamales", pos: [-0.3, 0.79, -0.6] }] },
  },
  "discos-arley": {
    chats: { 3: { titulo: "Coleccionista", burbujas: [{ t: "¿Tiene el LP del 75?" }, { t: "¿Don Arley?" }, { t: "¿Sí lo tiene o no?" }] }, 5: { titulo: "Coleccionista", burbujas: [{ t: "¿Sí lo tiene o no?" }, { t: "Ya lo conseguí en otra parte. Gracias." }] } },
    objetos: { 4: [{ clase: "disco", pos: [0.9, 1.98, -3.2] }], 9: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "APARTADO" }], 10: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "APARTADO" }] },
  },
  "relojeria-efrain": {
    chats: { 2: { titulo: "Clientes", burbujas: [{ t: "¿Ya está mi reloj?" }, { t: "Don Efraín, ¿ya está mi reloj?" }, { t: "¿Para cuándo el mío?" }] } },
    notas: { 3: { estilo: "ficha", lineas: ["Sr. Ruiz", "Orient", "pila"], tam: 0.2, falla: "cae", pos: [-2.2, 1.0, -2.3] } },
    objetos: { 9: [{ clase: "reloj", pos: [-0.25, 0.86, -0.6] }], 10: [{ clase: "reloj", pos: [-0.25, 0.86, -0.6] }] },
  },
  "pescaderia-yesid": {
    chats: { 2: { titulo: "Pedidos del 31", burbujas: [{ t: "Audio 0:42" }, { t: "Audio 0:37" }, { t: "Audio 1:05" }] }, 5: { titulo: "Vecina Rosa", burbujas: [{ t: "Don Yesid, buenas noches" }, { t: "¿Y mi pargo?" }] } },
    notas: { 3: { estilo: "pizarra", lineas: ["Pargo 2 kg Rosa", "Pargo 3 kg Mery", "Pargo 1 kg Luis", "Pargo 2 kg Nidia"], falla: "borra", pos: [-1.45, 1.55, -3.28], tam: 0.85 } },
    objetos: { 9: [{ clase: "pescado", pos: [-0.3, 0.8, -0.6] }], 10: [{ clase: "pescado", pos: [-0.3, 0.8, -0.6] }] },
  },
  "estampados-kevin": {
    chats: { 2: { titulo: "Familia Ospina", burbujas: [{ t: "Audio 2:14" }, { t: "Audio 1:48" }, { t: "Son 12 camisetas" }] } },
    notas: { 3: { estilo: "papel", lineas: ["Abuela: Rosalva", "Tío: Jhon", "Mamá: Luz"] } },
    objetos: { 4: [{ clase: "camiseta", pos: [-2.2, 1.0, -2.3], texto: "ROSALVA" }], 5: [{ clase: "camiseta", pos: [-0.4, 0.8, -0.6], texto: "ROSALVA" }], 9: [{ clase: "camiseta", pos: [-0.3, 0.8, -0.6], texto: "ROSALBA" }], 10: [{ clase: "camiseta", pos: [-0.3, 0.8, -0.6], texto: "ROSALBA" }] },
  },
  "quesos-nubia": {
    chats: { 2: { titulo: "Domicilios", burbujas: [{ t: "Doña Nubia, 1 libra de queso para buñuelos" }, { t: "Para la carrera 8" }, { t: "Y media de cuajada a la 10" }] }, 6: { titulo: "Vecina", burbujas: [{ t: "¡Me llegó cuajada!" }, { t: "Yo pedí queso para los buñuelos" }] } },
    objetos: { 3: [{ clase: "bolsa", pos: [-1.55, 0.79, -0.55], texto: "CRA 8 QUESO" }, { clase: "bolsa", pos: [-1.2, 0.79, -0.55], texto: "CRA 10 CUAJADA" }], 4: [{ clase: "bolsa", pos: [-1.55, 0.79, -0.55], posHasta: [-1.2, 0.79, -0.5], texto: "CRA 8 QUESO" }, { clase: "bolsa", pos: [-1.2, 0.79, -0.55], posHasta: [-1.55, 0.79, -0.5], texto: "CRA 10 CUAJADA" }], 9: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "CRA 8 QUESO" }], 10: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "CRA 8 QUESO" }] },
  },
  "lechona-gladys": {
    chats: { 2: { titulo: "Año Nuevo", burbujas: [{ t: "Doña Gladys, ¿me aparta una lechona?" }, { t: "Una para el 31" }, { t: "¿Tiene para el sábado?" }] }, 3: { titulo: "Cliente", burbujas: [{ t: "Me guarda una para el sábado" }, { t: "Listo, mi amor", mia: true }] } },
    objetos: { 4: [{ clase: "lechona", pos: [-2.2, 1.0, -2.3] }], 5: [{ clase: "lechona", pos: [2.1, 0.585, -0.6] }], 6: [{ clase: "lechona", pos: [2.1, 0.585, -0.6] }], 9: [{ clase: "lechona", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "lechona", pos: [-0.3, 0.79, -0.6] }] },
  },
  "telas-luzdary": {
    chats: { 2: { titulo: "Modista Claudia", burbujas: [{ t: "Apárteme 5 metros del satín rojo" }, { t: "Paso en la tarde" }, { t: "Listo", mia: true }] } },
    objetos: { 4: [{ clase: "rollo", pos: [0.9, 1.5, -3.15], posHasta: [0.4, 1.1, -1.0], color: "#D62839" }], 9: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "CLAUDIA" }], 10: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "CLAUDIA" }] },
  },
  "marcos-wilmer": {
    chats: { 2: { titulo: "Marcos diciembre", burbujas: [{ t: "Foto del abuelo, 50 x 70" }, { t: "Para mañana, porfa" }] } },
    notas: { 3: { estilo: "carton", lineas: ["foto abuelo", "30 x 70"] } },
    objetos: { 4: [{ clase: "marco", pos: [-2.2, 1.0, -2.3] }], 5: [{ clase: "marco", pos: [-1.5, 0.8, -0.55] }, { clase: "foto", pos: [-1.05, 0.79, -0.55] }], 9: [{ clase: "marco", pos: [-0.3, 0.8, -0.6] }], 10: [{ clase: "marco", pos: [-0.3, 0.8, -0.6] }] },
  },
  "cafe-andres": {
    chats: { 2: { titulo: "Chats (48)", burbujas: [{ t: "¿Hay café molido?" }, { t: "Audio 0:12" }, { t: "¿Me manda precios?" }] }, 3: { titulo: "Empresa Andina", burbujas: [{ t: "Buenos días. Queremos 120 bolsas de café para regalar a fin de año" }] }, 5: { titulo: "Empresa Andina", burbujas: [{ t: "Queremos 120 bolsas de café para regalar" }, { t: "Ya compramos con otro proveedor. Gracias." }] } },
    objetos: { 9: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "LA CUMBRE" }], 10: [{ clase: "bolsa", pos: [-0.2, 0.79, -0.6], texto: "LA CUMBRE" }] },
  },
  "chocolates-valentina": {
    chats: { 2: { titulo: "Empresa", burbujas: [{ t: "Valentina, 20 cajas para el 30" }, { t: "Recogemos a las 10 a. m." }] }, 3: { titulo: "Empresa", burbujas: [{ t: "Recogemos a las 10 a. m." }, { t: "Cambio: pasamos a las 5 p. m." }] } },
    objetos: { 4: [{ clase: "cajas", pos: [2.1, 0.585, -0.6] }], 5: [{ clase: "cajas", pos: [2.1, 0.585, -0.6] }], 9: [{ clase: "cajas", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "cajas", pos: [-0.3, 0.79, -0.6] }] },
  },
  "panalera-leidy": {
    chats: { 2: { titulo: "Baby shower", burbujas: [{ t: "Audio 1:32" }, { t: "Es la lista del baby shower" }] } },
    manos: { 3: true },
    objetos: { 1: [{ clase: "coche", pos: [1.3, 0, -1.6], rot: 0.4 }], 4: [{ clase: "coche", pos: [2.6, 0, -2.6], rot: -0.5 }], 9: [{ clase: "canasta", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "canasta", pos: [-0.3, 0.79, -0.6] }] },
  },
  "arepas-amparo": {
    chats: { 2: { titulo: "Paseo de olla", burbujas: [{ t: "Audio 3:47" }] }, 5: { titulo: "Paseo de olla", burbujas: [{ t: "Doña Amparo, ¿mañana sábado a las 6 sí están?" }] } },
    objetos: { 4: [{ clase: "arepas", pos: [-1.3, 0.79, -0.6] }], 6: [{ clase: "arepas", pos: [-1.3, 0.79, -0.6] }], 9: [{ clase: "arepas", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "arepas", pos: [-0.3, 0.79, -0.6] }] },
  },
  "vivero-hernando": {
    chats: { 2: { titulo: "Clientes vivero", burbujas: [{ t: "¿Cada cuánto riego el anturio?" }, { t: "¿El helecho va al sol?" }, { t: "¿Qué abono le echo?" }] }, 4: { titulo: "Clienta", burbujas: [{ t: "Don Hernando, ¿cada cuánto riego el anturio?" }, { t: "¿Sigue ahí?" }] } },
    objetos: { 5: [{ clase: "mata", pos: [-0.9, 0.79, -0.6], texto: "marchita" }], 6: [{ clase: "mata", pos: [-0.9, 0.79, -0.6], texto: "marchita" }], 9: [{ clase: "mata", pos: [-0.3, 0.79, -0.6] }], 10: [{ clase: "mata", pos: [-0.3, 0.79, -0.6] }] },
  },
};

// ───── posiciones de personajes por zona ─────
const PX = -1.25; // protagonista detrás del mostrador
const POS = {
  mostrador: { p: [PX, 0, -1.4], r: 0.15 },
  equipo: { p: [-1.45, 0, -1.95], r: -0.8 },
  vitrina: { p: [2.0, 0, -1.35], r: 0.15 },
  estanteria: { p: [0.35, 0, -2.6], r: 0.25 },
  trastienda: { p: [2.7, 0, -2.75], r: -0.35 },
  calle: { p: [-0.3, 0, -1.4], r: 0.3 },
  entrada: { p: [-0.3, 0, -1.4], r: 0.3 },
};
const CHAT_POS = [PX + 0.3, 0.87, -0.5];
const NOTA_POS = [PX + 0.05, 0.792, -0.55];

// ───── cámara por zona y movimiento ─────
function camara(z, mov, ctx) {
  const { j, objetivo, i, cerca, cuarta } = ctx; // j: variación (-1..1), objetivo: objeto a leer
  const dx = j * 0.25;
  const S = POS[z]?.p ?? POS.mostrador.p;
  if (cuarta) return { mov, curva: "suave", desde: { pos: V([0.6 + dx * 0.4, 1.2, 1.32]), mira: [0.1, 1.18, -1.3], fov: 46 }, hasta: { pos: V([0.45 + dx * 0.3, 1.3, 0.95]), mira: [0.1, 1.22, -1.3], fov: 42 }, foco: [0.1, 1.2, -1.3] };
  const cab = [S[0], 1.18, S[2]];
  let c;
  const close = (O, vertical) => vertical
    ? { pos: V([O[0] + 0.2, O[1] - 0.05, O[2] + 1.9]), mira: V(O), fov: 38 }
    : objetivo?.chat ? { pos: V([O[0] + 0.1, O[1] + 0.2, O[2] + 0.42]), mira: V(O), fov: 30 }
    : objetivo?.lejos ? { pos: V([O[0] + 0.45, O[1] + 0.85, O[2] + 1.25]), mira: V(O), fov: 42 }
    : objetivo?.alto ? { pos: V([O[0] + 0.04, O[1] + 0.12, O[2] + 0.5]), mira: V([O[0], O[1] + objetivo.alto / 2, O[2]]), fov: 32 }
    : objetivo?.mano ? { pos: V([O[0] + 0.12, O[1] + 0.3, O[2] + 0.8]), mira: V(O), fov: 34 }
    : (() => { const d = Math.max(0.62, ((objetivo?.tam ?? 0.3) * 1.2 * 16 / 9) / (2 * Math.tan((34 * Math.PI) / 360))); return { pos: V([O[0] + 0.05, O[1] + d * 0.6, O[2] + d * 0.8]), mira: V([O[0], O[1] - 0.01, O[2]]), fov: 34 }; })();
  if (z === "calle" && mov === "dolly-entrada") c = { mov, curva: "entra-sale", desde: { pos: V([0.4 + dx, 1.7, 12.8]), mira: [0.1, 2.3, 4], fov: 50 }, hasta: { pos: V([dx * 0.5, 1.5, 5.6]), mira: [-0.2, 1.18, -1.0], fov: 46 }, foco: [0, 2.0, 4], focoHasta: V(cab), focoEn: [0.45, 0.9] };
  else if (z === "calle" && mov === "dolly-zoom") c = { mov, curva: "entra-sale", desde: { pos: V([1.6 + dx, 1.25, 6.6]), mira: [0.1, 1.18, -1.3], fov: 16 }, hasta: { pos: V([1.6 + dx, 1.25, 6.6]), mira: [0.1, 1.18, -1.3], fov: 46 }, dollyZoom: { sujeto: [0.1, 1.18, -1.3], en: [0, 0.92] }, foco: [0.1, 1.23, -1.3], desenfoque: 2.4 };
  else if (z === "calle" && mov === "pull-out") c = { mov, curva: "entra-sale", desde: { pos: V([1.1 + dx, 1.4, 7.0]), mira: [1.0, 1.2, 4.8], fov: 40 }, hasta: { pos: V([0.8 + dx, 1.8, 10.5]), mira: [0.3, 1.4, 4.2], fov: 48 }, foco: [0.9, 1.2, 4.9] };
  else if (z === "calle" && mov === "grua") c = { mov, curva: "entra-sale", desde: { pos: V([0.8 + dx, 3.6, 9.5]), mira: [0, 1.3, 4], fov: 48 }, hasta: { pos: V([0.6 + dx, 1.5, 7.8]), mira: [0.2, 1.2, 4.6], fov: 42 }, foco: [0.6, 1.2, 5.2] };
  else if (z === "entrada" && mov === "dolly-entrada") c = { mov, curva: "entra-sale", desde: { pos: V([1.7 + dx, 1.45, 8.2]), mira: [0.6, 1.25, 4.6], fov: 42 }, hasta: { pos: V([1.0 + dx, 1.4, 6.5]), mira: [0.3, 1.2, 4.3], fov: 40 }, foco: [0.6, 1.2, 4.7] };
  else if (z === "mostrador" && mov === "truck") c = { mov, curva: "entra-sale", desde: { pos: V([S[0] + 1.6, 1.5, 1.7]), mira: V([S[0] + 1.1, 1.18, S[2]]), fov: 46 }, hasta: { pos: V([S[0] - 0.05 + dx * 0.3, 1.5, 1.5]), mira: V([S[0], 1.18, S[2]]), fov: 42 }, foco: V([S[0] + 1.0, 1.23, S[2]]), focoHasta: V([S[0], 1.23, S[2]]), focoEn: [0.2, 0.8] };
  else if (z === "mostrador" && mov === "detalle") c = { mov, curva: "suave", enMano: 0.35, desde: { pos: V([S[0] + 0.5, 1.5, 1.4]), mira: V([S[0] + 0.1, 1.0, -0.8]), fov: 42 }, hasta: { pos: V([S[0] - 0.02, 1.08, 0.12]), mira: V([S[0], 0.79, -0.55]), fov: 36 }, foco: V([S[0], 0.8, -0.55]), desenfoque: 3 };
  else if (z === "mostrador" && mov === "push-in") c = { mov, curva: "entra-sale", desde: { pos: V([S[0] + 0.4 + dx, 1.55, 1.6]), mira: V([S[0] - 0.1, 1.08, -1.2]), fov: 44 }, hasta: { pos: V([S[0] + 0.1 + dx * 0.5, 1.4, 0.75]), mira: V([S[0] + 0.02, 0.98, -1.0]), fov: 38 }, foco: V([S[0], 1.18, S[2]]) };
  else if (z === "mostrador" && mov === "pull-out") c = { mov, curva: "entra-sale", desde: { pos: V([S[0] + 0.1, 1.35, 0.6]), mira: V([S[0], 1.05, -1.1]), fov: 36 }, hasta: { pos: V([S[0] + 0.9 + dx, 1.65, 2.4]), mira: V([S[0] + 0.3, 1.05, -1.1]), fov: 46 }, foco: V([S[0], 1.18, S[2]]) };
  else if (z === "mostrador" && mov === "grua") c = { mov, curva: "entra-sale", desde: { pos: V([S[0] + 0.3 + dx, 3.15, 1.2]), mira: V([S[0], 0.9, -0.9]), fov: 52 }, hasta: { pos: V([S[0] + 0.5 + dx, 1.55, 1.6]), mira: V([S[0], 1.08, -1.2]), fov: 44 }, foco: V([S[0], 1.13, -1.3]) };
  else if (z === "mostrador" && mov === "rack-focus") c = { mov, curva: "entra-sale", desde: { pos: V([S[0] + 2.85, 1.3, 0.75]), mira: V([S[0] + 1.25, 1.02, -1.2]), fov: 30 }, hasta: { pos: V([S[0] + 4.1, 1.5, 2.4]), mira: V([S[0] + 0.8, 1.15, -1.4]), fov: 42 }, foco: V([S[0] + 1.25, 1.02, -1.2]), focoHasta: V([S[0], 1.23, -1.6]), focoEn: [0.35, 0.6], desenfoque: 3.5 };
  else if (mov === "orbita") {
    const centro = z === "equipo" ? [-1.75, 1.15, -2.0] : z === "estanteria" ? [S[0], 1.15, S[2]] : z === "vitrina" ? [S[0], 1.15, S[2]] : [S[0], 1.15, -1.6];
    const [a, b] = z === "equipo" ? [8, 58] : [-28, 26];
    const inv = j > 0.2;
    c = { mov, curva: "entra-sale", desde: { pos: [0, 0, 0], mira: V([centro[0], 1.08, centro[2]]), fov: 40 }, hasta: { pos: [0, 0, 0], mira: V([centro[0], 1.08, centro[2]]), fov: 38 }, orbita: { centro: V(centro), radio: 2.8, alto: 1.32, angDesde: inv ? b : a, angHasta: inv ? a : b }, foco: V([centro[0], 1.18, centro[2]]) };
  }
  else if (z === "equipo" && mov === "push-in") c = { mov, curva: "suave", enMano: 0.8, desde: { pos: V([0.15 + dx, 1.55, -0.2]), mira: [-2.3, 1, -2.15], fov: 50 }, hasta: { pos: V([-0.3 + dx, 1.45, -0.5]), mira: [-2.3, 1, -2.1], fov: 46 }, foco: [-2.0, 1.1, -2.05] };
  else if (z === "equipo" && mov === "detalle") c = { mov, curva: "suave", enMano: 0.3, desde: { pos: V([-0.7 + dx, 1.55, -0.5]), mira: [-2.4, 1.0, -2.5], fov: 44 }, hasta: { pos: V([-1.5, 1.3, -1.25]), mira: [-2.45, 0.98, -2.55], fov: 34 }, foco: [-2.4, 1.0, -2.5], desenfoque: 2.6 };
  else if (z === "equipo" && mov === "truck") c = { mov, curva: "entra-sale", desde: { pos: V([0.6 + dx, 1.5, 0.6]), mira: [-1.4, 1.1, -2.0], fov: 46 }, hasta: { pos: V([-0.15, 1.55, 0.15]), mira: [-2.2, 1.05, -2.3], fov: 44 }, foco: [-1.6, 1.15, -2.0] };
  else if (z === "equipo" && mov === "dolly-entrada") c = { mov, curva: "entra-sale", desde: { pos: V([0.7 + dx, 1.65, 1.8]), mira: [-1.8, 1.1, -2.0], fov: 48 }, hasta: { pos: V([-0.45, 1.45, -0.4]), mira: [-2.2, 1.05, -2.2], fov: 42 }, foco: [-1.6, 1.15, -2.0] };
  else if (z === "equipo" && mov === "grua") c = { mov, curva: "entra-sale", desde: { pos: V([-0.9 + dx, 3.0, -0.2]), mira: [-2.3, 0.9, -2.3], fov: 50 }, hasta: { pos: V([-0.55 + dx, 1.5, -0.45]), mira: [-2.3, 1.05, -2.2], fov: 44 }, foco: [-1.6, 1.15, -2.0] };
  else if (z === "estanteria" && mov === "grua") c = { mov, curva: "entra-sale", desde: { pos: V([0.7 + dx, 3.0, 0.6]), mira: [0.55, 1.2, -3.0], fov: 50 }, hasta: { pos: V([0.85 + dx, 1.55, 0.3]), mira: [0.5, 1.4, -3.2], fov: 44 }, foco: V([S[0], 1.3, S[2]]) };
  else if (z === "estanteria" && mov === "push-in") c = { mov, curva: "entra-sale", desde: { pos: V([1.0 + dx, 1.5, 0.4]), mira: [0.5, 1.35, -3.1], fov: 46 }, hasta: { pos: V([0.75 + dx, 1.45, -0.95]), mira: [0.45, 1.35, -3.1], fov: 40 }, foco: V([S[0], 1.3, S[2]]) };
  else if (z === "estanteria" && mov === "pull-out") c = { mov, curva: "entra-sale", desde: { pos: V([0.75 + dx, 1.45, -0.95]), mira: [0.45, 1.35, -3.1], fov: 38 }, hasta: { pos: V([1.1 + dx, 1.6, 0.9]), mira: [0.5, 1.3, -3.1], fov: 48 }, foco: V([S[0], 1.3, S[2]]) };
  else if (z === "estanteria" && mov === "detalle") c = { mov, curva: "suave", enMano: 0.3, desde: { pos: V([1.3 + dx, 1.6, -0.4]), mira: [0.9, 1.4, -3.3], fov: 42 }, hasta: { pos: V([1.0, 1.45, -2.0]), mira: [0.9, 1.4, -3.35], fov: 34 }, foco: [0.9, 1.4, -3.3], desenfoque: 2.6 };
  else if (z === "vitrina" && mov === "grua") c = { mov, curva: "entra-sale", desde: { pos: V([2.0 + dx, 3.0, 1.6]), mira: [2.1, 0.8, -0.8], fov: 50 }, hasta: { pos: V([2.3 + dx, 1.4, 1.5]), mira: [2.0, 1.0, -1.0], fov: 44 }, foco: [2.0, 1.0, -1.0] };
  else if (z === "vitrina" && mov === "push-in") c = { mov, curva: "entra-sale", desde: { pos: V([2.6 + dx, 1.4, 1.8]), mira: [2.0, 0.9, -0.8], fov: 44 }, hasta: { pos: V([2.2 + dx, 1.15, 0.55]), mira: [2.05, 0.75, -0.65], fov: 38 }, foco: [2.05, 0.75, -0.65] };
  else if (z === "vitrina" && mov === "pull-out") c = { mov, curva: "entra-sale", desde: { pos: V([2.2 + dx, 1.15, 0.55]), mira: [2.05, 0.75, -0.65], fov: 38 }, hasta: { pos: V([2.7 + dx, 1.55, 2.2]), mira: [1.6, 0.95, -0.9], fov: 48 }, foco: [2.05, 0.8, -0.65] };
  else if (z === "trastienda" && mov === "push-in") c = { mov, curva: "entra-sale", desde: { pos: V([1.2 + dx, 1.5, -0.6]), mira: [2.9, 1.1, -3.1], fov: 46 }, hasta: { pos: V([1.8 + dx, 1.4, -1.5]), mira: [2.8, 1.05, -3.0], fov: 40 }, foco: [2.7, 1.15, -2.75] };
  else throw new Error(`sin preset de cámara para ${z}/${mov} (beat ${i + 1})`);
  // dicho = visto: si la frase nombra un objeto, el plano termina en él (no en órbita ni dolly zoom)
  if (objetivo && !["orbita", "dolly-zoom"].includes(mov) && cerca !== false) {
    const h = close(objetivo.pos, objetivo.vertical);
    const dist = Math.hypot(...c.desde.pos.map((x, q) => x - h.pos[q]));
    c.hasta = h; c.foco = V(objetivo.pos); c.curva = dist < 1.5 ? "suave" : "entra-sale"; delete c.focoHasta; delete c.focoEn; c.desenfoque = 3;
  }
  return c;
}

const PRE_GIRO = { sat: -0.05, calidez: 0, brillo: 0, contraste: 0.05 };
function grado(i, fase, tot) { const g = grado0(i, fase, tot); return Object.fromEntries(Object.entries(g).map(([k, x]) => [k, r2(x)])); }
function grado0(i, fase, tot) {
  if (fase === "inicio") return i === 0 ? { sat: 0.05, calidez: 0.15, brillo: 0, contraste: 0.05 } : { sat: -0.05 - i * 0.03, calidez: -0.05 * i, brillo: 0, contraste: 0.06 };
  if (fase === "falla") return { sat: -0.32, calidez: -0.5, brillo: -0.02, contraste: 0.12 };
  if (fase === "baja") return { sat: -0.4, calidez: -0.65, brillo: -0.03, contraste: 0.09 };
  if (fase === "giro") return { sat: -0.15, calidez: -0.12, brillo: 0, contraste: 0.05 };
  return { sat: 0.05 + 0.05 * (i - 7), calidez: 0.25 + 0.15 * (i - 7), brillo: 0.01 + 0.01 * (i - 7), contraste: 0.05 };
}
void PRE_GIRO;

const ultimaPalabra = (f) => f.replace(/[.,:;¿?¡!]/g, " ").trim().split(/\s+/).filter((w) => w.length > 2).pop();
const palabraMedia = (f) => { const ws = f.replace(/[.,:;¿?¡!]/g, " ").trim().split(/\s+/).filter((w) => w.length > 3); return ws[Math.floor(ws.length / 2)]; };

const DESC_TR = {
  puerta: "La cámara cruza la puerta sin corte: de la calle al local.",
  continua: "Corte limpio por continuidad de acción: la mirada y el movimiento siguen.",
  barrido: "Barrido lateral motivado por el gesto de la protagonista.",
  match: "Corte por coincidencia de forma o de gesto entre los dos planos.",
  humo: "El vapor (o el agua) llena el cuadro y lo cruza hacia el siguiente plano.",
};

export function armarStoryboard(v, voz, { musica }) {
  const ex = EXTRA[v.id] ?? {};
  const R = rng(v.semilla);
  const iFalla = v.beats.findIndex((b) => b.falla);
  const iGiro = v.beats.findIndex((b) => b.giro);
  const durVoz = voz.words[voz.words.length - 1].end;
  const entrada = 0.5;
  const cola = Math.max(1.6, r2(35.4 - (durVoz + entrada)));
  const prota = v.prota, ayu = v.ayudante;
  let falla = 0;
  const beats = v.beats.map((b, k) => {
    const i = k + 1;
    const j = R() * 2 - 1;
    const fase = k < iFalla ? "inicio" : k === iFalla ? "falla" : k < iGiro ? "baja" : k === iGiro ? "giro" : "despues";
    const chat = ex.chats?.[i];
    const nota = ex.notas?.[i];
    const props = [];
    const base0 = POS[b.z] ?? POS.mostrador;
    let objetivo = null;
    if (chat) {
      props.push({ tipo: "chat", pos: CHAT_POS, rot: [-0.32, -0.22, 0], titulo: chat.titulo, burbujas: chat.burbujas });
      objetivo = { pos: [CHAT_POS[0], CHAT_POS[1] + 0.02, CHAT_POS[2]], chat: true };
    }
    if (nota) {
      const pos = nota.pos ?? NOTA_POS;
      const vertical = nota.estilo === "pizarra" || nota.estilo === "calendario";
      props.push({ tipo: "nota", pos, rot: vertical ? 0 : nota.estilo === "vaso" ? -1.0 : 0.2, estilo: nota.estilo, lineas: nota.lineas, tam: nota.tam ?? (vertical ? 0.85 : 0.3), borrable: nota.falla === "borra", vertical });
      if (!chat) objetivo = { pos, vertical, tam: nota.tam ?? 0.3, ...(nota.estilo === "vaso" ? { alto: 0.14 } : {}) };
    }
    // la nota sigue en escena hasta el giro (y en la falla se cae o se borra)
    if (!nota && k > 0 && k <= iFalla + 1 && k < iGiro) {
      const prev = Object.entries(ex.notas ?? {}).filter(([n]) => +n < i).pop();
      if (prev) {
        const [, pn] = prev; const pos = pn.pos ?? NOTA_POS; const vertical = pn.estilo === "pizarra";
        const cae = pn.falla === "cae" && k === iFalla;
        const destino = pn.estilo === "vaso" ? [-0.7, 0.5, -2.5] : pn.estilo === "ficha" ? [0.9, 0.02, -3.25] : [pos[0] + 0.3, 0.01, pos[2] + 0.2];
        if (!(pn.falla === "cae" && k > iFalla)) props.push({ tipo: "nota", pos, ...(cae ? { posHasta: destino } : {}), rot: vertical ? 0 : pn.estilo === "vaso" ? -1.0 : 0.2, estilo: pn.estilo, lineas: pn.lineas, tam: pn.tam ?? (vertical ? 0.85 : 0.3), borrable: pn.falla === "borra", vertical });
        if (k === iFalla && !objetivo) objetivo = cae ? { pos: destino, lejos: true } : { pos, vertical };
      }
    }
    if (ex.manos?.[i] && !objetivo) objetivo = { pos: [base0.p[0] + 0.05, 0.98, base0.p[2] + 0.25], mano: true };
    for (const o of ex.objetos?.[i] ?? []) props.push({ tipo: "objeto", ...o });
    if (k === iFalla) falla = 1;
    if (k === iGiro + 1) falla = 0;
    // personajes
    const zonaP = b.cuarta || b.final ? null : b.z;
    const base = zonaP ? POS[zonaP] : { p: [0.1, 0, -1.3], r: 0 };
    let pose = b.pose ?? "abajo";
    if (chat && pose === "celular") pose = "abajo"; // el chat se lee en el celular apoyado; ella lo mira
    const pp = { quien: prota, pos: V(base.p), rumbo: r2(base.r + j * 0.15), expr: b.expr ?? "feliz", pose, cambios: [] };
    if (b.c === "truck" && b.z === "mostrador") { pp.pos = V([base.p[0] + 1.0, 0, base.p[2]]); pp.posHasta = V(base.p); pp.caminando = true; pp.rumbo = -0.6; pp.rumboHasta = 0.1; }
    const personajes = [pp];
    const fin = ultimaPalabra(b.f);
    if (k === iFalla) { pp.cambios.push({ palabra: palabraMedia(b.f), expr: "sorpresa" }, { palabra: fin, expr: "estresado", pose: "cabeza" }); }
    if (b.giro) {
      Object.assign(pp, { pos: V([PX - 0.05, 0, -1.6]), rumbo: 0.8, expr: "triste", pose: "hombros" });
      pp.cambios.push({ palabra: "asistente", expr: "duda", pose: "abajo" }, { palabra: fin, expr: "sorpresa" });
      personajes.push({ quien: ayu, pos: V([PX + 1.55, 0, -1.15]), rumbo: -0.7, expr: "orgullo", pose: "mostrar-celular" });
    }
    if (k === iGiro + 1) pp.cambios.push({ palabra: fin, expr: "feliz" });
    if (b.final) {
      pp.cambios.push({ palabra: fin, expr: "orgullo" });
      personajes.push({ quien: "cliente1", pos: [-0.35, 0, 0], rumbo: 1, expr: "feliz", pose: "abajo", cambios: [{ palabra: fin, pose: "celebrar" }] });
      personajes.push({ quien: ayu, pos: [0.4, 0.06, 4.8], rumbo: 0.6, expr: "feliz", pose: "brazos-cruzados" });
    }
    if (b.cuarta) {
      Object.assign(pp, { mirarCamara: true, expr: "feliz", pose: "abajo" });
      pp.cambios.push({ palabra: "Link", pose: "senalar", expr: "orgullo" });
      personajes.push({ quien: "cliente1", pos: [-0.35, 0, 0], rumbo: 1, expr: "feliz", pose: "abajo" });
    }
    if (b.cliente && !b.final) {
      const calle = b.z === "calle" || b.z === "entrada";
      if (b.z === "calle" && (b.c === "grua" || b.c === "pull-out")) personajes.push({ quien: "cliente1", pos: [2.0, 0.06, 5.3], posHasta: [0.5, 0.06, 5.1], rumbo: -1.4, caminando: true, expr: "preocupado", pose: "abajo" });
      else if (calle) personajes.push({ quien: "cliente1", pos: [2.0, 0.06, 5.0], posHasta: [0.35, 0.03, 4.3], rumbo: -1.4, caminando: true, expr: fase === "baja" || fase === "falla" ? "preocupado" : "feliz", pose: "abajo" });
      else personajes.push({ quien: "cliente1", pos: [-0.35, 0, 0], rumbo: 1, expr: "preocupado", pose: "abajo" });
    }
    if (!pp.cambios.length) delete pp.cambios;
    const cam = camara(b.z, b.c, { j, objetivo, i: k, cuarta: !!b.cuarta });
    if (b.enMano) cam.enMano = b.enMano;
    const sub = cam.hasta.pos[1] < 1.2 || objetivo ? "arriba" : (k === 0 || b.cuarta ? "abajo" : "arriba");
    const set = { vitrinaLlena: fase === "despues" ? 1 : fase === "inicio" ? 0.7 : 0.3, falla, ...(k === iFalla ? { fallaDesde: palabraMedia(b.f) } : {}), props };
    const zonasExtra = [...(b.extra ?? [])];
    if (objetivo && b.z !== "mostrador" && Math.abs(objetivo.pos[2] + 0.55) < 0.2) zonasExtra.push("mostrador");
    return {
      id: `b${i}`, frase: b.f, zona: b.z, ...(zonasExtra.length ? { zonasExtra: [...new Set(zonasExtra)] } : {}),
      que: queSeVe(v, b, chat, nota, objetivo), porque: porQue(b, chat, nota), hora: b.h,
      luz: luzDe(b.h, fase), camara: cam, personajes, set, grado: grado(k, fase, v.beats.length),
      transicion: { tipo: b.tr, desc: DESC_TR[b.tr] ?? b.tr }, subtitulo: sub,
    };
  });
  // continuidad: tras "puerta" la cámara sigue sin corte desde donde quedó
  beats.forEach((b, k) => {
    if (k === 0) return;
    const prev = beats[k - 1];
    if (prev.transicion.tipo === "puerta" && !b.camara.orbita && !b.camara.dollyZoom) b.camara.desde = { ...prev.camara.hasta };
  });
  return {
    id: v.id, nicho: v.nicho, titulo: v.titulo, negocio: v.negocio, semilla: v.semilla, receta: v.receta, kit: v.kit,
    palabrasPorSegundo: 2.5, pausaFrase: 0.25, entrada, cola,
    reparto: v.reparto,
    voz: { archivo: `voces/${v.id}.mp3`, words: voz.words.map((w) => ({ w: w.w, start: w.start, end: w.end, scene: w.scene })) },
    musica,
    beats,
  };
}

function queSeVe(v, b, chat, nota, obj) {
  const quien = v.reparto[v.prota].nombre;
  if (chat) return `${quien} con el celular apoyado en el mostrador; la cámara termina en la pantalla: "${chat.burbujas.map((x) => x.t).join(" / ")}".`;
  if (nota) return `La nota (${nota.estilo}) con "${nota.lineas.join(" / ")}", legible al final del plano.`;
  if (b.giro) return `${v.reparto[v.ayudante].nombre} le muestra el celular a ${quien}; el foco pasa de la pantalla a la cara de ${quien}.`;
  if (b.cuarta) return `${quien} mira a cámara y señala en "Link".`;
  if (b.final) return `Desde la calle: el local lleno de luz, ${quien} entrega el pedido y el cliente celebra.`;
  if (b.falla) return `El error se ve en el set: ${b.f.toLowerCase()}`;
  return `${quien} en ${b.z}; el gesto acompaña la frase.`;
}
function porQue(b, chat, nota) {
  if (chat) return "La frase habla del mensaje: se lee el mensaje.";
  if (nota) return "La frase dice dónde lo apunta: se ve ese papel con lo apuntado.";
  if (b.giro) return "Noveka entra como ayuda de alguien cercano, en dos frases, sin vender.";
  if (b.final) return "El cierre feliz se ve desde afuera, como lo vería un vecino.";
  if (b.cuarta) return "Cuarta pared: el personaje le habla al que mira.";
  return "La zona es la del lugar que nombra la frase; la cámara sigue la emoción.";
}
function luzDe(h, fase) {
  const base = { madrugada: "Madrugada azul afuera, lámparas cálidas adentro", manana: "Primer sol por la fachada", dia: "Día pleno y claro", tarde: "Tarde dorada y baja", noche: "Noche: solo las lámparas del local" }[h];
  return `${base}${fase === "falla" || fase === "baja" ? "; color frío y lavado por el problema" : fase === "despues" ? "; color cálido tras la solución" : ""}.`;
}

export function escribirStoryboards({ VIDEOS, dirVoz, salida, pub, musicaOrigen }) {
  fs.mkdirSync(salida, { recursive: true });
  fs.mkdirSync(path.join(pub, "voces"), { recursive: true });
  fs.mkdirSync(path.join(pub, "musica"), { recursive: true });
  fs.copyFileSync(musicaOrigen, path.join(pub, "musica", "ambiente.wav"));
  const res = [];
  for (const v of VIDEOS) {
    const d = dirVoz(v);
    const voz = JSON.parse(fs.readFileSync(path.join(d, "voz.json"), "utf8"));
    fs.copyFileSync(path.join(d, "voz.mp3"), path.join(pub, "voces", `${v.id}.mp3`));
    const sb = armarStoryboard(v, voz, { musica: { archivo: "musica/ambiente.wav", volumen: 0.12 } });
    const f = path.join(salida, `${String(v.n).padStart(2, "0")}-${v.id}.json`);
    fs.writeFileSync(f, JSON.stringify(sb, null, 2));
    res.push(f);
  }
  return res;
}
