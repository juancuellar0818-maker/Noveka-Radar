// Catálogo del Anuncio Pro 3D (fase A): objetos por nicho, paletas, materiales, cámaras,
// transiciones, elementos hero y entradas de texto. JS puro: lo usan la escena (three) y los
// scripts de Node (variación, encuadre, chequeos). Todos los objetos se modelan por procedimiento
// en three.js (objetos.tsx): licencia propia, sin descargas.

/** Objetos modelados. plano: true = objeto plano que se vuelve ilegible de canto (se limita su giro). */
export const OBJETOS = {
  pan: { nombre: "pan" }, croissant: { nombre: "croissant" }, bandeja: { nombre: "bandeja" }, horno: { nombre: "horno" },
  torta: { nombre: "torta" }, cupcake: { nombre: "cupcake" },
  taladro: { nombre: "taladro" }, tornillo: { nombre: "tornillo" }, "caja-herramientas": { nombre: "caja de herramientas" }, "llave-inglesa": { nombre: "llave inglesa" },
  smartphone: { nombre: "smartphone", plano: true }, audifonos: { nombre: "audífonos" }, cargador: { nombre: "cargador" },
  gancho: { nombre: "gancho de ropa" }, camiseta: { nombre: "camiseta doblada" }, etiqueta: { nombre: "etiqueta", plano: true }, tenis: { nombre: "tenis" },
  control: { nombre: "control de videojuego" }, cartucho: { nombre: "cartucho" },
  hamburguesa: { nombre: "hamburguesa" }, papas: { nombre: "papas fritas" }, vaso: { nombre: "vaso con pitillo" }, "perro-caliente": { nombre: "perro caliente" },
  copa: { nombre: "copa" }, plato: { nombre: "plato" }, cubiertos: { nombre: "cubiertos" }, olla: { nombre: "olla" }, taza: { nombre: "taza" },
  frasco: { nombre: "frasco de pastillas" }, capsula: { nombre: "cápsula" }, botella: { nombre: "botella" }, hueso: { nombre: "hueso" }, bulto: { nombre: "bulto" },
  flor: { nombre: "flor" }, anillo: { nombre: "anillo" }, sofa: { nombre: "sofá" }, tijeras: { nombre: "tijeras" }, peine: { nombre: "peine" },
  esmalte: { nombre: "esmalte" }, diente: { nombre: "diente" }, "cepillo-dental": { nombre: "cepillo de dientes" }, gafas: { nombre: "gafas" },
  mancuerna: { nombre: "mancuerna" }, libro: { nombre: "libro" }, lapiz: { nombre: "lápiz" }, casco: { nombre: "casco" }, llanta: { nombre: "llanta" },
  gota: { nombre: "gota" }, llave: { nombre: "llave" }, casa: { nombre: "casa" }, regalo: { nombre: "regalo" }, globo: { nombre: "globo" },
  camara: { nombre: "cámara de fotos" }, vela: { nombre: "vela" }, cama: { nombre: "cama" }, tienda: { nombre: "tiendita" }, sobre: { nombre: "sobre", plano: true },
  // Iconos de interfaz: solo de apoyo, máximo 1 plano por video.
  "ficha-chat": { nombre: "ficha chat", plano: true, interfaz: true }, "ficha-calendario": { nombre: "ficha calendario", plano: true, interfaz: true }, "ficha-campana": { nombre: "ficha campana", plano: true, interfaz: true },
};

