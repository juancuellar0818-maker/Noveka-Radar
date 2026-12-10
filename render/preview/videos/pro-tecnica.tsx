/**
 * NovekaAnuncioPro — anuncio en motion graphics 3D (skill diseno-noveka, formato F15). Fase 1 del plan 2026-12.
 *
 * Pipeline híbrido: el PC de Juan José renderiza los planos 3D únicos (gancho y giro) con three.js y los
 * sube; Modal compone este archivo: planos únicos + piezas de la librería 3D (WebM con alfa, recoloreadas)
 * + UI en perspectiva sobre el teléfono + tipografía cinética + sonido. Si los planos únicos no llegaron,
 * compone la versión de RESPALDO solo con la librería (props.planos3d vacío).
 *
 * 5 estilos de escena (campo `estilo`):
 *   hook      plano 3D único (o ficha que llega del fondo) + frase que abre una duda. Movimiento desde el cuadro 0.
 *   problema  teléfono 3D que entra inclinado con la UI (chat sin responder) encima, fichas desenfocadas detrás.
 *   giro      plano 3D único (o fichas que giran) y la luz cambia de color: el micro-giro a mitad del video.
 *   prueba    la solución en pantalla: el teléfono con la respuesta, o el gráfico de barras 3D inclinado.
 *   cierre    "Comenta PALABRA" grande y vuelta a la primera imagen (loop).
 *
 * Reglas de la plantilla:
 *  - Una idea por plano y UN solo bloque de texto: los subtítulos SON la tipografía cinética (máx. 6 palabras,
 *    palabra por palabra con resorte y desenfoque de movimiento, la palabra clave en serif cursiva).
 *  - Cámara siempre en movimiento: cada toma (1,2–2 s) tiene su dolly/paneo/inclinación; los cortes caen en
 *    el inicio de una palabra. Nunca un plano quieto más de 1,2 s.
 *  - Zonas seguras TikTok/Instagram: nada de texto en el 20 % inferior ni pegado al borde derecho.
 *  - "Ejemplo" se marca UNA vez (en la UI del primer teléfono). Sin cajas de comentario falsas ni cifras sin fuente.
 *  - Sonido: whoosh en cada escena, tick en cada corte, riser antes del giro, impacto en el giro y en la palabra del CTA.
 *
 * Contrato con render_app.py: registra "NovekaVideo" 1080x1920 a 30 fps. Props { hasAudio, audioFile, scenes,
 * planos3d?: { gancho?: string; giro?: string }, version?: "completa" | "respaldo" }. La duración sale de VOZ.
 * Archivos en public/: lib3d/v1/*.webm (+ .seguimiento.json), sfx/*.wav, fx/grano-*.png.
 * Qué cambia por video (entre ▼▼▼ y ▲▲▲): VOZ, KEYWORDS, BRAND, ESTILO, ESCENAS. Lo arma tools/armar.mjs con "plantilla": "pro".
 */
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill, Audio, Composition, continueRender, delayRender, Easing, Freeze, Img, interpolate, Loop, OffthreadVideo,
  registerRoot, Sequence, spring, staticFile, useCurrentFrame,
} from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";

// ───────────────────────── Tipos ─────────────────────────
type Word = { w: string; start: number; end: number; scene: number };
type VozData = { durationSec: number; words: Word[] };
type At = string | number;
type Icono3D = "chat" | "calendario" | "campana" | "carrito" | "engranaje";
type Msg = { de: "cliente" | "bot"; t: string; at: At; nth?: number };
type Escena = {
  estilo: "hook" | "problema" | "giro" | "prueba" | "cierre" | "flujo";
  icono?: Icono3D;
  chat?: { titulo: string; mensajes: Msg[]; sinLeer?: boolean };
  barras?: { etiqueta: string; at: At }; // prueba sin teléfono: gráfico de barras 3D con una etiqueta corta
  // Variante Técnica: el flujo real (mensaje → IA → CRM → cita) como fichas 3D unidas por una línea con un punto que viaja.
  // Solo pasos que el sistema hace de verdad; nada de tiempos ni porcentajes inventados.
  nodos?: { t: string; icono: Icono3D; at: At }[];
};
type Props = { hasAudio: boolean; audioFile: string; scenes: unknown[]; planos3d?: { gancho?: string; giro?: string }; version?: "completa" | "respaldo" };

// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = {"durationSec":27.68,"words":[{"w":"Son","start":0.133,"end":0.16,"scene":0},{"w":"las","start":0.24,"end":0.4,"scene":0},{"w":"seis","start":0.48,"end":0.8,"scene":0},{"w":"y","start":1.04,"end":1.12,"scene":0},{"w":"alguien","start":1.2,"end":1.4,"scene":0},{"w":"escribe:","start":1.44,"end":1.92,"scene":0},{"w":"¿tienen","start":2.32,"end":2.64,"scene":0},{"w":"rotomartillos?","start":2.72,"end":3.72,"scene":0},{"w":"Tú","start":4.064,"end":4.12,"scene":1},{"w":"estás","start":4.16,"end":4.4,"scene":1},{"w":"cobrando","start":4.48,"end":4.8,"scene":1},{"w":"en","start":4.84,"end":4.88,"scene":1},{"w":"el","start":4.92,"end":4.96,"scene":1},{"w":"mostrador,","start":5.04,"end":5.76,"scene":1},{"w":"y","start":5.92,"end":5.96,"scene":1},{"w":"el","start":6,"end":6.08,"scene":1},{"w":"mensaje","start":6.32,"end":6.56,"scene":1},{"w":"se","start":6.64,"end":6.72,"scene":1},{"w":"queda","start":6.84,"end":6.96,"scene":1},{"w":"sin","start":7.04,"end":7.12,"scene":1},{"w":"leer.","start":7.2,"end":7.76,"scene":1},{"w":"Una","start":8.08,"end":8.16,"scene":2},{"w":"hora","start":8.24,"end":8.4,"scene":2},{"w":"después,","start":8.52,"end":9.04,"scene":2},{"w":"esa","start":9.16,"end":9.28,"scene":2},{"w":"venta","start":9.44,"end":9.6,"scene":2},{"w":"ya","start":9.68,"end":9.76,"scene":2},{"w":"la","start":9.8,"end":9.84,"scene":2},{"w":"hizo","start":9.92,"end":10.16,"scene":2},{"w":"otra","start":10.24,"end":10.4,"scene":2},{"w":"ferretería.","start":10.48,"end":11.24,"scene":2},{"w":"Con","start":11.573,"end":11.6,"scene":3},{"w":"un","start":11.64,"end":11.68,"scene":3},{"w":"asistente","start":11.76,"end":12.16,"scene":3},{"w":"en","start":12.24,"end":12.32,"scene":3},{"w":"tu","start":12.36,"end":12.4,"scene":3},{"w":"WhatsApp,","start":12.48,"end":12.96,"scene":3},{"w":"la","start":13,"end":13.04,"scene":3},{"w":"respuesta","start":13.12,"end":13.6,"scene":3},{"w":"sale","start":13.72,"end":13.84,"scene":3},{"w":"en","start":13.92,"end":14,"scene":3},{"w":"segundos:","start":14.08,"end":14.88,"scene":3},{"w":"el","start":14.96,"end":15.04,"scene":3},{"w":"producto,","start":15.32,"end":15.68,"scene":3},{"w":"la","start":15.72,"end":15.76,"scene":3},{"w":"referencia","start":15.84,"end":16.48,"scene":3},{"w":"y","start":16.56,"end":16.64,"scene":3},{"w":"si","start":16.72,"end":16.8,"scene":3},{"w":"hay","start":16.88,"end":16.96,"scene":3},{"w":"en","start":17,"end":17.04,"scene":3},{"w":"bodega.","start":17.08,"end":17.84,"scene":3},{"w":"Y","start":17.867,"end":17.893,"scene":4},{"w":"si","start":17.92,"end":18,"scene":4},{"w":"piden","start":18.08,"end":18.24,"scene":4},{"w":"algo","start":18.32,"end":18.48,"scene":4},{"w":"que","start":18.56,"end":18.64,"scene":4},{"w":"no","start":18.72,"end":18.8,"scene":4},{"w":"está","start":18.88,"end":19,"scene":4},{"w":"en","start":19.04,"end":19.08,"scene":4},{"w":"tu","start":19.12,"end":19.2,"scene":4},{"w":"catálogo,","start":19.28,"end":19.84,"scene":4},{"w":"no","start":19.92,"end":20,"scene":4},{"w":"inventa.","start":20.08,"end":20.72,"scene":4},{"w":"Te","start":20.76,"end":20.8,"scene":4},{"w":"pasa","start":20.96,"end":21.2,"scene":4},{"w":"la","start":21.28,"end":21.32,"scene":4},{"w":"conversación.","start":21.36,"end":22.4,"scene":4},{"w":"Es","start":22.533,"end":22.56,"scene":5},{"w":"una","start":22.64,"end":22.72,"scene":5},{"w":"de","start":22.76,"end":22.8,"scene":5},{"w":"las","start":22.88,"end":22.96,"scene":5},{"w":"seis","start":23.04,"end":23.2,"scene":5},{"w":"piezas","start":23.36,"end":23.68,"scene":5},{"w":"de","start":23.72,"end":23.76,"scene":5},{"w":"un","start":23.8,"end":23.84,"scene":5},{"w":"WhatsApp","start":23.92,"end":24.32,"scene":5},{"w":"que","start":24.4,"end":24.48,"scene":5},{"w":"sí","start":24.64,"end":24.72,"scene":5},{"w":"vende.","start":24.8,"end":25.44,"scene":5},{"w":"Comenta","start":25.52,"end":25.84,"scene":5},{"w":"PIEZA","start":26,"end":26.56,"scene":5},{"w":"y","start":26.587,"end":26.613,"scene":5},{"w":"te","start":26.64,"end":26.72,"scene":5},{"w":"mando","start":26.8,"end":26.96,"scene":5},{"w":"la","start":27.04,"end":27.08,"scene":5},{"w":"lista.","start":27.12,"end":27.68,"scene":5}]};

const KEYWORDS: string[] = ["rotomartillos","leer","venta","segundos","inventa","vende"];

const BRAND = {
  "ctaWord": "PIEZA",
  "ctaSub": "y te decimos cómo",
  "ejemplo": "Ejemplo"
};

const ESTILO = {
  "semilla": 23,
  "luz1": "#60A5FA",
  "luz2": "#22D3EE",
  "icono": "engranaje"
} as { semilla: number; luz1: string; luz2: string; icono: Icono3D };

const ESCENAS: Escena[] = [
  {
    "estilo": "hook",
    "icono": "engranaje"
  },
  {
    "estilo": "problema",
    "chat": {
      "titulo": "Ferretería",
      "sinLeer": true,
      "mensajes": [
        {
          "de": "cliente",
          "t": "¿Tienen rotomartillos?",
          "at": "tú"
        }
      ]
    }
  },
  {
    "estilo": "problema",
    "icono": "campana"
  },
  {
    "estilo": "flujo",
    "nodos": [
      {
        "t": "Llega el mensaje",
        "icono": "chat",
        "at": "Con"
      },
      {
        "t": "La IA lo entiende",
        "icono": "engranaje",
        "at": "respuesta"
      },
      {
        "t": "Busca en el catálogo",
        "icono": "carrito",
        "at": "referencia"
      },
      {
        "t": "Responde o te avisa",
        "icono": "campana",
        "at": "bodega."
      }
    ]
  },
  {
    "estilo": "prueba",
    "chat": {
      "titulo": "Ferretería",
      "mensajes": [
        {
          "de": "cliente",
          "t": "¿Tienen pulidora de banco?",
          "at": "piden"
        },
        {
          "de": "bot",
          "t": "Esa no la tenemos en el catálogo. Ya te paso con alguien del mostrador.",
          "at": "inventa"
        }
      ]
    }
  },
  {
    "estilo": "cierre"
  }
];
// ▲▲▲ Fin de lo que cambia por video ▲▲▲

