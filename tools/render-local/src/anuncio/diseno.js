// Anuncio Pro (motion graphics): del storyboard escrito por el diseñador + la voz a un plan
// cuadro a cuadro. Todo sale de la semilla del video: paleta, tipografía, layouts, transiciones,
// curvas de animación y parámetros de cada modelo 3D. JS puro (lo usan Node y la escena).
//
// Reglas que se cumplen aquí:
//  - Coherencia: cada plano declara qué palabras de su frase ilustra ("ancla"); el visual tiene
//    conceptos ("ilustra"). Si no hay cruce, el storyboard se rechaza.
//  - 3D puntual: máx. 1 objeto 3D protagonista por plano y 30–40 % del tiempo (avisa si se sale).
//  - Transiciones motivadas por la relación entre planos, sin repetir dentro del video.
//  - Animaciones diseñadas para la duración exacta del plano (sin ciclos), y un mismo tipo de
//    movimiento no se repite en el video.

import { RECETAS, SUJETOS_DECLARATIVOS } from "./piezas.js";
export const FPS = 30, W = 1080, H = 1920;
/** Zona segura 9:16: 8 % de margen, fuera del 20 % inferior y de la franja de botones (derecha). */
export const SEGURA = { x0: 86, x1: 930, y0: 154, y1: 1536 };
/** Subtítulos: banda fija dentro de la zona segura, debajo de la composición. */
export const SUBS = { x0: 86, x1: 930, y0: 1330, y1: 1520 };

// ── Azar con semilla ──
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const rango = (r, a, b) => a + (b - a) * r();
export const uno = (r, lista) => lista[Math.floor(r() * lista.length)];
export function barajar(r, lista) { const a = [...lista]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, "").trim();

