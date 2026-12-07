/**
 * NovekaVideo.tsx — plantilla base del agente Diseñador (skill diseno-noveka).
 *
 * Contrato con render/render_app.py:
 * - Este archivo se guarda tal cual en video_code.code y se escribe como src/NovekaVideo.tsx.
 * - Debe registrar la composición "NovekaVideo" (1080x1920, 30 fps) con registerRoot.
 * - Recibe props { hasAudio, audioFile, scenes } donde cada escena trae:
 *   scene_number, from_frame, duration_frames, voiceover_script, on_screen_headline, highlight_keyword.
 * - Lo visual de cada escena NO llega por props: se define aquí en SCENE_VISUALS.
 * - Solo usa "react" y "remotion" (las únicas dependencias del proyecto de render).
 *
 * Qué cambia el Diseñador por video: STYLE_CODE, SCENE_VISUALS y DEFAULT_PROPS.
 * El resto (tema, safe zones, componentes) se deja igual.
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Sequence,
  interpolate,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CalculateMetadataFunction } from "remotion";

// ───────────────────────── Contrato de props ─────────────────────────

type SceneProp = {
  scene_number: number;
  from_frame: number;
  duration_frames: number;
  voiceover_script: string;
  on_screen_headline: string;
  highlight_keyword: string;
};

type NovekaVideoProps = {
  hasAudio: boolean;
  audioFile: string;
  scenes: SceneProp[];
};

// ───────────────────────── Tema Noveka Liquid Glass ─────────────────────────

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
  glass: "rgba(11, 15, 23, 0.72)",
  glassStrong: "rgba(13, 18, 29, 0.88)",
  border: "rgba(255, 255, 255, 0.08)",
  borderActive: "rgba(59, 130, 246, 0.45)",
  font: "Inter, 'Liberation Sans', Arial, sans-serif",
  mono: "'JetBrains Mono', 'Liberation Mono', monospace",
};

// Safe zones 9:16 (TikTok / Reels / Shorts). Nada importante fuera de esta caja.
const SAFE = { top: 250, bottom: 420, left: 60, right: 140 };
const SAFE_W = W - SAFE.left - SAFE.right; // 880
const STAGE_TOP = 560; // donde empieza la zona del visual, debajo del titular
const STAGE_BOTTOM = H - SAFE.bottom - 170; // deja espacio para subtítulos

const APPLE = Easing.bezier(0.16, 1, 0.3, 1);

// ───────────────────────── Estilo del video (F1–F6) ─────────────────────────

type StyleCode = "F1" | "F2" | "F3" | "F4" | "F5" | "F6";

type StyleConfig = {
  accent: string;
  background: "glow" | "grid" | "lines";
  captions: "word" | "pill" | "none";
  headlineSize: number;
  headlineUpper: boolean;
};

const STYLES: Record<StyleCode, StyleConfig> = {
  F1: { accent: T.ice, background: "glow", captions: "pill", headlineSize: 76, headlineUpper: false },
  F2: { accent: T.ice, background: "grid", captions: "word", headlineSize: 72, headlineUpper: false },
  F3: { accent: T.electric, background: "lines", captions: "none", headlineSize: 64, headlineUpper: true },
  F4: { accent: T.ice, background: "glow", captions: "word", headlineSize: 84, headlineUpper: true },
  F5: { accent: T.ice, background: "grid", captions: "pill", headlineSize: 72, headlineUpper: false },
  F6: { accent: T.ice, background: "grid", captions: "pill", headlineSize: 72, headlineUpper: false },
};

// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const STYLE_CODE: StyleCode = "F6";

type ChatMessage = { from: "cliente" | "negocio"; text: string; at: number; photo?: boolean };

type SceneVisual =
  | { kind: "chat"; title: string; messages: ChatMessage[]; waiting?: boolean }
  | { kind: "checklist"; title: string; items: string[]; checked: number }
  | { kind: "card"; title: string; rows: { label: string; value: string; strike?: boolean }[]; footer?: string }
  | { kind: "split"; left: { label: string; lines: string[] }; right: { label: string; lines: string[] } }
  | { kind: "kanban"; columns: string[]; cards: { title: string; col: number; toCol?: number; at?: number }[]; note?: string }
  | { kind: "journey"; steps: string[]; active: number; center: string }
  | { kind: "statement"; big: string; sub?: string; tag?: string }
  | { kind: "cta"; keyword: string; resource: string };

// Escena -> visual. `at` va en frames relativos al inicio de la escena.
const SCENE_VISUALS: Record<number, SceneVisual> = {
  "1": {
    "kind": "kanban",
    "columns": [
      "Nuevo",
      "Cotizó",
      "Compró"
    ],
    "cards": [
      {
        "title": "Pregunta por el sofá",
        "col": 0
      },
      {
        "title": "Pide cotización",
        "col": 0
      },
      {
        "title": "Quiere agendar",
        "col": 0
      }
    ],
    "note": "Datos de ejemplo"
  },
  "2": {
    "kind": "statement",
    "big": "¿Quién era?",
    "sub": "Muchos chats, ningún orden",
    "tag": "Ejemplo"
  },
  "3": {
    "kind": "kanban",
    "columns": [
      "Nuevo",
      "Cotizó",
      "Compró"
    ],
    "cards": [
      {
        "title": "Pregunta por el sofá",
        "col": 0,
        "toCol": 1,
        "at": 60
      },
      {
        "title": "Pide cotización",
        "col": 0,
        "toCol": 1,
        "at": 110
      },
      {
        "title": "Quiere agendar",
        "col": 0
      }
    ],
    "note": "Datos de ejemplo"
  },
  "4": {
    "kind": "kanban",
    "columns": [
      "Nuevo",
      "Cotizó",
      "Compró"
    ],
    "cards": [
      {
        "title": "Pregunta por el sofá",
        "col": 1,
        "toCol": 2,
        "at": 70
      },
      {
        "title": "Pide cotización",
        "col": 1
      },
      {
        "title": "Quiere agendar",
        "col": 0
      }
    ],
    "note": "Datos de ejemplo"
  },
  "5": {
    "kind": "kanban",
    "columns": [
      "Nuevo",
      "Cotizó",
      "Compró"
    ],
    "cards": [
      {
        "title": "Quiere agendar",
        "col": 0,
        "toCol": 1,
        "at": 50
      },
      {
        "title": "Pide cotización",
        "col": 1
      },
      {
        "title": "Pregunta por el sofá",
        "col": 2
      }
    ],
    "note": "Datos de ejemplo"
  },
  "6": {
    "kind": "cta",
    "keyword": "PIEZA",
    "resource": "Checklist: 6 piezas de un WhatsApp que vende"
  }
};
// ▲▲▲ Fin de lo que cambia por video ▲▲▲

const STYLE = STYLES[STYLE_CODE];

// ───────────────────────── Utilidades de animación ─────────────────────────

const useEnter = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 120, mass: 0.8 } });
};

const fadeOut = (frame: number, duration: number, len = 8) =>
  interpolate(frame, [duration - len, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// ───────────────────────── Fondo ─────────────────────────

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 40;
  const grid =
    STYLE.background === "grid"
      ? {
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }
      : {};
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.bg0} 0%, ${T.bg1} 100%)` }}>
      <AbsoluteFill style={grid} />
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          left: -300 + drift,
          top: 200,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(29,78,216,0.28) 0%, rgba(29,78,216,0) 65%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          right: -260 - drift,
          top: 900,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, rgba(59,130,246,0) 65%)",
        }}
      />
      {STYLE.background === "lines" ? (
        <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(96,165,250,0.18) 1.5px, transparent 1.5px)", backgroundSize: "48px 48px" }} />
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────────────── Piezas de vidrio ─────────────────────────

const Glass: React.FC<{ style?: React.CSSProperties; active?: boolean; children: React.ReactNode }> = ({ style, active, children }) => (
  <div
    style={{
      background: T.glass,
      border: `1px solid ${active ? T.borderActive : T.border}`,
      borderRadius: 36,
      boxShadow: `inset 0 1px 0 0 rgba(255,255,255,0.09), 0 30px 80px -30px rgba(0,0,0,0.8)${active ? ", 0 0 40px -10px rgba(59,130,246,0.55)" : ""}`,
      backdropFilter: "blur(20px)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = T.muted }) => (
  <div
    style={{
      display: "inline-block",
      padding: "10px 22px",
      borderRadius: 999,
      border: `1px solid ${T.border}`,
      background: "rgba(255,255,255,0.04)",
      color,
      fontSize: 28,
      letterSpacing: 4,
      textTransform: "uppercase",
      fontWeight: 600,
    }}
  >
    {children}
  </div>
);

// ───────────────────────── Titular y subtítulos ─────────────────────────

const Headline: React.FC<{ text: string; keyword: string }> = ({ text, keyword }) => {
  const e = useEnter(0);
  const idx = keyword ? text.toLowerCase().indexOf(keyword.toLowerCase()) : -1;
  const before = idx >= 0 ? text.slice(0, idx) : text;
  const match = idx >= 0 ? text.slice(idx, idx + keyword.length) : "";
  const after = idx >= 0 ? text.slice(idx + keyword.length) : "";
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top,
        left: SAFE.left,
        width: SAFE_W,
        fontSize: STYLE.headlineSize,
        lineHeight: 1.08,
        fontWeight: 800,
        letterSpacing: -1.5,
        color: T.text,
        textTransform: STYLE.headlineUpper ? "uppercase" : "none",
        // Visible desde el frame 0: solo se mueve, no aparece desde negro.
        opacity: interpolate(e, [0, 1], [0.85, 1]),
        transform: `translateY(${interpolate(e, [0, 1], [18, 0])}px)`,
      }}
    >
      {before}
      <span style={{ color: STYLE.accent }}>{match}</span>
      {after}
    </div>
  );
};

const Captions: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const frame = useCurrentFrame();
  if (STYLE.captions === "none") return null;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const perWord = duration / words.length;
  const current = Math.min(words.length - 1, Math.floor(frame / perWord));
  const chunkSize = 4;
  const chunkStart = Math.floor(current / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);
  const base: React.CSSProperties = {
    position: "absolute",
    left: SAFE.left,
    width: SAFE_W,
    top: H - SAFE.bottom - 140,
    display: "flex",
    justifyContent: "center",
  };
  if (STYLE.captions === "pill") {
    return (
      <div style={base}>
        <div style={{ background: T.text, color: T.bg0, padding: "14px 26px", borderRadius: 16, fontSize: 40, fontWeight: 700 }}>
          {chunk.map((w, i) => (
            <span key={`${chunkStart}-${i}`} style={{ color: chunkStart + i === current ? T.sapphire : T.bg0 }}>
              {w}{" "}
            </span>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...base, flexWrap: "wrap" }}>
      {chunk.map((w, i) => {
        const active = chunkStart + i === current;
        return (
          <span
            key={`${chunkStart}-${i}`}
            style={{
              display: "inline-block",
              margin: "0 10px",
              fontSize: 52,
              fontWeight: 800,
              color: active ? STYLE.accent : T.text,
              transform: active ? "scale(1.08)" : "scale(1)",
              textShadow: "0 4px 24px rgba(0,0,0,0.8)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ───────────────────────── Visuales por tipo ─────────────────────────

const Phone: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <Glass style={{ width: 600, height: 760, padding: 0, overflow: "hidden", borderRadius: 56, background: T.glassStrong }}>
    <div style={{ height: 110, display: "flex", alignItems: "center", gap: 20, padding: "0 32px", borderBottom: `1px solid ${T.border}` }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg, ${T.sapphire}, ${T.ice})` }} />
      <div>
        <div style={{ color: T.text, fontSize: 32, fontWeight: 700 }}>{title}</div>
        <div style={{ color: T.muted, fontSize: 24 }}>WhatsApp</div>
      </div>
    </div>
    <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>{children}</div>
  </Glass>
);

const Bubble: React.FC<{ m: ChatMessage }> = ({ m }) => {
  const e = useEnter(m.at);
  const mine = m.from === "negocio";
  if (e <= 0.001) return null;
  return (
    <div
      style={{
        alignSelf: mine ? "flex-end" : "flex-start",
        maxWidth: 430,
        background: mine ? "rgba(29,78,216,0.85)" : "rgba(255,255,255,0.07)",
        border: `1px solid ${T.border}`,
        color: T.text,
        fontSize: 30,
        padding: m.photo ? 12 : "18px 24px",
        borderRadius: 26,
        opacity: e,
        transform: `translateY(${interpolate(e, [0, 1], [24, 0])}px) scale(${interpolate(e, [0, 1], [0.94, 1])})`,
      }}
    >
      {m.photo ? (
        <div
          style={{
            width: 300,
            height: 220,
            borderRadius: 18,
            background: "repeating-linear-gradient(45deg, rgba(148,163,184,0.25) 0 14px, rgba(148,163,184,0.12) 14px 28px)",
            display: "flex",
            alignItems: "flex-end",
            padding: 14,
            color: T.muted,
            fontSize: 22,
          }}
        >
          {m.text}
        </div>
      ) : (
        m.text
      )}
    </div>
  );
};

const ChatVisual: React.FC<{ v: Extract<SceneVisual, { kind: "chat" }> }> = ({ v }) => {
  const frame = useCurrentFrame();
  const minutes = Math.floor(frame / 6);
  return (
    <div style={{ position: "relative" }}>
      <Phone title={v.title}>
        {v.messages.map((m, i) => (
          <Bubble key={i} m={m} />
        ))}
      </Phone>
      {v.waiting ? (
        <div style={{ position: "absolute", right: -60, top: -40 }}>
          <Glass active style={{ padding: "18px 28px", borderRadius: 24 }}>
            <div style={{ color: T.muted, fontSize: 24 }}>Sin respuesta</div>
            <div style={{ color: T.danger, fontSize: 52, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{minutes} min</div>
          </Glass>
        </div>
      ) : null}
    </div>
  );
};

const ChecklistVisual: React.FC<{ v: Extract<SceneVisual, { kind: "checklist" }> }> = ({ v }) => (
  <Glass style={{ width: 820, padding: 40 }}>
    <div style={{ color: T.muted, fontSize: 28, marginBottom: 24, letterSpacing: 2 }}>{v.title}</div>
    {v.items.map((item, i) => (
      <ChecklistRow key={item} index={i} label={item} checked={i < v.checked} isNew={i === v.checked - 1} />
    ))}
  </Glass>
);

const ChecklistRow: React.FC<{ index: number; label: string; checked: boolean; isNew: boolean }> = ({ index, label, checked, isNew }) => {
  const e = useEnter(isNew ? 20 : index * 3);
  const on = checked && (!isNew || e > 0.5);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "16px 8px",
        borderTop: index === 0 ? "none" : `1px solid ${T.border}`,
        opacity: interpolate(e, [0, 1], [0.4, 1]),
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          border: `2px solid ${on ? T.electric : T.border}`,
          background: on ? T.electric : "transparent",
          color: T.text,
          fontSize: 30,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: isNew ? `scale(${interpolate(e, [0, 0.6, 1], [0.7, 1.15, 1])})` : "none",
        }}
      >
        {on ? "✓" : index + 1}
      </div>
      <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.15, color: on ? T.text : T.muted }}>{label}</div>
    </div>
  );
};

const CardVisual: React.FC<{ v: Extract<SceneVisual, { kind: "card" }> }> = ({ v }) => {
  const frame = useCurrentFrame();
  return (
    <Glass active style={{ width: 820, padding: 44 }}>
      <div style={{ color: T.text, fontSize: 44, fontWeight: 800, marginBottom: 28 }}>{v.title}</div>
      {v.rows.map((r, i) => {
        const strike = r.strike ? interpolate(frame, [20, 40], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
        return (
          <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 0", borderTop: i === 0 ? "none" : `1px solid ${T.border}` }}>
            <div style={{ color: T.muted, fontSize: 32 }}>{r.label}</div>
            <div style={{ position: "relative", color: r.strike ? T.danger : T.text, fontSize: 36, fontWeight: 700 }}>
              {r.value}
              {r.strike ? (
                <div style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${strike}%`, background: T.danger }} />
              ) : null}
            </div>
          </div>
        );
      })}
      {v.footer ? <div style={{ marginTop: 20, color: T.muted, fontSize: 24 }}>{v.footer}</div> : null}
    </Glass>
  );
};

const SplitVisual: React.FC<{ v: Extract<SceneVisual, { kind: "split" }> }> = ({ v }) => {
  const sides = [
    { ...v.left, good: false },
    { ...v.right, good: true },
  ];
  return (
    <div style={{ display: "flex", gap: 28 }}>
      {sides.map((s, si) => (
        <Glass key={s.label} active={s.good} style={{ width: 420, minHeight: 640, padding: 32 }}>
          <Pill color={s.good ? T.ice : T.muted}>{s.label}</Pill>
          <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 18 }}>
            {s.lines.map((line, i) => (
              <SplitLine key={i} text={line} delay={8 + i * 18 + si * 6} good={s.good} />
            ))}
          </div>
        </Glass>
      ))}
    </div>
  );
};

const SplitLine: React.FC<{ text: string; delay: number; good: boolean }> = ({ text, delay, good }) => {
  const e = useEnter(delay);
  return (
    <div
      style={{
        fontSize: 32,
        lineHeight: 1.25,
        color: good ? T.text : T.muted,
        background: good ? "rgba(29,78,216,0.35)" : "rgba(255,255,255,0.05)",
        border: `1px solid ${T.border}`,
        borderRadius: 20,
        padding: "16px 20px",
        opacity: e,
        transform: `translateX(${interpolate(e, [0, 1], [good ? 30 : -30, 0])}px)`,
      }}
    >
      {text}
    </div>
  );
};

const KanbanVisual: React.FC<{ v: Extract<SceneVisual, { kind: "kanban" }> }> = ({ v }) => {
  const frame = useCurrentFrame();
  const colW = 860 / v.columns.length;
  return (
    <Glass style={{ width: 880, height: 700, padding: 10, position: "relative" }}>
      <div style={{ display: "flex" }}>
        {v.columns.map((c) => (
          <div key={c} style={{ width: colW, padding: 14, color: T.muted, fontSize: 22, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
            {c}
          </div>
        ))}
      </div>
      {v.cards.map((card, i) => {
        const moveAt = card.at ?? 30;
        const p = card.toCol === undefined ? 0 : interpolate(frame, [moveAt, moveAt + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
        const col = card.col + ((card.toCol ?? card.col) - card.col) * p;
        const sameCol = v.cards.slice(0, i).filter((c) => c.col === card.col).length;
        const enter = interpolate(frame, [i * 6, i * 6 + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE });
        return (
          <div
            key={card.title}
            style={{
              position: "absolute",
              left: 10 + col * colW + 10,
              top: 80 + sameCol * 130,
              width: colW - 20,
              padding: 18,
              borderRadius: 20,
              background: p > 0 && p < 1 ? "rgba(29,78,216,0.55)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${p > 0 ? T.borderActive : T.border}`,
              color: T.text,
              fontSize: 24,
              fontWeight: 600,
              opacity: enter,
            }}
          >
            {card.title}
          </div>
        );
      })}
      {v.note ? <div style={{ position: "absolute", bottom: 18, left: 24, color: T.muted, fontSize: 22 }}>{v.note}</div> : null}
    </Glass>
  );
};

const JourneyVisual: React.FC<{ v: Extract<SceneVisual, { kind: "journey" }> }> = ({ v }) => {
  const frame = useCurrentFrame();
  const r = 300;
  const cx = 440;
  const cy = 380;
  const circ = 2 * Math.PI * r;
  const progress = interpolate(frame, [0, 45], [0, (v.active + 1) / v.steps.length], { extrapolateRight: "clamp", easing: APPLE });
  return (
    <div style={{ position: "relative", width: 880, height: 760 }}>
      <svg width={880} height={760} style={{ position: "absolute" }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={T.electric}
          strokeWidth={5}
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - progress)}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ filter: "drop-shadow(0 0 10px rgba(59,130,246,0.8))" }}
        />
      </svg>
      {v.steps.map((s, i) => {
        const a = (i / v.steps.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const on = i <= v.active;
        return (
          <div key={s} style={{ position: "absolute", left: x - 90, top: y - 36, width: 180, textAlign: "center" }}>
            <div
              style={{
                margin: "0 auto",
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: on ? T.electric : T.bg1,
                border: `2px solid ${on ? T.ice : T.border}`,
                color: T.text,
                fontSize: 26,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {i + 1}
            </div>
            <div style={{ marginTop: 8, fontSize: 22, color: on ? T.text : T.muted, letterSpacing: 2, textTransform: "uppercase" }}>{s}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: cx - 200, top: cy - 40, width: 400, textAlign: "center", color: T.text, fontSize: 44, fontWeight: 800 }}>{v.center}</div>
    </div>
  );
};

const StatementVisual: React.FC<{ v: Extract<SceneVisual, { kind: "statement" }> }> = ({ v }) => {
  const e = useEnter(4);
  return (
    <div style={{ width: SAFE_W, textAlign: "center" }}>
      {v.tag ? <Pill color={T.ice}>{v.tag}</Pill> : null}
      <div
        style={{
          marginTop: 30,
          fontSize: 120,
          fontWeight: 900,
          color: T.text,
          letterSpacing: -3,
          lineHeight: 1,
          textShadow: "0 0 60px rgba(59,130,246,0.55)",
          transform: `scale(${interpolate(e, [0, 1], [0.9, 1])})`,
          opacity: e,
        }}
      >
        {v.big}
      </div>
      {v.sub ? <div style={{ marginTop: 26, fontSize: 36, color: T.muted }}>{v.sub}</div> : null}
    </div>
  );
};

const CtaVisual: React.FC<{ v: Extract<SceneVisual, { kind: "cta" }> }> = ({ v }) => {
  const frame = useCurrentFrame();
  const typed = Math.max(0, Math.min(v.keyword.length, Math.floor((frame - 12) / 5)));
  const caret = Math.floor(frame / 15) % 2 === 0;
  const e = useEnter(10 + v.keyword.length * 5);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Glass active style={{ width: 820, padding: "26px 32px", borderRadius: 999, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: `linear-gradient(135deg, ${T.sapphire}, ${T.ice})` }} />
        <div style={{ flex: 1, fontSize: 40, fontWeight: 700, color: typed > 0 ? T.text : T.muted }}>
          {typed > 0 ? v.keyword.slice(0, typed) : "Añade un comentario…"}
          <span style={{ opacity: caret ? 1 : 0, color: T.ice }}>|</span>
        </div>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: T.electric, color: T.text, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>➤</div>
      </Glass>
      <Glass style={{ width: 640, padding: 36, opacity: e, transform: `translateY(${interpolate(e, [0, 1], [40, 0])}px)` }}>
        <Pill color={T.ice}>Gratis</Pill>
        <div style={{ marginTop: 18, fontSize: 38, fontWeight: 800, color: T.text, lineHeight: 1.2 }}>{v.resource}</div>
      </Glass>
    </div>
  );
};

const Visual: React.FC<{ v: SceneVisual | undefined }> = ({ v }) => {
  if (!v) return null;
  switch (v.kind) {
    case "chat":
      return <ChatVisual v={v} />;
    case "checklist":
      return <ChecklistVisual v={v} />;
    case "card":
      return <CardVisual v={v} />;
    case "split":
      return <SplitVisual v={v} />;
    case "kanban":
      return <KanbanVisual v={v} />;
    case "journey":
      return <JourneyVisual v={v} />;
    case "statement":
      return <StatementVisual v={v} />;
    case "cta":
      return <CtaVisual v={v} />;
    default:
      return null;
  }
};

// ───────────────────────── Escena ─────────────────────────

const Scene: React.FC<{ scene: SceneProp; isLast: boolean }> = ({ scene, isLast }) => {
  const frame = useCurrentFrame();
  const d = scene.duration_frames;
  const enter = useEnter(0);
  const out = isLast ? 1 : fadeOut(frame, d);
  // Interrupción de patrón: punch-in suave a mitad de escena (escenas de más de 3 s).
  const punchAt = Math.floor(d * 0.55);
  const punch = d > 90 ? interpolate(frame, [punchAt, punchAt + 10], [1, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: APPLE }) : 1;
  return (
    <AbsoluteFill style={{ opacity: out, fontFamily: T.font }}>
      <Headline text={scene.on_screen_headline} keyword={scene.highlight_keyword} />
      <div
        style={{
          position: "absolute",
          top: STAGE_TOP,
          left: SAFE.left,
          width: SAFE_W,
          height: STAGE_BOTTOM - STAGE_TOP,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px) scale(${interpolate(enter, [0, 1], [0.96, 1]) * punch})`,
        }}
      >
        <Visual v={SCENE_VISUALS[scene.scene_number]} />
      </div>
      <Captions text={scene.voiceover_script} duration={d} />
    </AbsoluteFill>
  );
};

// ───────────────────────── Composición ─────────────────────────

export const NovekaVideo: React.FC<NovekaVideoProps> = ({ hasAudio, audioFile, scenes }) => {
  const sorted = [...scenes].sort((a, b) => a.from_frame - b.from_frame);
  return (
    <AbsoluteFill style={{ backgroundColor: T.bg0, fontFamily: T.font }}>
      <Background />
      {sorted.map((s, i) => (
        <Sequence key={s.scene_number} from={s.from_frame} durationInFrames={s.duration_frames} name={`Escena ${s.scene_number}`}>
          <Scene scene={s} isLast={i === sorted.length - 1} />
        </Sequence>
      ))}
      {hasAudio ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};

// Props de ejemplo para previsualizar en Remotion Studio. render_app.py las reemplaza con --props.
const DEFAULT_PROPS: NovekaVideoProps = {
  "hasAudio": false,
  "audioFile": "audio.mp3",
  "scenes": [
    {
      "scene_number": 1,
      "from_frame": 0,
      "duration_frames": 105,
      "voiceover_script": "¿Quién preguntó qué, y en qué quedó?",
      "on_screen_headline": "¿En qué quedó cada cliente?",
      "highlight_keyword": "cada cliente"
    },
    {
      "scene_number": 2,
      "from_frame": 105,
      "duration_frames": 195,
      "voiceover_script": "Si todo vive en el chat, en un mes nadie sabe quién preguntó qué.",
      "on_screen_headline": "Todo vive en el chat",
      "highlight_keyword": "chat"
    },
    {
      "scene_number": 3,
      "from_frame": 300,
      "duration_frames": 240,
      "voiceover_script": "En un tablero, cada conversación es un contacto. Ves qué pidió y en qué etapa va.",
      "on_screen_headline": "Cada conversación, un contacto",
      "highlight_keyword": "contacto"
    },
    {
      "scene_number": 4,
      "from_frame": 540,
      "duration_frames": 240,
      "voiceover_script": "Ves quién espera respuesta, quién cotizó y quién compró, todo en un solo lugar.",
      "on_screen_headline": "Todo en un solo lugar",
      "highlight_keyword": "un solo lugar"
    },
    {
      "scene_number": 5,
      "from_frame": 780,
      "duration_frames": 165,
      "voiceover_script": "La tarjeta sin respuesta se ve. Y se puede atender a tiempo.",
      "on_screen_headline": "Se ve quién espera",
      "highlight_keyword": "espera"
    },
    {
      "scene_number": 6,
      "from_frame": 945,
      "duration_frames": 105,
      "voiceover_script": "Comenta PIEZA y te mando la lista.",
      "on_screen_headline": "Comenta PIEZA",
      "highlight_keyword": "PIEZA"
    }
  ]
};

const calculateMetadata: CalculateMetadataFunction<NovekaVideoProps> = ({ props }) => {
  const end = props.scenes.reduce((max, s) => Math.max(max, s.from_frame + s.duration_frames), 0);
  return { durationInFrames: Math.max(end, FPS) };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="NovekaVideo"
    component={NovekaVideo}
    durationInFrames={900}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={DEFAULT_PROPS}
    calculateMetadata={calculateMetadata}
  />
);

registerRoot(RemotionRoot);
