/**
 * NovekaHistoria — plantilla del formato 2 "Historias de emprendedores" (skill diseno-noveka, formato F12).
 *
 * Estilo cartoon 2.5D: escenario en perspectiva dibujado por capas (fondo, piso, personajes, mueble del
 * frente) con luces, sombras y un paralaje suave; personajes de cabeza grande con boca sincronizada a la voz.
 * Todo en SVG dentro de Remotion: gratis, igual en cada render y sin blur (el blur titila en el render).
 *
 * Contrato con render/render_app.py (igual que la v2):
 * - Se guarda tal cual en video_code.code y se escribe como src/NovekaVideo.tsx.
 * - Registra la composición "NovekaVideo" (1080x1920, 30 fps) con registerRoot.
 * - Recibe props { hasAudio, audioFile, scenes }. `scenes` no manda: TODO sale de la voz real (VOZ).
 * - Solo usa "react" y "remotion".
 *
 * Qué cambia por video (entre ▼▼▼ y ▲▲▲): VOZ, KEYWORDS, BRAND, ESCENAS. Lo arma tools/armar.mjs con
 * "plantilla": "historia" en la config. Escenarios y personajes salen de las librerías ESCENARIOS y REPARTO.
 * Los personajes son de EJEMPLO: la etiqueta "Historia de ejemplo" se ve en pantalla todo el video.
 */
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";

// ───────────────────────── Tipos ─────────────────────────

type Word = { w: string; start: number; end: number; scene: number };
type VozData = { durationSec: number; words: Word[] };
type SceneProp = { id?: string; durationSec?: number };
type NovekaVideoProps = { hasAudio: boolean; audioFile: string; scenes: SceneProp[] };

type Expr = "preocupado" | "estresado" | "alivio" | "feliz" | "neutral" | "sorpresa" | "cansado" | "duda";
type Pose = "abajo" | "celular" | "caderas" | "saluda" | "cabeza" | "senala" | "brazos";
type EscenarioId = "panaderia" | "taller" | "consultorio" | "restaurante" | "ferreteria"
  | "ropa" | "celulares" | "videojuegos" | "comidarapida" | "elegante" | "barberia" | "tienda" | "casa";
type RolId = keyof typeof REPARTO;
type EnEscena = {
  quien: RolId;
  x: number; // centro horizontal (60–1020)
  plano?: "torso" | "cuerpo"; // torso = detrás del mueble del frente; cuerpo = de pie en el piso, delante
  expr?: Expr;
  exprDesde?: { at: string | number; nth?: number; expr: Expr }; // cambia de gesto en esa palabra
  pose?: Pose;
  habla?: boolean; // si mueve la boca con la voz (solo si la voz es suya, en primera persona)
  mira?: number; // -1 izquierda … 1 derecha
  voltear?: boolean;
  escala?: number;
};
type Mensaje = { de: "cliente" | "bot"; t: string; at: string | number; nth?: number };
type PropTipo = "frasco" | "vaso-sopa" | "reloj" | "postits" | "factura" | "celular-mesa" | "taza" | "cuaderno" | "caja" | "calendario";
type PropHist = { tipo: PropTipo; x: number; y?: number; texto?: string; capa?: "medio" | "cerca"; escala?: number; hora?: number };
type Notif = { de: string; t: string; at: string | number; nth?: number; hora?: string };
type Scene = {
  kind: "historia" | "solucion" | "inserto" | "cta";
  // encuadre: corte de plano SIN movimiento (no es cámara): general = todo el local; medio = torso del
  // protagonista; primer = su cara. Da variedad de planos sin titilar. El foco es `foco` (índice en personajes, 0 por defecto).
  encuadre?: "general" | "medio" | "primer";
  foco?: number;
  // solo "inserto": pantalla bloqueada del celular con notificaciones que entran en su palabra (el mensaje
  // literal del cliente, o la pila de mensajes sin responder). Ideal para el gancho.
  inserto?: { hora: string; notifs: Notif[]; contador?: { desde: number; hasta: number; at: string | number; nth?: number } };
  escenario?: EscenarioId;
  hora?: "dia" | "noche";
  personajes?: EnEscena[];
  rotulo?: string; // tarjeta de lugar/hora: "11:00 p. m."
  camara?: "quieta" | "acercar" | "alejar";
  celular?: { titulo: string; mensajes: Mensaje[] }; // solo "solucion": el asistente de Noveka en acción
  // SERIE (historias de superación): color de ánimo por escena, lluvia y texto de cuarta pared
  animo?: "normal" | "triste" | "tension" | "esperanza" | "triunfo";
  lluvia?: boolean;
  aCamara?: string; // texto corto que el personaje "le dice" al espectador (cuarta pared), en globo grande
  // Fase 2 (2026-12-10): props que CUENTAN la historia (un frasco "DOMINGOS", la sopa instantánea a las 11 p. m.…)
  props?: PropHist[];
  luz?: "ventana" | "lampara" | "pantalla"; // de dónde sale el cono de luz con polvo (por defecto: ventana)
};

// ───────────────────────── ▼ Datos del video ─────────────────────────

// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = {"durationSec":22.64,"words":[{"w":"Una","start":0.08,"end":0.24,"scene":0},{"w":"de","start":0.32,"end":0.36,"scene":0},{"w":"la","start":0.4,"end":0.48,"scene":0},{"w":"tarde,","start":0.56,"end":1.04,"scene":0},{"w":"y","start":1.2,"end":1.28,"scene":0},{"w":"la","start":1.32,"end":1.36,"scene":0},{"w":"cocina","start":1.44,"end":1.84,"scene":0},{"w":"está","start":1.96,"end":2.16,"scene":0},{"w":"llena.","start":2.24,"end":2.92,"scene":0},{"w":"Doña","start":3.2,"end":3.44,"scene":1},{"w":"Luz","start":3.52,"end":3.68,"scene":1},{"w":"sirve","start":3.72,"end":3.92,"scene":1},{"w":"almuerzos","start":4,"end":4.48,"scene":1},{"w":"sin","start":4.6,"end":4.72,"scene":1},{"w":"parar,","start":4.8,"end":5.28,"scene":1},{"w":"y","start":5.44,"end":5.467,"scene":1},{"w":"el","start":5.493,"end":5.52,"scene":1},{"w":"celular","start":5.6,"end":6,"scene":1},{"w":"vibra","start":6.08,"end":6.4,"scene":1},{"w":"en","start":6.44,"end":6.48,"scene":1},{"w":"el","start":6.52,"end":6.56,"scene":1},{"w":"mesón.","start":6.68,"end":7.28,"scene":1},{"w":"Es","start":7.6,"end":7.76,"scene":2},{"w":"una","start":7.8,"end":7.84,"scene":2},{"w":"empresa:","start":7.92,"end":8.8,"scene":2},{"w":"veinticinco","start":8.84,"end":9.52,"scene":2},{"w":"almuerzos","start":9.6,"end":9.92,"scene":2},{"w":"navideños","start":10,"end":10.48,"scene":2},{"w":"para","start":10.56,"end":10.64,"scene":2},{"w":"el","start":10.68,"end":10.72,"scene":2},{"w":"viernes.","start":10.8,"end":11.6,"scene":2},{"w":"Ella","start":11.68,"end":11.84,"scene":3},{"w":"contesta","start":11.96,"end":12.24,"scene":3},{"w":"a","start":12.28,"end":12.32,"scene":3},{"w":"las","start":12.4,"end":12.48,"scene":3},{"w":"cuatro.","start":12.56,"end":13.2,"scene":3},{"w":"La","start":13.24,"end":13.28,"scene":3},{"w":"empresa","start":13.48,"end":13.68,"scene":3},{"w":"ya","start":13.84,"end":13.92,"scene":3},{"w":"reservó","start":14,"end":14.373,"scene":3},{"w":"en","start":14.427,"end":14.48,"scene":3},{"w":"otro","start":14.52,"end":14.64,"scene":3},{"w":"lado.","start":14.72,"end":15.16,"scene":3},{"w":"Con","start":15.493,"end":15.52,"scene":4},{"w":"un","start":15.56,"end":15.6,"scene":4},{"w":"asistente,","start":15.68,"end":16.4,"scene":4},{"w":"el","start":16.48,"end":16.56,"scene":4},{"w":"pedido","start":16.64,"end":16.88,"scene":4},{"w":"se","start":16.96,"end":17.04,"scene":4},{"w":"toma","start":17.12,"end":17.36,"scene":4},{"w":"solo:","start":17.44,"end":18,"scene":4},{"w":"día,","start":18.16,"end":18.4,"scene":4},{"w":"personas","start":18.48,"end":19.04,"scene":4},{"w":"y","start":19.08,"end":19.12,"scene":4},{"w":"menú,","start":19.24,"end":19.68,"scene":4},{"w":"anotado.","start":19.76,"end":20.64,"scene":4},{"w":"Comenta","start":20.773,"end":20.96,"scene":5},{"w":"CENA","start":21.04,"end":21.36,"scene":5},{"w":"y","start":21.4,"end":21.44,"scene":5},{"w":"te","start":21.52,"end":21.6,"scene":5},{"w":"mando","start":21.72,"end":21.84,"scene":5},{"w":"la","start":21.88,"end":21.92,"scene":5},{"w":"checklist.","start":22,"end":22.72,"scene":5}]};

const KEYWORDS: string[] = ["cocina","celular","navideños","otro","anotado","cena"];

const BRAND = {
  "ctaWord": "CENA",
  "ctaResource": "",
  "etiqueta": "Historia de ejemplo",
  "ctaSub": "y te decimos cómo",
  "ctaModo": "comenta",
  "serie": "",
  "capitulo": ""
};

const ESCENAS: Scene[] = [
  {
    "kind": "historia",
    "escenario": "restaurante",
    "hora": "dia",
    "camara": "acercar",
    "rotulo": "1:00 p. m.",
    "personajes": [
      {
        "quien": "cocinera",
        "x": 400,
        "expr": "estresado",
        "pose": "abajo",
        "mira": -0.2
      }
    ],
    "props": [
      {
        "tipo": "celular-mesa",
        "x": 760,
        "texto": "12"
      },
      {
        "tipo": "reloj",
        "x": 900,
        "y": 520,
        "hora": 13
      }
    ],
    "luz": "ventana"
  },
  {
    "kind": "historia",
    "escenario": "restaurante",
    "hora": "dia",
    "camara": "quieta",
    "personajes": [
      {
        "quien": "cocinera",
        "x": 400,
        "expr": "preocupado",
        "pose": "celular",
        "mira": -0.2
      },
      {
        "quien": "mesero",
        "x": 860,
        "expr": "neutral",
        "pose": "abajo",
        "plano": "cuerpo",
        "escala": 0.82,
        "voltear": true,
        "mira": -1
      }
    ],
    "props": [
      {
        "tipo": "celular-mesa",
        "x": 640,
        "texto": "14"
      },
      {
        "tipo": "cuaderno",
        "x": 180,
        "texto": "PEDIDOS",
        "capa": "cerca",
        "y": 1700
      }
    ],
    "luz": "lampara"
  },
  {
    "kind": "historia",
    "escenario": "restaurante",
    "hora": "dia",
    "camara": "acercar",
    "personajes": [
      {
        "quien": "cocinera",
        "x": 400,
        "expr": "sorpresa",
        "pose": "celular",
        "mira": -0.2
      }
    ],
    "props": [
      {
        "tipo": "postits",
        "x": 820,
        "y": 700
      },
      {
        "tipo": "celular-mesa",
        "x": 720,
        "texto": "15"
      }
    ],
    "luz": "pantalla",
    "encuadre": "medio"
  },
  {
    "kind": "historia",
    "escenario": "restaurante",
    "hora": "dia",
    "camara": "alejar",
    "rotulo": "4:00 p. m.",
    "personajes": [
      {
        "quien": "cocinera",
        "x": 400,
        "expr": "cansado",
        "pose": "cabeza",
        "mira": -0.2
      }
    ],
    "props": [
      {
        "tipo": "reloj",
        "x": 880,
        "y": 520,
        "hora": 16
      },
      {
        "tipo": "taza",
        "x": 720
      },
      {
        "tipo": "vaso-sopa",
        "x": 160,
        "capa": "cerca",
        "y": 1720,
        "texto": "ALMUERZO"
      }
    ],
    "luz": "ventana"
  },
  {
    "kind": "solucion",
    "escenario": "restaurante",
    "hora": "dia",
    "camara": "quieta",
    "personajes": [
      {
        "quien": "cocinera",
        "x": 270,
        "expr": "feliz",
        "pose": "brazos",
        "mira": 0.3
      }
    ],
    "celular": {
      "titulo": "Restaurante (ejemplo)",
      "mensajes": [
        {
          "de": "cliente",
          "t": "Hola, 25 almuerzos navideños para el viernes 18",
          "at": "asistente"
        },
        {
          "de": "bot",
          "t": "¡Listo! Viernes 18, 25 personas, menú navideño. Quedó anotado.",
          "at": "anotado"
        }
      ]
    },
    "props": [
      {
        "tipo": "cuaderno",
        "x": 200,
        "texto": "VIERNES 18",
        "capa": "cerca",
        "y": 1720
      }
    ]
  },
  {
    "kind": "cta"
  }
];
// ▲▲▲ Fin de lo que cambia por video ▲▲▲

// ───────────────────────── Constantes ─────────────────────────

const FPS = 30;
const W = 1080;
const H = 1920;
const INK = "#1B1B22";
const T = { bg0: "#05070B", text: "#F8FAFC", ice: "#60A5FA", electric: "#3B82F6", sapphire: "#1D4ED8", muted: "#94A3B8", font: "Inter, 'Liberation Sans', Arial, sans-serif" };
const SAFE = { top: 230, bottom: 420, left: 60, right: 140 };
const APPLE = Easing.bezier(0.16, 1, 0.3, 1);
const VP = { x: 540, y: 800 }; // punto de fuga
const FLOOR_Y = 1170; // donde la pared del fondo toca el piso
const COUNTER_Y = 1210; // borde superior del mueble del frente

// ───────────────────────── Tiempos desde la voz ─────────────────────────

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
const at = (word: string | number, nth = 0): number => {
  if (typeof word === "number") return word;
  const hits = VOZ.words.filter((w) => norm(w.w) === norm(word));
  return hits[nth] ? hits[nth].start : 0;
};
const nScenes = Math.max(1, ESCENAS.length);
const sceneStart = (i: number): number => {
  if (i === 0) return 0;
  const first = VOZ.words.find((w) => w.scene === i);
  return first ? Math.max(0, first.start - 0.12) : (VOZ.durationSec * i) / nScenes;
};
const sceneEnd = (i: number): number => (i >= nScenes - 1 ? VOZ.durationSec + 0.8 : sceneStart(i + 1));
const TOTAL_SEC = VOZ.durationSec + 0.8;
const currentScene = (t: number): number => {
  let k = 0;
  for (let i = 0; i < nScenes; i++) if (t >= sceneStart(i)) k = i;
  return k;
};
const useSec = () => useCurrentFrame() / FPS;
const pop = (t: number, start: number, dur = 0.45) =>
  interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ───────────────────────── Boca sincronizada (sílabas y vocales) ─────────────────────────
// Cada palabra se parte en sílabas aproximadas (grupos de vocales). La boca abre y cierra una vez por
// sílaba con una curva suave, la abertura depende de la vocal (a abre más, i casi nada, o/u redondean)
// y se promedia con los cuadros vecinos para que no tiemble. Entre palabras se cierra despacio.