// ───────────────────────── Constantes y tiempo ─────────────────────────
const FPS = 30;
const W = 1080;
const H = 1920;
const LIB = "lib3d/v1/";
const T = { bg0: "#05070B", bg1: "#0B0F17", text: "#F8FAFC", muted: "#94A3B8", ice: "#60A5FA", electric: "#3B82F6", sapphire: "#1D4ED8", sans: "Inter, 'Liberation Sans', Arial, sans-serif", serif: "'Instrument Serif', Georgia, 'Liberation Serif', 'Times New Roman', serif" };
const SAFE = { bottom: H * 0.8, right: 150, left: 70 };
const APPLE = Easing.bezier(0.16, 1, 0.3, 1);

function azar(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
const at = (word: At, nth = 0): number => {
  if (typeof word === "number") return word;
  const hits = VOZ.words.filter((w) => norm(w.w) === norm(word));
  return hits[nth] ? hits[nth].start : 0;
};
const N = Math.max(1, ESCENAS.length);
const sceneStart = (i: number): number => {
  if (i <= 0) return 0;
  const first = VOZ.words.find((w) => w.scene === i);
  return first ? Math.max(0, first.start - 0.12) : (VOZ.durationSec * i) / N;
};
const TOTAL = VOZ.durationSec + 0.9;
const sceneEnd = (i: number): number => (i >= N - 1 ? TOTAL : sceneStart(i + 1));
const fr = (s: number) => Math.round(s * FPS);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Tomas: cada escena se corta en tomas de ~1,6 s (entre 1,2 y 2 s), con el corte en el inicio de una palabra.
type Toma = { escena: number; ini: number; fin: number; k: number; mov: Mov };
type Mov = { x0: number; x1: number; y0: number; y1: number; s0: number; s1: number; r0: number; r1: number };
const TOMAS: Toma[] = (() => {
  const r = azar(ESTILO.semilla * 7 + 3);
  const out: Toma[] = [];
  const movs = (): Mov => {
    const tipo = Math.floor(r() * 5);
    const a = 0.035 + r() * 0.03;
    switch (tipo) {
      case 0: return { x0: 0, x1: 0, y0: 0, y1: -30, s0: 1, s1: 1 + a * 1.6, r0: 0, r1: 0 }; // dolly hacia adentro
      case 1: return { x0: 0, x1: 0, y0: -20, y1: 10, s0: 1 + a * 1.6, s1: 1, r0: 0, r1: 0 }; // dolly hacia atrás
      case 2: return { x0: 40, x1: -40, y0: 0, y1: 0, s0: 1.06, s1: 1.09, r0: 0, r1: 0 }; // paneo
      case 3: return { x0: -40, x1: 40, y0: 0, y1: -10, s0: 1.07, s1: 1.1, r0: 0, r1: 0 };
      default: return { x0: 0, x1: 0, y0: 10, y1: -20, s0: 1.05, s1: 1.1, r0: -1.2, r1: 1.2 }; // inclinación
    }
  };
  let k = 0;
  for (let i = 0; i < N; i++) {
    const s = sceneStart(i), e = sceneEnd(i);
    const n = Math.max(1, Math.round((e - s) / 1.6));
    const cortes = [s];
    for (let j = 1; j < n; j++) {
      const ideal = s + ((e - s) * j) / n;
      const w = VOZ.words.filter((x) => x.start > cortes[cortes.length - 1] + 1.1 && x.start < e - 1.1).sort((a, b) => Math.abs(a.start - ideal) - Math.abs(b.start - ideal))[0];
      if (w) cortes.push(w.start - 0.05);
    }
    cortes.push(e);
    for (let j = 0; j < cortes.length - 1; j++) out.push({ escena: i, ini: cortes[j], fin: cortes[j + 1], k: k++, mov: movs() });
  }
  return out;
})();

// ───────────────────────── Color de las piezas (vienen en gris) ─────────────────────────
function hue(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx === mn) return 0;
  const d = mx - mn;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
/** Filtro CSS que lleva una pieza gris al color dado (sepia da un tono base de ~38°, luego se rota). */
const tinte = (hex: string, fuerza = 1, brillo = 1) => `sepia(${fuerza}) saturate(${1 + 3.2 * fuerza}) hue-rotate(${Math.round(hue(hex) - 38)}deg) brightness(${brillo})`;

// ───────────────────────── Piezas de la librería ─────────────────────────
type PiezaUso = { id: string; cuadros: number; bucle?: boolean };
const pz = {
  ficha: (icono: Icono3D, mov: "giro" | "acercamiento" | "flotar", luz: "lateral" | "contraluz"): PiezaUso => ({ id: `ficha-${icono}-${mov}-${luz}`, cuadros: mov === "flotar" ? 120 : 90, bucle: mov === "flotar" }),
  tel: (mov: "entra" | "orbita" | "flotar"): PiezaUso => ({ id: `telefono-${mov}`, cuadros: mov === "flotar" ? 120 : 90, bucle: mov === "flotar" }),
  otra: (id: string, cuadros: number, bucle = false): PiezaUso => ({ id, cuadros, bucle }),
};

/** Muestra una pieza: se reproduce una vez y se queda en su último cuadro (o en bucle). */
const Pieza: React.FC<{ p: PiezaUso; desde: number; hasta: number; style: React.CSSProperties; filtro?: string }> = ({ p, desde, hasta, style, filtro }) => {
  const dur = Math.max(1, fr(hasta - desde));
  const src = staticFile(LIB + p.id + ".webm");
  const vid = <OffthreadVideo src={src} transparent muted style={{ width: "100%", height: "100%", filter: filtro }} />;
  return (
    <Sequence from={fr(desde)} durationInFrames={dur} layout="none">
      <div style={{ position: "absolute", ...style }}>
        {p.bucle ? (
          <Loop durationInFrames={p.cuadros} layout="none">{vid}</Loop>
        ) : dur <= p.cuadros ? (
          vid
        ) : (
          <>
            <Sequence durationInFrames={p.cuadros} layout="none">{vid}</Sequence>
            <Sequence from={p.cuadros} layout="none"><Freeze frame={p.cuadros - 1}>{vid}</Freeze></Sequence>
          </>
        )}
      </div>
    </Sequence>
  );
};

// ───────────────────────── Homografía: UI 2D pegada a la pantalla del teléfono 3D ─────────────────────────
type Pt = [number, number];
const adj = (m: number[]) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mmm = (a: number[], b: number[]) => { const c = Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j]; return c; };
const mmv = (m: number[], v: number[]) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const base = (p: Pt[]) => { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; const v = mmv(adj(m), [p[3][0], p[3][1], 1]); return mmm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
function matrix3d(w: number, h: number, q: Pt[]) {
  // q: sup-izq, sup-der, inf-der, inf-izq → orden de la base: sup-izq, sup-der, inf-izq, inf-der
  const t = mmm(base([q[0], q[1], q[3], q[2]]), adj(base([[0, 0], [w, 0], [0, h], [w, h]])));
  const n = t.map((x) => x / t[8]);
  return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,${n[8]})`;
}
type Seg = { ancho: number; alto: number; cuadros: Pt[][] };
const useSeguimiento = (id: string): Seg | null => {
  const [d, setD] = useState<Seg | null>(null);
  const [h] = useState(() => delayRender("seguimiento " + id));
  useEffect(() => {
    fetch(staticFile(LIB + id + ".seguimiento.json")).then((r) => r.json()).then((j) => { setD(j); continueRender(h); }).catch(() => continueRender(h));
  }, [id, h]);
  return d;
};

// ───────────────────────── UI del chat (va encima de la pantalla del teléfono) ─────────────────────────
const UIW = 461, UIH = 1000;
const ChatUI: React.FC<{ chat: NonNullable<Escena["chat"]>; t: number; ejemplo: boolean }> = ({ chat, t, ejemplo }) => {
  const sinResp = chat.sinLeer && !chat.mensajes.some((m) => m.de === "bot" && t >= at(m.at, m.nth));
  const primero = chat.mensajes.length ? at(chat.mensajes[0].at, chat.mensajes[0].nth) : 0;
  const mins = Math.floor(clamp01((t - primero) / 6) * 59);
  return (
    <div style={{ width: UIW, height: UIH, background: "linear-gradient(180deg,#0E1526,#0A0F1B)", borderRadius: 60, overflow: "hidden", fontFamily: T.sans, color: T.text, position: "relative" }}>
      <div style={{ height: 150, padding: "62px 34px 0", display: "flex", alignItems: "center", gap: 16, borderBottom: "1px solid rgba(148,163,184,0.18)" }}>
        <div style={{ width: 56, height: 56, borderRadius: 28, background: "linear-gradient(135deg,#1D4ED8,#60A5FA)" }} />
        <div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>{chat.titulo}</div>
          <div style={{ fontSize: 22, color: T.muted }}>{sinResp ? "en línea · sin responder" : "en línea"}</div>
        </div>
        {ejemplo ? <div style={{ marginLeft: "auto", fontSize: 18, color: T.muted, border: "1px solid rgba(148,163,184,0.4)", borderRadius: 12, padding: "4px 10px" }}>{BRAND.ejemplo}</div> : null}
      </div>
      <div style={{ padding: "30px 26px", display: "flex", flexDirection: "column", gap: 22 }}>
        {chat.mensajes.map((m, i) => {
          const t0 = at(m.at, m.nth);
          const escribiendo = m.de === "bot" && t >= t0 - 0.9 && t < t0;
          const p = interpolate(t, [t0, t0 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
          if (t < t0 - 0.9) return null;
          const bot = m.de === "bot";
          return (
            <div key={i} style={{ alignSelf: bot ? "flex-end" : "flex-start", maxWidth: "82%", opacity: escribiendo ? 1 : p, transform: `translateY(${(1 - p) * 24}px) scale(${0.92 + 0.08 * p})`, transformOrigin: bot ? "right bottom" : "left bottom" }}>
              <div style={{ background: bot ? "linear-gradient(135deg,#1D4ED8,#3B82F6)" : "#1A2236", borderRadius: 28, padding: "20px 24px", fontSize: 30, lineHeight: 1.25, border: "1px solid rgba(248,250,252,0.08)" }}>
                {escribiendo ? <span style={{ letterSpacing: 6 }}>{"•".repeat(1 + (Math.floor(t * 6) % 3))}</span> : m.t}
              </div>
            </div>
          );
        })}
      </div>
      {sinResp ? (
        <div style={{ position: "absolute", left: 26, right: 26, bottom: 60, display: "flex", justifyContent: "space-between", fontSize: 26, color: "#FBBF24" }}>
          <span>Sin leer</span>
          <span>hace {mins} min</span>
        </div>
      ) : null}
    </div>
  );
};

/** Teléfono 3D (pieza de la librería) con la UI pegada a su pantalla cuadro a cuadro. */
const Telefono: React.FC<{ mov: "entra" | "orbita" | "flotar"; desde: number; hasta: number; chat: NonNullable<Escena["chat"]>; ejemplo: boolean; x: number; y: number; alto: number }> = ({ mov, desde, hasta, chat, ejemplo, x, y, alto }) => {
  const f = useCurrentFrame();
  const p = pz.tel(mov);
  const seg = useSeguimiento(p.id);
  const lf = f - fr(desde);
  if (lf < 0 || f >= fr(hasta)) return null;
  const idx = p.bucle ? lf % p.cuadros : Math.min(lf, p.cuadros - 1);
  const esc = alto / 1600;
  const q = seg?.cuadros[idx];
  return (
    <div style={{ position: "absolute", left: x - 450 * esc, top: y - 800 * esc, width: 900, height: 1600, transform: `scale(${esc})`, transformOrigin: "0 0" }}>
      <Pieza p={p} desde={desde} hasta={hasta} style={{ left: 0, top: 0, width: 900, height: 1600 }} />
      {q ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: UIW, height: UIH, transformOrigin: "0 0", transform: matrix3d(UIW, UIH, q as Pt[]) }}>
          <ChatUI chat={chat} t={f / FPS} ejemplo={ejemplo} />
        </div>
      ) : null}
    </div>
  );
};

// ───────────────────────── Fondo, luz, grano y viñeta ─────────────────────────
const Fondo: React.FC<{ luz: string; acento: string }> = ({ luz, acento }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #070B16 0%, ${T.bg0} 50%, ${T.bg1} 100%)` }}>
      <div style={{ position: "absolute", left: -300 + Math.sin(t * 0.4) * 60, top: 80 + Math.cos(t * 0.3) * 40, width: 1100, height: 1100, borderRadius: "50%", background: `radial-gradient(circle, ${luz}55 0%, ${luz}00 62%)` }} />
      <div style={{ position: "absolute", right: -260 + Math.cos(t * 0.5) * 50, top: 1100 + Math.sin(t * 0.35) * 50, width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, ${acento}33 0%, ${acento}00 60%)` }} />
    </AbsoluteFill>
  );
};
const Acabado: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile(`fx/grano-${f % 4}.png`)})`, backgroundSize: "256px 256px", opacity: 0.3, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};
/** Brillo detrás de una pieza (glow) sin filtros: un degradado radial fijo. */
const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number }> = ({ x, y, r, color, o = 0.55 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}00 65%)`, opacity: o }} />
);

// ───────────────────────── Capas de cada estilo ─────────────────────────
const fichasFondo = (i: number, s: number, e: number, luz: string, cerca = true) => {
  const r = azar(ESTILO.semilla * 31 + i);
  const iconos: Icono3D[] = ["chat", "calendario", "campana", "carrito", "engranaje"];
  return [0, 1, 2].map((j) => {
    const lejos = j > 0 || !cerca;
    const tam = lejos ? 220 + r() * 90 : 460;
    const x = j === 0 ? 70 + r() * 120 : j === 1 ? 640 + r() * 180 : 120 + r() * 600;
    const y = j === 2 ? 1250 + r() * 200 : 180 + r() * 420;
    return (
      <Pieza key={j} p={pz.ficha(iconos[(i + j + ESTILO.semilla) % 5], "flotar", j % 2 ? "contraluz" : "lateral")} desde={s} hasta={e}
        style={{ left: x - tam / 2, top: y - tam / 2, width: tam, height: tam, opacity: lejos ? 0.4 : 0.9 }} filtro={tinte(luz, 0.85, lejos ? 0.65 : 1)} />
    );
  });
};

const CapaHook: React.FC<{ i: number; plano?: string }> = ({ i, plano }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  if (plano) return <PlanoUnico src={plano} desde={s} hasta={e} />;
  return (
    <>
      <Pieza p={pz.otra("particulas-bokeh", 120, true)} desde={s} hasta={e} style={{ left: 0, top: 0, width: W, height: H, opacity: 0.6 }} filtro={tinte(ESTILO.luz1, 0.9)} />
      {fichasFondo(i, s, e, ESTILO.luz1, false)}
      <Glow x={W / 2} y={1080} r={520} color={ESTILO.luz1} />
      <Pieza p={pz.ficha(ESTILO.icono, "acercamiento", "lateral")} desde={s} hasta={e} style={{ left: W / 2 - 520, top: 1080 - 520, width: 1040, height: 1040 }} filtro={tinte(ESTILO.luz1, 0.6, 1.1)} />
      <Pieza p={pz.otra("barrido-diagonal", 45)} desde={s + 0.5} hasta={s + 2} style={{ left: 0, top: 0, width: W, height: H, opacity: 0.5 }} filtro={tinte(ESTILO.luz2, 0.7)} />
    </>
  );
};

const CapaProblema: React.FC<{ i: number; ejemplo: boolean }> = ({ i, ejemplo }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  const esc = ESCENAS[i];
  const mid = Math.min(e, s + 3);
  return (
    <>
      {fichasFondo(i, s, e, ESTILO.luz1)}
      <Glow x={W / 2} y={1180} r={560} color={ESTILO.luz1} o={0.4} />
      {esc.chat ? (
        <>
          <Telefono mov="entra" desde={s} hasta={mid} chat={esc.chat} ejemplo={ejemplo} x={W / 2 - 40} y={1180} alto={1560} />
          {e > mid ? <Telefono mov="orbita" desde={mid} hasta={e} chat={esc.chat} ejemplo={false} x={W / 2 - 40} y={1180} alto={1560} /> : null}
        </>
      ) : (
        // Sin chat: el problema se cuenta con una ficha (campana: el aviso que nadie atiende) que gira hacia la cámara.
        <Pieza p={pz.ficha(esc.icono ?? "campana", "giro", "contraluz")} desde={s} hasta={e} style={{ left: W / 2 - 480, top: 1150 - 480, width: 960, height: 960 }} filtro={tinte(ESTILO.luz2, 0.55, 1)} />
      )}
    </>
  );
};

const CapaGiro: React.FC<{ i: number; plano?: string }> = ({ i, plano }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  const f = useCurrentFrame();
  if (plano) return <PlanoUnico src={plano} desde={s} hasta={e} />;
  // Respaldo: tres fichas giran y la luz pasa del color principal al acento (el micro-giro).
  const k = clamp01((f / FPS - s - 0.4) / 0.8);
  const col = k < 0.5 ? ESTILO.luz1 : ESTILO.luz2;
  const iconos: Icono3D[] = [ESTILO.icono, "calendario", "engranaje"];
  return (
    <>
      <Glow x={W / 2} y={1100} r={600} color={ESTILO.luz1} o={0.5 * (1 - k)} />
      <Glow x={W / 2} y={1100} r={600} color={ESTILO.luz2} o={0.45 * k} />
      {[0, 1, 2].map((j) => {
        const tam = j === 0 ? 900 : 420;
        const x = j === 0 ? W / 2 : j === 1 ? 210 : 880;
        const y = j === 0 ? 1100 : j === 1 ? 640 : 1520;
        return <Pieza key={j} p={pz.ficha(iconos[j], "giro", j === 0 ? "contraluz" : "lateral")} desde={s + j * 0.15} hasta={e} style={{ left: x - tam / 2, top: y - tam / 2, width: tam, height: tam, opacity: j ? 0.6 : 1 }} filtro={tinte(col, 0.7, j ? 0.7 : 1.05)} />;
      })}
      <Pieza p={pz.otra("barrido-horizontal", 45)} desde={s + 0.3} hasta={s + 1.8} style={{ left: 0, top: 0, width: W, height: H, opacity: 0.45 }} filtro={tinte(ESTILO.luz2, 0.8)} />
    </>
  );
};

const CapaPrueba: React.FC<{ i: number }> = ({ i }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  const esc = ESCENAS[i];
  const f = useCurrentFrame();
  if (esc.chat) {
    return (
      <>
        {fichasFondo(i, s, e, ESTILO.luz1)}
        <Glow x={W / 2} y={1170} r={560} color={T.electric} o={0.45} />
        <Telefono mov="flotar" desde={s} hasta={e} chat={esc.chat} ejemplo={false} x={W / 2 - 30} y={1180} alto={1560} />
      </>
    );
  }
  const b = esc.barras;
  const tb = b ? at(b.at) : s;
  const pe = interpolate(f / FPS, [tb, tb + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  return (
    <>
      <Glow x={W / 2} y={1150} r={600} color={ESTILO.luz1} o={0.45} />
      <Pieza p={pz.otra("barras-orbita", 90)} desde={s} hasta={e} style={{ left: 0, top: 640, width: W, height: W }} filtro={tinte(ESTILO.luz1, 0.75, 1.05)} />
      {b ? <div style={{ position: "absolute", left: 120, top: 1500, fontFamily: T.sans, fontSize: 30, color: T.muted, opacity: pe }}>{b.etiqueta}</div> : null}
    </>
  );
};

const CapaFlujo: React.FC<{ i: number }> = ({ i }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  const f = useCurrentFrame();
  const t = f / FPS;
  const nodos = (ESCENAS[i].nodos ?? []).slice(0, 4);
  const n = Math.max(1, nodos.length);
  // Zigzag vertical dentro de la zona segura (de 640 a 1440 px; subtítulos arriba).
  const pos = nodos.map((_, j) => ({ x: j % 2 ? 720 : 360, y: 640 + (n === 1 ? 0 : (j * 800) / (n - 1)) }));
  // El primer nodo entra con la escena (nada de cuadros vacíos); los demás, en su palabra.
  const ts = nodos.map((nd, j) => (j === 0 ? s + 0.05 : Math.max(s + 0.1 + j * 0.25, at(nd.at) || s + 0.3 + j * 0.6)));
  // La ficha ocupa ~40 % del cuadro del webm: tam 520 se ve de ~210 px.
  const tam = 520;
  const visible = tam * 0.21;
  const largo = pos.slice(1).reduce((a, p, j) => a + Math.hypot(p.x - pos[j].x, p.y - pos[j].y), 0);
  const kLinea = clamp01((t - ts[0]) / Math.max(0.3, ts[n - 1] - ts[0]));
  // Punto que recorre la línea ya dibujada, en bucle.
  const kPunto = ((t - s) * 0.6) % 1;
  const punto = (() => {
    let d = kPunto * largo * kLinea;
    for (let j = 1; j < pos.length; j++) {
      const l = Math.hypot(pos[j].x - pos[j - 1].x, pos[j].y - pos[j - 1].y);
      if (d <= l) return { x: pos[j - 1].x + ((pos[j].x - pos[j - 1].x) * d) / l, y: pos[j - 1].y + ((pos[j].y - pos[j - 1].y) * d) / l };
      d -= l;
    }
    return pos[pos.length - 1] ?? { x: W / 2, y: 1000 };
  })();
  const ruta = pos.map((p, j) => `${j ? "L" : "M"}${p.x},${p.y}`).join(" ");
  return (
    <>
      <Pieza p={pz.otra("particulas-polvo", 120, true)} desde={s} hasta={e} style={{ left: 0, top: 0, width: W, height: H, opacity: 0.5 }} filtro={tinte(ESTILO.luz1, 0.8)} />
      <Glow x={W / 2} y={1040} r={620} color={ESTILO.luz1} o={0.35} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={ruta} fill="none" stroke={T.ice} strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - kLinea)} />
        {kLinea > 0.02 ? <circle cx={punto.x} cy={punto.y} r={14} fill={T.text} opacity={0.95} /> : null}
      </svg>
      {nodos.map((nd, j) => {
        const p = spring({ frame: f - fr(ts[j]), fps: FPS, config: { damping: 11, stiffness: 160, mass: 0.7 } });
        const izq = pos[j].x < W / 2;
        return (
          <React.Fragment key={j}>
            <Pieza p={pz.ficha(nd.icono, "flotar", j % 2 ? "contraluz" : "lateral")} desde={ts[j]} hasta={e} style={{ left: pos[j].x - tam / 2, top: pos[j].y - tam / 2, width: tam, height: tam, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.4) }} filtro={tinte(j === n - 1 ? ESTILO.luz2 : ESTILO.luz1, 0.65, 1.05)} />
            <div style={{ position: "absolute", top: pos[j].y - 58, left: izq ? pos[j].x + visible + 24 : undefined, right: izq ? undefined : W - (pos[j].x - visible - 24), maxWidth: 360, textAlign: izq ? "left" : "right", fontFamily: T.sans, fontWeight: 850, fontSize: 56, lineHeight: 1.05, color: T.text, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px)` }}>{nd.t}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const CapaCierre: React.FC<{ i: number; plano?: string }> = ({ i, plano }) => {
  const s = sceneStart(i), e = sceneEnd(i);
  const f = useCurrentFrame();
  const t = f / FPS;
  const tc = Math.max(s, at("comenta") || s + 0.4);
  const tw = at(BRAND.ctaWord) || tc + 0.4;
  const pc = spring({ frame: f - fr(tc), fps: FPS, config: { damping: 11, stiffness: 140 } });
  const pw = spring({ frame: f - fr(tw), fps: FPS, config: { damping: 9, stiffness: 120 } });
  const ps = interpolate(t, [tw + 0.4, tw + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  // Loop: en los últimos 0,5 s vuelve la primera imagen del gancho (empalma con el cuadro 0 al repetir).
  const vuelta = clamp01((t - (TOTAL - 0.5)) / 0.5);
  return (
    <>
      {fichasFondo(i, s, e, ESTILO.luz1)}
      <Glow x={W / 2} y={900} r={620} color={ESTILO.luz1} o={0.6} />
      {/* Antes de "Comenta": cinta 3D que cruza y la ficha protagonista flotando (nunca un cuadro vacío). */}
      <Pieza p={pz.otra("cinta-espiral", 90)} desde={s} hasta={tc} style={{ left: 0, top: 0, width: W, height: H, opacity: 0.85 }} filtro={tinte(ESTILO.luz1, 0.8, 1)} />
      <Pieza p={pz.ficha(ESTILO.icono, "flotar", "contraluz")} desde={s} hasta={tc} style={{ left: W / 2 - 330, top: 1130 - 330, width: 660, height: 660 }} filtro={tinte(ESTILO.luz1, 0.5, 1.05)} />
      {t >= tc ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260, paddingRight: 60, fontFamily: T.sans, color: T.text, textAlign: "center" }}>
          <div style={{ fontSize: 92, fontWeight: 800, transform: `translateY(${(1 - pc) * 60}px) scale(${0.85 + 0.15 * pc})`, opacity: clamp01(pc * 1.5) }}>Comenta</div>
          <div style={{ fontSize: 210, fontWeight: 900, letterSpacing: 4, lineHeight: 1.05, color: "#FFFFFF", textShadow: `0 0 60px ${ESTILO.luz1}`, transform: `scale(${0.6 + 0.4 * pw})`, opacity: clamp01(pw * 1.5) }}>{BRAND.ctaWord}</div>
          <div style={{ fontFamily: T.serif, fontStyle: "italic", fontSize: 76, color: T.ice, opacity: ps, transform: `translateY(${(1 - ps) * 30}px)` }}>{BRAND.ctaSub}</div>
        </AbsoluteFill>
      ) : null}
      {vuelta > 0 ? (
        <AbsoluteFill style={{ opacity: vuelta }}>
          <Fondo luz={ESTILO.luz1} acento={ESTILO.luz2} />
          {plano ? (
            <AbsoluteFill><Freeze frame={0}><OffthreadVideo src={fuente(plano)} muted style={{ width: W, height: H }} /></Freeze></AbsoluteFill>
          ) : (
            <Glow x={W / 2} y={1080} r={520} color={ESTILO.luz1} />
          )}
        </AbsoluteFill>
      ) : null}
    </>
  );
};

