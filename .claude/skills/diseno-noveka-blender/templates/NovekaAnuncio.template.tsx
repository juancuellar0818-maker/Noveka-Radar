/**
 * NovekaAnuncio — plantilla de ANUNCIO estilo motion graphics (skill diseno-noveka, formato F14).
 *
 * Reemplaza a la v2 para videos de publicidad/explicativos: nada de fila de "piezas" abajo ni pantallas
 * que solo cambian de texto. Cada escena es un golpe visual distinto, anclado a las palabras de la voz:
 *   golpe     tipografía cinética enorme (máscara que revela cada línea, subrayado que crece, número que cuenta)
 *   chat      celular en 3D con mensajes que entran y un acercamiento al mensaje clave (zoom al detalle)
 *   comparar  pantalla partida arriba/abajo: "sin" (rojo) contra "con" (azul), cada fila en su palabra
 *   flujo     diagrama de automatización: nodos que se encienden, línea que se dibuja y un paquete que viaja
 *   dato      contador grande + barras que crecen (siempre con etiqueta "ejemplo" si no hay fuente)
 *   cta       "Comenta PALABRA" + caja de comentario escribiéndose + "y te decimos cómo" + marca
 * Transiciones entre escenas (campo `transicion`): barrido (panel azul que cruza y tapa el corte), zoom o corte.
 *
 * Reglas del render (aprendidas el 2026-12-08 y 10): sin backdropFilter, filter blur ni 3D de CSS (perspective, rotateX/Y), nada grande con degradado
 * radial que escale, sin destellos de brillo (qa-video los marca como parpadeo). Todo lo que aparece hace
 * fundido de al menos 5 cuadros. Solo "react" y "remotion".
 *
 * Contrato con render/render_app.py (igual que la v2 y la de historia): registra "NovekaVideo" 1080x1920 a 30 fps,
 * props { hasAudio, audioFile, scenes } y `scenes` no manda: la duración sale de la voz (VOZ).
 * Qué cambia por video (entre ▼▼▼ y ▲▲▲): VOZ, KEYWORDS, BRAND, ESCENAS. Lo arma tools/armar.mjs con
 * "plantilla": "anuncio".
 */
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";

// ───────────────────────── Tipos ─────────────────────────

type Word = { w: string; start: number; end: number; scene: number };
type VozData = { durationSec: number; words: Word[] };
type SceneProp = { id?: string; durationSec?: number };
type NovekaVideoProps = { hasAudio: boolean; audioFile: string; scenes: SceneProp[] };
type At = string | number;

type Linea = { t: string; at: At; nth?: number; acento?: boolean; chico?: boolean };
type Msg = { de: "cliente" | "bot"; t: string; at: At; nth?: number; tachado?: boolean };
type Fila = { t: string; at: At; nth?: number };
type Nodo = { t: string; sub?: string; icono?: Icono; at: At; nth?: number };
type Icono = "chat" | "ia" | "agenda" | "crm" | "aviso" | "catalogo" | "pago" | "reloj";
type Scene = {
  kind: "golpe" | "chat" | "comparar" | "flujo" | "dato" | "cta";
  transicion?: "barrido" | "zoom" | "corte";
  // golpe
  lineas?: Linea[]; // también en "cta": frases que van antes de "Comenta" (para que el cierre no quede vacío)
  gigante?: string; // golpe: palabra o número enorme en contorno detrás del texto (profundidad)
  numero?: { desde: number; hasta: number; at: At; nth?: number; sufijo?: string; etiqueta?: string };
  // chat
  titulo?: string; // nombre del chat ("Ferretería (ejemplo)")
  mensajes?: Msg[];
  foco?: { msg: number; at: At; nth?: number; nota: string }; // acercamiento al mensaje n con una nota al lado
  // comparar
  sin?: { titulo: string; filas: Fila[] };
  con?: { titulo: string; filas: Fila[] };
  // flujo
  nodos?: Nodo[];
  // dato
  dato?: { valor: number; at: At; nth?: number; sufijo?: string; texto: string; barras?: number[]; ejemplo?: boolean };
};

// ───────────────────────── ▼ Datos del video ─────────────────────────

// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = { durationSec: 10, words: [] };

const KEYWORDS: string[] = [];

const BRAND = {
  ctaWord: "PALABRA",
  ctaSub: "y te decimos cómo",
  marca: "noveka",
  pie: "Datos de ejemplo",
};

const ESCENAS: Scene[] = [];
// ▲▲▲ Fin de lo que cambia por video ▲▲▲

// ───────────────────────── Constantes ─────────────────────────

const FPS = 30;
const W = 1080;
const H = 1920;
const T = { bg0: "#05070B", bg1: "#0B0F17", text: "#F8FAFC", muted: "#94A3B8", ice: "#60A5FA", electric: "#3B82F6", sapphire: "#1D4ED8", red: "#F87171", green: "#34D399", font: "Inter, 'Liberation Sans', Arial, sans-serif" };
const SAFE = { top: 230, bottom: 420, left: 70, right: 140 };
const CW = W - SAFE.left - SAFE.right; // ancho útil (870)
const APPLE = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);

// ───────────────────────── Tiempos desde la voz ─────────────────────────

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
const at = (word: At, nth = 0): number => {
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
// aparición: mínimo 5 cuadros (0,17 s) para que qa-video no lo tome como salto
const pop = (t: number, start: number, dur = 0.4) =>
  interpolate(t, [start, start + Math.max(0.17, dur)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ───────────────────────── Fondo (común a todas las escenas) ─────────────────────────
// Piso de rejilla en perspectiva que avanza despacio + dos brillos fijos. Da profundidad sin blur.
const Fondo: React.FC = () => {
  const t = useSec();
  const vpY = 860;
  const lines: React.ReactNode[] = [];
  for (let i = -9; i <= 9; i++) {
    const xb = W / 2 + i * 40;
    const xf = W / 2 + i * 300;
    lines.push(<line key={`v${i}`} x1={xb} y1={vpY} x2={xf} y2={H} stroke={T.sapphire} strokeOpacity="0.28" strokeWidth="2" />);
  }
  const off = (t * 0.35) % 1; // avance continuo
  for (let k = 0; k < 9; k++) {
    const f = (k + off) / 9;
    const y = vpY + (H - vpY) * f * f;
    lines.push(<line key={`h${k}`} x1={0} y1={y} x2={W} y2={y} stroke={T.sapphire} strokeOpacity={0.08 + 0.22 * f} strokeWidth="2" />);
  }
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.bg0} 0%, ${T.bg1} 55%, #071233 100%)` }}>
      <div style={{ position: "absolute", left: -260, top: 120, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(29,78,216,0.32) 0%, rgba(29,78,216,0) 65%)" }} />
      <div style={{ position: "absolute", right: -320, top: 900, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(59,130,246,0) 65%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.bg1} stopOpacity="1" /><stop offset="1" stopColor={T.bg1} stopOpacity="0" /></linearGradient>
        </defs>
        {lines}
        <rect x="0" y={vpY - 2} width={W} height="260" fill="url(#fadeTop)" />
      </svg>
    </AbsoluteFill>
  );
};

// ───────────────────────── Íconos (SVG propios, sin dependencias) ─────────────────────────
const Ico: React.FC<{ k: Icono; s?: number; c?: string }> = ({ k, s = 64, c = T.text }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={s} height={s} viewBox="0 0 64 64">
      {k === "chat" && <path d="M10 14 h44 v28 h-24 l-12 10 v-10 h-8 z" {...p} />}
      {k === "ia" && (<g {...p}><rect x="14" y="14" width="36" height="36" rx="8" /><path d="M24 4 v10 M40 4 v10 M24 50 v10 M40 50 v10 M4 24 h10 M4 40 h10 M50 24 h10 M50 40 h10" /><circle cx="32" cy="32" r="6" /></g>)}
      {k === "agenda" && (<g {...p}><rect x="8" y="12" width="48" height="44" rx="6" /><path d="M8 24 h48 M20 6 v12 M44 6 v12 M20 36 h6 M32 36 h6 M20 46 h6" /></g>)}
      {k === "crm" && (<g {...p}><rect x="8" y="10" width="14" height="44" rx="3" /><rect x="25" y="10" width="14" height="30" rx="3" /><rect x="42" y="10" width="14" height="38" rx="3" /></g>)}
      {k === "aviso" && <path d="M32 8 c-10 0 -16 8 -16 18 v12 l-6 8 h44 l-6 -8 v-12 c0 -10 -6 -18 -16 -18 z M26 52 q6 8 12 0" {...p} />}
      {k === "catalogo" && (<g {...p}><rect x="8" y="8" width="20" height="20" rx="4" /><rect x="36" y="8" width="20" height="20" rx="4" /><rect x="8" y="36" width="20" height="20" rx="4" /><rect x="36" y="36" width="20" height="20" rx="4" /></g>)}
      {k === "pago" && (<g {...p}><rect x="6" y="16" width="52" height="34" rx="6" /><path d="M6 26 h52 M14 40 h12" /></g>)}
      {k === "reloj" && (<g {...p}><circle cx="32" cy="32" r="24" /><path d="M32 18 v14 l10 8" /></g>)}
    </svg>
  );
};

// ───────────────────────── Escena: golpe (tipografía cinética) ─────────────────────────
const Golpe: React.FC<{ sc: Scene; i: number }> = ({ sc, i }) => {
  const t = useSec();
  const lineas = sc.lineas ?? [];
  const n = sc.numero;
  const nT = n ? at(n.at, n.nth ?? 0) : 0;
  const nP = n ? interpolate(t, [nT - 0.1, nT + 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE }) : 0;
  const valor = n ? Math.round(lerp(n.desde, n.hasta, nP)) : 0;
  const top = n ? 330 : 520;
  const s = sceneStart(i);
  const deriva = interpolate(t, [s, sceneEnd(i)], [40, -40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {sc.gigante ? (
        <div style={{ position: "absolute", left: -40, top: 980 + deriva, width: W + 80, textAlign: "center", fontFamily: T.font, fontSize: 380, fontWeight: 900, letterSpacing: -16, lineHeight: 1, color: "transparent", WebkitTextStroke: "3px rgba(96,165,250,0.28)", whiteSpace: "nowrap", opacity: i === 0 ? 1 : pop(t, s, 0.5) }}>
          {sc.gigante}
        </div>
      ) : null}
      {n ? (
        <div style={{ position: "absolute", left: SAFE.left, top: 760, width: CW, opacity: pop(t, nT - 0.1, 0.3) }}>
          <div style={{ fontFamily: T.font, fontSize: 300, fontWeight: 900, letterSpacing: -14, lineHeight: 0.9, color: T.text, fontVariantNumeric: "tabular-nums" }}>
            {valor}
            <span style={{ fontSize: 120, color: T.ice, letterSpacing: -4 }}>{n.sufijo ?? ""}</span>
          </div>
          {n.etiqueta ? <div style={{ marginTop: 10, fontFamily: T.font, fontSize: 40, fontWeight: 700, color: T.muted }}>{n.etiqueta}</div> : null}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: SAFE.left, top, width: CW, display: "flex", flexDirection: "column", gap: 6 }}>
        {lineas.map((l, k) => {
          // en el gancho (escena 0) toda línea que empieza en los primeros 0,3 s ya está en el cuadro 0
          const s0 = i === 0 && at(l.at, l.nth ?? 0) <= 0.3 ? -1 : at(l.at, l.nth ?? 0) - 0.08;
          const p = pop(t, s0, 0.45);
          const sub = interpolate(t, [s0 + 0.2, s0 + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
          const fs = l.chico ? 64 : 116;
          // barrido de luz que cruza la línea de acento una vez
          const sweep = interpolate(t, [s0 + 0.3, s0 + 1.3], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={k} style={{ overflow: "hidden", paddingBottom: 14 }}>
              <div style={{ translate: `0 ${interpolate(p, [0, 1], [fs * 1.1, 0])}px`, opacity: interpolate(p, [0, 0.4, 1], [0, 1, 1]) }}>
                <span
                  style={{
                    fontFamily: T.font, fontSize: fs, fontWeight: 900, letterSpacing: l.chico ? -1 : -5, lineHeight: 1.02,
                    ...(l.acento
                      ? { backgroundImage: `linear-gradient(100deg, ${T.ice} 0%, ${T.electric} ${sweep - 20}%, #DBEAFE ${sweep}%, ${T.electric} ${sweep + 20}%, ${T.ice} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
                      : { color: l.chico ? T.muted : T.text }),
                  }}
                >
                  {l.t}
                </span>
                {l.acento ? <div style={{ height: 12, width: `${Math.round(sub * 62)}%`, marginTop: 8, borderRadius: 6, background: `linear-gradient(90deg, ${T.sapphire}, ${T.ice})` }} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── Escena: chat en 3D con zoom al detalle ─────────────────────────
const Chat: React.FC<{ sc: Scene; i: number }> = ({ sc, i }) => {
  const t = useSec();
  const s = sceneStart(i);
  const e = sceneEnd(i);
  const ms = sc.mensajes ?? [];
  const entra = i === 0 ? 1 : pop(t, s, 0.5);
  const f = sc.foco;
  const fT = f ? at(f.at, f.nth ?? 0) : e + 10;
  const z = interpolate(t, [fT - 0.2, fT + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: INOUT });
  // "3D" falso con transformaciones 2D: rotateY/perspective de CSS titilan en el render (qa-video, 2026-12-10)
  const rot = lerp(-5, -1.5, z) + Math.sin(t * 0.8) * 0.4;
  const skew = lerp(4, 1, z);
  const msgY = 230 + (f ? f.msg : 0) * 150; // altura aproximada del mensaje dentro del celular
  const scale = lerp(1, 1.22, z);
  const ty = lerp(0, (520 - msgY) * 0.5, z);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 190, top: 290 + interpolate(entra, [0, 1], [80, 0]), width: 600, height: 900, opacity: entra, transform: `translateY(${ty}px) scale(${scale}) rotate(${rot}deg) skewY(${skew}deg)`, transformOrigin: `50% ${msgY}px` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 78, background: "#0B0D12", border: "3px solid #2A3345", boxShadow: "0 0 0 10px #111827, 30px 40px 0 rgba(0,0,0,0.45)" }} />
        <div style={{ position: "absolute", left: 18, top: 18, right: 18, bottom: 18, borderRadius: 62, overflow: "hidden", background: "#0B141A", fontFamily: T.font }}>
          <div style={{ background: "#1F2C34", padding: "52px 28px 22px", display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 66, height: 66, borderRadius: "50%", background: `linear-gradient(135deg, ${T.sapphire}, ${T.ice})` }} />
            <div>
              <div style={{ color: "#E9EDEF", fontSize: 32, fontWeight: 800 }}>{sc.titulo ?? "Tu negocio (ejemplo)"}</div>
              <div style={{ color: "#25D366", fontSize: 24 }}>en línea</div>
            </div>
          </div>
          <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
            {ms.map((m, k) => {
              const p = pop(t, at(m.at, m.nth ?? 0) - 0.1, 0.35);
              const bot = m.de === "bot";
              const enFoco = f && f.msg === k ? z : 0;
              return (
                <div key={k} style={{ alignSelf: bot ? "flex-end" : "flex-start", maxWidth: "84%", opacity: p, translate: `0 ${interpolate(p, [0, 1], [24, 0])}px`, position: "relative" }}>
                  <div style={{ background: bot ? "#005C4B" : "#202C33", color: "#E9EDEF", borderRadius: 22, padding: "18px 22px", fontSize: 36, lineHeight: 1.25, outline: enFoco > 0 ? `${Math.round(4 * enFoco)}px solid ${T.ice}` : "none", outlineOffset: 6 }}>
                    <span style={{ textDecoration: m.tachado ? "line-through" : "none", textDecorationColor: T.red, textDecorationThickness: 4 }}>{m.t}</span>
                    {bot ? <span style={{ color: "#53BDEB", fontSize: 20, marginLeft: 10 }}>✓✓</span> : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {f ? (
        <div style={{ position: "absolute", left: SAFE.left, top: 1225, width: CW, opacity: pop(t, fT + 0.2, 0.4), translate: `0 ${interpolate(pop(t, fT + 0.2, 0.4), [0, 1], [20, 0])}px`, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 16, height: 70, borderRadius: 8, background: T.ice }} />
          <div style={{ fontFamily: T.font, fontSize: 50, fontWeight: 900, color: T.text, letterSpacing: -1 }}>{f.nota}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────────────── Escena: comparar (sin / con) ─────────────────────────
const Comparar: React.FC<{ sc: Scene; i: number }> = ({ sc, i }) => {
  const t = useSec();
  const s = sceneStart(i);
  const bloque = (lado: "sin" | "con", d: { titulo: string; filas: Fila[] } | undefined, top: number) => {
    if (!d) return null;
    const color = lado === "sin" ? T.red : T.ice;
    const t0 = d.filas.length ? at(d.filas[0].at, d.filas[0].nth ?? 0) - 0.3 : s;
    const o = pop(t, Math.min(t0, lado === "sin" ? s : t0), 0.4);
    return (
      <div style={{ position: "absolute", left: SAFE.left, top, width: CW, height: 500, opacity: o, borderRadius: 40, border: `2px solid ${lado === "sin" ? "rgba(248,113,113,0.45)" : "rgba(96,165,250,0.55)"}`, background: lado === "sin" ? "rgba(60,16,22,0.55)" : "rgba(14,30,72,0.7)", padding: "34px 40px", fontFamily: T.font }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: color, color: T.bg0, fontSize: 40, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{lado === "sin" ? "×" : "✓"}</div>
          <div style={{ fontSize: 52, fontWeight: 900, color, letterSpacing: -1 }}>{d.titulo}</div>
        </div>
        <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 18 }}>
          {d.filas.map((fl, k) => {
            const p = pop(t, at(fl.at, fl.nth ?? 0) - 0.1, 0.35);
            return (
              <div key={k} style={{ opacity: p, translate: `${interpolate(p, [0, 1], [-30, 0])}px 0`, fontSize: 44, fontWeight: 700, color: T.text, display: "flex", gap: 16, alignItems: "baseline" }}>
                <span style={{ color, fontWeight: 900 }}>—</span>
                <span>{fl.t}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  // la línea que separa crece de izquierda a derecha cuando entra el bloque "con"
  const conT = sc.con?.filas.length ? at(sc.con.filas[0].at, sc.con.filas[0].nth ?? 0) - 0.3 : s;
  const linea = interpolate(t, [conT, conT + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  return (
    <AbsoluteFill>
      {bloque("sin", sc.sin, 270)}
      <div style={{ position: "absolute", left: SAFE.left, top: 800, height: 6, width: CW * linea, borderRadius: 3, background: `linear-gradient(90deg, ${T.red}, ${T.ice})` }} />
      {bloque("con", sc.con, 840)}
    </AbsoluteFill>
  );
};

// ───────────────────────── Escena: flujo de automatización ─────────────────────────
const Flujo: React.FC<{ sc: Scene; i: number }> = ({ sc, i }) => {
  const t = useSec();
  const e = sceneEnd(i);
  const nodos = sc.nodos ?? [];
  const n = Math.max(1, nodos.length);
  const gap = Math.min(250, 1050 / n);
  const y0 = 290;
  const tiempos = nodos.map((nd) => at(nd.at, nd.nth ?? 0));
  const cx = 230; // eje de la línea
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {nodos.map((_, k) => {
          if (k === 0) return null;
          const ya = y0 + (k - 1) * gap + 70;
          const yb = y0 + k * gap + 10;
          const p = interpolate(t, [tiempos[k] - 0.5, tiempos[k] - 0.05], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: INOUT });
          const largo = yb - ya;
          return (
            <g key={k}>
              <line x1={cx} y1={ya} x2={cx} y2={yb} stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
              <line x1={cx} y1={ya} x2={cx} y2={yb} stroke={T.ice} strokeWidth="8" strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - p)} />
              {p > 0 && p < 1 ? <circle cx={cx} cy={ya + largo * p} r="13" fill="#DBEAFE" /> : null}
            </g>
          );
        })}
        {/* paquete de datos que recorre todo el flujo al final */}
        {(() => {
          const t0 = tiempos.length ? tiempos[tiempos.length - 1] + 0.4 : e;
          const p = interpolate(t, [t0, Math.min(e - 0.1, t0 + 1.6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: INOUT });
          if (p <= 0 || p >= 1) return null;
          const y = y0 + 40 + (n - 1) * gap * p;
          return <circle cx={cx} cy={y} r="16" fill={T.ice} />;
        })()}
      </svg>
      {nodos.map((nd, k) => {
        const p = pop(t, tiempos[k] - 0.1, 0.4);
        const activo = t >= tiempos[k];
        return (
          <div key={k} style={{ position: "absolute", left: cx - 70, top: y0 + k * gap - 20, display: "flex", alignItems: "center", gap: 30, opacity: p, translate: `${interpolate(p, [0, 1], [40, 0])}px 0`, fontFamily: T.font }}>
            <div style={{ width: 140, height: 140, borderRadius: 38, background: activo ? `linear-gradient(135deg, ${T.sapphire}, ${T.electric})` : "#0E1422", border: `2px solid ${activo ? T.ice : "#1F2937"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ico k={nd.icono ?? "chat"} s={74} />
            </div>
            <div style={{ width: 560 }}>
              <div style={{ fontSize: 54, fontWeight: 900, color: T.text, letterSpacing: -1, lineHeight: 1.05 }}>{nd.t}</div>
              {nd.sub ? <div style={{ fontSize: 34, fontWeight: 600, color: T.muted, marginTop: 6 }}>{nd.sub}</div> : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── Escena: dato (contador + barras) ─────────────────────────
const Dato: React.FC<{ sc: Scene; i: number }> = ({ sc }) => {
  const t = useSec();
  const d = sc.dato;
  if (!d) return null;
  const t0 = at(d.at, d.nth ?? 0);
  const p = interpolate(t, [t0 - 0.1, t0 + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  const barras = d.barras ?? [];
  const max = Math.max(1, ...barras);
  return (
    <AbsoluteFill style={{ fontFamily: T.font }}>
      <div style={{ position: "absolute", left: SAFE.left, top: 300, width: CW, opacity: pop(t, t0 - 0.2, 0.3) }}>
        <div style={{ fontSize: 280, fontWeight: 900, letterSpacing: -12, color: T.text, lineHeight: 0.9, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(d.valor * p)}
          <span style={{ fontSize: 120, color: T.ice }}>{d.sufijo ?? ""}</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 52, fontWeight: 800, color: T.text, lineHeight: 1.15, width: 800 }}>{d.texto}</div>
        {d.ejemplo !== false ? <div style={{ marginTop: 14, display: "inline-block", padding: "6px 18px", borderRadius: 999, border: "1px solid rgba(148,163,184,0.5)", color: T.muted, fontSize: 26, fontWeight: 700 }}>Ejemplo</div> : null}
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: 900, width: CW, height: 360, display: "flex", alignItems: "flex-end", gap: 22 }}>
        {barras.map((b, k) => {
          const pb = interpolate(t, [t0 + 0.1 * k, t0 + 0.1 * k + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
          const last = k === barras.length - 1;
          return <div key={k} style={{ flex: 1, height: `${(b / max) * 100 * pb}%`, borderRadius: 18, background: last ? `linear-gradient(180deg, ${T.ice}, ${T.sapphire})` : "#1E293B" }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── CTA ─────────────────────────
const Cta: React.FC<{ i: number }> = ({ i }) => {
  const t = useSec();
  const s0 = sceneStart(i);
  const pre = ESCENAS[i]?.lineas ?? [];
  const kT = at("comenta");
  const a = pop(t, pre.length ? Math.max(s0, kT - 0.1) : s0 + 0.05, 0.45); // sin frases previas, el bloque entra al empezar
  const typedStart = at(BRAND.ctaWord);
  const typed = Math.max(0, Math.min(BRAND.ctaWord.length, Math.floor((t - typedStart) * 9)));
  const sub = pop(t, typedStart + 0.5, 0.4);
  const marca = pop(t, typedStart + 0.9, 0.5);
  return (
    <AbsoluteFill style={{ fontFamily: T.font }}>
      {pre.length ? (
        <div style={{ position: "absolute", left: SAFE.left, top: 290, width: CW }}>
          {pre.map((l, k) => {
            const p = pop(t, Math.max(s0, at(l.at, l.nth ?? 0) - 0.08), 0.4);
            return (
              <div key={k} style={{ overflow: "hidden", paddingBottom: 8 }}>
                <div style={{ translate: `0 ${interpolate(p, [0, 1], [90, 0])}px`, opacity: p, fontSize: l.chico ? 54 : 76, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, color: l.acento ? T.ice : l.chico ? T.muted : T.text }}>{l.t}</div>
              </div>
            );
          })}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: SAFE.left, top: pre.length ? 640 : 520, width: CW }}>
        <div style={{ overflow: "hidden", paddingBottom: 10 }}>
          <div style={{ translate: `0 ${interpolate(a, [0, 1], [130, 0])}px`, opacity: a, fontSize: 112, fontWeight: 900, letterSpacing: -5, color: T.text, lineHeight: 1 }}>Comenta</div>
        </div>
        <div style={{ overflow: "hidden", paddingBottom: 10 }}>
          <div style={{ translate: `0 ${interpolate(a, [0, 1], [130, 0])}px`, opacity: a, fontSize: 150, fontWeight: 900, letterSpacing: -6, color: T.ice, lineHeight: 1 }}>{BRAND.ctaWord}</div>
        </div>
        <div style={{ marginTop: 40, width: CW, borderRadius: 999, border: "2px solid rgba(96,165,250,0.6)", background: "#0E1422", padding: "26px 34px", display: "flex", alignItems: "center", gap: 20, opacity: a }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg, ${T.sapphire}, ${T.ice})` }} />
          <div style={{ flex: 1, fontSize: 46, fontWeight: 700, color: typed > 0 ? T.text : T.muted }}>
            {typed > 0 ? BRAND.ctaWord.slice(0, typed) : "Añade un comentario…"}
            {typed > 0 && typed < BRAND.ctaWord.length ? <span style={{ color: T.ice }}>|</span> : null}
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: typed >= BRAND.ctaWord.length ? T.ice : "#334155" }}>Publicar</div>
        </div>
        <div style={{ marginTop: 36, opacity: sub, translate: `0 ${interpolate(sub, [0, 1], [20, 0])}px`, fontSize: 60, fontWeight: 800, color: T.text }}>{BRAND.ctaSub}</div>
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: 1380, opacity: marca, fontSize: 54, fontWeight: 900, letterSpacing: -1, color: T.text }}>
        {BRAND.marca}
        <span style={{ color: T.ice }}>.</span>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── Subtítulos (solo en escenas con imagen, no en golpe ni cta) ─────────────────────────
type Chunk = { words: Word[]; start: number; end: number };
const ENLACE = new Set(["y", "e", "o", "u", "ni", "que", "de", "del", "al", "a", "en", "con", "por", "para", "sin", "la", "el", "los", "las", "lo", "un", "una", "unos", "unas", "su", "sus", "mi", "mis", "tu", "tus", "se", "le", "les", "me", "te", "nos", "pero", "como", "cada", "muy", "mas", "ya", "no", "si", "es", "son", "esta", "este", "esa", "ese"]);
const buildChunks = (): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const letters = (ws: Word[]) => ws.reduce((a, w) => a + w.w.length, 0) + ws.length - 1;
  VOZ.words.forEach((w, i) => {
    cur.push(w);
    const next = VOZ.words[i + 1];
    const punct = /[,.:;?!]$/.test(w.w);
    const sceneBreak = !next || next.scene !== w.scene;
    const enlace = !punct && ENLACE.has(norm(w.w));
    const cabe = next ? cur.length < 4 && letters([...cur, next]) <= 20 : false;
    if (!sceneBreak && enlace && cabe) return;
    const long = letters(cur) >= 12 || cur.length >= 3;
    if (sceneBreak || punct || long || cur.length >= 2) {
      out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
  });
  return out;
};
const CHUNKS = buildChunks();

const Subtitles: React.FC = () => {
  const t = useSec();
  const k = currentScene(t);
  const kind = ESCENAS[k]?.kind;
  if (kind === "golpe" || kind === "cta" || kind === "dato") return null; // ahí el texto grande ya es el mensaje
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) if (t >= CHUNKS[i].start - 0.04) idx = i;
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const next = CHUNKS[idx + 1];
  if (t > c.end + 0.6 && (!next || t < next.start - 0.04)) return null;
  const pop1 = interpolate(t, [c.start - 0.04, c.start + 0.1], [0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
  // en chat con nota de foco, el subtítulo se esconde cuando aparece la nota (no compiten)
  const f = ESCENAS[k]?.foco;
  if (kind === "chat" && f && t >= at(f.at, f.nth ?? 0) + 0.2) return null;
  const top = kind === "chat" ? 1220 : kind === "flujo" ? 1330 : 1360;
  return (
    <div style={{ position: "absolute", top, left: SAFE.left, width: CW, textAlign: "center", fontFamily: T.font, scale: `${pop1}` }}>
      <div style={{ fontSize: 92, lineHeight: 1.05, fontWeight: 900, letterSpacing: -2, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
        {c.words.map((w, i) => {
          const key = KEYWORDS.includes(norm(w.w));
          return (
            <span key={i} style={{ color: key ? T.ice : T.text, WebkitTextStroke: "12px #05070B", paintOrder: "stroke fill" }}>
              {w.w.replace(/[,.:;]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ───────────────────────── Transiciones y composición ─────────────────────────
const SceneWrap: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const t = useSec();
  const s = sceneStart(i);
  const e = sceneEnd(i);
  if (t < s - 0.01 || t >= e) return null;
  const tr = i === 0 ? "corte" : ESCENAS[i]?.transicion ?? "barrido";
  if (tr === "zoom") {
    const p = interpolate(t, [s, s + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
    return <AbsoluteFill style={{ opacity: p, scale: `${lerp(1.06, 1, p)}` }}>{children}</AbsoluteFill>;
  }
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

// Panel azul que cruza la pantalla y tapa el corte (dura 9 cuadros, dentro de la ventana de corte de qa-video)
const Barridos: React.FC = () => {
  const t = useSec();
  for (let i = 1; i < nScenes; i++) {
    if ((ESCENAS[i]?.transicion ?? "barrido") !== "barrido") continue;
    const s = sceneStart(i);
    if (t >= s - 0.12 && t <= s + 0.2) {
      const p = interpolate(t, [s - 0.12, s + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: INOUT });
      const x = lerp(W, -W * 1.2, p);
      return (
        <div style={{ position: "absolute", top: -100, left: x, width: W * 1.2, height: H + 200, rotate: "-8deg", background: `linear-gradient(90deg, ${T.sapphire}, ${T.electric} 60%, ${T.ice})` }} />
      );
    }
  }
  return null;
};

export const NovekaVideo: React.FC<NovekaVideoProps> = ({ hasAudio, audioFile }) => {
  const t = useSec();
  const k = currentScene(t);
  return (
    <AbsoluteFill style={{ backgroundColor: T.bg0, fontFamily: T.font }}>
      <Fondo />
      {ESCENAS.map((sc, i) => (
        <SceneWrap key={i} i={i}>
          {sc.kind === "golpe" ? <Golpe sc={sc} i={i} />
            : sc.kind === "chat" ? <Chat sc={sc} i={i} />
            : sc.kind === "comparar" ? <Comparar sc={sc} i={i} />
            : sc.kind === "flujo" ? <Flujo sc={sc} i={i} />
            : sc.kind === "dato" ? <Dato sc={sc} i={i} />
            : <Cta i={i} />}
        </SceneWrap>
      ))}
      <Subtitles />
      {ESCENAS[k]?.kind !== "cta" && BRAND.pie ? (
        <div style={{ position: "absolute", left: SAFE.left, top: H - SAFE.bottom - 10, color: "rgba(148,163,184,0.9)", fontSize: 24, fontWeight: 700, fontFamily: T.font }}>{BRAND.pie}</div>
      ) : null}
      <Barridos />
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