type Silaba = { a: number; b: number; v: string };
const SILABAS: Silaba[] = VOZ.words.flatMap((w) => {
  const groups = norm(w.w).match(/[aeiouáéíóú]+/g) ?? ["a"];
  const n = groups.length;
  const d = Math.max(0.06, w.end - w.start);
  return groups.map((g, k) => {
    const v = /[aá]/.test(g) ? "a" : /[oó]/.test(g) ? "o" : /[uú]/.test(g) ? "u" : /[eé]/.test(g) ? "e" : "i";
    return { a: w.start + (d * k) / n, b: w.start + (d * (k + 1)) / n, v };
  });
});
const VOCAL: Record<string, { open: number; ancho: number }> = {
  a: { open: 1, ancho: 1 },
  e: { open: 0.62, ancho: 1.12 },
  i: { open: 0.38, ancho: 1.18 },
  o: { open: 0.8, ancho: 0.72 },
  u: { open: 0.5, ancho: 0.58 },
};
const bocaRaw = (t: number): { open: number; ancho: number } => {
  for (const s of SILABAS) {
    if (t >= s.a - 0.03 && t <= s.b + 0.03) {
      const u = clamp01((t - s.a + 0.03) / (s.b - s.a + 0.06));
      const env = Math.sin(Math.PI * u); // abre y cierra una vez por sílaba
      const vc = VOCAL[s.v];
      return { open: vc.open * (0.3 + 0.7 * env), ancho: vc.ancho };
    }
  }
  return { open: 0, ancho: 1 };
};
const boca = (t: number): { open: number; ancho: number } => {
  const f = 1 / FPS;
  const ks = [-1, 0, 1];
  const wts = [0.22, 0.56, 0.22];
  let open = 0;
  let ancho = 0;
  ks.forEach((k, n) => {
    const r = bocaRaw(t + k * f);
    open += r.open * wts[n];
    ancho += (r.open > 0 ? r.ancho : 1) * wts[n];
  });
  return { open, ancho };
};

// ───────────────────────── Reparto (personajes consistentes) ─────────────────────────
// Cada rol se ve SIEMPRE igual en todos los videos. Para un personaje nuevo, agrega un rol aquí.

type Look = {
  nombre: string;
  camisa: string;
  pantalon: string;
  pelo: "corto" | "mono" | "largo" | "cola" | "calvo" | "rizado";
  colorPelo: string;
  acc?: "gorro" | "delantal" | "gorra" | "overol" | "bata" | "chaleco" | "corbata";
  accColor?: string;
  bigote?: boolean;
  gafas?: boolean;
  mejillas?: string;
};
const REPARTO = {
  panadero: { nombre: "Don Julio", camisa: "#F4EFE6", pantalon: "#3A3F4B", pelo: "corto", colorPelo: "#2B1B14", acc: "gorro", accColor: "#D9673F", bigote: true } as Look,
  panadera: { nombre: "Doña Rosa", camisa: "#E7836C", pantalon: "#3A3F4B", pelo: "mono", colorPelo: "#3A2218", acc: "delantal", accColor: "#F5F1E8" } as Look,
  mecanico: { nombre: "Fredy", camisa: "#2D5BA8", pantalon: "#2D5BA8", pelo: "corto", colorPelo: "#1A1210", acc: "overol", accColor: "#244C8F", bigote: false } as Look,
  odontologa: { nombre: "Dra. Paola", camisa: "#E8F4F8", pantalon: "#4A6FA5", pelo: "largo", colorPelo: "#4A2A1A", acc: "bata", accColor: "#FFFFFF", gafas: true } as Look,
  cocinera: { nombre: "Doña Luz", camisa: "#F2C14E", pantalon: "#3A3F4B", pelo: "cola", colorPelo: "#2A1810", acc: "delantal", accColor: "#C0392B" } as Look,
  mesero: { nombre: "Camilo", camisa: "#1F2937", pantalon: "#111827", pelo: "rizado", colorPelo: "#1A1210", acc: "delantal", accColor: "#7C2D12" } as Look,
  ferretero: { nombre: "Don Hernán", camisa: "#5B6B7A", pantalon: "#3A3F4B", pelo: "calvo", colorPelo: "#5A4A3A", acc: "chaleco", accColor: "#EA7A1F", bigote: true, gafas: true } as Look,
  cliente: { nombre: "Cliente", camisa: "#3B82F6", pantalon: "#1F2937", pelo: "corto", colorPelo: "#2B1B14", acc: "gorra", accColor: "#1D4ED8" } as Look,
  clienta: { nombre: "Clienta", camisa: "#A855F7", pantalon: "#374151", pelo: "largo", colorPelo: "#1A1210" } as Look,
  asesor: { nombre: "Asesor Noveka", camisa: "#1D4ED8", pantalon: "#0B0F17", pelo: "corto", colorPelo: "#1A1210", acc: "corbata", accColor: "#60A5FA" } as Look,
  // nuevos (2026-12-10): más nichos y la serie de superación
  vendedora: { nombre: "Valentina", camisa: "#EC4899", pantalon: "#1F2937", pelo: "largo", colorPelo: "#2A1A12", mejillas: "#F9A8D4" } as Look,
  vendedor: { nombre: "Andrés", camisa: "#0EA5E9", pantalon: "#1E293B", pelo: "corto", colorPelo: "#111111", acc: "corbata", accColor: "#0F172A" } as Look,
  gamer: { nombre: "Santi", camisa: "#7C3AED", pantalon: "#111827", pelo: "rizado", colorPelo: "#140D0A", acc: "gorra", accColor: "#22D3EE" } as Look,
  cajero: { nombre: "Kevin", camisa: "#DC2626", pantalon: "#1F2937", pelo: "corto", colorPelo: "#1A1210", acc: "gorra", accColor: "#FACC15" } as Look,
  chef: { nombre: "Chef Mauricio", camisa: "#F8FAFC", pantalon: "#111827", pelo: "corto", colorPelo: "#2B1B14", acc: "gorro", accColor: "#F8FAFC", bigote: true } as Look,
  barbero: { nombre: "Jhon", camisa: "#111827", pantalon: "#111827", pelo: "corto", colorPelo: "#0A0A0A", acc: "delantal", accColor: "#374151", bigote: true } as Look,
  tendero: { nombre: "Don Álvaro", camisa: "#65A30D", pantalon: "#3A3F4B", pelo: "calvo", colorPelo: "#4A3A2A", acc: "delantal", accColor: "#F5F1E8", bigote: true } as Look,
  emprendedora: { nombre: "Marcela", camisa: "#F59E0B", pantalon: "#334155", pelo: "cola", colorPelo: "#1F140E" } as Look,
  emprendedor: { nombre: "Yeison", camisa: "#64748B", pantalon: "#1E293B", pelo: "rizado", colorPelo: "#0F0A08" } as Look,
  mama: { nombre: "Doña Gloria", camisa: "#A78BFA", pantalon: "#3F3F46", pelo: "mono", colorPelo: "#9CA3AF", gafas: true } as Look,
};

// El pelo va en dos capas: "atras" (detrás de la cabeza: melena, moño, cola) y "frente" (flequillo).
const Pelo: React.FC<{ look: Look; capa: "atras" | "frente" }> = ({ look, capa }) => {
  const c = look.colorPelo;
  const sw = 8;
  const st = { fill: c, stroke: INK, strokeWidth: sw, strokeLinejoin: "round" as const };
  if (capa === "atras") {
    if (look.pelo === "mono") return <circle cx="0" cy="-160" r="52" {...st} />;
    if (look.pelo === "largo") return <path d="M-162 -20 C -170 -150 -80 -172 0 -172 C 80 -172 170 -150 162 -20 L 176 190 C 140 214 60 200 0 196 C -60 200 -140 214 -176 190 Z" {...st} />;
    if (look.pelo === "cola") return <path d="M100 -120 C 210 -110 220 50 176 140 C 160 50 150 -20 96 -60 Z" {...st} />;
    return null;
  }
  if (look.pelo === "calvo") return <path d="M-150 -10 C -150 -40 -140 -60 -128 -70 L -118 -20 Z M150 -10 C 150 -40 140 -60 128 -70 L 118 -20 Z" {...st} />;
  if (look.pelo === "rizado")
    return <g {...st}>{[-120, -70, -20, 30, 80, 125].map((x, n) => <circle key={n} cx={x} cy={-118 - (n % 2) * 18 + Math.abs(x) * 0.25} r="44" />)}</g>;
  if (look.pelo === "largo") return <path d="M-152 -10 C -160 -130 -80 -162 0 -162 C 80 -162 160 -130 152 -10 C 130 -80 70 -104 20 -98 C -10 -70 -60 -60 -110 -70 C -130 -50 -146 -30 -152 -10 Z" {...st} />;
  if (look.pelo === "mono" || look.pelo === "cola") return <path d="M-152 -4 C -162 -130 -80 -162 0 -162 C 80 -162 162 -130 152 -4 C 110 -80 40 -100 -10 -96 C -70 -96 -130 -64 -152 -4 Z" {...st} />;
  return <path d="M-148 -20 C -156 -130 -80 -160 0 -160 C 80 -160 156 -130 148 -20 C 130 -70 90 -84 40 -80 C 10 -100 -40 -100 -60 -80 C -100 -84 -130 -70 -148 -20 Z" {...st} />;
};

