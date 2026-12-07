/**
 * NovekaVideo.v2 — plantilla "Bot en vivo + escena ilustrada" (skill diseno-noveka, formatos F7 y F8).
 *
 * Contrato con render/render_app.py (igual que la v1):
 * - Se guarda tal cual en video_code.code y se escribe como src/NovekaVideo.tsx.
 * - Registra la composición "NovekaVideo" (1080x1920, 30 fps) con registerRoot.
 * - Recibe props { hasAudio, audioFile, scenes }. Aquí `scenes` no manda: TODO sale de la voz real.
 * - Solo usa "react" y "remotion".
 *
 * VOZ FIRST: VOZ trae el audio real de ElevenLabs (tools/generar-voz.mjs): duración y tiempo de cada
 * palabra, con el número de escena (párrafo). Los cortes, subtítulos y mensajes se anclan a esas palabras
 * con `at("palabra")`. Si cambia la locución, se regenera VOZ y todo se realinea solo.
 *
 * Qué cambia el Diseñador por video (entre las marcas ▼▼▼ y ▲▲▲): VOZ, KEYWORDS, BRAND, CHAT, ESCENAS.
 * El resto (primitivas: teléfono WhatsApp, ficha de producto, ranuras de piezas, personaje, subtítulos) se reutiliza.
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  interpolate,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CalculateMetadataFunction } from "remotion";

// ───────────────────────── Tipos ─────────────────────────

type Word = { w: string; start: number; end: number; scene: number };
type VozData = { durationSec: number; words: Word[] };
type SceneProp = {
  scene_number: number;
  from_frame: number;
  duration_frames: number;
  voiceover_script: string;
  on_screen_headline: string;
  highlight_keyword: string;
};
type NovekaVideoProps = { hasAudio: boolean; audioFile: string; scenes: SceneProp[] };

type Msg = {
  id: string;
  scenes: number[]; // escenas en las que se ve este mensaje
  from: "in" | "out";
  text: string;
  at: string | number; // palabra de la voz (o segundos) en la que aparece
  nth?: number;
  time: string;
  ticks?: "sent" | "read";
  product?: boolean;
  verdict?: "bad" | "good";
  divider?: string;
};

type Linea = { t: string; at: string | number; nth?: number; big?: boolean; accent?: boolean };
type Scene = {
  kind: "ui" | "toon" | "cta" | "texto";
  left?: "ficha" | "reloj" | "aviso";
  leftAt?: string; // palabra de la voz en la que entra la tarjeta lateral (por defecto, al inicio de la escena)
  hora?: string; // reloj del celular en esta escena
  stock?: boolean; // la ficha muestra el chulo de disponibilidad
  lines?: Linea[]; // solo kind "texto" (texto cinético, anclado a palabras de la voz)
  slotsFilled: number[]; // ranuras (0-5) ya llenas al final de la escena
};

// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = {"durationSec":34.32,"words":[{"w":"Te","start":0.067,"end":0.08,"scene":0},{"w":"mandan","start":0.16,"end":0.48,"scene":0},{"w":"la","start":0.52,"end":0.56,"scene":0},{"w":"foto","start":0.72,"end":0.96,"scene":0},{"w":"de","start":1,"end":1.04,"scene":0},{"w":"una","start":1.12,"end":1.2,"scene":0},{"w":"pieza","start":1.28,"end":1.52,"scene":0},{"w":"rota,","start":1.68,"end":2.16,"scene":0},{"w":"y","start":2.32,"end":2.4,"scene":0},{"w":"nadie","start":2.56,"end":2.827,"scene":0},{"w":"en","start":2.853,"end":2.88,"scene":0},{"w":"el","start":2.92,"end":2.96,"scene":0},{"w":"mostrador","start":3.04,"end":3.52,"scene":0},{"w":"sabe","start":3.6,"end":3.84,"scene":0},{"w":"cómo","start":3.893,"end":4,"scene":0},{"w":"se","start":4.08,"end":4.16,"scene":0},{"w":"llama.","start":4.2,"end":4.76,"scene":0},{"w":"El","start":5.04,"end":5.12,"scene":0},{"w":"cliente","start":5.2,"end":5.52,"scene":0},{"w":"pregunta:","start":5.6,"end":6,"scene":0},{"w":"¿tienen","start":6.32,"end":6.56,"scene":0},{"w":"esta?","start":6.72,"end":7.16,"scene":0},{"w":"Mientras","start":7.44,"end":7.76,"scene":1},{"w":"buscas","start":7.84,"end":8.08,"scene":1},{"w":"el","start":8.16,"end":8.24,"scene":1},{"w":"nombre","start":8.36,"end":8.48,"scene":1},{"w":"en","start":8.52,"end":8.56,"scene":1},{"w":"un","start":8.64,"end":8.68,"scene":1},{"w":"catálogo","start":8.72,"end":9.12,"scene":1},{"w":"de","start":9.16,"end":9.2,"scene":1},{"w":"papel,","start":9.28,"end":9.84,"scene":1},{"w":"el","start":9.92,"end":10,"scene":1},{"w":"cliente","start":10.16,"end":10.32,"scene":1},{"w":"espera.","start":10.48,"end":11.2,"scene":1},{"w":"Y","start":11.28,"end":11.36,"scene":1},{"w":"media","start":11.52,"end":11.68,"scene":1},{"w":"hora","start":11.76,"end":11.84,"scene":1},{"w":"después","start":11.92,"end":12.32,"scene":1},{"w":"ya","start":12.4,"end":12.56,"scene":1},{"w":"está","start":12.64,"end":12.8,"scene":1},{"w":"preguntando","start":12.88,"end":13.28,"scene":1},{"w":"en","start":13.4,"end":13.52,"scene":1},{"w":"otra","start":13.6,"end":13.76,"scene":1},{"w":"ferretería.","start":13.84,"end":14.68,"scene":1},{"w":"Un","start":15.04,"end":15.12,"scene":2},{"w":"asistente","start":15.2,"end":15.6,"scene":2},{"w":"en","start":15.64,"end":15.68,"scene":2},{"w":"tu","start":15.76,"end":15.84,"scene":2},{"w":"WhatsApp","start":16.08,"end":16.32,"scene":2},{"w":"mira","start":16.4,"end":16.56,"scene":2},{"w":"la","start":16.64,"end":16.72,"scene":2},{"w":"foto,","start":16.8,"end":17.28,"scene":2},{"w":"la","start":17.36,"end":17.44,"scene":2},{"w":"busca","start":17.52,"end":17.76,"scene":2},{"w":"en","start":17.8,"end":17.84,"scene":2},{"w":"tu","start":17.88,"end":17.92,"scene":2},{"w":"catálogo","start":18,"end":18.56,"scene":2},{"w":"y","start":18.6,"end":18.64,"scene":2},{"w":"responde","start":18.72,"end":19.2,"scene":2},{"w":"con","start":19.28,"end":19.36,"scene":2},{"w":"la","start":19.44,"end":19.52,"scene":2},{"w":"pieza,","start":19.64,"end":20,"scene":2},{"w":"la","start":20.08,"end":20.12,"scene":2},{"w":"referencia","start":20.16,"end":20.88,"scene":2},{"w":"y","start":20.92,"end":20.96,"scene":2},{"w":"si","start":21.12,"end":21.2,"scene":2},{"w":"hay","start":21.28,"end":21.36,"scene":2},{"w":"en","start":21.44,"end":21.52,"scene":2},{"w":"bodega.","start":21.653,"end":22.32,"scene":2},{"w":"Y","start":22.36,"end":22.4,"scene":3},{"w":"si","start":22.48,"end":22.52,"scene":3},{"w":"no","start":22.56,"end":22.64,"scene":3},{"w":"la","start":22.68,"end":22.72,"scene":3},{"w":"encuentra,","start":22.8,"end":23.44,"scene":3},{"w":"no","start":23.52,"end":23.6,"scene":3},{"w":"inventa","start":23.68,"end":24.08,"scene":3},{"w":"precios.","start":24.16,"end":24.96,"scene":3},{"w":"Te","start":25.04,"end":25.12,"scene":3},{"w":"pasa","start":25.173,"end":25.28,"scene":3},{"w":"la","start":25.36,"end":25.44,"scene":3},{"w":"conversación","start":25.52,"end":26,"scene":3},{"w":"con","start":26.08,"end":26.16,"scene":3},{"w":"un","start":26.2,"end":26.24,"scene":3},{"w":"resumen,","start":26.36,"end":26.88,"scene":3},{"w":"y","start":26.92,"end":26.96,"scene":3},{"w":"la","start":27,"end":27.04,"scene":3},{"w":"decisión","start":27.12,"end":27.68,"scene":3},{"w":"sigue","start":27.8,"end":27.96,"scene":3},{"w":"siendo","start":28,"end":28.24,"scene":3},{"w":"tuya.","start":28.32,"end":29.04,"scene":3},{"w":"Es","start":29.173,"end":29.2,"scene":4},{"w":"una","start":29.28,"end":29.36,"scene":4},{"w":"de","start":29.4,"end":29.44,"scene":4},{"w":"las","start":29.52,"end":29.68,"scene":4},{"w":"seis","start":29.72,"end":29.92,"scene":4},{"w":"piezas","start":30,"end":30.32,"scene":4},{"w":"de","start":30.36,"end":30.4,"scene":4},{"w":"un","start":30.44,"end":30.48,"scene":4},{"w":"WhatsApp","start":30.56,"end":30.96,"scene":4},{"w":"que","start":31,"end":31.04,"scene":4},{"w":"sí","start":31.28,"end":31.36,"scene":4},{"w":"vende.","start":31.44,"end":32.08,"scene":4},{"w":"Comenta","start":32.16,"end":32.48,"scene":4},{"w":"PIEZA","start":32.64,"end":33.2,"scene":4},{"w":"y","start":33.227,"end":33.253,"scene":4},{"w":"te","start":33.28,"end":33.36,"scene":4},{"w":"mando","start":33.44,"end":33.6,"scene":4},{"w":"la","start":33.68,"end":33.72,"scene":4},{"w":"lista.","start":33.76,"end":34.32,"scene":4}]};

const KEYWORDS: string[] = ["foto","ferretería","catálogo","inventa","seis","pieza"];

const BRAND = {
  "chatTitle": "Cliente",
  "product": {
    "icon": "drill",
    "name": "Cabezal para taladro 1/2\"",
    "ref": "CAB-12 · ref. de ejemplo",
    "stock": "Hay en bodega (ejemplo)"
  },
  "slots": [
    "Entiende",
    "Catálogo",
    "Cotiza",
    "Seguimiento",
    "Te la pasa",
    "Tablero"
  ],
  "ctaWord": "PIEZA",
  "ctaResource": "Checklist gratis: las 6 piezas de un WhatsApp que vende",
  "footer": "Datos de ejemplo",
  "reloj": {
    "titulo": "Sin respuesta",
    "valor": "30 min",
    "sub": "sin leer",
    "pie": "Se fue a otra ferretería"
  },
  "aviso": {
    "titulo": "Aviso al mostrador",
    "nombre": "Cliente",
    "inicial": "C",
    "mensaje": "Pide un taladro de banco de 2 HP. No está en el catálogo.",
    "pie": "Resumen listo para una persona"
  },
  "toon": {
    "piel": "#F3B27A",
    "pelo": "#4A2E22",
    "camisa": "#2F5FA8",
    "acc": "chaleco",
    "accColor": "#EA7A1F",
    "pared": [
      "#1A2547",
      "#0E1630"
    ],
    "mostrador": [
      "#D9AE78",
      "#8A5A32"
    ],
    "estante": true,
    "prop": "caja",
    "mirarEn": "mensaje",
    "sudarEn": "cobrando",
    "mensajeCel": "¿Tienen…?"
  }
};

const CHAT: Msg[] = [
  {
    "id": "d0",
    "scenes": [
      0,
      1,
      2
    ],
    "from": "in",
    "text": "",
    "at": "mandan",
    "time": "",
    "divider": "Hoy"
  },
  {
    "id": "m1",
    "scenes": [
      0,
      1,
      2
    ],
    "from": "in",
    "text": "Foto de una pieza rota. ¿Tienen esta?",
    "at": "foto",
    "time": "6:02"
  },
  {
    "id": "m2",
    "scenes": [
      1
    ],
    "from": "in",
    "text": "¿Hola? ¿Sí la tienen?",
    "at": "media",
    "time": "6:35"
  },
  {
    "id": "m3",
    "scenes": [
      2
    ],
    "from": "out",
    "text": "Sí, es el cabezal de 1/2. Te dejo la ficha.",
    "at": "responde",
    "time": "6:02",
    "ticks": "read",
    "product": true,
    "verdict": "good"
  },
  {
    "id": "m4",
    "scenes": [
      3
    ],
    "from": "in",
    "text": "¿Tienen taladro de banco de 2 HP?",
    "at": "encuentra",
    "time": "6:10"
  },
  {
    "id": "m5",
    "scenes": [
      3
    ],
    "from": "out",
    "text": "Sí, mañana le llega seguro",
    "at": "inventa",
    "time": "6:10",
    "ticks": "sent",
    "verdict": "bad"
  },
  {
    "id": "m6",
    "scenes": [
      3
    ],
    "from": "out",
    "text": "Eso no lo tengo. Te paso con una persona del equipo.",
    "at": "pasa",
    "time": "6:10",
    "ticks": "read",
    "verdict": "good"
  }
];

const ESCENAS: Scene[] = [
  {
    "kind": "ui",
    "left": "ficha",
    "hora": "6:02",
    "slotsFilled": []
  },
  {
    "kind": "ui",
    "left": "reloj",
    "hora": "6:35",
    "slotsFilled": []
  },
  {
    "kind": "ui",
    "left": "ficha",
    "stock": true,
    "hora": "6:02",
    "slotsFilled": [
      0,
      1,
      2
    ]
  },
  {
    "kind": "ui",
    "left": "aviso",
    "leftAt": "pasa",
    "hora": "6:10",
    "slotsFilled": [
      0,
      1,
      2,
      3,
      4
    ]
  },
  {
    "kind": "cta",
    "slotsFilled": [
      0,
      1,
      2,
      3,
      4,
      5
    ]
  }
];
// ▲▲▲ Fin de lo que cambia por video ▲▲▲

// ───────────────────────── Tema Noveka ─────────────────────────

const FPS = 30;
const W = 1080;
const H = 1920;
const T = {
  bg0: "#05070B",
  bg1: "#0B0F17",
  sapphire: "#1D4ED8",
  electric: "#3B82F6",
  ice: "#60A5FA",
  text: "#F8FAFC",
  muted: "#94A3B8",
  danger: "#F87171",
  success: "#34D399",
  font: "Inter, 'Liberation Sans', Arial, sans-serif",
  // WhatsApp (modo oscuro)
  waBg: "#0B141A",
  waHeader: "#1F2C34",
  waIn: "#202C33",
  waOut: "#005C4B",
  waText: "#E9EDEF",
  waMeta: "#8696A0",
  waGreen: "#25D366",
  borderActiveColor: "rgba(59,130,246,0.55)",
};
const SAFE = { top: 230, bottom: 420, left: 60, right: 140 };
const SAFE_W = W - SAFE.left - SAFE.right;
const APPLE = Easing.bezier(0.16, 1, 0.3, 1);

// ───────────────────────── Tiempos desde la voz ─────────────────────────

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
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

const useSec = () => useCurrentFrame() / FPS;
const pop = (t: number, start: number, dur = 0.45) =>
  interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });

// ───────────────────────── Fondo ─────────────────────────

const Background: React.FC = () => {
  const t = useSec();
  const drift = Math.sin(t / 3) * 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.bg0} 0%, ${T.bg1} 100%)` }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      <div style={{ position: "absolute", width: 1100, height: 1100, left: -300 + drift, top: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(29,78,216,0.30) 0%, rgba(29,78,216,0) 65%)" }} />
      <div style={{ position: "absolute", width: 900, height: 900, right: -260 - drift, top: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, rgba(59,130,246,0) 65%)" }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── Subtítulos (arriba, palabra por palabra) ─────────────────────────

type Chunk = { words: Word[]; start: number; end: number };
const buildChunks = (): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  VOZ.words.forEach((w, i) => {
    cur.push(w);
    const last = /[,.:;?!]$/.test(w.w);
    const long = cur.length >= 6;
    const sceneBreak = VOZ.words[i + 1] && VOZ.words[i + 1].scene !== w.scene;
    if (last || long || sceneBreak || i === VOZ.words.length - 1) {
      // no dejar cortes de una sola palabra suelta salvo al final de oración
      out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
  });
  // unir fragmentos de 1-2 palabras con el siguiente si caben (<=7 palabras) y no cruzan escena
  const merged: Chunk[] = [];
  for (const c of out) {
    const prev = merged[merged.length - 1];
    if (prev && prev.words.length <= 2 && prev.words.length + c.words.length <= 7 && prev.words[0].scene === c.words[0].scene && !/[.?!]$/.test(prev.words[prev.words.length - 1].w)) {
      prev.words = prev.words.concat(c.words);
      prev.end = c.end;
    } else merged.push({ ...c, words: [...c.words] });
  }
  return merged;
};
const CHUNKS = buildChunks();

const Subtitles: React.FC = () => {
  const t = useSec();
  let idx = CHUNKS.findIndex((c, i) => t >= c.start - 0.05 && (i === CHUNKS.length - 1 || t < CHUNKS[i + 1].start - 0.05));
  if (idx < 0) idx = 0;
  const c = CHUNKS[idx];
  if (!c) return null;
  const enter = pop(t, c.start - 0.05, 0.25);
  return (
    <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left, width: SAFE_W, textAlign: "center", fontFamily: T.font, opacity: enter, translate: `0 ${interpolate(enter, [0, 1], [14, 0])}px` }}>
      <div style={{ fontSize: 60, lineHeight: 1.2, fontWeight: 800, letterSpacing: -1, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px" }}>
        {c.words.map((w, i) => {
          const spoken = t >= w.start - 0.02;
          const key = KEYWORDS.includes(norm(w.w));
          return (
            <span key={i} style={{ position: "relative", padding: key ? "0 10px" : 0, color: spoken ? T.text : "rgba(148,163,184,0.55)" }}>
              {w.w}
              {key && spoken ? <KeyBox /> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const KeyBox: React.FC = () => {
  const corner = (s: React.CSSProperties) => <span style={{ position: "absolute", width: 10, height: 10, background: T.ice, ...s }} />;
  return (
    <span style={{ position: "absolute", inset: -2, border: `2.5px solid ${T.ice}`, borderRadius: 4, pointerEvents: "none" }}>
      {corner({ left: -6, top: -6 })}
      {corner({ right: -6, top: -6 })}
      {corner({ left: -6, bottom: -6 })}
      {corner({ right: -6, bottom: -6 })}
    </span>
  );
};

// ───────────────────────── Contador y ranuras de piezas ─────────────────────────

const Icon: React.FC<{ i: number; color: string }> = ({ i, color }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={44} height={44} viewBox="0 0 44 44">
      {i === 0 && <><circle cx="22" cy="20" r="12" {...p} /><path d="M16 20h12M22 14v12" {...p} /><path d="M18 34h8" {...p} /></>}
      {i === 1 && <><path d="M8 10h12a4 4 0 0 1 4 4v22a4 4 0 0 0-4-4H8z" {...p} /><path d="M36 10H24a0 0 0 0 0 0 0v26a4 4 0 0 1 4-4h8z" {...p} /></>}
      {i === 2 && <><rect x="7" y="9" width="30" height="28" rx="5" {...p} /><path d="M7 19h30M15 5v8M29 5v8" {...p} /><path d="M16 28l4 4 8-8" {...p} /></>}
      {i === 3 && <><path d="M12 30V20a10 10 0 0 1 20 0v10l3 4H9z" {...p} /><path d="M18 38h8" {...p} /></>}
      {i === 4 && <><circle cx="22" cy="14" r="7" {...p} /><path d="M8 38a14 12 0 0 1 28 0" {...p} /></>}
      {i === 5 && <><rect x="6" y="8" width="9" height="28" rx="2" {...p} /><rect x="18" y="8" width="9" height="18" rx="2" {...p} /><rect x="30" y="8" width="9" height="23" rx="2" {...p} /></>}
    </svg>
  );
};

const SLOT_Y = 1340;
const Slots: React.FC<{ sceneIdx: number }> = ({ sceneIdx }) => {
  const t = useSec();
  const filled = ESCENAS[sceneIdx]?.slotsFilled ?? [];
  const prevFilled = sceneIdx > 0 ? ESCENAS[sceneIdx - 1]?.slotsFilled ?? [] : [];
  const sStart = sceneStart(sceneIdx);
  const count = filled.length;
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: SLOT_Y - 90, width: SAFE_W, fontFamily: T.font }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14, color: T.muted, fontSize: 28, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}>
        <span>Asistente de WhatsApp</span>
        <span>
          Piezas: <span style={{ color: T.ice }}>{count}</span> / 6
        </span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {BRAND.slots.map((label, i) => {
          const on = filled.includes(i);
          const isNew = on && !prevFilled.includes(i);
          const e = isNew ? pop(t, sStart + 0.6, 0.5) : on ? 1 : 0;
          return (
            <div key={i} style={{ width: (SAFE_W - 50) / 6, height: 150, borderRadius: 22, border: `2px ${on ? "solid" : "dashed"} ${on ? T.ice : "rgba(255,255,255,0.14)"}`, background: on ? `rgba(29,78,216,${0.18 + 0.4 * e})` : "rgba(255,255,255,0.02)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, position: "relative", scale: isNew ? `${interpolate(e, [0, 0.6, 1], [0.9, 1.08, 1])}` : "1", boxShadow: on ? "0 0 30px -8px rgba(59,130,246,0.7)" : "none" }}>
              <span style={{ position: "absolute", left: 8, top: 4, fontSize: 20, color: T.muted, fontWeight: 700 }}>{i + 1}</span>
              <Icon i={i} color={on ? T.text : "rgba(148,163,184,0.45)"} />
              <span style={{ fontSize: 19, fontWeight: 700, color: on ? T.text : "rgba(148,163,184,0.5)", textAlign: "center", lineHeight: 1.1 }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ───────────────────────── Producto (SVG) y ficha ─────────────────────────

const ART_GLOW: Record<string, string> = { drill: "232,120,31", paw: "52,211,153", plate: "245,158,11", phone: "59,130,246", sofa: "167,139,250", tooth: "96,165,250" };
const Art: React.FC<{ width?: number }> = ({ width = 330 }) => {
  const k = BRAND.product.icon;
  const glow = ART_GLOW[k] ?? "59,130,246";
  return (
    <svg width={width} viewBox="0 0 330 230" style={{ filter: `drop-shadow(0 20px 24px rgba(${glow},0.28))` }}>
      {k === "drill" && (<>
        <rect x="6" y="84" width="46" height="22" rx="5" fill="#3B3F46" />
        <rect x="46" y="76" width="34" height="38" rx="6" fill="#23272D" />
        <path d="M78 52h140q34 0 40 34v22q-4 22-30 22H78z" fill="#EA7A1F" />
        <path d="M78 52h140q34 0 40 34H78z" fill="#F59B45" opacity="0.55" />
        <rect x="150" y="66" width="62" height="22" rx="5" fill="#1B1E23" />
        <path d="M190 130h56l-28 84q-4 10-14 10h-22q-12 0-8-14z" fill="#202329" />
        <path d="M196 140h40" stroke="#EA7A1F" strokeWidth="6" strokeLinecap="round" />
        <path d="M94 130h60v18q0 12-12 12H94z" fill="#EA7A1F" />
        <rect x="102" y="150" width="18" height="52" rx="8" fill="#23272D" />
        <circle cx="262" cy="62" r="6" fill="#1B1E23" />
      </>)}
      {k === "paw" && (<>
        <ellipse cx="165" cy="150" rx="68" ry="56" fill="#34D399" />
        <ellipse cx="82" cy="92" rx="26" ry="34" fill="#34D399" transform="rotate(-20 82 92)" />
        <ellipse cx="130" cy="52" rx="26" ry="36" fill="#34D399" transform="rotate(-6 130 52)" />
        <ellipse cx="200" cy="52" rx="26" ry="36" fill="#34D399" transform="rotate(6 200 52)" />
        <ellipse cx="248" cy="92" rx="26" ry="34" fill="#34D399" transform="rotate(20 248 92)" />
        <ellipse cx="165" cy="160" rx="34" ry="26" fill="#0B3B2E" opacity="0.35" />
      </>)}
      {k === "plate" && (<>
        <ellipse cx="165" cy="176" rx="150" ry="34" fill="#E5E7EB" />
        <ellipse cx="165" cy="170" rx="118" ry="24" fill="#F3F4F6" />
        <path d="M60 164a105 100 0 0 1 210 0z" fill="#F59E0B" />
        <path d="M80 150a88 76 0 0 1 80-64" fill="none" stroke="#FDE68A" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
        <circle cx="165" cy="58" r="14" fill="#E5E7EB" />
      </>)}
      {k === "phone" && (<>
        <rect x="104" y="6" width="122" height="218" rx="26" fill="#1E293B" />
        <rect x="112" y="14" width="106" height="202" rx="20" fill="#3B82F6" />
        <path d="M112 120l106-70v60l-106 70z" fill="#60A5FA" opacity="0.55" />
        <rect x="124" y="24" width="38" height="38" rx="12" fill="#0F172A" />
        <circle cx="136" cy="36" r="7" fill="#334155" /><circle cx="150" cy="50" r="7" fill="#334155" />
        <rect x="148" y="200" width="34" height="5" rx="2.5" fill="#F8FAFC" opacity="0.7" />
      </>)}
      {k === "sofa" && (<>
        <rect x="36" y="88" width="258" height="82" rx="28" fill="#8B5CF6" />
        <rect x="14" y="108" width="62" height="86" rx="22" fill="#7C3AED" />
        <rect x="254" y="108" width="62" height="86" rx="22" fill="#7C3AED" />
        <rect x="78" y="116" width="82" height="62" rx="16" fill="#A78BFA" />
        <rect x="170" y="116" width="82" height="62" rx="16" fill="#A78BFA" />
        <rect x="52" y="194" width="14" height="22" rx="5" fill="#3B2A63" /><rect x="264" y="194" width="14" height="22" rx="5" fill="#3B2A63" />
      </>)}
      {k === "tooth" && (<>
        <path d="M82 40q40-30 83 2q43-32 83-2q26 24 12 78q-10 40-24 78q-8 20-22 0q-14-48-49-48t-49 48q-14 20-22 0q-14-38-24-78q-14-54 12-78z" fill="#F8FAFC" />
        <path d="M108 66q20-12 36 0" fill="none" stroke="#BFDBFE" strokeWidth="9" strokeLinecap="round" />
        <circle cx="262" cy="46" r="8" fill="#93C5FD" /><circle cx="286" cy="70" r="5" fill="#93C5FD" />
      </>)}
    </svg>
  );
};

const Ficha: React.FC<{ glow?: boolean; showStock?: boolean; t0: number }> = ({ glow, showStock, t0 }) => {
  const t = useSec();
  const e = pop(t, t0, 0.6);
  return (
    <div style={{ width: 400, fontFamily: T.font, opacity: e, translate: `${interpolate(e, [0, 1], [-40, 0])}px 0` }}>
      <div style={{ position: "relative", height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle, rgba(${ART_GLOW[BRAND.product.icon] ?? "59,130,246"},${glow ? 0.35 : 0.2}) 0%, rgba(${ART_GLOW[BRAND.product.icon] ?? "59,130,246"},0) 65%)` }} />
        <Art width={360} />
      </div>
      <div style={{ color: T.text, fontSize: 34, fontWeight: 800, lineHeight: 1.15, marginTop: 6 }}>{BRAND.product.name}</div>
      <div style={{ color: T.muted, fontSize: 22, marginTop: 8, fontFamily: "'JetBrains Mono','Liberation Mono',monospace", letterSpacing: 1 }}>{BRAND.product.ref}</div>
      {showStock ? (
        <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 999, border: `1.5px solid ${T.success}`, color: T.success, fontSize: 24, fontWeight: 700, opacity: pop(t, t0 + 0.5, 0.4) }}>
          <span>✓</span> {BRAND.product.stock}
        </div>
      ) : null}
      <div style={{ marginTop: 22, color: "rgba(148,163,184,0.7)", fontSize: 20 }}>{BRAND.footer}</div>
    </div>
  );
};

// ───────────────────────── Tarjetas laterales ─────────────────────────

const Reloj: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useSec();
  const e = pop(t, t0, 0.5);
  const sweep = interpolate(t, [t0, t0 + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  const r = 120, c = 2 * Math.PI * r;
  return (
    <div style={{ width: 400, fontFamily: T.font, opacity: e, translate: `${interpolate(e, [0, 1], [-40, 0])}px 0` }}>
      <div style={{ borderRadius: 32, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(11,15,23,0.8)", padding: 36, backdropFilter: "blur(20px)" }}>
        <div style={{ color: T.muted, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}>{BRAND.reloj.titulo}</div>
        <div style={{ position: "relative", width: 280, height: 280, margin: "22px auto 0" }}>
          <svg width={280} height={280} viewBox="0 0 280 280">
            <circle cx="140" cy="140" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="14" />
            <circle cx="140" cy="140" r={r} fill="none" stroke={T.danger} strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - sweep)} transform="rotate(-90 140 140)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ color: T.text, fontSize: BRAND.reloj.valor.length > 3 ? 58 : 84, fontWeight: 900, lineHeight: 1 }}>{BRAND.reloj.valor}</div>
            <div style={{ color: T.danger, fontSize: 24, fontWeight: 700, marginTop: 6 }}>{BRAND.reloj.sub}</div>
          </div>
        </div>
        <div style={{ color: T.muted, fontSize: 24, marginTop: 24, textAlign: "center" }}>{BRAND.reloj.pie}</div>
      </div>
      <div style={{ marginTop: 18, color: "rgba(148,163,184,0.7)", fontSize: 20 }}>{BRAND.footer}</div>
    </div>
  );
};

const Aviso: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useSec();
  const e = pop(t, t0, 0.5);
  return (
    <div style={{ width: 400, fontFamily: T.font, opacity: e, translate: `${interpolate(e, [0, 1], [-40, 0])}px 0` }}>
      <div style={{ borderRadius: 32, border: `1.5px solid ${T.electric}`, background: "rgba(11,15,23,0.85)", padding: 34, boxShadow: "0 0 50px -12px rgba(59,130,246,0.6)" }}>
        <div style={{ color: T.ice, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", fontWeight: 800 }}>{BRAND.aviso.titulo}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 22 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#1D4ED8,#60A5FA)", display: "flex", alignItems: "center", justifyContent: "center", color: T.text, fontWeight: 800, fontSize: 30 }}>{BRAND.aviso.inicial}</div>
          <div>
            <div style={{ color: T.text, fontSize: 30, fontWeight: 800 }}>{BRAND.aviso.nombre}</div>
            <div style={{ color: T.muted, fontSize: 22 }}>WhatsApp · ahora</div>
          </div>
        </div>
        <div style={{ marginTop: 22, padding: 18, borderRadius: 18, background: "rgba(255,255,255,0.05)", color: T.text, fontSize: 24, lineHeight: 1.3 }}>
          {BRAND.aviso.mensaje}
        </div>
        <div style={{ marginTop: 18, color: T.success, fontSize: 24, fontWeight: 700 }}>{BRAND.aviso.pie}</div>
      </div>
      <div style={{ marginTop: 18, color: "rgba(148,163,184,0.7)", fontSize: 20 }}>{BRAND.footer}</div>
    </div>
  );
};

// ───────────────────────── Teléfono con WhatsApp realista ─────────────────────────

const PH = { x: 470, y: 470, w: 470, h: 740 };

const Ticks: React.FC<{ read?: boolean }> = ({ read }) => (
  <svg width="20" height="12" viewBox="0 0 20 12" style={{ marginLeft: 4 }}>
    <path d="M1 6l3.5 3.5L11 2M8 9.5L9.5 11 17 2" fill="none" stroke={read ? "#53BDEB" : T.waMeta} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Bubble: React.FC<{ m: Msg }> = ({ m }) => {
  const t = useSec();
  const start = at(m.at, m.nth ?? 0);
  const e = pop(t, start, 0.35);
  if (e <= 0.001) return null;
  const out = m.from === "out";
  const verdictColor = m.verdict === "bad" ? T.danger : m.verdict === "good" ? T.success : "transparent";
  const struck = m.verdict === "bad" ? interpolate(t, [start + 0.8, start + 1.2], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <div style={{ alignSelf: out ? "flex-end" : "flex-start", maxWidth: 360, opacity: e * (m.verdict === "bad" ? interpolate(t, [start + 1.0, start + 1.5], [1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1), translate: `0 ${interpolate(e, [0, 1], [18, 0])}px`, scale: `${interpolate(e, [0, 1], [0.94, 1])}`, position: "relative" }}>
      <div style={{ background: out ? T.waOut : T.waIn, color: T.waText, borderRadius: out ? "14px 4px 14px 14px" : "4px 14px 14px 14px", padding: m.product ? 8 : "10px 14px 8px", border: m.verdict ? `2px solid ${verdictColor}` : "none", fontSize: 25, lineHeight: 1.28 }}>
        {m.product ? (
          <div style={{ borderRadius: 10, background: "#0F3D36", padding: "10px 10px 12px", marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "center", height: 130, alignItems: "center", background: "rgba(0,0,0,0.18)", borderRadius: 8 }}>
              <Art width={190} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 24, marginTop: 8 }}>{BRAND.product.name}</div>
            <div style={{ color: "#9FD8CB", fontSize: 19, fontFamily: "'JetBrains Mono','Liberation Mono',monospace" }}>{BRAND.product.ref}</div>
            <div style={{ color: T.success, fontSize: 20, fontWeight: 700, marginTop: 4 }}>✓ {BRAND.product.stock}</div>
          </div>
        ) : null}
        <span style={{ position: "relative", display: "inline-block", padding: m.product ? "0 6px" : 0 }}>
          {m.text}
          {struck > 0 ? <span style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${struck}%`, background: T.danger }} /> : null}
        </span>
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", color: out ? "#A8D5CB" : T.waMeta, fontSize: 16, marginTop: 2 }}>
          {m.time}
          {out ? <Ticks read={m.ticks === "read"} /> : null}
        </div>
      </div>
      {m.verdict ? (
        <div style={{ position: "absolute", right: -12, top: -14, width: 38, height: 38, borderRadius: "50%", background: verdictColor, color: "#0B0F17", fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", scale: `${interpolate(pop(t, start + 0.3, 0.3), [0, 0.6, 1], [0, 1.25, 1])}` }}>
          {m.verdict === "bad" ? "✕" : "✓"}
        </div>
      ) : null}
    </div>
  );
};

const Phone: React.FC<{ sceneIdx: number; shake?: number; clockText?: string; x?: number }> = ({ sceneIdx, shake = 0, clockText = "6:02", x = PH.x }) => {
  const frame = useCurrentFrame();
  const tNow = frame / FPS;
  const all = CHAT.filter((m) => m.scenes.includes(sceneIdx) && tNow >= at(m.at, m.nth ?? 0) - 0.01);
  // el chat no cabe entero: se quitan los mensajes más viejos (cada burbuja pesa según su alto)
  const weight = (m: Msg) => (m.divider ? 0.5 : m.product ? 3.2 : 1);
  const msgs = [...all];
  while (msgs.length > 1 && msgs.reduce((a, m) => a + weight(m), 0) > 5) msgs.shift();
  const dx = shake ? Math.sin(frame * 1.7) * shake : 0;
  return (
    <div style={{ position: "absolute", left: x, top: PH.y, width: PH.w, height: PH.h, borderRadius: 54, background: "#0A0F14", border: "2px solid rgba(255,255,255,0.14)", boxShadow: "0 40px 90px -30px rgba(0,0,0,0.9), 0 0 60px -20px rgba(59,130,246,0.45)", padding: 10, translate: `${dx}px 0`, fontFamily: T.font }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", background: T.waBg, position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 44, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 26px", color: T.waText, fontSize: 20, fontWeight: 600 }}>
          <span>{clockText}</span>
          <span style={{ fontSize: 17 }}>84 %</span>
        </div>
        <div style={{ height: 88, background: T.waHeader, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", color: T.waText }}>
          <span style={{ fontSize: 30 }}>←</span>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#6B7C85", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>C</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{BRAND.chatTitle}</div>
            <div style={{ fontSize: 18, color: T.waMeta }}>en línea</div>
          </div>
        </div>
        <div style={{ flex: 1, padding: "14px 16px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12, backgroundImage: "radial-gradient(rgba(255,255,255,0.025) 2px, transparent 2px)", backgroundSize: "34px 34px" }}>
          {msgs.map((m) =>
            m.divider ? (
              <div key={m.id} style={{ alignSelf: "center", opacity: pop(useSecValue(frame), at(m.at, m.nth ?? 0), 0.3), background: "#182229", color: T.waMeta, fontSize: 19, padding: "6px 14px", borderRadius: 10 }}>
                {m.divider}
              </div>
            ) : (
              <Bubble key={m.id} m={m} />
            )
          )}
        </div>
        <div style={{ height: 78, display: "flex", alignItems: "center", gap: 12, padding: "0 14px" }}>
          <div style={{ flex: 1, height: 52, borderRadius: 26, background: T.waHeader, color: T.waMeta, fontSize: 22, display: "flex", alignItems: "center", padding: "0 20px" }}>Mensaje</div>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: T.waGreen, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="28" viewBox="0 0 22 28"><rect x="7" y="2" width="8" height="16" rx="4" fill="#0B141A" /><path d="M3 13a8 8 0 0 0 16 0M11 21v5" stroke="#0B141A" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
};
const useSecValue = (frame: number) => frame / FPS;

// ───────────────────────── Escena ilustrada (ferretero) ─────────────────────────

const Toon: React.FC<{ sceneIdx: number }> = ({ sceneIdx }) => {
  const t = useSec();
  const s0 = sceneStart(sceneIdx);
  const bob = Math.sin(t * 2.2) * 6;
  const speaking = VOZ.words.some((w) => t >= w.start && t <= w.end);
  const mouth = speaking ? 10 + 14 * Math.abs(Math.sin(t * 17)) : 6;
  const blink = Math.floor(t * 10) % 37 === 0 ? 0.1 : 1;
  const worry = pop(t, s0 + 0.3, 0.6);
  const TN = BRAND.toon;
  const look = pop(t, at(TN.mirarEn, 0) - 0.2, 0.5); // mira al celular cuando dicen esa palabra
  const zoom = interpolate(t, [s0, sceneEnd(sceneIdx)], [1, 1.09]);
  const sweat = pop(t, at(TN.sudarEn, 0), 0.5);
  const phoneBuzz = t > at(TN.mirarEn, 0) ? Math.sin(t * 30) * 5 * Math.exp(-((t - at(TN.mirarEn, 0)) % 1.2) * 3) : 0;
  const stroke = "#0B0F17";
  return (
    <AbsoluteFill style={{ scale: `${zoom}`, transformOrigin: "50% 62%" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={TN.pared[0]} />
            <stop offset="1" stopColor={TN.pared[1]} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#wall)" />
        {/* estantes con cajas */}
        {(TN.estante ? [560, 760] : []).map((y, r) => (
          <g key={r}>
            <rect x="0" y={y + 90} width={W} height="14" fill="#0A1024" />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={30 + i * 150} y={y + 20 + ((i + r) % 3) * 8} width={110 + ((i * 17 + r * 9) % 30)} height={70 - ((i + r) % 3) * 8} rx="6" fill={["#C98B2B", "#2F5FA8", "#B8452D", "#3C7A5A"][(i + r) % 4]} opacity="0.55" stroke={stroke} strokeWidth="4" />
            ))}
          </g>
        ))}
        {/* mostrador */}
        <rect x="0" y="1240" width={W} height="26" fill={TN.mostrador[0]} stroke={stroke} strokeWidth="6" />
        <rect x="0" y="1266" width={W} height="654" fill={TN.mostrador[1]} />
        <path d="M0 1400h1080M0 1560h1080" stroke="#6F4626" strokeWidth="6" />
        {/* cuerpo */}
        <g transform={`translate(0 ${bob}) ${TN.acc === "gorro" ? "translate(540 1250) scale(0.86) translate(-540 -1250)" : ""}`}>
          <path d="M290 1250 C 300 1020 390 980 540 980 C 690 980 780 1020 790 1250 Z" fill={TN.camisa} stroke={stroke} strokeWidth="14" strokeLinejoin="round" />
          <path d="M410 1000 L540 1250 L670 1000 Z" fill="#F3F4F6" opacity="0.0" />
          {TN.acc === "chaleco" && (<>
            <path d="M330 1250 C 340 1040 400 1000 470 996 L 500 1250 Z" fill={TN.accColor} stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <path d="M750 1250 C 740 1040 680 1000 610 996 L 580 1250 Z" fill={TN.accColor} stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <circle cx="540" cy="1100" r="12" fill={stroke} /><circle cx="540" cy="1170" r="12" fill={stroke} />
          </>)}
          {TN.acc === "bata" && (<>
            <path d="M300 1250 C 300 1040 390 990 470 990 L 540 1130 L 520 1250 Z" fill={TN.accColor} stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <path d="M780 1250 C 780 1040 690 990 610 990 L 540 1130 L 560 1250 Z" fill={TN.accColor} stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <rect x="400" y="1130" width="64" height="44" rx="8" fill="none" stroke={stroke} strokeWidth="8" />
          </>)}
          {TN.acc === "delantal" && (<>
            <path d="M380 1000 L700 1000 L730 1250 L350 1250 Z" fill={TN.accColor} stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <path d="M380 1000 L420 985 M700 1000 L660 985" stroke={stroke} strokeWidth="10" strokeLinecap="round" />
            <rect x="470" y="1120" width="140" height="70" rx="12" fill="none" stroke={stroke} strokeWidth="8" />
          </>)}
          {TN.acc === "gorro" && (<>
            <path d="M330 1250 C 340 1040 400 1000 470 996 L 540 1100 L 500 1250 Z" fill="#F8FAFC" stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <path d="M750 1250 C 740 1040 680 1000 610 996 L 540 1100 L 580 1250 Z" fill="#F8FAFC" stroke={stroke} strokeWidth="12" strokeLinejoin="round" />
            <circle cx="500" cy="1130" r="10" fill={stroke} /><circle cx="580" cy="1130" r="10" fill={stroke} />
          </>)}
          {/* cabeza */}
          <circle cx="540" cy="760" r="235" fill={TN.piel} stroke={stroke} strokeWidth="16" />
          {/* pelo */}
          <path d="M310 700 C 300 520 420 470 540 470 C 670 470 780 530 770 700 C 740 640 700 650 660 630 C 620 660 580 620 540 640 C 500 620 440 665 400 630 C 360 650 330 640 310 700 Z" fill={TN.pelo} stroke={stroke} strokeWidth="14" strokeLinejoin="round" />
          {TN.acc === "gorro" && (<>
            <path d="M330 520 C 300 360 400 330 440 350 C 470 290 610 290 640 350 C 690 330 790 360 750 520 Z" fill="#F8FAFC" stroke={stroke} strokeWidth="14" strokeLinejoin="round" />
            <rect x="330" y="500" width="420" height="44" rx="12" fill="#E5E7EB" stroke={stroke} strokeWidth="12" />
          </>)}
          {/* cejas */}
          <path d={`M410 ${690 - 10 * worry} L 500 ${708 - 24 * worry}`} stroke={stroke} strokeWidth="14" strokeLinecap="round" />
          <path d={`M670 ${690 - 10 * worry} L 580 ${708 - 24 * worry}`} stroke={stroke} strokeWidth="14" strokeLinecap="round" />
          {/* ojos */}
          <g transform={`translate(0 ${(1 - blink) * 10})`}>
            <ellipse cx="455" cy="775" rx="38" ry={30 * blink + 4} fill="#fff" stroke={stroke} strokeWidth="9" />
            <ellipse cx="625" cy="775" rx="38" ry={30 * blink + 4} fill="#fff" stroke={stroke} strokeWidth="9" />
            <circle cx={455 - 14 * look} cy={778 + 10 * look} r="13" fill={stroke} />
            <circle cx={625 - 14 * look} cy={778 + 10 * look} r="13" fill={stroke} />
          </g>
          {/* boca */}
          <ellipse cx="540" cy="900" rx={30 + 4 * worry} ry={mouth} fill="#3B1D14" stroke={stroke} strokeWidth="9" />
          {/* gota de sudor */}
          <path d="M760 640 q-24 40 0 56 q24 -16 0 -56 z" fill="#8FD3FF" stroke={stroke} strokeWidth="7" opacity={sweat} />
        </g>
        {/* celular sobre el mostrador */}
        <g transform={`translate(${200 + phoneBuzz} 1130) rotate(-8)`}>
          <rect width="190" height="320" rx="26" fill="#0A0F14" stroke={stroke} strokeWidth="10" />
          <rect x="14" y="22" width="162" height="276" rx="14" fill="#0B141A" />
          <rect x="26" y="50" width="130" height="62" rx="12" fill="#202C33" opacity={look} />
          <text x="34" y="88" fontSize="22" fill="#E9EDEF" fontFamily="Liberation Sans, Arial" opacity={look}>{TN.mensajeCel}</text>
          <circle cx="160" cy="26" r="20" fill="#EF4444" stroke={stroke} strokeWidth="6" opacity={look} />
          <text x="153" y="34" fontSize="22" fontWeight="800" fill="#fff" fontFamily="Liberation Sans, Arial" opacity={look}>1</text>
        </g>
        {/* objeto del mostrador (varía por nicho) */}
        {TN.prop === "caja" && (
          <g transform="translate(790 1110)">
            <rect width="240" height="130" rx="14" fill="#6B7280" stroke={stroke} strokeWidth="10" />
            <rect x="24" y="-70" width="150" height="80" rx="10" fill="#1F2937" stroke={stroke} strokeWidth="8" />
            <text x="44" y="-18" fontSize="40" fontWeight="800" fill="#34D399" fontFamily="Liberation Sans, Arial">$ ···</text>
          </g>
        )}
        {TN.prop === "perro" && (
          <g transform="translate(760 960)">
            <ellipse cx="130" cy="260" rx="120" ry="40" fill="#C08457" stroke={stroke} strokeWidth="10" />
            <circle cx="130" cy="150" r="110" fill="#D9A066" stroke={stroke} strokeWidth="12" />
            <path d="M40 90 C 0 100 0 220 40 230 C 70 200 70 130 40 90 Z" fill="#8B5A2B" stroke={stroke} strokeWidth="10" />
            <path d="M220 90 C 260 100 260 220 220 230 C 190 200 190 130 220 90 Z" fill="#8B5A2B" stroke={stroke} strokeWidth="10" />
            <circle cx="95" cy="140" r="12" fill={stroke} /><circle cx="165" cy="140" r="12" fill={stroke} />
            <ellipse cx="130" cy="185" rx="28" ry="20" fill={stroke} />
            <path d="M130 205 v18 M108 224 q22 18 44 0" fill="none" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
          </g>
        )}
        {TN.prop === "plato" && (
          <g transform="translate(720 1040)">
            <ellipse cx="150" cy="190" rx="150" ry="34" fill="#E5E7EB" stroke={stroke} strokeWidth="10" />
            <path d="M30 184 a120 120 0 0 1 240 0 z" fill="#CBD5E1" stroke={stroke} strokeWidth="10" />
            <circle cx="150" cy="56" r="16" fill="#E5E7EB" stroke={stroke} strokeWidth="8" />
          </g>
        )}
        {TN.prop === "vitrina" && (
          <g transform="translate(730 980)">
            <rect width="300" height="270" rx="14" fill="rgba(147,197,253,0.18)" stroke={stroke} strokeWidth="10" />
            <path d="M0 130h300" stroke={stroke} strokeWidth="8" />
            {[40, 130, 220].map((x, n) => (<rect key={n} x={x} y="30" width="46" height="84" rx="10" fill={["#3B82F6", "#111827", "#A78BFA"][n]} stroke={stroke} strokeWidth="6" />))}
            {[40, 130, 220].map((x, n) => (<rect key={n} x={x} y="150" width="46" height="84" rx="10" fill={["#111827", "#60A5FA", "#F59E0B"][n]} stroke={stroke} strokeWidth="6" />))}
          </g>
        )}
        {TN.prop === "muestras" && (
          <g transform="translate(740 1020)">
            <rect width="280" height="230" rx="10" fill="#F3F4F6" stroke={stroke} strokeWidth="10" />
            {["#8B5CF6", "#34D399", "#F59E0B", "#60A5FA", "#F87171", "#94A3B8"].map((c, n) => (<rect key={n} x={20 + (n % 3) * 84} y={24 + Math.floor(n / 3) * 100} width="72" height="84" rx="8" fill={c} stroke={stroke} strokeWidth="6" />))}
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 560, bottom: 470, color: "rgba(248,250,252,0.55)", fontSize: 20, fontFamily: T.font }}>Ilustración de ejemplo</div>
    </AbsoluteFill>
  );
};