/** Paletas, todas con base oscura premium. luz = luz principal, acento = contraluz, texto = color base del texto. */
export const PALETAS = {
  zafiro: { fondo: ["#081633", "#05070B"], luz: "#3B82F6", acento: "#60A5FA", texto: "#EAF2FF", clave: "#93C5FD" },
  ambar: { fondo: ["#2A1606", "#07050A"], luz: "#F59E0B", acento: "#FDBA74", texto: "#FFF4E2", clave: "#FCD34D" },
  cobre: { fondo: ["#2B120B", "#08060A"], luz: "#EA7A4B", acento: "#F6B48F", texto: "#FFEDE4", clave: "#FDBA8C" },
  esmeralda: { fondo: ["#06261C", "#04080A"], luz: "#10B981", acento: "#6EE7B7", texto: "#E8FFF6", clave: "#6EE7B7" },
  cian: { fondo: ["#04232B", "#04070B"], luz: "#22D3EE", acento: "#A5F3FC", texto: "#E6FBFF", clave: "#67E8F9" },
  violeta: { fondo: ["#1C0C33", "#06050B"], luz: "#8B5CF6", acento: "#C4B5FD", texto: "#F3EEFF", clave: "#C4B5FD" },
  rosa: { fondo: ["#2E0A1E", "#08050A"], luz: "#EC4899", acento: "#F9A8D4", texto: "#FFEAF5", clave: "#F9A8D4" },
  carmesi: { fondo: ["#2C080C", "#08050A"], luz: "#E11D48", acento: "#FB7185", texto: "#FFECEE", clave: "#FDA4AF" },
  oro: { fondo: ["#221A06", "#07060A"], luz: "#EAB308", acento: "#FDE68A", texto: "#FFF8DD", clave: "#FDE047" },
  hielo: { fondo: ["#0E1A2A", "#05070B"], luz: "#94A3B8", acento: "#E2E8F0", texto: "#F8FAFC", clave: "#BFDBFE" },
  lima: { fondo: ["#162406", "#05080A"], luz: "#84CC16", acento: "#D9F99D", texto: "#F7FFE8", clave: "#BEF264" },
  navidad: { fondo: ["#1A0A0A", "#04080A"], luz: "#DC2626", acento: "#22C55E", texto: "#FFF1F1", clave: "#FCD34D", temporada: "diciembre" },
  "amor-amistad": { fondo: ["#2A0A16", "#08050A"], luz: "#F43F5E", acento: "#FBBF24", texto: "#FFEFF3", clave: "#FDA4AF", temporada: "septiembre" },
  "dia-madre": { fondo: ["#26091F", "#08050A"], luz: "#D946EF", acento: "#F0ABFC", texto: "#FFF0FD", clave: "#F5D0FE", temporada: "mayo" },
};
export const PALETAS_BASE = ["zafiro", "ambar", "cobre", "esmeralda", "cian", "violeta", "rosa", "carmesi", "oro", "hielo", "lima"];

export const MATERIALES = ["vidrio", "metal-cepillado", "ceramica", "plastico-mate", "neon"];

/** 12 movimientos de cámara. Ver encuadre.js para la trayectoria de cada uno. */
export const CAMARAS = ["orbita", "dolly-in", "dolly-out", "grua-sube", "grua-baja", "push-in", "travelling", "arco-bajo", "espiral", "dolly-zoom", "macro", "rack-focus"];

/** 11 transiciones entre planos. */
export const TRANSICIONES = ["corte-match", "mascara-circular", "mascara-diagonal", "barrido-luz", "zoom-a-traves", "whip-pan", "destello", "persiana", "deslizar", "desenfoque", "corte-seco"];

/** Elemento hero que acompaña al sujeto. */
export const HEROES = ["cinta", "particulas", "liquido", "tela", "grid", "anillos", "prismas"];

/** 6 entradas de texto (se rotan sin repetir seguidas). */
export const ENTRADAS = ["mascara", "foco", "caida", "barrido", "escala", "tracking"];

/** Layouts tipográficos: dónde vive el texto; el sujeto se encuadra en el resto. */
export const LAYOUTS = ["arriba-centro", "arriba-izquierda", "abajo-centro", "medio-izquierda"];

const P = (...ids) => ids; // paletas permitidas (8+ por nicho, base oscura siempre)
const CALIDAS = P("ambar", "cobre", "oro", "carmesi", "rosa", "zafiro", "violeta", "hielo", "navidad", "amor-amistad");
const FRIAS = P("zafiro", "cian", "esmeralda", "violeta", "hielo", "lima", "carmesi", "oro", "navidad", "amor-amistad");
const MIXTAS = P("zafiro", "ambar", "cobre", "esmeralda", "cian", "violeta", "rosa", "oro", "hielo", "navidad", "amor-amistad", "dia-madre");