// Personaje de cabeza grande, línea negra y volumen con luz lateral (2.5D).
const Personaje: React.FC<{ e: EnEscena; t: number; seed: number }> = ({ e, t, seed }) => {
  const look: Look = REPARTO[e.quien];
  const expr: Expr = e.exprDesde && t >= at(e.exprDesde.at, e.exprDesde.nth ?? 0) ? e.exprDesde.expr : e.expr ?? "neutral";
  const pose = e.pose ?? "abajo";
  const s = e.escala ?? (e.plano === "cuerpo" ? 0.9 : 1.02);
  const y = e.plano === "cuerpo" ? 1730 : 1420;
  const resp = Math.sin(t * 2.2 + seed) * 2;
  const respira = 1 + 0.013 * Math.sin(t * 2.2 + seed); // respiración visible: el torso crece y baja desde la base
  const fb = Math.floor(t * FPS + seed * 17) % 110;
  const blink = fb < 2 ? 0.1 : fb < 4 ? 0.5 : 1;
  const b = e.habla ? boca(t) : { open: 0, ancho: 1 };
  const ceja = expr === "preocupado" || expr === "estresado" || expr === "cansado" ? 1 : 0; // 1 = extremo interior arriba (angustia)
  const sube = expr === "sorpresa" ? 22 : expr === "feliz" || expr === "alivio" ? 8 : 0; // cejas arriba enteras
  const sudor = expr === "estresado" ? 0.6 + 0.4 * Math.sin(t * 2) : expr === "preocupado" ? 0.85 : 0;
  const mira = e.mira ?? 0;
  const ojoR = expr === "sorpresa" ? 30 : expr === "cansado" ? 12 : 23; // cansado: párpados a media asta
  const sk = INK;
  const brazo = (d: string, k: number) => <path key={k} d={d} fill="none" stroke={sk} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />;
  const mano = (x: number, yy: number, k: number) => <circle key={`m${k}`} cx={x} cy={yy} r="17" fill="#FBFAF7" stroke={sk} strokeWidth="6" />;
  const wave = Math.sin(t * 5 + seed) * 12;
  const brazos: React.ReactNode[] =
    pose === "celular" ? [brazo("M-86 -420 Q -132 -330 -44 -318", 0), brazo("M86 -420 Q 124 -330 40 -322", 1)]
    : pose === "caderas" ? [brazo("M-86 -420 L -150 -335 L -92 -268", 0), brazo("M86 -420 L 150 -335 L 92 -268", 1)]
    : pose === "saluda" ? [brazo("M-86 -420 L -126 -252", 0), brazo(`M86 -420 L 170 -520 L ${196 + wave} -616`, 1), mano(-126, -252, 0), mano(196 + wave, -616, 1)]
    : pose === "cabeza" ? [brazo("M-86 -420 L -170 -560 L -128 -690", 0), brazo("M86 -420 L 170 -560 L 128 -690", 1), mano(-128, -690, 0), mano(128, -690, 1)]
    : pose === "senala" ? [brazo("M-86 -420 L -126 -252", 0), brazo("M86 -420 L 200 -430 L 290 -460", 1), mano(-126, -252, 0), mano(290, -460, 1)]
    : pose === "brazos" ? [brazo("M-86 -420 Q -40 -330 70 -350", 0), brazo("M86 -420 Q 40 -310 -70 -340", 1)]
    : [brazo("M-86 -420 L -124 -252", 0), brazo("M86 -420 L 124 -252", 1), mano(-124, -252, 0), mano(124, -252, 1)];
  // forma de la boca
  const mw = 40 * b.ancho + 8;
  const mh = 6 + 62 * b.open;
  const bocaCerrada =
    expr === "feliz" || expr === "alivio" ? <path d="M-52 46 Q 0 100 52 46" fill="none" stroke={sk} strokeWidth="8" strokeLinecap="round" />
    : expr === "preocupado" ? <path d="M-40 66 Q 0 46 40 66" fill="none" stroke={sk} strokeWidth="8" strokeLinecap="round" />
    : expr === "estresado" ? (<g><rect x="-48" y="44" width="96" height="34" rx="10" fill="#fff" stroke={sk} strokeWidth="6" /><path d="M-48 61 h96 M-16 44 v34 M16 44 v34" stroke={sk} strokeWidth="4" /></g>)
    : expr === "sorpresa" ? <ellipse cx="0" cy="60" rx="20" ry="24" fill="#6B2525" stroke={sk} strokeWidth="6" />
    : expr === "cansado" ? <path d="M-34 62 Q 0 56 34 62" fill="none" stroke={sk} strokeWidth="8" strokeLinecap="round" />
    : expr === "duda" ? <path d="M-30 64 Q 6 60 40 50" fill="none" stroke={sk} strokeWidth="8" strokeLinecap="round" />
    : <path d="M-36 58 Q 0 66 36 58" fill="none" stroke={sk} strokeWidth="8" strokeLinecap="round" />;
  const hablando = b.open > 0.04;
  return (
    <g transform={`translate(${e.x} ${y}) scale(${e.voltear ? -s : s} ${s})`}>
      {e.plano === "cuerpo" && (<>
        <ellipse cx="0" cy="6" rx="130" ry="24" fill="#000" opacity="0.25" />
        <path d="M-30 -232 L -42 -12" stroke={look.pantalon} strokeWidth="30" strokeLinecap="round" />
        <path d="M30 -232 L 42 -12" stroke={look.pantalon} strokeWidth="30" strokeLinecap="round" />
        <path d="M-30 -232 L -42 -12 M30 -232 L 42 -12" stroke="#000" strokeWidth="30" strokeLinecap="round" opacity="0.08" transform="translate(6 0)" />
        <path d="M-44 -6 Q -82 -8 -86 6 L -30 8 Z M44 -6 Q 82 -8 86 6 L 30 8 Z" fill="#141418" stroke={sk} strokeWidth="6" strokeLinejoin="round" />
      </>)}
      <g transform={`translate(0 ${resp}) scale(1 ${respira})`}>
        {/* torso con volumen */}
        <path d="M-98 -228 C -104 -420 -72 -472 0 -472 C 72 -472 104 -420 98 -228 Z" fill={look.camisa} stroke={sk} strokeWidth="9" strokeLinejoin="round" />
        <path d="M34 -462 C 84 -440 96 -380 94 -236 L 60 -236 C 64 -356 58 -420 34 -462 Z" fill="#fff" opacity="0.16" />
        <path d="M-94 -300 C -60 -290 -40 -240 -40 -230 L -98 -228 Z" fill="#000" opacity="0.12" />
        {/* cuello de la camisa */}
        <path d="M-40 -468 L 0 -430 L 40 -468" fill="none" stroke={sk} strokeWidth="7" strokeLinejoin="round" />
        {look.acc === "delantal" && (<>
          <path d="M-70 -410 L70 -410 L84 -230 L-84 -230 Z" fill={look.accColor} stroke={sk} strokeWidth="7" strokeLinejoin="round" />
          <path d="M-70 -410 L -46 -466 M70 -410 L 46 -466" stroke={sk} strokeWidth="6" />
          <rect x="-36" y="-340" width="72" height="44" rx="8" fill="none" stroke={sk} strokeWidth="5" opacity="0.7" />
        </>)}
        {look.acc === "overol" && (<>
          <path d="M-74 -390 L74 -390 L96 -228 L-96 -228 Z" fill={look.accColor} stroke={sk} strokeWidth="7" strokeLinejoin="round" />
          <path d="M-60 -390 L -50 -466 M60 -390 L 50 -466" stroke={look.accColor} strokeWidth="16" />
          <circle cx="-52" cy="-380" r="8" fill="#E5E7EB" stroke={sk} strokeWidth="4" /><circle cx="52" cy="-380" r="8" fill="#E5E7EB" stroke={sk} strokeWidth="4" />
          <ellipse cx="40" cy="-290" rx="22" ry="12" fill="#111" opacity="0.35" />
        </>)}
        {look.acc === "bata" && (<>
          <path d="M-100 -228 C -104 -420 -72 -472 -20 -472 L 0 -330 L -10 -228 Z" fill={look.accColor} stroke={sk} strokeWidth="8" strokeLinejoin="round" />
          <path d="M100 -228 C 104 -420 72 -472 20 -472 L 0 -330 L 10 -228 Z" fill={look.accColor} stroke={sk} strokeWidth="8" strokeLinejoin="round" />
          <rect x="-78" y="-330" width="40" height="30" rx="6" fill="none" stroke={sk} strokeWidth="5" />
          <path d="M40 -420 q 30 40 10 90" fill="none" stroke="#4B5563" strokeWidth="6" />
        </>)}
        {look.acc === "chaleco" && (<>
          <path d="M-100 -228 C -104 -410 -74 -466 -36 -470 L -18 -228 Z" fill={look.accColor} stroke={sk} strokeWidth="8" strokeLinejoin="round" />
          <path d="M100 -228 C 104 -410 74 -466 36 -470 L 18 -228 Z" fill={look.accColor} stroke={sk} strokeWidth="8" strokeLinejoin="round" />
          <path d="M-90 -300 L -24 -300 M90 -300 L 24 -300" stroke="#F8FAFC" strokeWidth="10" opacity="0.85" />
        </>)}
        {look.acc === "corbata" && <path d="M0 -458 L -16 -426 L 0 -318 L 16 -426 Z" fill={look.accColor} stroke={sk} strokeWidth="6" strokeLinejoin="round" />}
        {brazos}
        {pose === "celular" && (
          <g transform="translate(-34 -404) rotate(-8)">
            <rect width="68" height="116" rx="13" fill="#11151C" stroke={sk} strokeWidth="6" />
            <rect x="7" y="10" width="54" height="94" rx="7" fill="#22C55E" opacity={0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.5))} />
            <rect x="14" y="22" width="40" height="12" rx="4" fill="#fff" opacity="0.8" />
            <rect x="14" y="42" width="30" height="12" rx="4" fill="#fff" opacity="0.6" />
          </g>
        )}
        {pose === "celular" && [mano(-44, -318, 0), mano(40, -322, 1)]}
        {/* cabeza */}
        <g transform="translate(0 -612)">
          <Pelo look={look} capa="atras" />
          <circle r="150" fill="#FBFAF7" stroke={sk} strokeWidth="9" />
          <path d="M-150 10 A150 150 0 0 0 150 10 A150 118 0 0 1 -150 10 Z" fill="#000" opacity="0.07" />
          <ellipse cx="-58" cy="-78" rx="38" ry="26" fill="#fff" opacity="0.8" />
          {/* orejas */}
          <path d="M-146 -6 q -30 6 -26 34 q 6 24 30 14" fill="#FBFAF7" stroke={sk} strokeWidth="7" />
          <path d="M146 -6 q 30 6 26 34 q -6 24 -30 14" fill="#FBFAF7" stroke={sk} strokeWidth="7" />
          <Pelo look={look} capa="frente" />
          {look.acc === "gorro" && (<>
            <path d="M-112 -96 C -156 -236 -40 -256 -8 -204 C 24 -266 156 -236 112 -96 Z" fill="#FFFFFF" stroke={sk} strokeWidth="8" strokeLinejoin="round" />
            <path d="M-60 -200 C -40 -170 -30 -130 -36 -104 M40 -210 C 54 -170 50 -130 40 -104" fill="none" stroke="#D1D5DB" strokeWidth="6" />
            <rect x="-120" y="-114" width="240" height="36" rx="10" fill="#EDEBE6" stroke={sk} strokeWidth="7" />
            <rect x="-120" y="-100" width="240" height="8" fill={look.accColor} opacity="0.8" />
          </>)}
          {look.acc === "gorra" && (<>
            <path d="M-134 -56 C -134 -176 134 -176 134 -56 Z" fill={look.accColor} stroke={sk} strokeWidth="8" strokeLinejoin="round" />
            <path d="M-40 -150 C -30 -120 -30 -80 -34 -60" fill="none" stroke="#000" strokeWidth="5" opacity="0.25" />
            <path d="M70 -60 L 196 -46 Q 200 -30 70 -40 Z" fill={look.accColor} stroke={sk} strokeWidth="7" strokeLinejoin="round" />
          </>)}
          {/* cejas */}
          <path d={`M-84 ${-50 + 8 * ceja - sube} L -24 ${-46 - 20 * ceja - sube}`} stroke={sk} strokeWidth="10" strokeLinecap="round" />
          <path d={`M84 ${-50 + 8 * ceja - sube} L 24 ${-46 - 20 * ceja - sube}`} stroke={sk} strokeWidth="10" strokeLinecap="round" />
          {/* ojos con brillo */}
          {expr === "feliz" ? (<>
            <path d="M-78 -4 Q -50 -30 -22 -4" fill="none" stroke={sk} strokeWidth="9" strokeLinecap="round" />
            <path d="M22 -4 Q 50 -30 78 -4" fill="none" stroke={sk} strokeWidth="9" strokeLinecap="round" />
          </>) : (<>
            <ellipse cx="-50" cy="-6" rx="27" ry={ojoR * blink + 2} fill="#fff" stroke={sk} strokeWidth="6" />
            <ellipse cx="50" cy="-6" rx="27" ry={ojoR * blink + 2} fill="#fff" stroke={sk} strokeWidth="6" />
            {blink > 0.6 && (<>
              <circle cx={-50 + 11 * mira} cy={-2 + 6 * Math.abs(mira)} r="10" fill={sk} />
              <circle cx={50 + 11 * mira} cy={-2 + 6 * Math.abs(mira)} r="10" fill={sk} />
              <circle cx={-46 + 11 * mira} cy={-6 + 6 * Math.abs(mira)} r="3.5" fill="#fff" />
              <circle cx={54 + 11 * mira} cy={-6 + 6 * Math.abs(mira)} r="3.5" fill="#fff" />
            </>)}
          </>)}
          {expr === "cansado" ? (<>
            <path d="M-76 20 Q -50 34 -24 20 M24 20 Q 50 34 76 20" fill="none" stroke="#8B6F9C" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
            <path d="M-78 -14 H -22 M22 -14 H 78" stroke={sk} strokeWidth="7" strokeLinecap="round" />
          </>) : null}
          {expr === "duda" ? <path d="M24 -78 Q 54 -96 86 -76" fill="none" stroke={sk} strokeWidth="10" strokeLinecap="round" /> : null}
          {look.gafas && (<>
            <circle cx="-50" cy="-6" r="38" fill="rgba(191,227,245,0.18)" stroke={sk} strokeWidth="6" />
            <circle cx="50" cy="-6" r="38" fill="rgba(191,227,245,0.18)" stroke={sk} strokeWidth="6" />
            <path d="M-12 -8 h24" stroke={sk} strokeWidth="6" />
          </>)}
          {/* nariz y mejillas */}
          <path d="M-2 14 q 12 14 -2 22" fill="none" stroke={sk} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="-92" cy="36" rx="22" ry="12" fill={look.mejillas ?? "#F4A3A3"} opacity={expr === "feliz" || expr === "alivio" ? 0.55 : 0.25} />
          <ellipse cx="92" cy="36" rx="22" ry="12" fill={look.mejillas ?? "#F4A3A3"} opacity={expr === "feliz" || expr === "alivio" ? 0.55 : 0.25} />
          {look.bigote && <path d="M-46 40 Q -20 26 0 38 Q 20 26 46 40 Q 30 50 0 44 Q -30 50 -46 40 Z" fill={look.colorPelo} stroke={sk} strokeWidth="5" strokeLinejoin="round" />}
          {/* boca: cerrada según el gesto, o hablando con la voz */}
          {hablando ? (
            <g transform="translate(0 70)">
              <ellipse rx={mw} ry={mh / 2 + 3} fill="#6B2525" stroke={sk} strokeWidth="6" />
              {b.open > 0.35 && <path d={`M${-mw * 0.7} ${-mh / 2 + 4} h${mw * 1.4}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" />}
              {b.open > 0.5 && <ellipse cy={mh / 2 - 6} rx={mw * 0.5} ry={Math.max(3, mh * 0.18)} fill="#D9666B" />}
            </g>
          ) : bocaCerrada}
          {/* gota de sudor */}
          <path d="M118 -112 q-24 38 0 56 q24 -18 0 -56 z" fill="#7DD3FC" stroke={sk} strokeWidth="5" opacity={sudor} />
          <path d="M112 -84 q -4 10 2 16" fill="none" stroke="#fff" strokeWidth="4" opacity={sudor} />
        </g>
      </g>
    </g>
  );
};

// ───────────────────────── Escenarios (librería) ─────────────────────────
// Habitación en perspectiva común + props por escenario en 3 capas: fondo (lento), piso y frente (rápido).

type Paleta = { pared: [string, string]; lado: [string, string]; techo: string; piso: [string, string]; lineaPiso: string; zocalo: string; tipoPiso: "baldosa" | "madera" | "cemento"; detallePared: "ladrillo" | "baldosa" | "liso" };
const PALETAS: Record<EscenarioId, Paleta> = {
  panaderia: { pared: ["#F2D9A8", "#E3B877"], lado: ["#C8945A", "#E0B67A"], techo: "#D9B27C", piso: ["#C99A63", "#A9743F"], lineaPiso: "#7A5A3A", zocalo: "#9C6B3E", tipoPiso: "baldosa", detallePared: "ladrillo" },
  taller: { pared: ["#B8C2CC", "#8C99A6"], lado: ["#6F7C89", "#94A1AD"], techo: "#7D8A96", piso: ["#8A8F96", "#5F656D"], lineaPiso: "#4B5058", zocalo: "#3F4650", tipoPiso: "cemento", detallePared: "ladrillo" },
  consultorio: { pared: ["#E6F4F1", "#C9E6E1"], lado: ["#6FAFA5", "#97CBC1"], techo: "#9CC2BB", piso: ["#B8C6D0", "#93A3AF"], lineaPiso: "#9AA8B3", zocalo: "#5FA8A0", tipoPiso: "baldosa", detallePared: "liso" },
  restaurante: { pared: ["#F4C7A1", "#E39E6F"], lado: ["#C4744A", "#DD9566"], techo: "#C98A60", piso: ["#B5835A", "#8A5C38"], lineaPiso: "#5E3B20", zocalo: "#6B3E23", tipoPiso: "madera", detallePared: "baldosa" },
  ferreteria: { pared: ["#E9E2C9", "#CFC49F"], lado: ["#A99C70", "#C9BC92"], techo: "#BDB18A", piso: ["#9A9E8F", "#71766A"], lineaPiso: "#4E5248", zocalo: "#58603F", tipoPiso: "cemento", detallePared: "ladrillo" },
  ropa: { pared: ["#F6D6DC", "#E9B7C2"], lado: ["#C98A99", "#E2AAB7"], techo: "#D9A3B0", piso: ["#D8C8B8", "#B8A08A"], lineaPiso: "#8A7360", zocalo: "#B07A88", tipoPiso: "madera", detallePared: "liso" },
  celulares: { pared: ["#C7D7EE", "#9DB5D8"], lado: ["#5C7BA8", "#86A2CA"], techo: "#7E98BF", piso: ["#B9C3CF", "#8E9AA8"], lineaPiso: "#6B7685", zocalo: "#1E3A8A", tipoPiso: "baldosa", detallePared: "liso" },
  videojuegos: { pared: ["#3B2A6B", "#251A47"], lado: ["#1B1336", "#2C2058"], techo: "#1A1233", piso: ["#2E2A3E", "#1C1928"], lineaPiso: "#7C3AED", zocalo: "#22D3EE", tipoPiso: "baldosa", detallePared: "liso" },
  comidarapida: { pared: ["#FDE68A", "#F9C74F"], lado: ["#B45309", "#D9892B"], techo: "#C98A2A", piso: ["#A8ADB6", "#7E848E"], lineaPiso: "#DC2626", zocalo: "#B91C1C", tipoPiso: "baldosa", detallePared: "baldosa" },
  elegante: { pared: ["#2F4A3A", "#1F3328"], lado: ["#162720", "#24392D"], techo: "#1A2C22", piso: ["#6B4A2E", "#3F2A18"], lineaPiso: "#2A1A0E", zocalo: "#B08D57", tipoPiso: "madera", detallePared: "liso" },
  barberia: { pared: ["#F1F5F9", "#D9E0E8"], lado: ["#8C97A5", "#B5BFCB"], techo: "#A8B3C0", piso: ["#3F3F46", "#27272A"], lineaPiso: "#71717A", zocalo: "#111827", tipoPiso: "baldosa", detallePared: "baldosa" },
  tienda: { pared: ["#D9F0D3", "#B7DDB0"], lado: ["#6FA36A", "#95C48E"], techo: "#8DBB86", piso: ["#C9B99A", "#A08E6E"], lineaPiso: "#75664A", zocalo: "#4D7C3F", tipoPiso: "baldosa", detallePared: "ladrillo" },
  casa: { pared: ["#D9895A", "#B9663A"], lado: ["#8E4B2A", "#A8603A"], techo: "#7A4A30", piso: ["#8C8C88", "#6B6B66"], lineaPiso: "#55554F", zocalo: "#6B4A3A", tipoPiso: "cemento", detallePared: "ladrillo" },
};

// Fase 2: degradados de bruma, oclusores, luz con volumen y textura (todo SVG, sin filtros).
const Defs2: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}bruma`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#C7D6EE" stopOpacity="0" />
      <stop offset="0.55" stopColor="#C7D6EE" stopOpacity="0.16" />
      <stop offset="1" stopColor="#C7D6EE" stopOpacity="0" />
    </linearGradient>
    <radialGradient id={`${id}ocl`} cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#05070B" stopOpacity="0.5" />
      <stop offset="0.55" stopColor="#05070B" stopOpacity="0.25" />
      <stop offset="1" stopColor="#05070B" stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`${id}rayo`} x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF4D0" stopOpacity="0.42" />
      <stop offset="1" stopColor="#FFF4D0" stopOpacity="0" />
    </linearGradient>
    <linearGradient id={`${id}rayoN`} x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#A5C8FF" stopOpacity="0.34" />
      <stop offset="1" stopColor="#A5C8FF" stopOpacity="0" />
    </linearGradient>
    <pattern id={`${id}tex`} width="64" height="64" patternUnits="userSpaceOnUse">
      {Array.from({ length: 40 }).map((_, k) => <circle key={k} cx={(k * 37) % 64} cy={(k * 23 + (k % 7) * 9) % 64} r={1 + (k % 3) * 0.6} fill={k % 2 ? "#000" : "#fff"} opacity="0.06" />)}
    </pattern>
  </defs>
);
const TexturaPared: React.FC<{ id: string }> = ({ id }) => <rect x="-60" y="-60" width={W + 120} height={FLOOR_Y + 60} fill={`url(#${id}tex)`} />;

// Cono de luz: desde la ventana (derecha), la lámpara (arriba al centro) o la pantalla del celular.
const ConoLuz: React.FC<{ id: string; desde: "ventana" | "lampara" | "pantalla"; noche: boolean; t: number }> = ({ id, desde, noche, t }) => {
  const o = 0.85 + 0.15 * Math.sin(t * 0.9);
  const fill = `url(#${id}${noche ? "rayoN" : "rayo"})`;
  if (desde === "lampara") return <path d={`M470 300 L 610 300 L 900 ${FLOOR_Y + 160} L 180 ${FLOOR_Y + 160} Z`} fill={fill} opacity={o} />;
  if (desde === "pantalla") return <ellipse cx={540} cy={1000} rx="300" ry="380" fill={fill} opacity={o * 0.8} />;
  return <path d={`M${W - 128} 330 L ${W - 30} 290 L ${W - 30} 760 L 120 ${H} L -200 ${H - 300} Z`} fill={fill} opacity={o} />;
};
// Polvo: puntos fijos por índice que suben despacio dentro del cono (determinista).
const Polvo: React.FC<{ t: number; desde: string }> = ({ t, desde }) => (
  <g>
    {Array.from({ length: 46 }).map((_, k) => {
      const cx = desde === "ventana" ? 180 + ((k * 151) % 760) : 260 + ((k * 131) % 560);
      const cy0 = 420 + ((k * 263) % 1100);
      const cy = cy0 - ((t * (10 + (k % 5) * 4)) % 220);
      const x = cx + Math.sin(t * 0.8 + k) * 14;
      return <circle key={k} cx={x} cy={cy} r={1.6 + (k % 4) * 0.9} fill="#FFF6DA" opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + k * 2))} />;
    })}
  </g>
);