/** Plano 3D único (MP4 opaco del PC). Si la escena dura más que el plano, se queda en su último cuadro. */
const fuente = (s: string) => (/^https?:\/\//.test(s) ? s : staticFile(s));
const PlanoUnico: React.FC<{ src: string; desde: number; hasta: number }> = ({ src, desde, hasta }) => (
  <Sequence from={fr(desde)} durationInFrames={Math.max(1, fr(hasta - desde))} layout="none">
    <AbsoluteFill>
      <OffthreadVideo src={fuente(src)} muted style={{ width: W, height: H }} />
    </AbsoluteFill>
  </Sequence>
);

// ───────────────────────── Tipografía cinética = subtítulos ─────────────────────────
// Grupos de máximo 6 palabras (cortan en puntuación o al cambiar de escena). Una sola frase en pantalla.
type Grupo = { palabras: Word[]; ini: number; fin: number; escena: number };
const GRUPOS: Grupo[] = (() => {
  const out: Grupo[] = [];
  let cur: Word[] = [];
  const cerrar = () => { if (cur.length) out.push({ palabras: cur, ini: cur[0].start - 0.08, fin: 0, escena: cur[0].scene }); cur = []; };
  for (const w of VOZ.words) {
    if (cur.length && (w.scene !== cur[0].scene || cur.length >= 6)) cerrar();
    cur.push(w);
    if (/[.,:;?!…]$/.test(w.w) && cur.length >= 2) cerrar();
  }
  cerrar();
  out.forEach((g, i) => (g.fin = i < out.length - 1 ? out[i + 1].ini : TOTAL));
  return out;
})();
const esClave = (w: string) => KEYWORDS.some((k) => norm(k) === norm(w));

const Titulos: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const g = GRUPOS.find((x) => t >= x.ini && t < x.fin);
  if (!g) return null;
  const esc = ESCENAS[g.escena];
  if (!esc) return null;
  // En el cierre, desde "Comenta" manda el bloque del CTA (un solo texto a la vez).
  if (esc.estilo === "cierre" && t >= (at("comenta") || Infinity) - 0.1) return null;
  const arriba = esc.estilo === "problema" || esc.estilo === "prueba" || esc.estilo === "flujo";
  const top = arriba ? 250 : 360;
  const salida = interpolate(t, [g.fin - 0.12, g.fin], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: SAFE.left, right: SAFE.right, top, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: 22, rowGap: 0, opacity: salida, fontFamily: T.sans }}>
      {g.palabras.map((w, i) => {
        const p = spring({ frame: f - fr(w.start - 0.06), fps: FPS, config: { damping: 10, stiffness: 170, mass: 0.6 } });
        if (p <= 0.001) return null;
        const clave = esClave(w.w);
        const dicha = t >= w.start;
        return (
          <span key={i} style={{
            display: "inline-block", transform: `translateY(${(1 - p) * 70}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 2),
            fontFamily: clave ? T.serif : T.sans, fontStyle: clave ? "italic" : "normal", fontWeight: clave ? 400 : 850,
            fontSize: clave ? 128 : 84, lineHeight: 1.08, color: clave ? T.ice : dicha ? T.text : T.muted,
            textShadow: "0 6px 30px rgba(0,0,0,0.6)", letterSpacing: clave ? 0 : -1,
          }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ───────────────────────── Sonido ─────────────────────────
const Sonido: React.FC = () => {
  const efectos: { src: string; t: number; vol: number }[] = [];
  TOMAS.forEach((tm, j) => {
    if (tm.ini <= 0.05) return;
    const nuevaEscena = j > 0 && TOMAS[j - 1].escena !== tm.escena;
    efectos.push({ src: nuevaEscena ? "whoosh" : j % 2 ? "tick" : "whoosh2", t: tm.ini - (nuevaEscena ? 0.25 : 0.02), vol: nuevaEscena ? 0.35 : 0.22 });
  });
  const ig = ESCENAS.findIndex((e) => e.estilo === "giro");
  if (ig > 0) {
    efectos.push({ src: "riser", t: sceneStart(ig) - 1.2, vol: 0.22 });
    efectos.push({ src: "impacto", t: sceneStart(ig), vol: 0.45 });
  }
  const tw = at(BRAND.ctaWord);
  if (tw) efectos.push({ src: "impacto", t: tw, vol: 0.4 });
  efectos.push({ src: "whoosh", t: 0, vol: 0.3 });
  return (
    <>
      {efectos.filter((e) => e.t >= 0).map((e, i) => (
        <Sequence key={i} from={fr(e.t)} layout="none">
          <Audio src={staticFile(`sfx/${e.src}.wav`)} volume={e.vol} />
        </Sequence>
      ))}
    </>
  );
};

// ───────────────────────── Video ─────────────────────────
export const NovekaVideo: React.FC<Props> = ({ hasAudio, audioFile, planos3d }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const toma = TOMAS.find((x) => t >= x.ini && t < x.fin) ?? TOMAS[TOMAS.length - 1];
  const p = toma ? clamp01((t - toma.ini) / Math.max(0.1, toma.fin - toma.ini)) : 0;
  const m = toma?.mov;
  const cam = m ? `translate(${lerp(m.x0, m.x1, p)}px, ${lerp(m.y0, m.y1, p)}px) scale(${lerp(m.s0, m.s1, p)}) rotate(${lerp(m.r0, m.r1, p)}deg)` : "none";
  const primerProblema = ESCENAS.findIndex((e) => e.estilo === "problema");
  const escenaActual = toma?.escena ?? 0;
  const capa = (i: number) => {
    const e = ESCENAS[i];
    if (!e) return null;
    switch (e.estilo) {
      case "hook": return <CapaHook i={i} plano={planos3d?.gancho} />;
      case "problema": return <CapaProblema i={i} ejemplo={i === primerProblema} />;
      case "giro": return <CapaGiro i={i} plano={planos3d?.giro} />;
      case "prueba": return <CapaPrueba i={i} />;
      case "flujo": return <CapaFlujo i={i} />;
      case "cierre": return <CapaCierre i={i} plano={planos3d?.gancho} />;
    }
  };
  // Las capas de la escena anterior y la siguiente se montan pero solo se ve la actual (sin fundidos que dejen ver dos escenas).
  return (
    <AbsoluteFill style={{ background: T.bg0, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: "50% 55%" }}>
        <Fondo luz={escenaActual >= 0 && ESCENAS[escenaActual]?.estilo === "giro" && t - sceneStart(escenaActual) > 0.8 ? ESTILO.luz2 : ESTILO.luz1} acento={ESTILO.luz2} />
        {ESCENAS.map((_, i) => (
          <Sequence key={i} from={fr(sceneStart(i))} durationInFrames={Math.max(1, fr(sceneEnd(i)) - fr(sceneStart(i)))} layout="none">
            <AbsoluteFill>
              <Sequence from={-fr(sceneStart(i))} layout="none">{capa(i)}</Sequence>
            </AbsoluteFill>
          </Sequence>
        ))}
      </AbsoluteFill>
      <Acabado />
      <CameraMotionBlur samples={3} shutterAngle={150}>
        <Titulos />
      </CameraMotionBlur>
      {hasAudio ? <Audio src={staticFile(audioFile)} /> : null}
      <Sonido />
    </AbsoluteFill>
  );
};

const calc: CalculateMetadataFunction<Props> = () => ({ durationInFrames: Math.ceil(TOTAL * FPS) });

const Root: React.FC = () => (
  <Composition
    id="NovekaVideo"
    component={NovekaVideo}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={Math.ceil(TOTAL * FPS)}
    defaultProps={{ hasAudio: false, audioFile: "audio.mp3", scenes: [], planos3d: {}, version: "respaldo" } as Props}
    calculateMetadata={calc}
  />
);
registerRoot(Root);