/** Todos los nichos del catálogo (docs/referencias/NICHOS.md y NICHOS-ESCENAS.md). */
export const NICHOS = {
  ropa: { nombre: "Ropa / boutique", objetos: ["gancho", "camiseta", "etiqueta", "regalo"], paletas: MIXTAS },
  calzado: { nombre: "Calzado", objetos: ["tenis", "etiqueta", "regalo"], paletas: MIXTAS },
  celulares: { nombre: "Celulares y accesorios", objetos: ["smartphone", "audifonos", "cargador"], paletas: FRIAS },
  videojuegos: { nombre: "Videojuegos y consolas", objetos: ["control", "cartucho", "audifonos"], paletas: P("violeta", "cian", "lima", "rosa", "zafiro", "esmeralda", "carmesi", "hielo", "navidad") },
  "tienda-barrio": { nombre: "Tienda de barrio", objetos: ["tienda", "botella", "bulto", "regalo"], paletas: CALIDAS },
  drogueria: { nombre: "Droguería", objetos: ["frasco", "capsula", "gota"], paletas: P("esmeralda", "cian", "zafiro", "hielo", "lima", "violeta", "oro", "rosa", "navidad") },
  licorera: { nombre: "Licorera / estanco", objetos: ["botella", "copa", "vaso"], paletas: CALIDAS },
  mascotas: { nombre: "Tienda de mascotas", objetos: ["hueso", "bulto", "regalo"], paletas: MIXTAS },
  floristeria: { nombre: "Floristería", objetos: ["flor", "regalo", "sobre"], paletas: P("rosa", "carmesi", "dia-madre", "amor-amistad", "violeta", "esmeralda", "oro", "cobre", "navidad") },
  joyeria: { nombre: "Joyería / bisutería", objetos: ["anillo", "regalo", "etiqueta"], paletas: P("oro", "hielo", "rosa", "violeta", "zafiro", "carmesi", "cobre", "esmeralda", "amor-amistad", "navidad") },
  muebleria: { nombre: "Mueblería", objetos: ["sofa", "cama", "casa"], paletas: CALIDAS },
  ferreteria: { nombre: "Ferretería", objetos: ["taladro", "tornillo", "caja-herramientas", "llave-inglesa"], paletas: MIXTAS },
  "comida-rapida": { nombre: "Comidas rápidas", objetos: ["hamburguesa", "papas", "vaso", "perro-caliente"], paletas: CALIDAS },
  "restaurante-elegante": { nombre: "Restaurante de mantel", objetos: ["copa", "plato", "cubiertos"], paletas: P("oro", "ambar", "carmesi", "cobre", "violeta", "hielo", "zafiro", "esmeralda", "navidad", "amor-amistad") },
  "restaurante-almuerzos": { nombre: "Restaurante de almuerzos", objetos: ["olla", "plato", "cubiertos", "taza"], paletas: CALIDAS },
  panaderia: { nombre: "Panadería", objetos: ["pan", "croissant", "bandeja", "horno"], paletas: CALIDAS },
  pasteleria: { nombre: "Pastelería / tortas", objetos: ["torta", "cupcake", "regalo"], paletas: P("rosa", "dia-madre", "amor-amistad", "oro", "violeta", "ambar", "cobre", "carmesi", "navidad") },
  "comida-casera": { nombre: "Comida casera desde la casa", objetos: ["olla", "taza", "plato"], paletas: CALIDAS },
  barberia: { nombre: "Barbería", objetos: ["tijeras", "peine", "gafas"], paletas: MIXTAS },
  unas: { nombre: "Peluquería / uñas", objetos: ["esmalte", "tijeras", "peine"], paletas: P("rosa", "violeta", "dia-madre", "carmesi", "oro", "cian", "amor-amistad", "cobre", "navidad") },
  odontologia: { nombre: "Consultorio odontológico", objetos: ["diente", "cepillo-dental", "gota"], paletas: P("cian", "hielo", "zafiro", "esmeralda", "violeta", "lima", "oro", "rosa", "navidad") },
  veterinaria: { nombre: "Veterinaria", objetos: ["hueso", "frasco", "capsula"], paletas: MIXTAS },
  spa: { nombre: "Spa / estética", objetos: ["vela", "gota", "flor"], paletas: P("violeta", "rosa", "esmeralda", "oro", "hielo", "cobre", "dia-madre", "amor-amistad", "cian") },
  optica: { nombre: "Óptica", objetos: ["gafas", "gota", "etiqueta"], paletas: FRIAS },
  gimnasio: { nombre: "Gimnasio", objetos: ["mancuerna", "vaso", "tenis"], paletas: P("lima", "carmesi", "cian", "zafiro", "ambar", "violeta", "esmeralda", "hielo", "navidad") },
  academia: { nombre: "Academia / clases", objetos: ["libro", "lapiz", "audifonos"], paletas: MIXTAS },
  "taller-motos": { nombre: "Taller de motos / carros", objetos: ["casco", "llanta", "llave-inglesa"], paletas: MIXTAS },
  lavadero: { nombre: "Lavadero de carros", objetos: ["gota", "llanta", "vaso"], paletas: FRIAS },
  tecnicos: { nombre: "Técnicos a domicilio", objetos: ["llave-inglesa", "llave", "caja-herramientas"], paletas: MIXTAS },
  inmobiliaria: { nombre: "Inmobiliaria / arriendos", objetos: ["casa", "llave", "sofa"], paletas: MIXTAS },
  hotel: { nombre: "Hotel / hostal", objetos: ["cama", "llave", "taza"], paletas: CALIDAS },
  eventos: { nombre: "Eventos y decoración", objetos: ["globo", "regalo", "copa"], paletas: MIXTAS },
  papeleria: { nombre: "Papelería", objetos: ["lapiz", "libro", "sobre"], paletas: MIXTAS },
  fotografo: { nombre: "Fotógrafo", objetos: ["camara", "sobre", "gafas"], paletas: MIXTAS },
};

/** Ícono de interfaz de apoyo según el estilo de la escena. */
export const INTERFAZ_POR_ESTILO = { problema: "ficha-campana", giro: "ficha-chat", prueba: "ficha-chat", cierre: "ficha-chat", hook: "ficha-campana" };