// Props que cuentan la historia. Coordenadas del escenario (mueble del frente arriba en COUNTER_Y).
const PropH: React.FC<{ pr: PropHist; t: number }> = ({ pr, t }) => {
  const y = pr.y ?? COUNTER_Y + 6;
  const s = pr.escala ?? 1;
  const k = INK;
  const g = (hijos: React.ReactNode) => <g transform={`translate(${pr.x} ${y}) scale(${s})`}><ellipse cx="0" cy="2" rx="70" ry="12" fill="#000" opacity="0.22" />{hijos}</g>;
  switch (pr.tipo) {
    case "frasco":
      return g(<>
        <path d="M-52 0 L -52 -130 Q -52 -150 -36 -152 L 36 -152 Q 52 -150 52 -130 L 52 0 Z" fill="#CFE8F5" fillOpacity="0.55" stroke={k} strokeWidth="6" />
        <rect x="-44" y="-74" width="88" height="70" rx="6" fill="#E9C46A" opacity="0.85" />
        {[-30, -8, 14].map((cx, n) => <circle key={n} cx={cx} cy={-40 + (n % 2) * 10} r="12" fill="#B08D57" stroke={k} strokeWidth="3" />)}
        <rect x="-40" y="-176" width="80" height="28" rx="6" fill="#7C4A2D" stroke={k} strokeWidth="6" />
        <rect x="-48" y="-128" width="96" height="40" rx="6" fill="#FBFAF7" stroke={k} strokeWidth="4" />
        <text x="0" y="-100" textAnchor="middle" fontSize={pr.texto && pr.texto.length > 8 ? 15 : 19} fontWeight="900" fill={k} fontFamily="Liberation Sans, Arial">{pr.texto ?? "AHORRO"}</text>
      </>);
    case "vaso-sopa":
      return g(<>
        <path d="M-40 0 L -50 -110 L 50 -110 L 40 0 Z" fill="#F8FAFC" stroke={k} strokeWidth="6" strokeLinejoin="round" />
        <rect x="-46" y="-86" width="92" height="34" fill="#DC2626" />
        <text x="0" y="-62" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" fontFamily="Liberation Sans, Arial">{pr.texto ?? "SOPA"}</text>
        <path d="M-50 -110 L 50 -110" stroke={k} strokeWidth="8" />
        {[-14, 10].map((x, n) => <path key={n} d={`M${x} -124 q 12 -20 0 -40 q -12 -20 0 -40`} fill="none" stroke="#fff" strokeWidth="5" opacity={0.35 + 0.25 * Math.sin(t * 2 + n)} transform={`translate(0 ${-((t * 12 + n * 10) % 20)})`} />)}
      </>);
    case "reloj": {
      const h = pr.hora ?? 23;
      const ah = ((h % 12) / 12) * Math.PI * 2, am = (t * 0.3) % (Math.PI * 2);
      return g(<>
        <circle cx="0" cy="-90" r="80" fill="#FBFAF7" stroke={k} strokeWidth="8" />
        {Array.from({ length: 12 }).map((_, n) => <line key={n} x1={Math.sin((n / 12) * 6.283) * 62} y1={-90 - Math.cos((n / 12) * 6.283) * 62} x2={Math.sin((n / 12) * 6.283) * 70} y2={-90 - Math.cos((n / 12) * 6.283) * 70} stroke={k} strokeWidth="5" />)}
        <line x1="0" y1="-90" x2={Math.sin(ah) * 38} y2={-90 - Math.cos(ah) * 38} stroke={k} strokeWidth="9" strokeLinecap="round" />
        <line x1="0" y1="-90" x2={Math.sin(am) * 56} y2={-90 - Math.cos(am) * 56} stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
      </>);
    }
    case "postits":
      return g(<>{["#FDE68A", "#FBCFE8", "#BFDBFE", "#FDE68A"].map((c, n) => <g key={n} transform={`translate(${-90 + n * 56} ${-150 + (n % 2) * 30}) rotate(${n % 2 ? 6 : -5})`}><rect width="62" height="62" fill={c} stroke={k} strokeWidth="4" /><path d="M10 20 h40 M10 34 h30" stroke={k} strokeWidth="3" opacity="0.6" /></g>)}</>);
    case "factura":
      return g(<>
        <path d="M-60 0 L -60 -150 L 60 -150 L 60 0 L 45 -10 L 30 0 L 15 -10 L 0 0 L -15 -10 L -30 0 L -45 -10 Z" fill="#FBFAF7" stroke={k} strokeWidth="5" strokeLinejoin="round" />
        {[0, 1, 2, 3].map((n) => <line key={n} x1="-44" y1={-124 + n * 24} x2={n === 3 ? 10 : 44} y2={-124 + n * 24} stroke={k} strokeWidth="4" opacity="0.5" />)}
        <text x="0" y="-22" textAnchor="middle" fontSize="20" fontWeight="900" fill="#DC2626" fontFamily="Liberation Sans, Arial">{pr.texto ?? "VENCE HOY"}</text>
      </>);
    case "celular-mesa": {
      const brillo = 0.4 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3));
      return g(<>
        <path d="M-70 -6 L -40 -36 L 80 -36 L 50 -6 Z" fill="#11151C" stroke={k} strokeWidth="5" strokeLinejoin="round" />
        <path d="M-58 -10 L -38 -30 L 66 -30 L 46 -10 Z" fill="#22C55E" opacity={brillo} />
        <circle cx="62" cy="-44" r="14" fill="#DC2626" stroke={k} strokeWidth="4" />
        <text x="62" y="-38" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily="Liberation Sans, Arial">{pr.texto ?? "9"}</text>
      </>);
    }
    case "taza":
      return g(<>
        <path d="M-42 0 L -46 -90 L 46 -90 L 42 0 Z" fill="#E5E7EB" stroke={k} strokeWidth="6" strokeLinejoin="round" />
        <path d="M46 -70 q 34 6 28 32 q -6 20 -32 18" fill="none" stroke={k} strokeWidth="7" />
        <ellipse cx="0" cy="-90" rx="46" ry="10" fill="#6B3E26" stroke={k} strokeWidth="5" />
      </>);
    case "cuaderno":
      return g(<>
        <path d="M-90 0 L -70 -40 L 90 -40 L 70 0 Z" fill="#FBFAF7" stroke={k} strokeWidth="5" strokeLinejoin="round" />
        {[0, 1, 2].map((n) => <line key={n} x1={-62 + n * 6} y1={-30 + n * 9} x2={60 + n * 4} y2={-30 + n * 9} stroke="#3B82F6" strokeWidth="3" opacity="0.6" />)}
        <text x="0" y="-48" textAnchor="middle" fontSize="18" fontWeight="900" fill={k} fontFamily="Liberation Sans, Arial">{pr.texto ?? "PEDIDOS"}</text>
      </>);
    case "caja":
      return g(<>
        <path d="M-80 0 L -80 -110 L 80 -110 L 80 0 Z" fill="#C8955B" stroke={k} strokeWidth="6" />
        <path d="M-80 -110 L -60 -140 L 100 -140 L 80 -110 Z" fill="#DDB07A" stroke={k} strokeWidth="6" strokeLinejoin="round" />
        <rect x="-50" y="-80" width="100" height="40" fill="#FBFAF7" stroke={k} strokeWidth="4" />
        <text x="0" y="-52" textAnchor="middle" fontSize="18" fontWeight="900" fill={k} fontFamily="Liberation Sans, Arial">{pr.texto ?? "PEDIDO"}</text>
      </>);
    case "calendario":
      return g(<>
        <rect x="-70" y="-170" width="140" height="150" rx="10" fill="#FBFAF7" stroke={k} strokeWidth="6" />
        <rect x="-70" y="-170" width="140" height="40" rx="10" fill="#DC2626" stroke={k} strokeWidth="6" />
        <text x="0" y="-140" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily="Liberation Sans, Arial">{pr.texto ?? "QUINCENA"}</text>
        {Array.from({ length: 12 }).map((_, n) => <rect key={n} x={-58 + (n % 4) * 30} y={-118 + Math.floor(n / 4) * 30} width="22" height="22" fill={n === 9 ? "#FCA5A5" : "#E5E7EB"} />)}
      </>);
  }
};