// ───────────────────────── Texto cinético (F9) ─────────────────────────

const Cinetico: React.FC<{ sceneIdx: number }> = ({ sceneIdx }) => {
  const t = useSec();
  const lines = ESCENAS[sceneIdx]?.lines ?? [];
  const shown = lines.filter((l) => t >= at(l.at, l.nth ?? 0) - 0.05);
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: 470, width: SAFE_W, height: 740, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26, fontFamily: T.font }}>
      {lines.map((l, k) => {
        const start = at(l.at, l.nth ?? 0) - 0.05;
        const e = pop(t, start, 0.4);
        const isLast = shown.length > 0 && shown[shown.length - 1] === l;
        const dim = shown.length > 0 && !isLast ? 0.38 : 1;
        return (
          <div key={k} style={{ opacity: e * dim, translate: `${interpolate(e, [0, 1], [-60, 0])}px 0`, fontSize: l.big ? 104 : 64, fontWeight: 900, lineHeight: 1.04, letterSpacing: -2, color: l.accent ? T.ice : T.text, borderLeft: `8px solid ${l.accent ? T.ice : "rgba(255,255,255,0.14)"}`, paddingLeft: 26 }}>
            {l.t}
          </div>
        );
      })}
    </div>
  );
};

// ───────────────────────── Escena CTA ─────────────────────────