// ── Curvas (sin ciclos: todas van de 0 a 1 una sola vez) ──
export const CURVAS = {
  "expo-out": (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  "quint-inout": (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  "bezier-noveka": (x) => bezier(0.16, 1, 0.3, 1, x),
  "cubic-inout": (x) => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2),
  "back-suave": (x) => { const c = 1.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  "resorte": (x) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(7.5 * x * (1 - x * 0.35))),
};
export function bezier(x1, y1, x2, y2, x) {
  let t = x;
  for (let i = 0; i < 8; i++) { const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x; const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t; if (Math.abs(d) < 1e-6) break; t -= cx / d; t = Math.min(1, Math.max(0, t)); }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Valor de una curva entre dos tiempos del plano (u en 0..1), con anticipación opcional. */
export function curva(nombre, u, ini = 0, fin = 1) { return CURVAS[nombre](clamp((u - ini) / Math.max(1e-6, fin - ini))); }
export const mezclar = (a, b, k) => a + (b - a) * k;

// ── Paletas: base oscura premium + UN acento (siempre claro, contraste AA sobre la base) ──
export const PALETAS = {
  celulares: [
    { clave: "zafiro", fondo: ["#06080E", "#0F1524"], acento: "#5B9BFF", acento2: "#1D4ED8", superficie: "#141B2B" },
    { clave: "coral", fondo: ["#0A0909", "#1A1514"], acento: "#FF7A59", acento2: "#C2410C", superficie: "#211A18" },
    { clave: "menta", fondo: ["#050C0B", "#0D1C19"], acento: "#45E3B5", acento2: "#0F8F6D", superficie: "#12221F" },
    { clave: "lila", fondo: ["#09070F", "#171226"], acento: "#B79BFF", acento2: "#6D28D9", superficie: "#1C1630" },
    { clave: "ambar", fondo: ["#0A0806", "#1B150D"], acento: "#FFC15A", acento2: "#B45309", superficie: "#221B12" },
  ],
  peluqueria: [
    { clave: "rosa", fondo: ["#170A10", "#33141F"], acento: "#FF8DB1", acento2: "#BE185D", superficie: "#42192A" },
    { clave: "champana", fondo: ["#15110C", "#30261B"], acento: "#F3C892", acento2: "#A16207", superficie: "#3D3122" },
    { clave: "ciruela", fondo: ["#120A16", "#2A1533"], acento: "#D59BFF", acento2: "#7E22CE", superficie: "#361C42" },
    { clave: "salvia", fondo: ["#0A120F", "#1A2B24"], acento: "#9FE3C1", acento2: "#0F766E", superficie: "#22372E" },
    { clave: "cobre", fondo: ["#160C08", "#341A10"], acento: "#FF9F7A", acento2: "#C2410C", superficie: "#442216" },
  ],
  "comida-rapida": [
    { clave: "mostaza", fondo: ["#1A1206", "#3B2A0E"], acento: "#FFD24A", acento2: "#B7791F", superficie: "#4A3513" },
    { clave: "tomate", fondo: ["#1B0A0B", "#3D1513"], acento: "#FF6A52", acento2: "#C21F1F", superficie: "#52201B" },
    { clave: "lima", fondo: ["#0C1407", "#22341A"], acento: "#C8F060", acento2: "#4D7C0F", superficie: "#2E4420" },
    { clave: "naranja", fondo: ["#1A0B04", "#43220F"], acento: "#FFA057", acento2: "#C2410C", superficie: "#552B14" },
    { clave: "cian", fondo: ["#06131A", "#12303B"], acento: "#58DCF4", acento2: "#0E7490", superficie: "#18404D" },
  ],
  // Lote "Nichos variados" (2026-12-10)
  "natilla": [
    { clave: "canela", fondo: ["#140C07", "#2E1C10"], acento: "#F3B267", acento2: "#B45309", superficie: "#3A2415" },
    { clave: "panela", fondo: ["#120A06", "#2B1A0E"], acento: "#FFC98A", acento2: "#C2410C", superficie: "#382213" },
    { clave: "novena", fondo: ["#0E0A12", "#22162B"], acento: "#FFB4C8", acento2: "#BE185D", superficie: "#2C1C36" },
  ],
  "videojuegos": [
    { clave: "neon", fondo: ["#07060F", "#141029"], acento: "#8B7CFF", acento2: "#5B21B6", superficie: "#1C1736" },
    { clave: "cian-arcade", fondo: ["#04101A", "#0B2233"], acento: "#4FE0FF", acento2: "#0E7490", superficie: "#112C40" },
    { clave: "verde-led", fondo: ["#050E08", "#0D2214"], acento: "#5CF28C", acento2: "#15803D", superficie: "#122C1A" },
  ],
  "calzado": [
    { clave: "cuero", fondo: ["#110C08", "#261B13"], acento: "#FFB37A", acento2: "#C2410C", superficie: "#30231A" },
    { clave: "estreno", fondo: ["#0A0B10", "#171A26"], acento: "#9CC3FF", acento2: "#2563EB", superficie: "#1E2232" },
    { clave: "vino", fondo: ["#120709", "#2A1015"], acento: "#FF8FA3", acento2: "#BE123C", superficie: "#36151C" },
  ],
  "barberia": [
    { clave: "navaja", fondo: ["#08090B", "#15181D"], acento: "#E3C27A", acento2: "#A16207", superficie: "#1D2026" },
    { clave: "poste", fondo: ["#0B0709", "#1E1216"], acento: "#FF6B6B", acento2: "#B91C1C", superficie: "#28171C" },
    { clave: "menta-barber", fondo: ["#060C0B", "#10201D"], acento: "#7FE3C8", acento2: "#0F766E", superficie: "#152A26" },
  ],
  "hostal": [
    { clave: "noche-cali", fondo: ["#060814", "#101631"], acento: "#7AA7FF", acento2: "#1D4ED8", superficie: "#161E40" },
    { clave: "feria", fondo: ["#120A04", "#2D1708"], acento: "#FFB347", acento2: "#C2410C", superficie: "#3A1E0C" },
    { clave: "salsa", fondo: ["#11060B", "#2A0F1C"], acento: "#FF7FB0", acento2: "#BE185D", superficie: "#361424" },
  ],
  "comidas-rapidas": [
    { clave: "ketchup", fondo: ["#160807", "#33120E"], acento: "#FF7A5C", acento2: "#C2410C", superficie: "#421914" },
    { clave: "mostaza2", fondo: ["#141005", "#2F240C"], acento: "#FFD45E", acento2: "#A16207", superficie: "#3C2F11" },
    { clave: "guacamole", fondo: ["#0B1206", "#1B2C10"], acento: "#B6F06A", acento2: "#4D7C0F", superficie: "#243A15" },
  ],
  "mascotas": [
    { clave: "huella", fondo: ["#0C0A07", "#221B12"], acento: "#FFC27A", acento2: "#B45309", superficie: "#2C2318" },
    { clave: "cielo-pet", fondo: ["#060B12", "#0F1C2C"], acento: "#7CC4FF", acento2: "#0369A1", superficie: "#14263A" },
    { clave: "hierba", fondo: ["#070D08", "#132416"], acento: "#8EE6A0", acento2: "#15803D", superficie: "#1A2F1D" },
  ],
  "arriendos": [
    { clave: "ladrillo", fondo: ["#120A08", "#2A1812"], acento: "#FF9E7A", acento2: "#C2410C", superficie: "#36201A" },
    { clave: "plano", fondo: ["#060A10", "#101A26"], acento: "#8EC5FF", acento2: "#1D4ED8", superficie: "#162233" },
    { clave: "salvia2", fondo: ["#080D0B", "#15231E"], acento: "#A3E4C9", acento2: "#0F766E", superficie: "#1C2F28" },
  ],
  "drogueria": [
    { clave: "cruz", fondo: ["#050D0B", "#0C201B"], acento: "#5EE6B8", acento2: "#0F766E", superficie: "#122B24" },
    { clave: "ambar-farma", fondo: ["#120C05", "#2B1C0A"], acento: "#FFC266", acento2: "#B45309", superficie: "#38250E" },
    { clave: "hospital", fondo: ["#060A11", "#0F1A2B"], acento: "#86C0FF", acento2: "#1D4ED8", superficie: "#152338" },
  ],
  "gimnasio": [
    { clave: "energia", fondo: ["#0F0605", "#2A0F0B"], acento: "#FF8552", acento2: "#DC2626", superficie: "#371510" },
    { clave: "volt", fondo: ["#0A0D05", "#1D250B"], acento: "#D6F25C", acento2: "#65A30D", superficie: "#26310F" },
    { clave: "acero", fondo: ["#07090C", "#131820"], acento: "#A8C1E0", acento2: "#475569", superficie: "#1A212B" },
  ],
};
export const TEXTO = { alto: "#F8FAFC", medio: "#A9B4C6" };

// ── Tipografía: sans display pesada + serif cursiva (todas OFL, ver assets/LICENSES.md) ──
export const SANS = ["Archivo Black", "Sora", "Space Grotesk", "Inter Tight Black"];
export const SERIF = ["Instrument Serif", "Playfair Display", "DM Serif Display"];
/** Escala fija de 3 tamaños por video (px): S apoyo, M titular, L palabra o CTA. */
export const ESCALAS = [{ S: 44, M: 76, L: 128 }, { S: 46, M: 84, L: 136 }, { S: 42, M: 72, L: 120 }];

// ── Léxico de conceptos: qué palabras de la voz cuentan como "esto se ve en el plano" ──
export const LEXICO = {
  color: ["azul", "color", "colores", "rojo", "negro", "blanco", "verde"],
  producto: ["celular", "telefono", "equipo", "este", "vibra"],
  pregunta: ["tienen", "escriben", "escribe", "pregunta", "preguntando", "cuesta", "foto", "manda", "clienta"],
  cliente: ["cliente", "clienta", "alguien", "escriben", "escribe", "piden", "pide"],
  ocupado: ["otro", "cliente", "manos", "llenas", "nadie", "estas", "guantes", "contestar", "puedes"],
  inventario: ["hay", "confirmarlo", "confirmar", "revisar", "inventario", "stock", "disponibilidad"],
  vitrina: ["vitrina", "revisar"],
  caja: ["caja"],
  tiempo: ["vuelves", "despues", "media", "hora", "segundos", "minutos", "sabado", "siete", "noche", "cuando"],
  competencia: ["frente", "otro", "lado", "fue", "tienda", "salon", "escribio"],
  asistente: ["asistente", "responde", "respuesta", "sale"],
  catalogo: ["catalogo", "revisa", "menu"],
  atributos: ["foto", "color", "disponibilidad", "menu", "horario", "mesa"],
  verdad: ["inventa", "precios", "promete", "no", "esta", "colores", "haces"],
  traspaso: ["pasa", "avisa", "decidas", "ti", "tu", "sabe"],
  piezas: ["seis", "piezas", "whatsapp", "vende"],
  cta: ["comenta", "lista", "mando", "decimos"],
  cocina: ["cocina", "cocinero", "manos", "llenas", "celular", "mira"],
  mesa: ["mesa", "cuatro"],
  comida: ["menu", "cocina", "cocinero", "algo", "piden"],
  tinte: ["tinte", "manos", "martes", "tarde", "salon"],
  agenda: ["cupos", "libres", "cita", "agenda", "hoy", "manana", "horario", "precios", "lista"],
  recordatorio: ["recuerda", "confirma", "cita", "antes", "silla", "vacia"],
  // Lote "Nichos variados" (2026-12-10): objetos 3D por sujeto y visuales 2D nuevos.
  "obj-olla": ["natilla","olla","cuchara","revuelves","antojo"],
  "obj-consola": ["consola","rayada","vale","das"],
  "obj-zapato": ["treinta","ocho","zapato","tienes","par"],
  "obj-maquina": ["hora","motilado","maquina","barbero","llega"],
  "obj-campana": ["recepcion","campana","quieta","hostal"],
  "obj-perro": ["perro","cebolla","pidieron","salio","puesto","comidas","rapidas"],
  "obj-plato": ["siempre","croqueta","bulto","pide"],
  "obj-llaves": ["apartamento","mostrar","llaves","repiten"],
  "obj-frasco": ["formula","drogueria","cerro","receta","medicamento"],
  "obj-mancuerna": ["clase","prueba","entrenar","gimnasio","precio","suelto","agenda"],
  "ficha": ["calendario","libre","lleno","veintisiete","apartado","par","tabla","modelo","estado","controles","lista","ordenada","ficha","armado","salsas","direccion","tallas","foto","guarda","marca","peso","mascota","separa","nombre","habitacion","requisito","igual","inventario","pagan","compra"],
  "proceso": ["dentro","primero","luego","despues","lee","busca","revisa","tabla","fotos","lado","cada","regla","dosis","salta","sale","solo","arma","funciona","modelo","estado","controles"],
  "opciones": ["tres","bultos","parecidos","cuaderno","chat","misma","cita","dos","clientes","cuanto","piden","mascotas","vale","seis","tarde","quien"],
  "literal": [],
  "error": ["error","agenda","lados"],
};
// Palabras nuevas de los conceptos existentes (mismo significado, otros nichos).
for (const [k, v] of Object.entries({"ocupado":["cuchara","mano","contestas","encargos","natillas","bunuelos","diciembre","nueva","cambiarla","chats","pregunta","espera","pie","bravo","memoria","plancha","anotaste","pedido","sin","contestar"],"tiempo":["cerraste","manana","respuesta","dia","todo","acaba","conversacion","lee","mismo","lo"],"competencia":["otra","reserva","compro","otro"],"verdad":["alcanza","olla","acabo","hay","tomada","aparece","inventa","ofrece","tabla","lista","vale","modelo","estado"],"agenda":["calendario","libre","lleno","veintisiete","horarios","semana","visitas","cupos","escoge"],"recordatorio":["avisa","acepta","acabe","clase","dia","le"],"traspaso":["apruebas","cotizacion","toque","decides","farmaceutico","responde","cobra","confirma","llega"],"producto":["mensaje","whatsapp","novena","manana","reserva","muestra","celular","asistente"],"pregunta":["turista","ingles","formula","llega","escribe","disponible","chats"],"asistente":["contesta","anota","toma","falta","oferta","recibe","ingles","disponibilidad","real","acaba"],"cta":["mandaselo","cuentanos","comentarios","agenda","link","bio","cual","repiten"],"cocina":["memoria","plancha","anotaste","pedido"],"cliente":["domicilio","barrio","pagan","turista"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];
// Lote A de diciembre (2026-12-10): paletas y objetos 3D de 10 nichos nuevos.
Object.assign(PALETAS, {
  "ropa": [
    { clave: "vitrina-noche", fondo: ["#0C0709", "#241319"], acento: "#FF8FB1", acento2: "#BE185D", superficie: "#30191F" },
    { clave: "lino", fondo: ["#0D0B08", "#252016"], acento: "#F2D3A2", acento2: "#A16207", superficie: "#302A1D" },
    { clave: "indigo", fondo: ["#06070F", "#121530"], acento: "#9DA8FF", acento2: "#4338CA", superficie: "#191D3D" },
  ],
  "unas": [
    { clave: "esmalte", fondo: ["#100507", "#2A0D13"], acento: "#FF6B81", acento2: "#BE123C", superficie: "#37131A" },
    { clave: "nude", fondo: ["#0E0A09", "#261C19"], acento: "#F7C6B4", acento2: "#C2410C", superficie: "#322521" },
    { clave: "lila", fondo: ["#0A0710", "#1C1430"], acento: "#D3B4FF", acento2: "#7E22CE", superficie: "#251B3D" },
  ],
  "floristeria": [
    { clave: "rosal", fondo: ["#0F0608", "#2A1015"], acento: "#FF7A8C", acento2: "#BE123C", superficie: "#36141B" },
    { clave: "tallo", fondo: ["#070D08", "#142616"], acento: "#9BE7A6", acento2: "#15803D", superficie: "#1B321E" },
    { clave: "girasol", fondo: ["#110D04", "#2B220A"], acento: "#FFD56B", acento2: "#B45309", superficie: "#382C0E" },
  ],
  "jugueteria": [
    { clave: "lego", fondo: ["#0F0605", "#2B0F0B"], acento: "#FF6E5A", acento2: "#DC2626", superficie: "#38150F" },
    { clave: "carrusel", fondo: ["#05090F", "#0E1A2E"], acento: "#6FB8FF", acento2: "#1D4ED8", superficie: "#13233D" },
    { clave: "piñata", fondo: ["#0F0D04", "#29240A"], acento: "#FFE066", acento2: "#CA8A04", superficie: "#352F0E" },
  ],
  "optica": [
    { clave: "cristal", fondo: ["#05090D", "#0F1B26"], acento: "#8FD3FF", acento2: "#0369A1", superficie: "#142533" },
    { clave: "carey", fondo: ["#0E0906", "#271A10"], acento: "#E9B880", acento2: "#9A3412", superficie: "#332216" },
    { clave: "menta-opt", fondo: ["#050D0B", "#0E231E"], acento: "#7BE0C3", acento2: "#0F766E", superficie: "#142E27" },
  ],
  "tienda": [
    { clave: "panela", fondo: ["#0E0905", "#2A1A0C"], acento: "#FFB066", acento2: "#C2410C", superficie: "#372210" },
    { clave: "mostrador", fondo: ["#070A0E", "#141B24"], acento: "#A8C8F0", acento2: "#1D4ED8", superficie: "#1B2430" },
    { clave: "velitas", fondo: ["#0F0C05", "#2B220C"], acento: "#FFD27A", acento2: "#B45309", superficie: "#382C10" },
  ],
  "tecnico": [
    { clave: "voltio", fondo: ["#0B0B04", "#22220A"], acento: "#F5E663", acento2: "#CA8A04", superficie: "#2D2D0E" },
    { clave: "overol", fondo: ["#05080F", "#0E172B"], acento: "#7FA8FF", acento2: "#1D4ED8", superficie: "#142039" },
    { clave: "cobre", fondo: ["#0F0806", "#2A160E"], acento: "#FF9F6E", acento2: "#C2410C", superficie: "#371D13" },
  ],
  "fiesta": [
    { clave: "dorado", fondo: ["#0E0B05", "#29200B"], acento: "#FFD580", acento2: "#B45309", superficie: "#352A10" },
    { clave: "confeti", fondo: ["#0C0610", "#25112E"], acento: "#F49BFF", acento2: "#A21CAF", superficie: "#30173B" },
    { clave: "medianoche", fondo: ["#05070F", "#0E142B"], acento: "#8FA8FF", acento2: "#3730A3", superficie: "#141C39" },
  ],
  "spa": [
    { clave: "eucalipto", fondo: ["#060C0A", "#12231D"], acento: "#9FE3C9", acento2: "#0F766E", superficie: "#182F27" },
    { clave: "arena", fondo: ["#0E0B08", "#262018"], acento: "#EBCFA8", acento2: "#A16207", superficie: "#312A20" },
    { clave: "lavanda", fondo: ["#09070F", "#1A152B"], acento: "#C7B8FF", acento2: "#6D28D9", superficie: "#221C39" },
  ],
  "joyeria": [
    { clave: "oro", fondo: ["#0D0A05", "#261E0E"], acento: "#F2CC7A", acento2: "#A16207", superficie: "#322814" },
    { clave: "diamante", fondo: ["#05080E", "#0F1828"], acento: "#B9D9FF", acento2: "#2563EB", superficie: "#152136" },
    { clave: "rubi", fondo: ["#0F0507", "#2A0D14"], acento: "#FF7F96", acento2: "#BE123C", superficie: "#36121A" },
  ],
});
for (const [k, v] of Object.entries({"tiempo":["cerro","visto"],"competencia":["llevo"],"ficha":["apartada"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];
for (const [k, v] of Object.entries({"tiempo":["llego","aviso","nadie","diez","tiempo","lunes","todavia","treinta"],"agenda":["cupo","libera","hora","examen","franjas"],"asistente":["ofrece","pide","direccion","agendar"],"ocupado":["llena","fila","mostrador"],"proceso":["pregunta","direccion","incompleto"],"cliente":["pidio"],"opciones":["parecido"],"ficha":["aparta","abono","bloqueada","bono","talla","separada"],"competencia":["compara"],"pregunta":["bono"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];
Object.assign(LEXICO, {
  "obj-prenda": ["blusa", "negra", "separas", "prenda", "ropa", "talla"],
  "obj-esmalte": ["unas", "esmalte", "silla", "manicure", "vacia"],
  "obj-ramo": ["ramo", "rosas", "mama", "flores"],
  "obj-carrito": ["carro", "juguete", "nino", "carta", "tienen"],
  "obj-gafas": ["lentes", "gafas", "formula", "valen"],
  "obj-canasta": ["harina", "panela", "velitas", "mandado"],
  "obj-caja-herramientas": ["venir", "luz", "tecnico", "herramientas"],
  "obj-globo": ["decoracion", "fiesta", "globos", "treinta", "uno"],
  "obj-vela": ["masaje", "regalarle", "spa", "mama"],
  "obj-anillo": ["anillo", "fotos", "tallas", "propuesta"],
});
Object.assign(PALETAS, {
 "lavadero": [
  {
   "clave": "espuma",
   "fondo": [
    "#05080F",
    "#0F1A2E"
   ],
   "acento": "#7CC4FF",
   "acento2": "#1D4ED8",
   "superficie": "#15233B"
  },
  {
   "clave": "manguera",
   "fondo": [
    "#060B09",
    "#11241B"
   ],
   "acento": "#7EE0B0",
   "acento2": "#15803D",
   "superficie": "#183126"
  },
  {
   "clave": "amanecer",
   "fondo": [
    "#0D0907",
    "#2A1A10"
   ],
   "acento": "#FFB86B",
   "acento2": "#C2410C",
   "superficie": "#33221A"
  }
 ],
 "sastreria": [
  {
   "clave": "tiza",
   "fondo": [
    "#0B0A0C",
    "#1E1B22"
   ],
   "acento": "#E9D8B4",
   "acento2": "#A16207",
   "superficie": "#2A262E"
  },
  {
   "clave": "terciopelo",
   "fondo": [
    "#0C0609",
    "#2A0F1A"
   ],
   "acento": "#FF8FA3",
   "acento2": "#9F1239",
   "superficie": "#341623"
  },
  {
   "clave": "paño",
   "fondo": [
    "#06080D",
    "#141C2C"
   ],
   "acento": "#A9C1FF",
   "acento2": "#3B5BDB",
   "superficie": "#1B2438"
  }
 ],
 "fotografia": [
  {
   "clave": "revelado",
   "fondo": [
    "#0B0606",
    "#261010"
   ],
   "acento": "#FF8A7A",
   "acento2": "#B91C1C",
   "superficie": "#301818"
  },
  {
   "clave": "estudio",
   "fondo": [
    "#07080A",
    "#16191F"
   ],
   "acento": "#E5E7EB",
   "acento2": "#64748B",
   "superficie": "#1F232B"
  },
  {
   "clave": "dorada",
   "fondo": [
    "#0D0A06",
    "#2A2010"
   ],
   "acento": "#FFD27A",
   "acento2": "#B45309",
   "superficie": "#33281A"
  }
 ],
 "viajes": [
  {
   "clave": "mar",
   "fondo": [
    "#04090D",
    "#0C2230"
   ],
   "acento": "#6EE7F9",
   "acento2": "#0E7490",
   "superficie": "#12303D"
  },
  {
   "clave": "atardecer",
   "fondo": [
    "#0D0708",
    "#2C1416"
   ],
   "acento": "#FFA987",
   "acento2": "#C2410C",
   "superficie": "#35191B"
  },
  {
   "clave": "noche",
   "fondo": [
    "#05060E",
    "#10142E"
   ],
   "acento": "#A5B4FC",
   "acento2": "#4338CA",
   "superficie": "#181D3C"
  }
 ],
 "papeleria": [
  {
   "clave": "navidad",
   "fondo": [
    "#0B0606",
    "#24100F"
   ],
   "acento": "#FF9B8A",
   "acento2": "#B91C1C",
   "superficie": "#2F1716"
  },
  {
   "clave": "pino",
   "fondo": [
    "#050A07",
    "#0F2418"
   ],
   "acento": "#86EFAC",
   "acento2": "#15803D",
   "superficie": "#16301F"
  },
  {
   "clave": "oro",
   "fondo": [
    "#0C0A05",
    "#26200E"
   ],
   "acento": "#F5D58A",
   "acento2": "#A16207",
   "superficie": "#302A17"
  }
 ],
 "cursos": [
  {
   "clave": "tablero",
   "fondo": [
    "#05090A",
    "#10231F"
   ],
   "acento": "#99F6E4",
   "acento2": "#0F766E",
   "superficie": "#163029"
  },
  {
   "clave": "crayola",
   "fondo": [
    "#0C0A05",
    "#2A2110"
   ],
   "acento": "#FDE68A",
   "acento2": "#CA8A04",
   "superficie": "#342B18"
  },
  {
   "clave": "cielo",
   "fondo": [
    "#05080F",
    "#0F1C33"
   ],
   "acento": "#93C5FD",
   "acento2": "#2563EB",
   "superficie": "#16253F"
  }
 ]
});
for (const [k, v] of Object.entries({"pregunta":["viaje","arreglan","varios"],"ocupado":["manguera"],"asistente":["avisa"],"tiempo":["alcanzas"],"ficha":["medirse"],"verdad":["valor","lleno","espera"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];
Object.assign(PALETAS, {"heladeria":[{"clave":"fresa","fondo":["#0C0709","#26121A"],"acento":"#FFB3C7","acento2":"#DB2777","superficie":"#30181F"},{"clave":"menta","fondo":["#050A09","#10241F"],"acento":"#A7F3D0","acento2":"#059669","superficie":"#16302A"},{"clave":"vainilla","fondo":["#0C0A06","#262013"],"acento":"#FDE7B0","acento2":"#B45309","superficie":"#302A1B"}],"carniceria":[{"clave":"brasa","fondo":["#0C0606","#2A0E0E"],"acento":"#FF8A7A","acento2":"#B91C1C","superficie":"#331616"},{"clave":"madera","fondo":["#0C0906","#261B10"],"acento":"#F2C38A","acento2":"#9A3412","superficie":"#30241A"},{"clave":"hielo","fondo":["#05080C","#101C2A"],"acento":"#A5D8FF","acento2":"#1D4ED8","superficie":"#162433"}],"lavanderia":[{"clave":"agua","fondo":["#04090D","#0C2230"],"acento":"#7DD3FC","acento2":"#0284C7","superficie":"#12303D"},{"clave":"lavanda","fondo":["#08060D","#1C1530"],"acento":"#C4B5FD","acento2":"#6D28D9","superficie":"#231C3A"},{"clave":"limpio","fondo":["#07090B","#151A20"],"acento":"#E2E8F0","acento2":"#475569","superficie":"#1C2229"}],"cerrajeria":[{"clave":"laton","fondo":["#0C0A05","#26200E"],"acento":"#F5D58A","acento2":"#A16207","superficie":"#302A17"},{"clave":"acero","fondo":["#06080A","#151A20"],"acento":"#CBD5E1","acento2":"#475569","superficie":"#1C2229"},{"clave":"noche","fondo":["#05060E","#10142E"],"acento":"#A5B4FC","acento2":"#4338CA","superficie":"#181D3C"}],"salsa":[{"clave":"feria","fondo":["#0C0606","#2A0E12"],"acento":"#FF8FA3","acento2":"#E11D48","superficie":"#341620"},{"clave":"tropical","fondo":["#0B0905","#2A1F0B"],"acento":"#FDE047","acento2":"#EA580C","superficie":"#33271A"},{"clave":"noche-caleña","fondo":["#06050E","#1A1033"],"acento":"#D8B4FE","acento2":"#9333EA","superficie":"#22173D"}],"bicicletas":[{"clave":"asfalto","fondo":["#06080A","#151A20"],"acento":"#FDBA74","acento2":"#EA580C","superficie":"#1C2229"},{"clave":"parque","fondo":["#050A07","#0F2418"],"acento":"#86EFAC","acento2":"#16A34A","superficie":"#16301F"},{"clave":"cielo","fondo":["#05080F","#0F1C33"],"acento":"#93C5FD","acento2":"#2563EB","superficie":"#16253F"}]});
Object.assign(LEXICO, {"obj-helado":["helado","cena","noche","postre"],"obj-tabla":["carne","encargar","treinta","uno"],"obj-ropa-doblada":["mantel","cena","vino","reciben"],"obj-maracas":["clases","salsa","bailar","feria"],"obj-rueda":["bicicleta","cadena","regalaron","nino"]});
for (const [k, v] of Object.entries({"obj-llaves":["llave","abre","fiesta","atienden"],"tiempo":["mediodia","cinco","veintiseis","vacaciones","empezo","cerrada","veinticinco"],"competencia":["parte"],"ocupado":["llena","celular","mensajes"],"asistente":["contesta","toma","pide","explica","dice"],"proceso":["dentro","primero","foto"],"agenda":["hora","libre","dia"],"ficha":["pedido","listo","lista","inscrita","ficha","encargo","orden","corte"],"verdad":["valor","vale","lleno"],"pregunta":["personas","corte","baila","momento","reciben","atienden"],"opciones":["sabores","niveles","servicio"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];
Object.assign(LEXICO, {"obj-balde":["lavan","carro","lavado","lavadero"],"obj-carrete":["vestido","arreglan","grande","arreglo"],"obj-camara":["sesion","fotos","familia","vale"],"obj-maleta":["costa","cuatro","ir","viaje","ano"],"obj-regalo":["envuelven","regalos","mandan","regalo"],"obj-lapices":["curso","vacaciones","hija","cupo"]});
for (const [k, v] of Object.entries({"tiempo":["mediodia","domingo","siete","noche","leer"],"competencia":["esquina","pagina","compraron"],"asistente":["contesta","mira","pregunta","toma","dice","muestra","pasa"],"agenda":["turnos","libres","fechas","entrega","lleno"],"ocupado":["llena","pared","gente","alcanzas"],"ficha":["placa","separada","listos","inscribirse","nombre"],"opciones":["opciones","cursos","hay"],"proceso":["personas","edad","dentro"]})) LEXICO[k] = [...new Set([...(LEXICO[k] ?? []), ...v])];


/** Visuales disponibles (cada uno es una RECETA de código, no un archivo): técnica, qué ilustra,
 *  dónde puede ir el sujeto y si es un recurso "de una vez por video". */
export const VISUALES = {
  // 3D protagonista (con gráficos 2D alrededor cuando hace falta)
  "producto-color": { tecnica: "3d", ilustra: ["producto", "color", "pregunta"], sujetos: ["celular"] },
  "caja-abre": { tecnica: "mixto", ilustra: ["caja", "inventario", "vitrina"], sujetos: ["caja-celular"] },
  "producto-cierre": { tecnica: "3d", ilustra: ["cta", "producto"], sujetos: ["celular", "hamburguesa", "tijeras"] },
  "celular-vibra": { tecnica: "3d", ilustra: ["producto", "pregunta"], sujetos: ["celular"] },
  "tinte-mezcla": { tecnica: "3d", ilustra: ["tinte", "ocupado", "tiempo"], sujetos: ["tazon-tinte"] },
  "hamburguesa-arma": { tecnica: "3d", ilustra: ["cocina", "ocupado", "comida"], sujetos: ["hamburguesa"] },
  "comanda-imprime": { tecnica: "3d", ilustra: ["cta", "comida", "cliente", "catalogo", "tiempo"], sujetos: ["comanda"] },
  // 2D elegante
  "notificacion": { tecnica: "2d", ilustra: ["pregunta", "cliente", "mesa"] },
  "fila-clientes": { tecnica: "2d", ilustra: ["ocupado", "cliente"] },
  "inventario-lupa": { tecnica: "2d", ilustra: ["inventario", "vitrina"] },
  "calle-frente": { tecnica: "2d", ilustra: ["competencia", "tiempo"] },
  "catalogo-escaneo": { tecnica: "2d", ilustra: ["catalogo", "asistente"] },
  "cinta-iconos": { tecnica: "2d", ilustra: ["atributos", "asistente"], unaVez: "cinta" },
  "etiqueta-verifica": { tecnica: "mixto", ilustra: ["verdad"], sujetos: ["etiqueta"] },
  "traspaso": { tecnica: "2d", ilustra: ["traspaso"] },
  "barras-perspectiva": { tecnica: "2d", ilustra: ["piezas", "tiempo"] },
  "reticula-piezas": { tecnica: "2d", ilustra: ["piezas"] },
  "reloj-espera": { tecnica: "2d", ilustra: ["tiempo"] },
  "contador-segundos": { tecnica: "2d", ilustra: ["asistente", "tiempo"] },
  "riel-comandas": { tecnica: "2d", ilustra: ["cocina", "ocupado"] },
  "dos-chats": { tecnica: "2d", ilustra: ["competencia", "cliente"] },
  "menu-agotado": { tecnica: "2d", ilustra: ["verdad", "comida"] },
  "agenda-cupos": { tecnica: "2d", ilustra: ["asistente", "agenda"] },
  "recordatorio-cita": { tecnica: "2d", ilustra: ["recordatorio", "tiempo"] },
  "chat-vidrio": { tecnica: "mixto", ilustra: ["asistente", "atributos", "pregunta"], unaVez: "chat", sujetos: ["celular"] },
  // Lote "Nichos variados": objeto 3D del nicho (protagonista: lo rueda Blender) y 2D genéricos.
  "objeto-nicho": { tecnica: "3d", ilustra: ["objeto"], porSujeto: true, sujetos: [...SUJETOS_DECLARATIVOS] },
  "frase-grande": { tecnica: "2d", ilustra: ["literal"], literal: true },
  "chat-respuesta": { tecnica: "2d", ilustra: ["asistente", "pregunta", "atributos"] },
  "ficha": { tecnica: "2d", ilustra: ["ficha", "inventario"] },
  "diagrama-pasos": { tecnica: "2d", ilustra: ["proceso"] },
  "tarjetas": { tecnica: "2d", ilustra: ["opciones", "pregunta"] },
};
VISUALES["producto-cierre"].sujetos.push(...SUJETOS_DECLARATIVOS);
VISUALES["producto-cierre"].porSujetoCta = true;

// ── Transiciones de editor, por la relación entre planos ──
export const TRANSICIONES = ["corte-seco", "match-forma", "match-color", "corte-movimiento", "mascara-circulo", "mascara-forma", "zoom-a-traves", "barrido-luz", "whip-pan", "whip-tilt", "cinta", "enfoque", "empuje-paralaje"];
const POR_RELACION = {
  "mismo-objeto": ["match-forma", "corte-movimiento", "match-color"],
  causa: ["zoom-a-traves", "mascara-circulo", "empuje-paralaje"],
  contraste: ["whip-pan", "corte-seco", "whip-tilt"],
  revela: ["mascara-forma", "barrido-luz", "mascara-circulo"],
  continua: ["cinta", "corte-movimiento", "empuje-paralaje"],
  lista: ["barrido-luz", "cinta", "corte-seco"],
  tiempo: ["whip-tilt", "zoom-a-traves", "whip-pan"],
  foco: ["enfoque", "match-color", "mascara-forma"],
  cierre: ["mascara-forma", "match-forma", "zoom-a-traves"],
};
export const DUR_TRANS = { "corte-seco": 0, "match-forma": 0, "match-color": 0, "corte-movimiento": 0, "mascara-circulo": 12, "mascara-forma": 12, "zoom-a-traves": 12, "barrido-luz": 12, "whip-pan": 9, "whip-tilt": 9, cinta: 14, enfoque: 12, "empuje-paralaje": 12 };

// ── Layouts: dónde va el sujeto y dónde el titular (rectángulos en px, dentro de la zona segura) ──
export const LAYOUTS = {
  "sujeto-centro": { sujeto: { x0: 140, y0: 420, x1: 880, y1: 1210 }, titular: { x0: 96, y0: 190, x1: 920, y1: 400 }, alinear: "center" },
  "sujeto-derecha": { sujeto: { x0: 470, y0: 330, x1: 920, y1: 1220 }, titular: { x0: 96, y0: 420, x1: 470, y1: 1000 }, alinear: "left" },
  "sujeto-izquierda": { sujeto: { x0: 96, y0: 330, x1: 560, y1: 1220 }, titular: { x0: 580, y0: 420, x1: 920, y1: 1000 }, alinear: "left" },
  "sujeto-abajo": { sujeto: { x0: 120, y0: 620, x1: 900, y1: 1290 }, titular: { x0: 96, y0: 200, x1: 900, y1: 560 }, alinear: "left" },
  "sujeto-arriba": { sujeto: { x0: 120, y0: 190, x1: 900, y1: 900 }, titular: { x0: 96, y0: 960, x1: 900, y1: 1270 }, alinear: "left" },
};

// ── Movimientos de cámara/animación: cada uno UNA vez por video ──
export const MOV_3D = ["giro-revela", "dolly-arco", "grua-baja", "push-macro", "orbita-corta", "elevacion", "inclinacion-luz", "travelling-lateral"];
export const MOV_2D = ["deriva-diagonal", "empuje-lento", "paralaje-capas", "inclinacion-perspectiva", "acercamiento-foco", "paneo-guiado", "asentamiento", "barrido-lateral", "zoom-revela", "rotacion-suave", "descenso", "elevacion-2d"];

/** Parámetros de modelo por semilla (recetas variables: nunca dos iguales entre videos). */
export function paramsModelo(tipo, r) {
  switch (tipo) {
    case "celular": return {
      ancho: rango(r, 0.68, 0.8), alto: 1.5, grosor: rango(r, 0.07, 0.11), radio: rango(r, 0.06, 0.13),
      modulo: uno(r, ["isla-cuadrada", "pildora-vertical", "barra-horizontal", "circulo", "lentes-sueltas"]), lentes: uno(r, [2, 3, 3, 4]),
      marco: uno(r, ["metal-cepillado", "metal-pulido", "plastico-satinado"]), dorso: uno(r, ["vidrio-esmerilado", "vidrio-brillante", "mate-suave"]),
      botones: Math.floor(rango(r, 2, 4.99)), botonLado: uno(r, ["derecha", "izquierda", "ambos"]),
      colorIni: uno(r, ["#2B2B30", "#E8E4DC", "#3E4A3D", "#5A3A44", "#C9B9A6", "#1F2937"]), colorFin: uno(r, ["#2F6BFF", "#3B82F6", "#1E5BD8", "#4C7DFF"]),
      desgaste: rango(r, 0, 0.35), pantalla: uno(r, ["degradado", "ondas", "bloques"]),
    };
    case "caja-celular": return {
      ancho: rango(r, 0.9, 1.1), alto: rango(r, 1.6, 1.85), fondo: rango(r, 0.22, 0.34), radio: rango(r, 0.015, 0.05),
      carton: uno(r, ["#F1EEE8", "#1C1C1F", "#E6E9EE", "#2B2F3A"]), tapa: rango(r, 0.3, 0.45), grabado: uno(r, ["silueta", "linea", "punto"]),
    };
    case "hamburguesa": return {
      radio: rango(r, 0.9, 1.1), panAlto: rango(r, 0.42, 0.6), carnes: uno(r, [1, 1, 2]), queso: r() > 0.25, lechuga: r() > 0.2, tomate: r() > 0.35,
      ajonjoli: Math.floor(rango(r, 26, 70)), tostado: rango(r, 0.3, 0.8), inclinacion: rango(r, -0.18, 0.18), salsa: uno(r, ["ninguna", "amarilla", "roja"]),
    };
    case "etiqueta": return {
      ancho: rango(r, 0.8, 1.05), alto: rango(r, 1.2, 1.5), radio: rango(r, 0.05, 0.14), corte: uno(r, ["punta", "recta", "muesca"]),
      papel: uno(r, ["#F3EFE6", "#EDE7DA", "#F7F4EE"]), cordel: uno(r, ["#B9824E", "#D8D2C4", "#8E9AAF"]), giro0: rango(r, -0.5, 0.5),
    };
    case "comanda": return {
      ancho: rango(r, 0.75, 0.95), largo: rango(r, 2.1, 2.8), curva: rango(r, 0.25, 0.6), lineas: Math.floor(rango(r, 4, 7)), papel: uno(r, ["#FAF8F2", "#F4F1EA", "#FFFDF8"]),
    };
    case "tazon-tinte": return {
      radio: rango(r, 0.62, 0.78), alto: rango(r, 0.36, 0.5), nivel: rango(r, 0.55, 0.8), material: uno(r, ["ceramica", "plastico"]),
      colorTazon: uno(r, ["#F3F1EE", "#1E1E22", "#E9D9D2", "#C9D3DA"]), colorTinte: uno(r, ["#5B2333", "#7A2E1F", "#3B2A4F", "#8C4A2F", "#2A1E1A"]),
      colorMango: uno(r, ["#111114", "#D9D4CC", "#B0466A", "#2E3A4F"]), mangoLargo: rango(r, 0.7, 0.95),
    };
    case "tijeras": return {
      largo: rango(r, 1.25, 1.55), anillo: rango(r, 0.11, 0.15), ovalo: rango(r, 0.75, 1.0), aperturaMax: rango(r, 18, 32),
      acero: uno(r, ["#D7DADF", "#C9CCD2", "#E2D3B8", "#B9BEC9"]), pulido: rango(r, 0.12, 0.3),
      colorAnillo: uno(r, ["#111114", "#B0466A", "#D7DADF", "#2E3A4F"]), anilloMetal: r() > 0.5,
      colorPeine: uno(r, ["#111114", "#E6DCD3", "#B0466A", "#33302E"]), peineLargo: rango(r, 0.85, 1.1),
    };
    default: return RECETAS[tipo] ? RECETAS[tipo].params(r) : {};
  }
}

/** Producción mixta: un plano 3D con SOLO el objeto en pantalla es "protagonista" (lo renderiza
 *  Blender/Eevee como PNG con alfa); si el objeto lleva interfaz (chat, mensajes, notificaciones,
 *  etiqueta con precio, pantalla con texto) o el plano es 2D, es "con-interfaz" (three.js y 2D).
 *  No usa el azar: el plan con la misma semilla sale idéntico. */
export const VISUALES_CON_INTERFAZ = new Set(["celular-vibra", "chat-vidrio", "etiqueta-verifica", "caja-abre", "comanda-imprime", "hamburguesa-arma"]);
export const capaDe = (p) => (p.tecnica === "3d" && p.sujeto && !VISUALES_CON_INTERFAZ.has(p.visual) ? "protagonista" : "con-interfaz");

/** Diseño de la animación del plano según su visual, su duración exacta y lo que revela. */
function disenarAnim({ visual, tecnica, dur, r, usados, rol }) {
  const lista = tecnica === "2d" ? MOV_2D : MOV_3D;
  const libres = lista.filter((m) => !usados.has(m));
  const tipo = uno(r, libres.length ? libres : lista);
  usados.add(tipo);
  const easing = uno(r, Object.keys(CURVAS));
  // Ángulos y recorridos en grados/unidades; la velocidad baja si el plano es largo (no se repite el ciclo).
  const recorrido = tecnica === "2d" ? rango(r, 0.04, 0.1) : rango(r, 22, 48);
  return {
    tipo, easing, dur: +dur.toFixed(2),
    ang0: +rango(r, -35, -8).toFixed(1), ang1: +rango(r, 8, 35).toFixed(1),
    elev0: +rango(r, -6, 14).toFixed(1), elev1: +rango(r, 2, 18).toFixed(1),
    recorrido: +recorrido.toFixed(3),
    velocidad: +(recorrido / dur).toFixed(4),
    anticipacion: +rango(r, 0.04, 0.12).toFixed(3),
    // Acciones secundarias para planos largos: deriva de cámara, luz que recorre, detalle 2D.
    secundarias: dur > 2.6 ? barajar(r, ["deriva", "luz-recorre", "detalle-2d"]).slice(0, dur > 3.6 ? 2 : 1) : [],
    rol: rol ?? null,
  };
}

/** Busca la frase del storyboard en las palabras de la voz (desde `desde`). */
function ubicarFrase(words, frase, desde) {
  const objetivo = norm(frase).split(/\s+/).filter(Boolean);
  for (let i = desde; i < words.length; i++) {
    let ok = true;
    for (let k = 0; k < objetivo.length; k++) if (norm(words[i + k]?.w ?? "") !== objetivo[k]) { ok = false; break; }
    if (ok) return [i, i + objetivo.length - 1];
  }
  return null;
}

/** Chequeo de coherencia (lo que hace el guionista): ¿la imagen ilustra la frase? */
export function revisarCoherencia(plano) {
  const v = VISUALES[plano.visual];
  if (!v) return { ok: false, motivo: `visual desconocido: ${plano.visual}` };
  const palabras = new Set(norm(plano.frase).split(/\s+/));
  const anclas = (plano.ancla ?? []).map(norm);
  const faltan = anclas.filter((a) => !palabras.has(a));
  if (!anclas.length) return { ok: false, motivo: "el plano no dice qué palabras ilustra" };
  if (faltan.length) return { ok: false, motivo: `el ancla no está en la frase: ${faltan.join(", ")}` };
  const cruces = [];
  const conceptos = v.porSujeto ? [`obj-${plano.sujeto}`] : v.porSujetoCta && SUJETOS_DECLARATIVOS.has(plano.sujeto) ? [...v.ilustra, `obj-${plano.sujeto}`] : v.ilustra;
  // El texto cinético muestra la frase misma: cualquier palabra del ancla está en pantalla.
  if (v.literal) for (const a of anclas) cruces.push(`${a}→texto`);
  for (const c of conceptos) for (const a of anclas) if ((LEXICO[c] ?? []).includes(a)) cruces.push(`${a}→${c}`);
  if (!cruces.length) return { ok: false, motivo: `"${plano.visual}" ilustra ${conceptos.join("/")}, pero el ancla es ${anclas.join(", ")}` };
  if (v.sujetos && plano.sujeto && !v.sujetos.includes(plano.sujeto)) return { ok: false, motivo: `el sujeto ${plano.sujeto} no es de este visual` };
  if (!plano.porque || plano.porque.length < 20) return { ok: false, motivo: "falta el porqué del plano" };
  return { ok: true, cruces };
}

/** Del storyboard (config) + voz + semilla → plan completo y su ADN. */
export function crearPlan({ config, voz, semilla, evitar = {} }) {
  const r = rng(semilla);
  const words = voz.words;
  const total = +(Math.max(voz.durationSec, words.at(-1).end) + 0.6).toFixed(2);
  const paletas = PALETAS[config.nicho];
  // Paleta: distinta de la anterior y, si se puede, con un tono de acento lejano (más de 40°) de los últimos videos.
  const tono = (hex) => { const [R, G, B] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; if (!d) return 0; const h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; return (h * 60 + 360) % 360; };
  const distTono = (a, b) => { const d = Math.abs(tono(a) - tono(b)) % 360; return Math.min(d, 360 - d); };
  const todas = Object.values(PALETAS).flat();
  const acentosPrevios = (evitar.paletas ?? []).map((c) => todas.find((x) => x.clave === c)?.acento).filter(Boolean);
  const base = paletas.filter((p) => p.clave !== evitar.paleta);
  const lejanas = base.filter((p) => acentosPrevios.every((a) => distTono(a, p.acento) > 40));
  const paleta = uno(r, lejanas.length ? lejanas : base);
  const tipografia = { sans: uno(r, SANS.filter((s) => s !== evitar.sans)), serif: uno(r, SERIF.filter((s) => s !== evitar.serif)), escala: uno(r, ESCALAS) };

  // 1. Tiempos de cada plano desde la voz.
  let cursor = 0;
  const planos = config.planos.map((p, i) => {
    const pos = ubicarFrase(words, p.frase, cursor);
    if (!pos) throw new Error(`Plano ${i + 1}: no encuentro la frase en la voz: "${p.frase}"`);
    cursor = pos[1] + 1;
    return { ...p, i, nicho: config.nicho, w0: pos[0], w1: pos[1], ini: i === 0 ? 0 : +(words[pos[0]].start - 0.12).toFixed(3) };
  });
  planos.forEach((p, i) => {
    p.fin = i < planos.length - 1 ? planos[i + 1].ini : total; p.dur = +(p.fin - p.ini).toFixed(3);
    p.palabras = words.slice(p.w0, p.w1 + 1).map((w) => ({ w: w.w, t0: +(w.start - p.ini).toFixed(3), t1: +(w.end - p.ini).toFixed(3) }));
  });

  // 2. Coherencia, técnica, layouts, animación, modelo.
  const usadosMov = new Set();
  const layouts = Object.keys(LAYOUTS);
  let ultimoLayout = evitar.layoutInicial ?? null;
  const unaVez = new Set();
  const vistos3d = {};
  // Un diagrama de pasos no puede dejar pasos que nunca se encienden (se ve a medio hacer): todo paso debe
  // estar en `activos` de este plano, haber quedado hecho antes (índice menor) o encenderse en un diagrama posterior.
  const pasosOcultos = (p, i) => {
    if (p.visual !== "diagrama-pasos") return null;
    const pasos = p.textos?.pasos ?? []; const act = p.textos?.activos ?? pasos.map((_, k) => k);
    const lit = new Set(act); const min = Math.min(...act);
    planos.slice(i + 1).filter((q) => q.visual === "diagrama-pasos" && q.textos?.titulo === p.textos?.titulo).forEach((q) => (q.textos?.activos ?? []).forEach((k) => lit.add(k)));
    const ocultos = pasos.map((_, k) => k).filter((k) => k >= min && !lit.has(k));
    return ocultos.length ? ocultos : null;
  };
  planos.forEach((p, i) => {
    p.coherencia = revisarCoherencia(p);
    const oc = pasosOcultos(p, i);
    if (oc) p.coherencia = { ok: false, motivo: `diagrama-pasos: los pasos ${oc.map((k) => k + 1).join(", ")} nunca se encienden (quita "activos" o agrégalos en un diagrama posterior)` };
    const v = VISUALES[p.visual] ?? {};
    p.tecnica = v.tecnica ?? "2d";
    void 0;
    if (v.unaVez) { if (unaVez.has(v.unaVez)) p.coherencia = { ok: false, motivo: `recurso "${v.unaVez}" usado dos veces` }; unaVez.add(v.unaVez); }
    // Los layouts laterales (rectángulo angosto y alto) son para sujetos 3D altos; el 2D necesita ancho.
    const aptos = p.layouts ?? (p.tecnica === "2d" ? ["sujeto-centro", "sujeto-abajo", "sujeto-arriba"] : layouts);
    const opciones = aptos.filter((l) => l !== ultimoLayout).length ? aptos.filter((l) => l !== ultimoLayout) : aptos;
    p.layout = p.rol === "cta" ? "sujeto-arriba" : uno(r, opciones);
    ultimoLayout = p.layout;
    p.anim = disenarAnim({ visual: p.visual, tecnica: p.tecnica, dur: p.dur, r, usados: usadosMov, rol: p.rol });
    p.semilla = Math.floor(r() * 1e9);
    if (p.sujeto && p.tecnica !== "2d") {
      // Un objeto que vuelve lo hace con otro ángulo, otra luz y otra acción: mismo modelo, plano nuevo.
      vistos3d[p.sujeto] ??= paramsModelo(p.sujeto, rng(semilla * 7 + p.sujeto.length * 131 + (evitar.sal?.[p.sujeto] ?? 0) * 7919));
      p.modelo = vistos3d[p.sujeto];
      p.luz = { lado: uno(r, [-1, 1]), altura: +rango(r, 0.4, 1).toFixed(2), rimFuerza: +rango(r, 2.2, 4.5).toFixed(2), temperatura: uno(r, ["fria", "neutra", "calida"]) };
      p.fondo3d = uno(r, ["estudio-infinito", "superficie", "ambiente-local", "degradado"]);
      p.acento = paleta.acento;
    } else {
      p.fondo2d = uno(r, ["degradado-radial", "reticula", "ambiente-local", "cinta-fondo"]);
    }
    p.entradaTexto = null;
    p.capa = capaDe(p);
  });

  // 3. Titulares: entradas variadas, nunca la misma dos veces seguidas.
  const ENTRADAS = ["mascara", "desenfoque", "tracking", "barrido-luz", "subida", "escala"];
  let ultimaEntrada = null;
  planos.forEach((p) => { if (p.titular) { p.entradaTexto = uno(r, ENTRADAS.filter((e) => e !== ultimaEntrada)); ultimaEntrada = p.entradaTexto; } });

  // 4. Transiciones: por relación, sin repetir en el video y con secuencia distinta al video anterior.
  const usadas = new Set();
  const previa = evitar.transiciones ?? [];
  planos.forEach((p, i) => {
    if (i === 0) { p.transicion = null; return; }
    let cand = (POR_RELACION[p.relacion] ?? TRANSICIONES).filter((t) => !usadas.has(t));
    if (previa[i - 1]) cand = cand.filter((t) => t !== previa[i - 1]).concat(cand.filter((t) => t === previa[i - 1]));
    if (!cand.length) cand = TRANSICIONES.filter((t) => !usadas.has(t));
    const t = cand.length > 1 && cand[0] === previa[i - 1] ? cand[1] : cand[Math.floor(r() * Math.min(2, cand.length))] ?? "corte-seco";
    usadas.add(t);
    p.transicion = t;
    p.transDur = DUR_TRANS[t] ?? 0;
  });

  // 5. Proporción 3D (objetivo 30–40 %).
  const t3d = planos.filter((p) => p.tecnica !== "2d").reduce((s, p) => s + p.dur, 0) // mixto cuenta entero: el objeto 3D está en pantalla todo el plano;
  const adn = adnDe({ planos, paleta, tipografia });
  return {
    fps: FPS, total, cuadros: Math.ceil(total * FPS), semilla, nicho: config.nicho, paleta, tipografia,
    cta: config.cta, planos, words,
    proporcion3d: +(t3d / total).toFixed(3),
    coherencia: { ok: planos.every((p) => p.coherencia.ok), fallas: planos.filter((p) => !p.coherencia.ok).map((p) => ({ plano: p.i + 1, motivo: p.coherencia.motivo })) },
    adn,
  };
}

// ── ADN del video y distancia contra otros (0 = idénticos, 1 = nada en común) ──
export function adnDe({ planos, paleta, tipografia }) {
  return {
    paleta: paleta.clave, tipografia: `${tipografia.sans}|${tipografia.serif}`,
    modelos: Object.fromEntries(planos.filter((p) => p.modelo).map((p) => [p.sujeto, p.modelo])),
    animaciones: planos.map((p) => ({ tipo: p.anim.tipo, easing: p.anim.easing, ang0: p.anim.ang0, ang1: p.anim.ang1, velocidad: p.anim.velocidad })),
    camaras: planos.map((p) => p.anim.tipo),
    transiciones: planos.slice(1).map((p) => p.transicion),
    layouts: planos.map((p) => p.layout),
    visuales: planos.map((p) => p.visual),
  };
}

function simParams(a, b) {
  const claves = Object.keys(a).filter((k) => k in b);
  if (!claves.length) return 0;
  let s = 0;
  for (const k of claves) {
    // Un parámetro "se parece" si es igual (texto/booleano) o si difiere menos de 6 % (número).
    if (typeof a[k] === "number") s += Math.abs(a[k] - b[k]) <= 0.06 * Math.max(Math.abs(a[k]), Math.abs(b[k]), 1e-6) ? 1 : 0;
    else s += a[k] === b[k] ? 1 : 0;
  }
  return s / claves.length;
}
function simSecuencia(a, b) {
  const n = Math.max(a.length, b.length);
  if (!n) return 0;
  let s = 0;
  for (let i = 0; i < n; i++) if (a[i] && a[i] === b[i]) s++;
  return s / n;
}
function simAnim(a, b) {
  const n = Math.max(a.length, b.length);
  let s = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) s += simParams(a[i], b[i]);
  return n ? s / n : 0;
}
/** Similitud (0–1) por parte: modelo, animación, cámara, transición. */
export function compararAdn(x, y) {
  const modelos = {};
  for (const [k, v] of Object.entries(x.modelos)) if (y.modelos[k]) modelos[k] = +simParams(v, y.modelos[k]).toFixed(2);
  return {
    modelos,
    modelo_max: Math.max(0, ...Object.values(modelos)),
    animacion: +simAnim(x.animaciones, y.animaciones).toFixed(2),
    camara: +simSecuencia(x.camaras, y.camaras).toFixed(2),
    transicion: +simSecuencia(x.transiciones, y.transiciones).toFixed(2),
    paleta: x.paleta === y.paleta ? 1 : 0,
  };
}