const Defs: React.FC<{ p: Paleta; id: string }> = ({ p, id }) => (
  <defs>
    <linearGradient id={`${id}pared`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.pared[0]} /><stop offset="1" stopColor={p.pared[1]} /></linearGradient>
    <linearGradient id={`${id}piso`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.piso[0]} /><stop offset="1" stopColor={p.piso[1]} /></linearGradient>
    <linearGradient id={`${id}ladoI`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={p.lado[0]} /><stop offset="1" stopColor={p.lado[1]} /></linearGradient>
    <linearGradient id={`${id}ladoD`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={p.lado[0]} /><stop offset="1" stopColor={p.lado[1]} /></linearGradient>
    <linearGradient id={`${id}ao`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.22" /></linearGradient>
    <linearGradient id={`${id}aoPiso`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.25" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
    <radialGradient id={`${id}luz`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF3C4" stopOpacity="0.6" /><stop offset="1" stopColor="#FFF3C4" stopOpacity="0" /></radialGradient>
    <linearGradient id={`${id}cono`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6D5" stopOpacity="0.35" /><stop offset="1" stopColor="#FFF6D5" stopOpacity="0" /></linearGradient>
    <linearGradient id={`${id}vidrio`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F2FAFF" stopOpacity="0.75" /><stop offset="1" stopColor="#CBE7F5" stopOpacity="0.4" /></linearGradient>
    <linearGradient id={`${id}madera`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9A6438" /><stop offset="1" stopColor="#6B4224" /></linearGradient>
    <linearGradient id={`${id}metal`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CA3AF" /><stop offset="1" stopColor="#4B5563" /></linearGradient>
    <linearGradient id={`${id}cielo`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD3FF" /><stop offset="1" stopColor="#DDF3FF" /></linearGradient>
    <linearGradient id={`${id}noche`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1638" /><stop offset="1" stopColor="#273A73" /></linearGradient>
  </defs>
);

const Habitacion: React.FC<{ p: Paleta; id: string; noche: boolean }> = ({ p, id, noche }) => {
  const lineas: React.ReactNode[] = [];
  // pared: ladrillos o baldosas
  if (p.detallePared === "ladrillo") {
    for (let r = 0; r < 26; r++) {
      const y = 140 + r * 40;
      if (y > FLOOR_Y - 80) break;
      lineas.push(<line key={`lr${r}`} x1="150" y1={y} x2={W - 150} y2={y} stroke="#000" strokeOpacity="0.06" strokeWidth="3" />);
      for (let c = 0; c < 10; c++) {
        const x = 150 + c * 88 + (r % 2) * 44;
        if (x < W - 150) lineas.push(<line key={`lc${r}-${c}`} x1={x} y1={y} x2={x} y2={y + 40} stroke="#000" strokeOpacity="0.06" strokeWidth="3" />);
      }
    }
  } else if (p.detallePared === "baldosa") {
    for (let r = 0; r < 6; r++) lineas.push(<line key={`b${r}`} x1="150" y1={FLOOR_Y - 360 + r * 60} x2={W - 150} y2={FLOOR_Y - 360 + r * 60} stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />);
    for (let c = 0; c < 13; c++) lineas.push(<line key={`bc${c}`} x1={150 + c * 60} y1={FLOOR_Y - 360} x2={150 + c * 60} y2={FLOOR_Y - 70} stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />);
  }
  const piso: React.ReactNode[] = [];
  const nV = p.tipoPiso === "madera" ? 12 : 8;
  for (let i = -nV; i <= nV; i++) {
    const xb = VP.x + i * (p.tipoPiso === "madera" ? 70 : 150);
    const xf = VP.x + (xb - VP.x) * ((H - VP.y) / (FLOOR_Y - VP.y));
    piso.push(<line key={`v${i}`} x1={xb} y1={FLOOR_Y} x2={xf} y2={H} stroke={p.lineaPiso} strokeWidth="3" opacity="0.45" />);
  }
  if (p.tipoPiso !== "madera")
    [0.06, 0.15, 0.27, 0.43, 0.65, 0.95].forEach((f, n) => {
      const y = FLOOR_Y + (H - FLOOR_Y) * f;
      piso.push(<line key={`h${n}`} x1={0} y1={y} x2={W} y2={y} stroke={p.lineaPiso} strokeWidth="3" opacity="0.45" />);
    });
  if (p.tipoPiso === "cemento") piso.push(<ellipse key="mancha" cx="760" cy="1500" rx="120" ry="26" fill="#000" opacity="0.12" />);
  return (
    <g>
      <rect x="-60" y="-60" width={W + 120} height={FLOOR_Y + 60} fill={`url(#${id}pared)`} />
      {lineas}
      <path d={`M-60 -60 L 150 120 L 150 ${FLOOR_Y} L -60 ${FLOOR_Y + 280} Z`} fill={`url(#${id}ladoI)`} />
      <path d={`M${W + 60} -60 L ${W - 150} 120 L ${W - 150} ${FLOOR_Y} L ${W + 60} ${FLOOR_Y + 280} Z`} fill={`url(#${id}ladoD)`} />
      <path d={`M-60 -60 L ${W + 60} -60 L ${W - 150} 120 L 150 120 Z`} fill={p.techo} />
      <path d={`M150 120 L ${W - 150} 120`} stroke="#000" strokeOpacity="0.15" strokeWidth="6" />
      {/* aristas de la habitación */}
      <path d={`M150 120 L 150 ${FLOOR_Y} M${W - 150} 120 L ${W - 150} ${FLOOR_Y}`} stroke="#000" strokeOpacity="0.18" strokeWidth="5" />
      <rect x="150" y={FLOOR_Y - 260} width={W - 300} height="260" fill={`url(#${id}ao)`} />
      <rect x="150" y={FLOOR_Y - 60} width={W - 300} height="60" fill={p.zocalo} stroke={INK} strokeWidth="5" />
      {/* piso */}
      <path d={`M-60 ${FLOOR_Y + 280} L 150 ${FLOOR_Y} L ${W - 150} ${FLOOR_Y} L ${W + 60} ${FLOOR_Y + 280} L ${W + 60} ${H + 60} L -60 ${H + 60} Z`} fill={`url(#${id}piso)`} />
      {piso}
      <rect x="0" y={FLOOR_Y} width={W} height="90" fill={`url(#${id}aoPiso)`} />
      {/* ventana lateral derecha (día o noche) */}
      <path d={`M${W - 128} 330 L ${W - 30} 290 L ${W - 30} 760 L ${W - 128} 720 Z`} fill={noche ? `url(#${id}noche)` : `url(#${id}cielo)`} stroke={INK} strokeWidth="7" />
      {noche ? [[W - 90, 380], [W - 60, 460], [W - 100, 560]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="4" fill="#FDE68A" />) : <path d={`M${W - 120} 420 q 30 -24 60 0 q 20 -10 30 6`} fill="#fff" opacity="0.8" />}
      <path d={`M${W - 79} 310 L ${W - 79} 740 M${W - 128} 525 L ${W - 30} 525`} stroke={INK} strokeWidth="5" />
    </g>
  );
};

const Lampara: React.FC<{ x: number; id: string; t: number; n: number }> = ({ x, id, t, n }) => (
  <g>
    <line x1={x} y1="80" x2={x} y2="250" stroke={INK} strokeWidth="5" />
    <path d={`M${x - 60} 302 Q ${x} 226 ${x + 60} 302 Z`} fill="#2F3B4A" stroke={INK} strokeWidth="6" />
    <ellipse cx={x} cy="304" rx="22" ry="9" fill="#FFF7D6" />
    <path d={`M${x - 52} 304 L ${x - 220} ${FLOOR_Y - 20} L ${x + 220} ${FLOOR_Y - 20} L ${x + 52} 304 Z`} fill={`url(#${id}cono)`} opacity={0.75 + 0.1 * Math.sin(t * 1.1 + n)} />
    <ellipse cx={x} cy="400" rx="250" ry="220" fill={`url(#${id}luz)`} />
  </g>
);

const Letrero: React.FC<{ txt: string; x: number; y: number; w: number; bg: string; fg: string }> = ({ txt, x, y, w, bg, fg }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="6" y="8" width={w} height="104" rx="20" fill="#000" opacity="0.18" />
    <rect width={w} height="104" rx="20" fill={bg} stroke={INK} strokeWidth="7" />
    <rect x="12" y="12" width={w - 24} height="80" rx="14" fill="none" stroke={fg} strokeOpacity="0.35" strokeWidth="3" />
    <text x={w / 2} y="70" textAnchor="middle" fontSize="54" fontWeight="900" fill={fg} fontFamily="Liberation Sans, Arial" letterSpacing="4">{txt}</text>
  </g>
);

// Props del FONDO por escenario (pared del fondo y laterales)
const FondoProps: React.FC<{ esc: EscenarioId; id: string }> = ({ esc, id }) => {
  if (esc === "panaderia") {
    const pan = (x: number, y: number, k: number) => <g key={k}><ellipse cx={x} cy={y} rx="22" ry="15" fill={["#C98A3E", "#B8742E", "#D9A35A"][k % 3]} stroke={INK} strokeWidth="4" /><path d={`M${x - 10} ${y - 4} q 10 -6 20 0`} stroke="#F7D9A0" strokeWidth="3" fill="none" /></g>;
    return (
      <g>
        <Letrero txt="PANADERÍA" x={330} y={170} w={420} bg="#7C3A1D" fg="#FDE7B0" />
        {[440, 620].map((y, r) => (
          <g key={r}>
            <rect x="190" y={y} width="700" height="18" fill={`url(#${id}madera)`} stroke={INK} strokeWidth="5" />
            <rect x="190" y={y + 18} width="700" height="12" fill="#000" opacity="0.14" />
            {[0, 1, 2, 3].map((c) => (
              <g key={c} transform={`translate(${212 + c * 170} ${y - 54})`}>
                <path d="M0 12 L150 12 L134 54 L16 54 Z" fill="#B7854E" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
                <path d="M8 26 H142 M12 40 H138" stroke="#8A5A2B" strokeWidth="3" />
                {[0, 1, 2, 3].map((k) => pan(24 + k * 34 + ((k + c) % 2) * 4, 12 - ((k + c + r) % 2) * 8, k + c + r))}
              </g>
            ))}
          </g>
        ))}
        {/* horno en la pared izquierda */}
        <g transform="translate(20 760)">
          <path d="M0 0 L 120 60 L 120 330 L 0 360 Z" fill="#6B7280" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M18 60 L 104 100 L 104 220 L 18 210 Z" fill="#1F2937" stroke={INK} strokeWidth="5" />
          <path d="M26 150 L 96 170" stroke="#F97316" strokeWidth="10" opacity="0.8" />
        </g>
        {/* tablero de precios */}
        <g transform="translate(800 760)">
          <rect width="90" height="150" rx="8" fill="#1F2937" stroke={INK} strokeWidth="5" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x="14" y={20 + k * 32} width={50 - (k % 2) * 14} height="10" rx="4" fill="#F8FAFC" opacity="0.8" />)}
        </g>
      </g>
    );
  }
  if (esc === "taller") {
    return (
      <g>
        <Letrero txt="TALLER" x={360} y={170} w={360} bg="#1F2937" fg="#FBBF24" />
        {/* tablero de herramientas */}
        <rect x="220" y="330" width="640" height="330" rx="10" fill="#A16207" stroke={INK} strokeWidth="6" />
        {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 14 }).map((__, c) => <circle key={`${r}-${c}`} cx={250 + c * 44} cy={355 + r * 40} r="4" fill="#78350F" />))}
        <g stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M290 380 L 290 560" stroke="#9CA3AF" strokeWidth="16" /><circle cx="290" cy="380" r="22" fill="none" stroke="#9CA3AF" strokeWidth="12" />
          <path d="M380 380 L 380 580" stroke="#6B7280" strokeWidth="14" /><rect x="360" y="370" width="40" height="70" rx="8" fill="#DC2626" />
          <path d="M470 380 L 520 600" stroke="#9CA3AF" strokeWidth="14" />
          <path d="M600 400 h 90 v 40 h -90 z" fill="#2563EB" /><path d="M640 440 v 130" stroke="#4B5563" strokeWidth="18" />
          <path d="M760 380 q 40 60 0 120 q -40 60 0 120" fill="none" stroke="#111827" strokeWidth="10" />
        </g>
        {/* llantas apiladas */}
        {[0, 1, 2].map((k) => <g key={k}><ellipse cx="80" cy={1080 - k * 70} rx="70" ry="30" fill="#111827" stroke={INK} strokeWidth="6" /><ellipse cx="80" cy={1080 - k * 70} rx="30" ry="12" fill="#374151" /></g>)}
        {/* moto en el fondo */}
        <g transform="translate(610 880)">
          <circle cx="0" cy="200" r="80" fill="none" stroke="#111827" strokeWidth="24" /><circle cx="300" cy="200" r="80" fill="none" stroke="#111827" strokeWidth="24" />
          <circle cx="0" cy="200" r="20" fill="#9CA3AF" /><circle cx="300" cy="200" r="20" fill="#9CA3AF" />
          <path d="M0 200 L 120 90 L 240 90 L 300 200 M120 90 L 150 200 L 240 200" fill="none" stroke="#6B7280" strokeWidth="14" strokeLinejoin="round" />
          <path d="M110 60 h 140 q 20 0 10 30 h -150 z" fill="#DC2626" stroke={INK} strokeWidth="6" />
          <path d="M240 90 L 270 20 L 300 20" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        </g>
      </g>
    );
  }
  if (esc === "consultorio") {
    return (
      <g>
        <Letrero txt="CONSULTORIO" x={290} y={170} w={500} bg="#0F766E" fg="#ECFEFF" />
        {/* diplomas */}
        {[230, 380].map((x, k) => <g key={k}><rect x={x} y="350" width="120" height="90" rx="6" fill="#FFFFFF" stroke="#8B5E34" strokeWidth="10" /><path d={`M${x + 20} 380 h80 M${x + 20} 400 h60`} stroke="#9CA3AF" strokeWidth="5" /></g>)}
        {/* sillón odontológico */}
        <g transform="translate(560 640)">
          <path d="M40 300 L 300 300 L 330 220 L 120 220 L 60 40 L 10 60 Z" fill="#14B8A6" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
          <path d="M150 300 L 170 440 L 220 440 L 220 300" fill="#9CA3AF" stroke={INK} strokeWidth="6" />
          <path d="M120 440 h 160" stroke={INK} strokeWidth="14" strokeLinecap="round" />
          <path d="M220 -40 L 220 60 L 160 120" fill="none" stroke="#6B7280" strokeWidth="10" />
          <ellipse cx="160" cy="130" rx="40" ry="20" fill="#E5E7EB" stroke={INK} strokeWidth="6" />
        </g>
        {/* mueble con cajones */}
        <g transform="translate(190 820)">
          <rect width="260" height="290" rx="10" fill="#F8FAFC" stroke={INK} strokeWidth="6" />
          {[0, 1, 2].map((k) => <g key={k}><rect x="16" y={18 + k * 90} width="228" height="76" rx="8" fill="#E2E8F0" stroke={INK} strokeWidth="4" /><rect x="110" y={50 + k * 90} width="40" height="10" rx="5" fill="#64748B" /></g>)}
          <rect x="30" y="-60" width="60" height="60" rx="8" fill="#60A5FA" stroke={INK} strokeWidth="5" />
          <path d="M140 -10 q 20 -60 50 -50 q 10 30 -20 50 z" fill="#22C55E" stroke={INK} strokeWidth="5" />
        </g>
      </g>
    );
  }
  if (esc === "restaurante") {
    return (
      <g>
        {/* tablero de menú */}
        <g transform="translate(300 160)">
          <rect width="480" height="300" rx="16" fill="#1F2A24" stroke="#7C4A21" strokeWidth="14" />
          <text x="240" y="70" textAnchor="middle" fontSize="50" fontWeight="900" fill="#FDE68A" fontFamily="Liberation Sans, Arial">MENÚ DEL DÍA</text>
          {[0, 1, 2, 3].map((k) => <g key={k}><rect x="50" y={110 + k * 44} width={220 - (k % 2) * 50} height="14" rx="6" fill="#F8FAFC" opacity="0.8" /><rect x="360" y={110 + k * 44} width="70" height="14" rx="6" fill="#FDE68A" opacity="0.8" /></g>)}
        </g>
        {/* ventana de cocina */}
        <g transform="translate(230 560)">
          <rect width="620" height="200" fill="#4B5563" stroke={INK} strokeWidth="7" />
          <rect x="20" y="20" width="580" height="140" fill="#9CA3AF" />
          <path d="M60 120 q 40 -60 80 0 M440 110 q 30 -50 60 0" fill="#E5E7EB" stroke={INK} strokeWidth="5" />
          <rect x="0" y="160" width="620" height="40" fill="#D1D5DB" stroke={INK} strokeWidth="6" />
          {[100, 300, 480].map((x, k) => <g key={k}><ellipse cx={x} cy="160" rx="56" ry="14" fill="#fff" stroke={INK} strokeWidth="5" /><ellipse cx={x} cy="152" rx="34" ry="10" fill={["#F59E0B", "#84CC16", "#EF4444"][k]} /></g>)}
        </g>
        {/* mesas con sillas */}
        {[150, 930].map((x, k) => (
          <g key={k} transform={`translate(${x} 1000)`}>
            <ellipse cx="0" cy="0" rx="110" ry="30" fill="#F8FAFC" stroke={INK} strokeWidth="6" />
            <path d="M0 30 L 0 150 M -50 150 h 100" stroke={INK} strokeWidth="12" strokeLinecap="round" />
            <path d="M-130 -60 v 200 M -130 40 h 50 v 100" fill="none" stroke="#7C2D12" strokeWidth="12" strokeLinecap="round" />
            <path d="M-30 -10 q 10 -30 40 -14" fill="none" stroke="#9CA3AF" strokeWidth="5" />
          </g>
        ))}
        {/* matas */}
        <g transform="translate(40 860)"><rect x="10" y="120" width="90" height="100" rx="10" fill="#B45309" stroke={INK} strokeWidth="6" /><path d="M55 120 q -60 -80 -20 -140 q 20 60 20 140 q 10 -100 60 -150 q 10 90 -60 150" fill="#22C55E" stroke={INK} strokeWidth="6" /></g>
      </g>
    );
  }
  if (esc === "ropa") {
    const prenda = (x: number, y: number, c: string, k: number) => (
      <g key={k} transform={`translate(${x} ${y})`}>
        <path d="M0 -18 q 0 -12 10 -12" fill="none" stroke={INK} strokeWidth="4" />
        <path d="M-34 0 L 34 0 L 44 30 L 30 36 L 28 140 L -28 140 L -30 36 L -44 30 Z" fill={c} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      </g>
    );
    const colores = ["#F472B6", "#60A5FA", "#FBBF24", "#34D399", "#A78BFA", "#F87171", "#FDE68A", "#1F2937"];
    return (
      <g>
        <Letrero txt="BOUTIQUE" x={330} y={170} w={420} bg="#831843" fg="#FCE7F3" />
        {[360, 640].map((y, r) => (
          <g key={r}>
            <path d={`M200 ${y} H 880`} stroke="#9CA3AF" strokeWidth="12" strokeLinecap="round" />
            {Array.from({ length: 7 }).map((_, k) => prenda(250 + k * 95, y + 30, colores[(k + r * 3) % 8], k))}
          </g>
        ))}
        {/* espejo de cuerpo entero */}
        <g transform="translate(30 640)"><ellipse cx="60" cy="230" rx="62" ry="230" fill={`url(#${id}vidrio)`} stroke="#B08D57" strokeWidth="12" /><path d="M30 120 L 80 60 M40 220 L 90 160" stroke="#fff" strokeWidth="8" opacity="0.6" /></g>
        {/* maniquí */}
        <g transform="translate(880 800)"><circle cx="60" cy="0" r="34" fill="#E7D3C1" stroke={INK} strokeWidth="5" /><path d="M10 40 h100 l10 160 h-120 z" fill="#F472B6" stroke={INK} strokeWidth="5" /><path d="M60 200 v130 M20 330 h80" stroke={INK} strokeWidth="10" /></g>
      </g>
    );
  }
  if (esc === "celulares") {
    return (
      <g>
        <Letrero txt="CELULARES" x={310} y={170} w={460} bg="#0F172A" fg="#60A5FA" />
        {/* panel de fundas y accesorios */}
        <rect x="200" y="320" width="680" height="380" rx="12" fill="#E2E8F0" stroke={INK} strokeWidth="6" />
        {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => (
          <g key={`${r}-${c}`}>
            <path d={`M${236 + c * 80} ${346 + r * 90} v -10`} stroke="#64748B" strokeWidth="4" />
            <rect x={218 + c * 80} y={348 + r * 90} width="44" height="70" rx="10" fill={["#F472B6", "#60A5FA", "#111827", "#FBBF24", "#34D399"][(r + c) % 5]} stroke={INK} strokeWidth="4" />
          </g>
        )))}
        {/* celulares grandes en exhibición */}
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${250 + k * 220} 760)`}>
            <rect width="120" height="220" rx="22" fill="#111827" stroke={INK} strokeWidth="6" />
            <rect x="10" y="14" width="100" height="190" rx="14" fill={["#1D4ED8", "#7C3AED", "#0EA5E9"][k]} />
            <circle cx="60" cy="110" r="26" fill="#fff" opacity="0.25" />
            <rect x="-20" y="220" width="160" height="20" rx="6" fill="#CBD5E1" stroke={INK} strokeWidth="4" />
          </g>
        ))}
      </g>
    );
  }
  if (esc === "videojuegos") {
    const cajasJ = ["#22D3EE", "#F472B6", "#A3E635", "#FBBF24", "#818CF8", "#F87171"];
    return (
      <g>
        {/* letrero de neón (contorno, sin brillo difuso) */}
        <g transform="translate(270 170)">
          <rect width="540" height="110" rx="24" fill="#120B26" stroke="#F472B6" strokeWidth="8" />
          <text x="270" y="76" textAnchor="middle" fontSize="60" fontWeight="900" fill="#22D3EE" fontFamily="Liberation Sans, Arial" letterSpacing="6">GAMER ZONE</text>
        </g>
        {/* televisor con juego */}
        <g transform="translate(330 340)">
          <rect width="420" height="250" rx="16" fill="#0B0B12" stroke={INK} strokeWidth="8" />
          <rect x="16" y="16" width="388" height="218" rx="8" fill="#1E1B4B" />
          <path d="M40 200 h 340" stroke="#A3E635" strokeWidth="6" />
          <rect x="90" y="150" width="40" height="50" fill="#F472B6" /><rect x="250" y="110" width="60" height="20" fill="#FBBF24" /><circle cx="330" cy="80" r="18" fill="#22D3EE" />
        </g>
        {[700, 880].map((y, r) => (
          <g key={r}>
            <rect x="190" y={y} width="700" height="16" fill="#4C1D95" stroke={INK} strokeWidth="5" />
            {Array.from({ length: 12 }).map((_, k) => <rect key={k} x={204 + k * 56} y={y - 110} width="44" height="110" rx="4" fill={cajasJ[(k + r) % 6]} stroke={INK} strokeWidth="4" />)}
          </g>
        ))}
        {/* sillas gamer a los lados */}
        <g transform="translate(20 860)"><path d="M20 0 q 50 -30 100 0 v 160 h -100 z" fill="#111827" stroke="#22D3EE" strokeWidth="6" /><rect x="0" y="160" width="140" height="40" rx="10" fill="#111827" stroke={INK} strokeWidth="5" /></g>
      </g>
    );
  }
  if (esc === "comidarapida") {
    const panel = (x: number, k: number) => (
      <g key={k} transform={`translate(${x} 170)`}>
        <rect width="200" height="260" rx="14" fill="#1F2937" stroke={INK} strokeWidth="7" />
        <rect x="14" y="14" width="172" height="150" rx="8" fill="#FEF3C7" />
        {k === 0 && (<g transform="translate(100 92)"><path d="M-60 -10 q 60 -60 120 0 z" fill="#D97706" stroke={INK} strokeWidth="5" /><rect x="-64" y="-8" width="128" height="14" rx="6" fill="#65A30D" /><rect x="-62" y="6" width="124" height="18" rx="8" fill="#7C2D12" /><path d="M-60 26 h120 q 0 20 -60 20 q -60 0 -60 -20 z" fill="#D97706" stroke={INK} strokeWidth="5" /></g>)}
        {k === 1 && (<g transform="translate(100 92)"><path d="M-40 50 L -50 -20 L 50 -20 L 40 50 Z" fill="#DC2626" stroke={INK} strokeWidth="5" />{[-30, -15, 0, 15, 30].map((x, n) => <rect key={n} x={x - 5} y={-60 + (n % 2) * 10} width="10" height="50" fill="#FACC15" stroke={INK} strokeWidth="3" />)}</g>)}
        {k === 2 && (<g transform="translate(100 92)"><path d="M-34 -50 h68 l -8 110 h-52 z" fill="#2563EB" stroke={INK} strokeWidth="5" /><path d="M10 -50 l 16 -26" stroke={INK} strokeWidth="6" /></g>)}
        <rect x="30" y="190" width="140" height="18" rx="8" fill="#F8FAFC" opacity="0.85" />
        <rect x="60" y="220" width="80" height="18" rx="8" fill="#FACC15" />
      </g>
    );
    return (
      <g>
        {[200, 440, 680].map((x, k) => panel(x, k))}
        {/* freidora de acero */}
        <g transform="translate(220 620)">
          <rect width="300" height="260" rx="10" fill={`url(#${id}metal)`} stroke={INK} strokeWidth="6" />
          <rect x="20" y="20" width="260" height="70" rx="6" fill="#1F2937" />
          <path d="M60 20 v -60 h 60 v 60 M180 20 v -60 h 60 v 60" fill="none" stroke="#9CA3AF" strokeWidth="10" />
        </g>
        <Letrero txt="COMIDAS RÁPIDAS" x={560} y={640} w={330} bg="#B91C1C" fg="#FEF08A" />
      </g>
    );
  }
  if (esc === "elegante") {
    return (
      <g>
        {/* cuadro con marco dorado */}
        <g transform="translate(360 200)"><rect width="360" height="240" fill="#B08D57" stroke={INK} strokeWidth="6" /><rect x="22" y="22" width="316" height="196" fill="#1E3A5F" /><path d="M22 180 q 80 -90 160 -30 q 80 -60 156 10 v 58 h -316 z" fill="#3F6E5A" /><circle cx="260" cy="70" r="24" fill="#FDE68A" /></g>
        {/* estante de vinos */}
        <g transform="translate(180 520)">
          <rect width="720" height="320" rx="8" fill="#2A1A0E" stroke={INK} strokeWidth="6" />
          {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 9 }).map((__, c) => <circle key={`${r}-${c}`} cx={50 + c * 78} cy={60 + r * 100} r="26" fill={["#7F1D1D", "#14532D", "#78350F"][(r + c) % 3]} stroke="#B08D57" strokeWidth="4" />))}
        </g>
        {/* candelabros */}
        {[110, 970].map((x, k) => <g key={k} transform={`translate(${x} 900)`}><path d="M0 0 v 200 M-40 200 h80" stroke="#B08D57" strokeWidth="10" /><path d="M-40 0 h80" stroke="#B08D57" strokeWidth="8" />{[-40, 0, 40].map((dx, n) => <g key={n}><rect x={dx - 8} y="-60" width="16" height="60" fill="#FEF3C7" stroke={INK} strokeWidth="3" /><path d={`M${dx} -60 q -8 -16 0 -30 q 8 14 0 30`} fill="#F59E0B" /></g>)}</g>)}
      </g>
    );
  }
  if (esc === "barberia") {
    return (
      <g>
        <Letrero txt="BARBERÍA" x={340} y={170} w={400} bg="#111827" fg="#F8FAFC" />
        {/* espejos redondos con luz */}
        {[300, 640].map((x, k) => <g key={k}><circle cx={x + 70} cy="470" r="130" fill={`url(#${id}vidrio)`} stroke="#111827" strokeWidth="14" /><path d={`M${x + 10} 420 l 60 -60 M${x + 30} 500 l 80 -80`} stroke="#fff" strokeWidth="8" opacity="0.6" /></g>)}
        {/* poste de barbería (rayas fijas) */}
        <g transform="translate(40 330)">
          <rect width="70" height="360" rx="35" fill="#F8FAFC" stroke={INK} strokeWidth="6" />
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M0 ${40 + k * 70} L 70 ${k * 70}`} stroke={k % 2 ? "#1D4ED8" : "#DC2626"} strokeWidth="22" />)}
          <rect width="70" height="360" rx="35" fill="none" stroke={INK} strokeWidth="6" />
        </g>
        {/* sillón de barbero */}
        <g transform="translate(700 740)"><rect x="0" y="0" width="160" height="200" rx="30" fill="#7F1D1D" stroke={INK} strokeWidth="6" /><rect x="-20" y="190" width="200" height="60" rx="16" fill="#991B1B" stroke={INK} strokeWidth="6" /><path d="M80 250 v 120 M20 370 h120" stroke="#9CA3AF" strokeWidth="14" /></g>
      </g>
    );
  }
  if (esc === "tienda") {
    const prod = ["#DC2626", "#FACC15", "#2563EB", "#16A34A", "#F97316", "#F8FAFC"];
    return (
      <g>
        <Letrero txt="TIENDA" x={380} y={170} w={320} bg="#166534" fg="#FEF9C3" />
        {[420, 600, 780].map((y, r) => (
          <g key={r}>
            <rect x="190" y={y} width="560" height="16" fill={`url(#${id}madera)`} stroke={INK} strokeWidth="5" />
            {Array.from({ length: 9 }).map((_, k) => (k % 3 === 0
              ? <rect key={k} x={204 + k * 60} y={y - 90} width="44" height="90" rx="14" fill={prod[(k + r) % 6]} stroke={INK} strokeWidth="4" />
              : <rect key={k} x={204 + k * 60} y={y - 64} width="48" height="64" rx="4" fill={prod[(k + r + 2) % 6]} stroke={INK} strokeWidth="4" />))}
          </g>
        ))}
        {/* nevera de gaseosas */}
        <g transform="translate(780 400)">
          <rect width="200" height="560" rx="14" fill="#DC2626" stroke={INK} strokeWidth="7" />
          <rect x="18" y="60" width="164" height="470" rx="8" fill={`url(#${id}vidrio)`} stroke={INK} strokeWidth="5" />
          {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={34 + c * 50} y={90 + r * 110} width="30" height="80" rx="8" fill={["#7C2D12", "#F97316", "#16A34A"][c]} stroke={INK} strokeWidth="3" />))}
          <text x="100" y="44" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily="Liberation Sans, Arial">FRÍAS</text>
        </g>
      </g>
    );
  }
  if (esc === "casa") {
    return (
      <g>
        {/* calendario y cuentas pegadas en la pared */}
        <g transform="translate(250 300)"><rect width="180" height="220" fill="#F8FAFC" stroke={INK} strokeWidth="6" /><rect width="180" height="50" fill="#DC2626" stroke={INK} strokeWidth="6" />{Array.from({ length: 4 }).map((_, r) => Array.from({ length: 5 }).map((__, c) => <rect key={`${r}-${c}`} x={14 + c * 32} y={66 + r * 36} width="22" height="22" fill={r === 3 && c === 4 ? "#DC2626" : "#E5E7EB"} />))}</g>
        {[0, 1, 2].map((k) => <rect key={k} x={520 + k * 70} y={340 + (k % 2) * 30} width="110" height="140" fill="#FEF9C3" stroke={INK} strokeWidth="5" transform={`rotate(${(k - 1) * 7} ${575 + k * 70} 410)`} />)}
        {/* estufa y olla */}
        <g transform="translate(180 760)"><rect width="300" height="200" rx="8" fill="#E5E7EB" stroke={INK} strokeWidth="6" /><rect x="20" y="-20" width="120" height="20" fill="#374151" /><rect x="160" y="-20" width="120" height="20" fill="#374151" /><path d="M40 -20 q 40 -90 80 0" fill="#9CA3AF" stroke={INK} strokeWidth="5" /></g>
        {/* cajas apiladas del negocio que empieza */}
        {[0, 1, 2].map((k) => <rect key={k} x={700 + (k % 2) * 40} y={980 - k * 110} width="190" height="110" fill="#C08A50" stroke={INK} strokeWidth="6" />)}
      </g>
    );
  }
  // ferretería
  const cajas = ["#C98B2B", "#2F5FA8", "#B8452D", "#3C7A5A", "#7C3AED"];
  return (
    <g>
      <Letrero txt="FERRETERÍA" x={300} y={170} w={480} bg="#1E3A8A" fg="#FDE68A" />
      {[420, 600, 780].map((y, r) => (
        <g key={r}>
          <rect x="190" y={y} width="700" height="16" fill={`url(#${id}metal)`} stroke={INK} strokeWidth="5" />
          <rect x="190" y={y + 16} width="700" height="10" fill="#000" opacity="0.14" />
          {Array.from({ length: 7 }).map((_, i) => (
            <g key={i}>
              <rect x={204 + i * 98} y={y - 76 + ((i + r) % 3) * 10} width={80} height={76 - ((i + r) % 3) * 10} rx="6" fill={cajas[(i + r) % 5]} stroke={INK} strokeWidth="4" />
              <rect x={214 + i * 98} y={y - 56 + ((i + r) % 3) * 10} width={44} height={14} rx="3" fill="#fff" opacity="0.6" />
            </g>
          ))}
        </g>
      ))}
      {/* herramientas colgadas a la izquierda */}
      <g stroke={INK} strokeWidth="6" strokeLinecap="round">
        <path d="M40 400 L 40 560" stroke="#6B7280" strokeWidth="14" /><rect x="20" y="380" width="40" height="40" rx="6" fill="#DC2626" />
        <path d="M100 420 L 120 600" stroke="#9CA3AF" strokeWidth="12" />
        <path d="M60 680 q 40 40 0 80 q -40 40 0 80" fill="none" stroke="#F59E0B" strokeWidth="12" />
      </g>
      {/* tarros de pintura */}
      {[0, 1, 2].map((k) => <g key={k} transform={`translate(${820 + k * 0} ${980 - k * 90})`}><rect width="110" height="80" rx="8" fill="#E5E7EB" stroke={INK} strokeWidth="5" /><rect y="24" width="110" height="30" fill={["#EF4444", "#3B82F6", "#22C55E"][k]} /></g>)}
    </g>
  );
};