const Cta: React.FC<{ sceneIdx: number }> = ({ sceneIdx }) => {
  const t = useSec();
  const s0 = sceneStart(sceneIdx);
  const bubble = pop(t, at("comenta"), 0.5);
  const typedStart = at(BRAND.ctaWord);
  const typed = Math.max(0, Math.min(BRAND.ctaWord.length, Math.floor((t - typedStart) * 9)));
  const caret = Math.floor(t * 2) % 2 === 0;
  const card = pop(t, at("lista") - 0.3, 0.5);
  return (
    <AbsoluteFill style={{ fontFamily: T.font }}>
      <div style={{ position: "absolute", left: SAFE.left, top: 520, width: SAFE_W, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: pop(t, s0, 0.4) }}>
        <div style={{ position: "relative", opacity: bubble, scale: `${interpolate(bubble, [0, 1], [0.85, 1])}`, background: T.text, color: T.bg0, borderRadius: 34, padding: "26px 44px", fontSize: 78, fontWeight: 900, letterSpacing: -2 }}>
          Comenta <span style={{ color: T.sapphire }}>{BRAND.ctaWord}</span>
          <span style={{ position: "absolute", left: 60, bottom: -22, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: `28px solid ${T.text}` }} />
        </div>
        <div style={{ width: 800, borderRadius: 999, border: `1.5px solid ${T.borderActiveColor}`, background: "rgba(11,15,23,0.85)", padding: "22px 30px", display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,#1D4ED8,#60A5FA)" }} />
          <div style={{ flex: 1, fontSize: 40, fontWeight: 700, color: typed > 0 ? T.text : T.muted }}>
            {typed > 0 ? BRAND.ctaWord.slice(0, typed) : "Añade un comentario…"}
            <span style={{ opacity: caret ? 1 : 0, color: T.ice }}>|</span>
          </div>
          <div style={{ width: 58, height: 58, borderRadius: "50%", background: T.electric, color: T.text, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>➤</div>
        </div>
        <div style={{ width: 640, opacity: card, translate: `0 ${interpolate(card, [0, 1], [30, 0])}px`, borderRadius: 30, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(11,15,23,0.8)", padding: 30, textAlign: "center" }}>
          <div style={{ display: "inline-block", padding: "6px 18px", borderRadius: 999, border: "1px solid rgba(96,165,250,0.5)", color: T.ice, fontSize: 24, letterSpacing: 4, textTransform: "uppercase", fontWeight: 800 }}>Gratis</div>
          <div style={{ marginTop: 14, fontSize: 36, fontWeight: 800, color: T.text, lineHeight: 1.2 }}>{BRAND.ctaResource}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── Composición ─────────────────────────

const SceneWrap: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const t = useSec();
  const s = sceneStart(i);
  const e = sceneEnd(i);
  const o = interpolate(t, [s - 0.1, s + 0.12, e - 0.1, e + 0.12], [0, 1, 1, i === nScenes - 1 ? 1 : 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const SceneBody: React.FC<{ i: number }> = ({ i }) => {
  const sc = ESCENAS[i];
  const t0 = sceneStart(i) + 0.15;
  if (!sc) return null;
  if (sc.kind === "toon") return <Toon sceneIdx={i} />;
  if (sc.kind === "texto") return (<><Cinetico sceneIdx={i} /><Slots sceneIdx={i} /></>);
  if (sc.kind === "cta") return (<><Cta sceneIdx={i} /><Slots sceneIdx={i} /></>);
  return (
    <>
      <div style={{ position: "absolute", left: SAFE.left, top: 590 }}>
        {sc.left === "ficha" ? <Ficha t0={t0} glow={i === 0 || !!sc.stock} showStock={!!sc.stock} /> : null}
        {sc.left === "reloj" ? <Reloj t0={t0} /> : null}
        {sc.left === "aviso" ? <Aviso t0={sc.leftAt ? at(sc.leftAt, 0) - 0.2 : t0} /> : null}
      </div>
      <Phone sceneIdx={i} clockText={sc.hora ?? "6:02"} x={sc.left ? PH.x : Math.round((W - PH.w) / 2)} />
      <Slots sceneIdx={i} />
    </>
  );
};

export const NovekaVideo: React.FC<NovekaVideoProps> = ({ hasAudio, audioFile }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: T.bg0, fontFamily: T.font }}>
      <Background />
      {ESCENAS.map((_, i) => (
        <SceneWrap key={i} i={i}>
          <SceneBody i={i} />
        </SceneWrap>
      ))}
      <Subtitles />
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