// Mueble del FRENTE por escenario (tapa a los personajes en plano "torso")
const Frente: React.FC<{ esc: EscenarioId; id: string }> = ({ esc, id }) => {
  const x0 = 40;
  const w = 720;
  const top = COUNTER_Y;
  const base = (fill: string) => (
    <>
      <ellipse cx={x0 + w / 2} cy={top + 400} rx={w / 2 + 20} ry="40" fill="#000" opacity="0.22" />
      <path d={`M${x0} ${top} L ${x0 + w} ${top} L ${x0 + w - 40} ${top - 60} L ${x0 + 50} ${top - 60} Z`} fill="#EDE3D1" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <rect x={x0} y={top + 200} width={w} height="190" fill={fill} stroke={INK} strokeWidth="7" />
      <path d={`M${x0} ${top + 260} H${x0 + w} M${x0} ${top + 320} H${x0 + w}`} stroke="#000" strokeOpacity="0.2" strokeWidth="4" />
    </>
  );
  // nuevos escenarios (2026-12-10): mueble del frente con el objeto que define el negocio
  if (esc === "ropa") return (<g>{base("#F8FAFC")}<rect x={x0} y={top} width={w} height="200" fill="#FCE7F3" stroke={INK} strokeWidth="7" />{[0, 1, 2].map((k) => <g key={k} transform={`translate(${x0 + 80 + k * 140} ${top - 120})`}><path d="M0 40 h100 l -10 90 h-80 z" fill={["#EC4899", "#F8FAFC", "#1F2937"][k]} stroke={INK} strokeWidth="5" /><path d="M30 40 q 20 -40 40 0" fill="none" stroke={INK} strokeWidth="5" /></g>)}</g>);
  if (esc === "celulares") return (<g>{base("#1E293B")}<rect x={x0} y={top} width={w} height="200" fill={`url(#${id}vidrio)`} stroke={INK} strokeWidth="7" />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={x0 + 50 + k * 135} y={top + 60} width="80" height="120" rx="14" fill={["#111827", "#1D4ED8", "#F8FAFC", "#7C3AED", "#111827"][k]} stroke={INK} strokeWidth="5" />)}</g>);
  if (esc === "videojuegos") return (<g>{base("#111827")}<rect x={x0} y={top} width={w} height="200" fill="#0B0B12" stroke={INK} strokeWidth="7" /><rect x={x0} y={top + 90} width={w} height="14" fill="#22D3EE" /><g transform={`translate(${x0 + 470} ${top - 80})`}><path d="M0 40 q 0 -40 60 -40 h80 q 60 0 60 40 q 0 50 -40 50 q -20 0 -40 -20 h-40 q -20 20 -40 20 q -40 0 -40 -50 z" fill="#1F2937" stroke={INK} strokeWidth="6" /><circle cx="150" cy="30" r="10" fill="#F472B6" /><circle cx="170" cy="50" r="10" fill="#22D3EE" /><path d="M40 40 h40 M60 20 v40" stroke="#9CA3AF" strokeWidth="8" /></g></g>);
  if (esc === "comidarapida") return (<g>{base(`url(#${id}metal)`)}<rect x={x0} y={top} width={w} height="200" fill="#E5E7EB" stroke={INK} strokeWidth="7" /><rect x={x0} y={top + 20} width={w} height="24" fill="#DC2626" /><g transform={`translate(${x0 + 120} ${top - 60})`}><rect width="260" height="40" rx="8" fill="#DC2626" stroke={INK} strokeWidth="5" /><path d="M40 0 q 50 -60 100 0 z" fill="#D97706" stroke={INK} strokeWidth="5" /><path d="M170 0 l 10 -60 h50 l 10 60 z" fill="#FACC15" stroke={INK} strokeWidth="5" /></g></g>);
  if (esc === "elegante") return (<g>{base("#2A1A0E")}<rect x={x0} y={top} width={w} height="200" fill="#3F2A18" stroke={INK} strokeWidth="7" /><path d={`M${x0} ${top + 30} H${x0 + w}`} stroke="#B08D57" strokeWidth="8" />{[0, 1, 2].map((k) => <g key={k} transform={`translate(${x0 + 140 + k * 200} ${top - 110})`}><path d="M-30 0 q 30 60 60 0 z" fill="#FEF2F2" stroke={INK} strokeWidth="4" /><path d="M0 30 v 60 M-24 90 h48" stroke={INK} strokeWidth="5" /><path d="M-22 10 q 22 30 44 0" fill="#7F1D1D" /></g>)}</g>);
  if (esc === "barberia") return (<g>{base("#111827")}<rect x={x0} y={top} width={w} height="200" fill="#1F2937" stroke={INK} strokeWidth="7" /><g transform={`translate(${x0 + 140} ${top - 70})`}><rect width="60" height="90" rx="12" fill="#374151" stroke={INK} strokeWidth="5" /><rect x="10" y="-14" width="40" height="18" fill="#9CA3AF" stroke={INK} strokeWidth="4" /></g><path d={`M${x0 + 300} ${top - 30} h 160`} stroke="#F8FAFC" strokeWidth="10" /><path d={`M${x0 + 300} ${top - 30} v -14 M${x0 + 330} ${top - 30} v -14 M${x0 + 360} ${top - 30} v -14 M${x0 + 390} ${top - 30} v -14 M${x0 + 420} ${top - 30} v -14`} stroke="#F8FAFC" strokeWidth="6" /></g>);
  if (esc === "tienda") return (<g>{base(`url(#${id}madera)`)}<rect x={x0} y={top} width={w} height="200" fill={`url(#${id}vidrio)`} stroke={INK} strokeWidth="7" />{Array.from({ length: 8 }).map((_, k) => <circle key={k} cx={x0 + 60 + k * 85} cy={top + 140} r="26" fill={["#F472B6", "#FACC15", "#60A5FA", "#F97316"][k % 4]} stroke={INK} strokeWidth="4" />)}<g transform={`translate(${x0 + 520} ${top - 90})`}><rect width="150" height="30" fill="#9CA3AF" stroke={INK} strokeWidth="5" /><rect x="50" y="30" width="50" height="60" fill="#6B7280" stroke={INK} strokeWidth="5" /></g></g>);
  if (esc === "casa") return (<g>{base("#7A5230")}<rect x={x0} y={top} width={w} height="200" fill="#8B5E34" stroke={INK} strokeWidth="7" />{[0, 1, 2].map((k) => <rect key={k} x={x0 + 120 + k * 120} y={top - 30 - k * 6} width="130" height="90" fill="#FEF9C3" stroke={INK} strokeWidth="4" transform={`rotate(${(k - 1) * 9} ${x0 + 185 + k * 120} ${top})`} />)}<g transform={`translate(${x0 + 520} ${top - 80})`}><rect width="90" height="80" rx="14" fill="#F8FAFC" stroke={INK} strokeWidth="5" /><path d="M90 20 q 30 0 30 20 q 0 20 -30 20" fill="none" stroke={INK} strokeWidth="5" /></g></g>);
  if (esc === "panaderia") {
    return (
      <g>
        {base(`url(#${id}madera)`)}
        <rect x={x0} y={top} width={w} height="200" fill={`url(#${id}vidrio)`} stroke={INK} strokeWidth="7" />
        {Array.from({ length: 10 }).map((_, i) => (
          <g key={i}>
            <circle cx={x0 + 60 + i * 66} cy={top + 150 - (i % 2) * 34} r="30" fill={i % 3 === 0 ? "#D6A04E" : "#C88A3A"} stroke={INK} strokeWidth="5" />
            <circle cx={x0 + 52 + i * 66} cy={top + 140 - (i % 2) * 34} r="8" fill="#fff" opacity="0.45" />
          </g>
        ))}
        <path d={`M${x0 + 40} ${top + 20} L ${x0 + 160} ${top + 180} M ${x0 + 520} ${top + 20} L ${x0 + 620} ${top + 180}`} stroke="#fff" strokeWidth="10" opacity="0.35" strokeLinecap="round" />
        {/* caja registradora */}
        <g transform={`translate(${x0 + 520} ${top - 170})`}>
          <rect width="170" height="110" rx="12" fill="#4B5563" stroke={INK} strokeWidth="6" />
          <rect x="20" y="-60" width="110" height="64" rx="8" fill="#1F2937" stroke={INK} strokeWidth="5" />
          <rect x="34" y="-46" width="80" height="22" rx="4" fill="#34D399" opacity="0.8" />
          {[0, 1, 2].map((k) => <rect key={k} x={24 + k * 46} y="28" width="34" height="20" rx="4" fill="#9CA3AF" />)}
        </g>
      </g>
    );
  }
  if (esc === "taller") {
    return (
      <g>
        {base("#4B5563")}
        <rect x={x0} y={top} width={w} height="200" fill="#6B7280" stroke={INK} strokeWidth="7" />
        {[0, 1, 2].map((k) => <rect key={k} x={x0 + 30 + k * 230} y={top + 30} width="200" height="140" rx="8" fill="#9CA3AF" stroke={INK} strokeWidth="5" />)}
        {[0, 1, 2].map((k) => <rect key={`h${k}`} x={x0 + 100 + k * 230} y={top + 90} width="60" height="14" rx="7" fill="#374151" />)}
        {/* herramientas sobre el banco */}
        <path d={`M${x0 + 120} ${top - 30} l 140 -10`} stroke="#9CA3AF" strokeWidth="16" strokeLinecap="round" />
        <rect x={x0 + 440} y={top - 80} width="150" height="60" rx="8" fill="#DC2626" stroke={INK} strokeWidth="5" />
        <path d={`M${x0 + 470} ${top - 80} q 45 -40 90 0`} fill="none" stroke={INK} strokeWidth="8" />
      </g>
    );
  }
  if (esc === "consultorio") {
    return (
      <g>
        {base("#B6C2CE")}
        <rect x={x0} y={top} width={w} height="200" fill="#D3DCE5" stroke={INK} strokeWidth="7" />
        <rect x={x0} y={top + 70} width={w} height="24" fill="#14B8A6" />
        {/* computador y agenda */}
        <g transform={`translate(${x0 + 420} ${top - 250})`}>
          <rect width="230" height="150" rx="10" fill="#1F2937" stroke={INK} strokeWidth="6" />
          <rect x="12" y="12" width="206" height="112" rx="6" fill="#BFDBFE" />
          <path d="M110 150 v 40 M70 190 h 90" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        </g>
        <rect x={x0 + 120} y={top - 40} width="160" height="30" rx="6" fill="#F59E0B" stroke={INK} strokeWidth="5" transform={`rotate(-4 ${x0 + 200} ${top - 25})`} />
      </g>
    );
  }
  if (esc === "restaurante") {
    return (
      <g>
        {base(`url(#${id}madera)`)}
        <rect x={x0} y={top} width={w} height="200" fill="#B45309" stroke={INK} strokeWidth="7" />
        {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x0 + 20 + k * 118} y={top + 20} width="100" height="160" rx="6" fill="#92400E" stroke="#78350F" strokeWidth="4" />)}
        {[0, 1].map((k) => <g key={k} transform={`translate(${x0 + 140 + k * 320} ${top - 26})`}><ellipse rx="80" ry="18" fill="#fff" stroke={INK} strokeWidth="5" /><ellipse cy="-10" rx="50" ry="14" fill={["#F59E0B", "#EF4444"][k]} stroke={INK} strokeWidth="4" /></g>)}
      </g>
    );
  }
  return (
    <g>
      {base(`url(#${id}madera)`)}
      <rect x={x0} y={top} width={w} height="200" fill="#A16207" stroke={INK} strokeWidth="7" />
      <path d={`M${x0} ${top + 100} H${x0 + w}`} stroke="#78350F" strokeWidth="6" />
      <g transform={`translate(${x0 + 470} ${top - 140})`}>
        <rect width="200" height="120" rx="10" fill="#EA7A1F" stroke={INK} strokeWidth="6" />
        <path d="M30 60 h 100 l 40 -20 v 40 l -40 -20" fill="#1F2937" stroke={INK} strokeWidth="5" />
        <rect x="40" y="80" width="40" height="40" fill="#1F2937" />
      </g>
      <g transform={`translate(${x0 + 120} ${top - 60})`}>{[0, 1, 2, 3].map((k) => <circle key={k} cx={k * 24} cy={-(k % 2) * 8} r="12" fill="#9CA3AF" stroke={INK} strokeWidth="4" />)}</g>
    </g>
  );
};

// ───────────────────────── Escena de historia (capas con paralaje) ─────────────────────────

const Rotulo: React.FC<{ txt: string; t0: number }> = ({ txt, t0 }) => {
  const t = useSec();
  const o = pop(t, t0, 0.4);
  return (
    <div style={{ position: "absolute", left: SAFE.left + 10, top: SAFE.top + 20, opacity: o, translate: `0 ${interpolate(o, [0, 1], [-16, 0])}px`, rotate: "-3deg", background: "#FEF3C7", border: `5px solid ${INK}`, borderRadius: 14, padding: "12px 26px", fontFamily: T.font, fontSize: 46, fontWeight: 900, color: INK, boxShadow: "6px 8px 0 rgba(0,0,0,0.25)" }}>
      {txt}
    </div>
  );
};

const CelularNoveka: React.FC<{ sc: Scene }> = ({ sc }) => {
  const t = useSec();
  const c = sc.celular;
  if (!c) return null;
  const s0 = c.mensajes.length ? at(c.mensajes[0].at, c.mensajes[0].nth ?? 0) - 0.5 : 0;
  const o = pop(t, s0, 0.5);
  return (
    <div style={{ position: "absolute", left: 520, top: 330, width: 420, height: 760, opacity: o, translate: `0 ${interpolate(o, [0, 1], [40, 0])}px`, rotate: "3deg", borderRadius: 54, background: "#0A0F14", border: `8px solid ${INK}`, boxShadow: "14px 18px 0 rgba(0,0,0,0.25)", overflow: "hidden", fontFamily: T.font }}>
      <div style={{ background: "#1F2C34", padding: "34px 24px 18px", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg,#1D4ED8,#60A5FA)" }} />
        <div>
          <div style={{ color: "#E9EDEF", fontSize: 28, fontWeight: 800 }}>{c.titulo}</div>
          <div style={{ color: "#25D366", fontSize: 20 }}>en línea · asistente</div>
        </div>
      </div>
      <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14, background: "#0B141A", height: "100%" }}>
        {c.mensajes.map((m, n) => {
          const p = pop(t, at(m.at, m.nth ?? 0) - 0.1, 0.35);
          const bot = m.de === "bot";
          return (
            <div key={n} style={{ alignSelf: bot ? "flex-end" : "flex-start", maxWidth: "86%", opacity: p, translate: `0 ${interpolate(p, [0, 1], [18, 0])}px`, background: bot ? "#005C4B" : "#202C33", color: "#E9EDEF", borderRadius: 18, padding: "14px 18px", fontSize: 26, lineHeight: 1.25 }}>
              {m.t}
              {bot ? <span style={{ color: "#53BDEB", fontSize: 18, marginLeft: 8 }}>✓✓</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Encuadre: zoom FIJO (no animado) sobre la cabeza del personaje foco. Es un corte de plano, como en
// una serie animada: general → medio → primer plano. El zoom se limita para no mostrar fuera del cuadro.
const ZOOM = { general: 1, medio: 1.4, primer: 1.9 } as const;
const encuadreTransform = (sc: Scene): string => {
  const e = sc.encuadre ?? "general";
  const z = ZOOM[e];
  if (z === 1) return "";
  const lista = sc.personajes ?? [];
  const f = lista[Math.min(lista.length - 1, Math.max(0, sc.foco ?? 0))];
  if (!f) return "";
  const s = f.escala ?? (f.plano === "cuerpo" ? 0.9 : 1.02);
  const cabezaY = (f.plano === "cuerpo" ? 1730 : 1420) - 612 * s; // centro de la cabeza en el escenario
  const fyWorld = e === "primer" ? cabezaY + 40 : cabezaY + 150; // primer = cara; medio = cara + pecho
  const fyScreen = e === "primer" ? 800 : 860; // dónde queda ese punto en pantalla (los subtítulos van debajo)
  const clampX = (v: number) => Math.max(W / 2 / z, Math.min(W - W / 2 / z, v));
  const cx = clampX(f.x);
  // límites verticales: lo visible es [fy - fyScreen/z, fy + (H - fyScreen)/z] y debe caber en [0, H]
  const fy = Math.max(fyScreen / z, Math.min(H - (H - fyScreen) / z, fyWorld));
  return `translate(${W / 2} ${fyScreen}) scale(${z}) translate(${-cx} ${-fy})`;
};

const Escena: React.FC<{ i: number; fondo?: boolean }> = ({ i, fondo }) => {
  const t = useSec();
  const sc = ESCENAS[i];
  const esc = sc.escenario ?? "panaderia";
  const id = `e${i}`;
  const p = PALETAS[esc];
  const noche = sc.hora === "noche";
  const s = sceneStart(i);
  const e = sceneEnd(i);
  // cam: 0→1 durante la escena; el fondo se mueve menos que el frente (paralaje 2.5D)
  const cam = sc.camara === "quieta" ? 0 : interpolate(t, [s, Math.max(s + 0.5, e)], sc.camara === "alejar" ? [1, 0] : [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  // Paralaje 2.5D: cada capa se traslada según su profundidad k (fondo lento, primer plano rápido).
  // Solo traslación: escalar degradados grandes titilaba en el render. La deriva hace que nunca quede quieta.
  const deriva = Math.sin(t * 0.45 + i) * 7;
  const capa = (k: number) => `translate(${(-cam * 30 + deriva) * k} ${(-cam * 9 + Math.cos(t * 0.35 + i) * 2) * k})`;
  const propsMedio = (sc.props ?? []).filter((x) => (x.capa ?? "medio") === "medio");
  const propsCerca = (sc.props ?? []).filter((x) => x.capa === "cerca");
  const atras = (sc.personajes ?? []).filter((x) => x.plano !== "cuerpo");
  const adelante = (sc.personajes ?? []).filter((x) => x.plano === "cuerpo");
  const enc = encuadreTransform(sc);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs p={p} id={id} />
        <Defs2 id={id} />
        <defs><radialGradient id="vigneta" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient></defs>
        <g transform={enc}>
        {/* 1. fondo lejano: la habitación y la ventana */}
        <g transform={capa(0.3)}>
          <Habitacion p={p} id={id} noche={noche} />
          <TexturaPared id={id} />
        </g>
        {/* 2. plano medio: estantes y lámparas del escenario */}
        <g transform={capa(0.6)}>
          <FondoProps esc={esc} id={id} />
          <Lampara x={300} id={id} t={t} n={0} />
          <Lampara x={780} id={id} t={t} n={1} />
        </g>
        {/* bruma de profundidad entre el fondo y los personajes */}
        <rect x="-100" y={FLOOR_Y - 520} width={W + 200} height="760" fill={`url(#${id}bruma)`} />
        <g transform={capa(1)}>
          {atras.map((x, n) => <Personaje key={n} e={x} t={t} seed={n + i * 3} />)}
        </g>
        <g transform={capa(1.6)}>
          <Frente esc={esc} id={id} />
        </g>
        {/* 4. props cercanos que cuentan la historia (sobre el mueble del frente) */}
        <g transform={capa(1.7)}>
          {propsMedio.map((x, n) => <PropH key={n} pr={x} t={t} />)}
        </g>
        <g transform={capa(1.8)}>
          {adelante.map((x, n) => <Personaje key={n} e={x} t={t} seed={n + 7 + i * 3} />)}
        </g>
        <g transform={capa(2.2)}>
          {propsCerca.map((x, n) => <PropH key={n} pr={{ ...x, escala: (x.escala ?? 1) * 1.5 }} t={t} />)}
        </g>
        {/* luz con volumen (cono) y polvo que flota dentro */}
        <g transform={capa(1.2)} style={{ mixBlendMode: "screen" }}>
          <ConoLuz id={id} desde={sc.luz ?? "ventana"} noche={noche} t={t} />
          <Polvo t={t} desde={sc.luz ?? "ventana"} />
        </g>
        {/* 5. oclusores en primer plano: formas oscuras de borde suave que pasan rápido (sin blur) */}
        <g transform={capa(3.4)}>
          <ellipse cx="-40" cy={H - 120} rx="330" ry="260" fill={`url(#${id}ocl)`} />
          <ellipse cx={W + 60} cy="160" rx="280" ry="230" fill={`url(#${id}ocl)`} />
          <ellipse cx={W - 40} cy={H + 40} rx="240" ry="200" fill={`url(#${id}ocl)`} />
        </g>
        </g>
        {/* tono de noche: capa plana azul (sin filtros) */}
        {noche ? <rect width={W} height={H} fill="#0B1A4A" opacity="0.28" /> : null}
        {/* ánimo de la escena (serie): capas planas de color, sin filtros */}
        {sc.animo === "triste" ? <rect width={W} height={H} fill="#334E7A" opacity="0.34" /> : null}
        {sc.animo === "tension" ? <><rect width={W} height={H} fill="#7F1D1D" opacity="0.16" /><rect width={W} height={H} fill="url(#vigneta)" /></> : null}
        {sc.animo === "esperanza" ? <rect width={W} height={H} fill="#FDBA74" opacity="0.16" /> : null}
        {sc.animo === "triunfo" ? <rect width={W} height={H} fill="#60A5FA" opacity="0.12" /> : null}
        {sc.lluvia ? <Lluvia t={t} /> : null}
      </svg>
      {/* en planos cerrados la pared clara queda pegada a los bordes: una sombra plana a los lados lo evita (qa-video) */}
      {sc.encuadre === "medio" || sc.encuadre === "primer" ? (<>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 90, background: "linear-gradient(90deg, rgba(5,7,11,0.7), rgba(5,7,11,0))" }} />
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 90, background: "linear-gradient(270deg, rgba(5,7,11,0.7), rgba(5,7,11,0))" }} />
      </>) : null}
      {sc.kind === "solucion" && !fondo ? <CelularNoveka sc={sc} /> : null}
      {sc.rotulo && !fondo ? <Rotulo txt={sc.rotulo} t0={s + 0.1} /> : null}
      {sc.aCamara && !fondo ? <ACamara txt={sc.aCamara} t0={s + 0.3} izquierda={sc.kind === "solucion"} /> : null}
    </AbsoluteFill>
  );
};


// ───────────────────────── Serie: lluvia, cuarta pared y sello de capítulo ─────────────────────────
// Lluvia: rayas finas que caen (posiciones fijas por índice; nada aleatorio).
const Lluvia: React.FC<{ t: number }> = ({ t }) => (
  <g opacity="0.35">
    {Array.from({ length: 60 }).map((_, k) => {
      const x = (k * 97) % W;
      const y = ((k * 211 + t * 1400) % (H + 200)) - 100;
      return <line key={k} x1={x} y1={y} x2={x - 18} y2={y + 70} stroke="#DBEAFE" strokeWidth="3" strokeLinecap="round" />;
    })}
  </g>
);

// Cuarta pared: el personaje le habla al espectador. Globo grande arriba, entra con un pop corto.
const ACamara: React.FC<{ txt: string; t0: number; izquierda?: boolean }> = ({ txt, t0, izquierda }) => {
  const t = useSec();
  const o = pop(t, t0, 0.35);
  // con el celular de la solución a la derecha (x 520–940), el globo se queda a la izquierda y más angosto
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: izquierda ? SAFE.top + 160 : SAFE.top + 140, maxWidth: izquierda ? 440 : 760, fontSize: izquierda ? 48 : 58, opacity: o, translate: `0 ${interpolate(o, [0, 1], [24, 0])}px`, background: "#FFFFFF", border: `6px solid ${INK}`, borderRadius: 36, padding: "22px 34px", fontFamily: T.font, fontWeight: 900, color: INK, lineHeight: 1.1, boxShadow: "8px 10px 0 rgba(0,0,0,0.3)" }}>
      {txt}
      <div style={{ position: "absolute", left: 120, bottom: -40, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `40px solid ${INK}` }} />
    </div>
  );
};

// Sello de serie: grande al inicio (2,5 s) y luego pequeño arriba a la izquierda.
const SelloSerie: React.FC = () => {
  const t = useSec();
  if (!BRAND.serie) return null;
  const grande = interpolate(t, [2.2, 2.6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top + 10, opacity: 1 - grande, fontFamily: T.font, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: "#F8FAFC", background: "rgba(5,7,11,0.6)", borderRadius: 10, padding: "6px 14px" }}>
        {BRAND.serie.toUpperCase()}{BRAND.capitulo ? ` · ${BRAND.capitulo}` : ""}
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top + 130, width: W - SAFE.left - SAFE.right, opacity: grande, textAlign: "center", fontFamily: T.font }}>
        <div style={{ display: "inline-block", background: "#05070B", color: "#F8FAFC", borderRadius: 18, padding: "14px 30px", fontSize: 40, fontWeight: 900, letterSpacing: 4 }}>
          {BRAND.serie.toUpperCase()}
          {BRAND.capitulo ? <span style={{ color: "#60A5FA" }}>{` · ${BRAND.capitulo}`}</span> : null}
        </div>
      </div>
    </>
  );
};

// ───────────────────────── Inserto: el celular en primer plano ─────────────────────────
// Pantalla bloqueada grande con notificaciones de WhatsApp que entran en su palabra. Sirve para abrir con
// el mensaje literal del cliente ("¿Ya está mi moto?") o para mostrar la pila de mensajes sin responder.
const Inserto: React.FC<{ i: number }> = ({ i }) => {
  const t = useSec();
  const sc = ESCENAS[i];
  const d = sc.inserto;
  if (!d) return null;
  const s0 = sceneStart(i);
  const entra = i === 0 ? 1 : pop(t, s0, 0.35); // en el gancho el celular ya está desde el frame 0
  const visibles = d.notifs.filter((n) => t >= at(n.at, n.nth ?? 0) - 0.1);
  const ultimas = visibles.slice(0, 4); // máximo 4 (las siguientes no se muestran)
  const c = d.contador;
  const cuenta = c ? Math.round(interpolate(t, [at(c.at, c.nth ?? 0) - 0.2, at(c.at, c.nth ?? 0) + 1.0], [c.desde, c.hasta], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : 0;
  return (
    <AbsoluteFill style={{ fontFamily: T.font }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(5,7,11,0.62)" }} />
      <div style={{ position: "absolute", left: 170, top: 280, width: 740, height: 880, opacity: entra, translate: `0 ${interpolate(entra, [0, 1], [60, 0])}px`, borderRadius: 70, background: "linear-gradient(170deg,#1E3A8A 0%,#0B1220 55%,#05070B 100%)", border: `10px solid ${INK}`, boxShadow: "16px 20px 0 rgba(0,0,0,0.3)", overflow: "hidden" }}>
        <div style={{ textAlign: "center", marginTop: 70, color: T.text, fontSize: 132, fontWeight: 300, letterSpacing: -4 }}>{d.hora}</div>
        {c ? (
          <div style={{ position: "absolute", right: 46, top: 50, minWidth: 92, height: 92, borderRadius: 46, background: "#DC2626", color: "#fff", fontSize: 52, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${INK}` }}>{cuenta}</div>
        ) : null}
        {/* pila desde arriba: cada notificación nueva entra debajo sin mover las anteriores (moverlas de golpe
            es un "salto" para qa-video). Máximo 4 por inserto. */}
        <div style={{ position: "absolute", left: 34, right: 34, top: 270, display: "flex", flexDirection: "column", gap: 18 }}>
          {ultimas.map((n, k) => {
            const p = pop(t, at(n.at, n.nth ?? 0) - 0.1, 0.3);
            return (
              <div key={`${n.t}-${k}`} style={{ opacity: p, translate: `0 ${interpolate(p, [0, 1], [40, 0])}px`, background: "#F1F5F9", borderRadius: 30, padding: "20px 24px", display: "flex", gap: 18, alignItems: "flex-start", border: `5px solid ${INK}` }}>
                <div style={{ width: 64, height: 64, borderRadius: 16, background: "#25D366", flexShrink: 0, border: `4px solid ${INK}` }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#475569", fontSize: 26, fontWeight: 700 }}>
                    <span>WhatsApp · {n.de}</span>
                    <span>{n.hora ?? "ahora"}</span>
                  </div>
                  <div style={{ color: INK, fontSize: 40, fontWeight: 800, lineHeight: 1.15, marginTop: 4 }}>{n.t}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── CTA ─────────────────────────

const Cta: React.FC<{ i: number }> = ({ i }) => {
  const t = useSec();
  const s0 = sceneStart(i);
  const bubble = pop(t, Math.max(s0, at("comenta") - 0.1), 0.5);
  const card = pop(t, s0 + 0.8, 0.5);
  const bubbleBio = pop(t, s0 + 0.1, 0.5);
  return (
    <AbsoluteFill style={{ background: T.bg0, fontFamily: T.font }}>
      {/* fondo: la última escena de la historia, quieta y oscurecida con una capa plana (sin degradados
          grandes que escalen ni blur). Así el final conecta con la historia y no cae a una pantalla vacía. */}
      {i > 0 && ESCENAS[i - 1]?.kind !== "cta" ? <Escena i={i - 1} fondo /> : null}
      <div style={{ position: "absolute", inset: 0, background: "rgba(5,7,11,0.72)" }} />
      <div style={{ position: "absolute", left: SAFE.left, top: 480, width: W - SAFE.left - SAFE.right, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        {BRAND.ctaModo === "bio" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: bubbleBio }}>
            <svg width="120" height="120" viewBox="0 0 120 120" style={{ translate: `0 ${Math.sin(t * 5) * 8}px` }}><path d="M60 100 V 24 M28 54 L 60 20 L 92 54" fill="none" stroke={T.ice} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div style={{ background: T.text, color: T.bg0, borderRadius: 34, padding: "26px 44px", fontSize: 84, fontWeight: 900, letterSpacing: -2 }}>Link en la <span style={{ color: T.sapphire }}>bio</span></div>
          </div>
        ) : (
        <div style={{ position: "relative", opacity: bubble, scale: `${interpolate(bubble, [0, 1], [0.85, 1])}`, background: T.text, color: T.bg0, borderRadius: 34, padding: "26px 44px", fontSize: 78, fontWeight: 900, letterSpacing: -2 }}>
          Comenta <span style={{ color: T.sapphire }}>{BRAND.ctaWord}</span>
        </div>
        )}
        {/* Sin caja de comentario falsa (pedido de Juan José, 2026-12-11). */}
        {BRAND.ctaModo === "bio" ? (
          <div style={{ opacity: card, fontSize: 56, fontWeight: 800, color: T.text, textAlign: "center", lineHeight: 1.2 }}>{BRAND.ctaSub}</div>
        ) : !BRAND.ctaResource ? (
          <div style={{ opacity: card, fontSize: 60, fontWeight: 800, color: T.text, textAlign: "center", lineHeight: 1.2 }}>{BRAND.ctaSub}</div>
        ) : <div style={{ width: 640, opacity: card, borderRadius: 30, border: "1px solid #1F2937", background: "#0E1422", padding: 30, textAlign: "center" }}>
          <div style={{ display: "inline-block", padding: "6px 18px", borderRadius: 999, border: "1px solid rgba(96,165,250,0.5)", color: T.ice, fontSize: 24, letterSpacing: 4, fontWeight: 800 }}>GRATIS</div>
          <div style={{ marginTop: 14, fontSize: 40, fontWeight: 800, color: T.text, lineHeight: 1.2 }}>{BRAND.ctaResource}</div>
          {BRAND.ctaSub ? <div style={{ marginTop: 12, fontSize: 30, fontWeight: 600, color: T.muted }}>{BRAND.ctaSub}</div> : null}
        </div>}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── Subtítulos grandes (1–3 palabras) ─────────────────────────

type Chunk = { words: Word[]; start: number; end: number };
const ENLACE = new Set(["y", "e", "o", "u", "ni", "que", "de", "del", "al", "a", "en", "con", "por", "para", "sin", "la", "el", "los", "las", "lo", "un", "una", "unos", "unas", "su", "sus", "mi", "mis", "tu", "tus", "se", "le", "les", "me", "te", "nos", "pero", "como", "cada", "muy", "mas", "ya", "no", "si", "es", "son", "esta", "este", "esa", "ese", "más", "está"]);
const buildChunks = (): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const letters = (ws: Word[]) => ws.reduce((a, w) => a + w.w.length, 0) + ws.length - 1;
  VOZ.words.forEach((w, i) => {
    cur.push(w);
    const next = VOZ.words[i + 1];
    const punct = /[,.:;?!]$/.test(w.w);
    const sceneBreak = !next || next.scene !== w.scene;
    const shortWord = norm(w.w).length <= 3 && !punct;
    const long = letters(cur) >= 11 || cur.length >= 3;
    const fits = next ? letters([...cur, next]) <= 16 : false;
    // Un subtítulo nunca termina en palabra de enlace ("y la", "preguntan por", "de"): se lee como frase cortada.
    // Si la última es de enlace y la siguiente cabe (≤ 4 palabras, ≤ 20 letras), se espera a la siguiente.
    const enlace = !punct && ENLACE.has(norm(w.w));
    const cabe = next ? cur.length < 4 && letters([...cur, next]) <= 20 : false;
    if (!sceneBreak && enlace && cabe) return;
    if (sceneBreak || punct || (long && !shortWord) || (cur.length >= 2 && !shortWord) || (shortWord && !fits)) {
      out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
  });
  return out;
};
const CHUNKS = buildChunks();
// En planos cerrados (medio, primer) y en el inserto, el subtítulo baja para no tapar la cara ni el celular.
const subY = (sc?: Scene): number => (sc?.kind === "inserto" ? 1200 : sc && (sc.encuadre === "medio" || sc.encuadre === "primer") ? 1270 : 1030);

const Subtitles: React.FC = () => {
  const t = useSec();
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) if (t >= CHUNKS[i].start - 0.04) idx = i;
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const next = CHUNKS[idx + 1];
  if (t > c.end + 0.6 && (!next || t < next.start - 0.04)) return null;
  const k = currentScene(t);
  if (ESCENAS[k]?.kind === "cta") return null; // el CTA ya tiene su texto grande
  const pop1 = interpolate(t, [c.start - 0.04, c.start + 0.08], [0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  return (
    <div style={{ position: "absolute", top: subY(ESCENAS[k]), left: SAFE.left, width: W - SAFE.left - SAFE.right, textAlign: "center", fontFamily: T.font, scale: `${pop1}` }}>
      <div style={{ fontSize: Math.max(76, Math.min(104, Math.round(1500 / Math.max(1, c.words.reduce((a, w) => a + w.w.length, 0) + c.words.length - 1)))), lineHeight: 1.05, fontWeight: 900, letterSpacing: -2, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px" }}>
        {c.words.map((w, i) => {
          const key = KEYWORDS.includes(norm(w.w));
          return (
            <span key={i} style={{ color: key ? "#FDE047" : T.text, WebkitTextStroke: "14px #05070B", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(5,7,11,0.55)" }}>
              {w.w.replace(/[,.:;]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ───────────────────────── Composición ─────────────────────────

const SceneWrap: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const t = useSec();
  const s = sceneStart(i);
  const e = sceneEnd(i);
  // Corte limpio entre escenas (antes un fundido dejaba ver dos escenas encima por un instante).
  if (t < s - 0.01 || t >= e) return null;
  const o = 1;
  const p = interpolate(t, [s, Math.max(s + 0.5, e)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cam = ESCENAS[i]?.kind === "cta" ? "quieta" : ESCENAS[i]?.camara ?? "acercar"; // el CTA nunca escala: su degradado grande se rompía en el render
  const scale = cam === "acercar" ? 1 + 0.03 * p : cam === "alejar" ? 1.03 - 0.03 * p : 1;
  return <AbsoluteFill style={{ opacity: o, scale: `${scale}`, transformOrigin: "50% 55%" }}>{children}</AbsoluteFill>;
};

export const NovekaVideo: React.FC<NovekaVideoProps> = ({ hasAudio, audioFile }) => {
  const t = useSec();
  const k = currentScene(t);
  return (
    <AbsoluteFill style={{ backgroundColor: T.bg0, fontFamily: T.font }}>
      {ESCENAS.map((sc, i) => (
        <SceneWrap key={i} i={i}>
          {sc.kind === "cta" ? <Cta i={i} /> : sc.kind === "inserto" ? (<><Escena i={i} /><Inserto i={i} /></>) : <Escena i={i} />}
        </SceneWrap>
      ))}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile(`fx/grano-${Math.floor(t * FPS) % 4}.png`)})`, backgroundSize: "256px 256px", opacity: 0.22, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <Subtitles />
      <SelloSerie />
      {/* "Historia de ejemplo" UNA sola vez, discreta (2,5 s al empezar la segunda escena); la ficción se declara en la descripción. */}
      {k === Math.min(1, ESCENAS.length - 1) && t >= sceneStart(k) + 0.3 && t < sceneStart(k) + 2.8 && ESCENAS[k]?.kind !== "cta" ? (
        <div style={{ position: "absolute", left: SAFE.left, top: H - SAFE.bottom - 40, color: "rgba(248,250,252,0.85)", fontSize: 24, fontWeight: 700, fontFamily: T.font, background: "rgba(5,7,11,0.55)", borderRadius: 10, padding: "4px 12px" }}>{BRAND.etiqueta}</div>
      ) : null}
      {hasAudio ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};

const DEFAULT_PROPS: NovekaVideoProps = { hasAudio: true, audioFile: "voz.mp3", scenes: [] };
const calculateMetadata: CalculateMetadataFunction<NovekaVideoProps> = () => ({ durationInFrames: Math.ceil(TOTAL_SEC * FPS) });

export const RemotionRoot: React.FC = () => (
  <Composition id="NovekaVideo" component={NovekaVideo} durationInFrames={Math.ceil(TOTAL_SEC * FPS)} fps={FPS} width={W} height={H} defaultProps={DEFAULT_PROPS} calculateMetadata={calculateMetadata} />
);

registerRoot(RemotionRoot);
