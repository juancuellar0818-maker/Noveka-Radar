// Primitivas 2D del Anuncio Pro: vidrio, trazos que se dibujan, iconos lineales propios,
// fondos con intención y la "cámara 2D" de cada plano. Todo se calcula desde el tiempo del plano.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CURVAS, clamp, curva, mezclar, rng, TEXTO, W, H } from "./diseno.js";

export type Paleta = { clave: string; fondo: string[]; acento: string; acento2: string; superficie: string };
export type Tip = { sans: string; serif: string; escala: { S: number; M: number; L: number } };
export type Ctx = { t: number; u: number; dur: number; p: any; paleta: Paleta; tip: Tip; fps: number };

export const hexA = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const ease = (nombre: string, x: number) => (CURVAS as any)[nombre](clamp(x));
export const suave = (x: number) => ease("bezier-noveka", x);
/** Progreso suave de un evento que empieza en t0 (s) y dura d (s). */
export const tramo = (t: number, t0: number, d: number, curvaNombre = "bezier-noveka") => ease(curvaNombre, (t - t0) / d);

// ── Vidrio (Liquid Glass): relleno translúcido, borde de 1 px, blur 20 px, brillo interno ──
export const Vidrio: React.FC<{ style?: React.CSSProperties; radio?: number; tinte?: string; children?: React.ReactNode; fuerte?: boolean }> = ({ style, radio = 28, tinte, children, fuerte }) => (
  <div
    style={{
      position: "absolute", borderRadius: radio, overflow: "hidden",
      background: `linear-gradient(155deg, rgba(255,255,255,${fuerte ? 0.16 : 0.1}) 0%, rgba(255,255,255,0.035) 55%, ${tinte ? hexA(tinte, 0.08) : "rgba(255,255,255,0.02)"} 100%)`,
      border: "1px solid rgba(255,255,255,0.16)",
      backdropFilter: "blur(20px)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.25), 0 30px 60px rgba(0,0,0,0.45)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Trazo SVG que se dibuja de 0 a k (stroke reveal). */
export const Trazo: React.FC<{ d: string; k: number; color: string; ancho?: number; extra?: any }> = ({ d, k, color, ancho = 3, extra }) => (
  <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - clamp(k)} {...extra} />
);

// ── Iconos lineales propios (24×24) ──
export const ICONOS: Record<string, string[]> = {
  silla: ["M7 3.5h10a1 1 0 0 1 1 1v6.5H6V4.5a1 1 0 0 1 1-1z", "M4.5 11h15v3.5h-15z", "M12 14.5v4", "M7.5 20.5h9", "M12 18.5v2"],
  tijeras: ["M6 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M6 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M8 7.5 20 16", "M8 16.5 20 8"],
  calendario: ["M4.5 5.5h15a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z", "M3.5 10h17", "M8 3.5v4", "M16 3.5v4"],
  telefono: ["M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z", "M11 18.5h2"],
  chat: ["M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z"],
  foto: ["M3.5 7.5h3l1.5-2h8l1.5 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z", "M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"],
  color: ["M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.6 0-1.3-1.1-1.4-1.1-2.6 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z", "M7.5 11h.01", "M10 7h.01", "M15 7.5h.01"],
  stock: ["M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16z", "M3.5 8 12 12.5 20.5 8", "M12 12.5v8"],
  menu: ["M6 3.5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z", "M8.5 8h7", "M8.5 12h7", "M8.5 16h4"],
  horario: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3.5 2"],
  mesa: ["M3 9.5h18", "M5.5 9.5 4 19", "M18.5 9.5 20 19", "M8 9.5V6.5h8v3"],
  persona: ["M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M5 20.5c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"],
  bot: ["M6 8.5h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", "M12 8.5V5", "M12 4.5h.01", "M9 13.5h.01", "M15 13.5h.01", "M9.5 16.5h5"],
  lupa: ["M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M15.5 15.5 21 21"],
  check: ["M4.5 12.5 9.5 17.5 19.5 6.5"],
  tienda: ["M3.5 9.5 5 4.5h14l1.5 5", "M3.5 9.5h17v1a3 3 0 0 1-6 0 3 3 0 0 1-5.5 0 3 3 0 0 1-5.5 0z", "M5 12.5v8h14v-8", "M10 20.5v-5h4v5"],
  etiqueta: ["M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z", "M8 8h.01"],
  campana: ["M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z", "M10 20.5a2 2 0 0 0 4 0"],
  hamburguesa: ["M4 11a8 6 0 0 1 16 0z", "M3.5 13.5h17", "M4 16h16a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3z"],
  rayo: ["M13 2.5 5 13.5h6l-1 8 8-11h-6z"],
};
export const Icono: React.FC<{ nombre: string; tam: number; color: string; k?: number; ancho?: number; style?: React.CSSProperties }> = ({ nombre, tam, color, k = 1, ancho = 1.6, style }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" style={{ overflow: "visible", ...style }}>
    {(ICONOS[nombre] ?? ICONOS.chat).map((d, i) => <Trazo key={i} d={d} k={clamp(k * 1.25 - i * 0.12)} color={color} ancho={ancho} />)}
  </svg>
);

/** Icono de vidrio monocromo (referencia de la cinta curva). */
export const IconoVidrio: React.FC<{ nombre: string; tam: number; paleta: Paleta; k: number; activo?: number; style?: React.CSSProperties }> = ({ nombre, tam, paleta, k, activo = 0, style }) => (
  <div style={{ position: "absolute", width: tam, height: tam, ...style }}>
    <Vidrio radio={tam * 0.28} fuerte tinte={paleta.acento} style={{ inset: 0, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 ${tam * 0.12}px ${tam * 0.3}px rgba(0,0,0,0.5), 0 0 ${tam * 0.5 * activo}px ${hexA(paleta.acento, 0.45 * activo)}` }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icono nombre={nombre} tam={tam * 0.5} color={activo > 0.5 ? paleta.acento : TEXTO.alto} k={k} ancho={1.5} />
    </div>
  </div>
);

// ── Fondos con intención (nunca negro con estrellas) ──
export const Fondo2D: React.FC<{ tipo: string; paleta: Paleta; semilla: number; t: number; u: number }> = ({ tipo, paleta, semilla, t, u }) => {
  const r = rng(semilla);
  const [f0, f1] = paleta.fondo;
  const cx = 30 + r() * 40, cy = 25 + r() * 30;
  const base = <AbsoluteFill style={{ background: `radial-gradient(120% 80% at ${cx + u * 6}% ${cy}%, ${f1} 0%, ${f0} 70%)` }} />;
  if (tipo === "reticula") {
    const paso = 72 + Math.floor(r() * 3) * 12;
    return (
      <AbsoluteFill>
        {base}
        <AbsoluteFill style={{ perspective: 1400, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -W * 0.5, top: H * 0.45, width: W * 2, height: H * 1.2, transform: `rotateX(64deg) translateY(${-t * 14}px)`, transformOrigin: "50% 0%",
            backgroundImage: `linear-gradient(${hexA("#FFFFFF", 0.07)} 1px, transparent 1px), linear-gradient(90deg, ${hexA("#FFFFFF", 0.07)} 1px, transparent 1px)`, backgroundSize: `${paso}px ${paso}px`,
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)", WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 40%, ${hexA(paleta.acento, 0.12)}, transparent 70%)` }} />
      </AbsoluteFill>
    );
  }
  if (tipo === "ambiente-local") {
    // Luces del local desenfocadas: discos grandes, cálidos y suaves (bokeh), con leve deriva.
    const discos = Array.from({ length: 9 }, () => ({ x: r() * W, y: r() * H * 0.8, d: 160 + r() * 340, c: r() > 0.55 ? paleta.acento : r() > 0.5 ? "#FFE2B8" : "#BFD3FF", a: 0.08 + r() * 0.14, v: (r() - 0.5) * 30 }));
    return (
      <AbsoluteFill>
        {base}
        {discos.map((dd, i) => <div key={i} style={{ position: "absolute", left: dd.x - dd.d / 2 + dd.v * u, top: dd.y - dd.d / 2, width: dd.d, height: dd.d, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(dd.c, dd.a)} 0%, ${hexA(dd.c, dd.a * 0.5)} 45%, transparent 70%)`, filter: "blur(18px)" }} />)}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(f0, 0.2)} 0%, ${hexA(f0, 0.75)} 100%)` }} />
      </AbsoluteFill>
    );
  }
  if (tipo === "cinta-fondo") {
    const y = 0.3 + r() * 0.4, inc = (r() - 0.5) * 30;
    return (
      <AbsoluteFill>
        {base}
        <svg width={W} height={H} style={{ position: "absolute", filter: "blur(30px)" }}>
          <path d={`M -200 ${H * y + inc * 10} C ${W * 0.3} ${H * (y - 0.25)}, ${W * 0.7} ${H * (y + 0.25)}, ${W + 200} ${H * y - inc * 10}`} stroke={hexA(paleta.acento, 0.22)} strokeWidth={260} fill="none" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - clamp(0.6 + u * 0.4)} />
        </svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      {base}
      <AbsoluteFill style={{ background: `radial-gradient(60% 38% at ${cx}% ${cy + 20}%, ${hexA(paleta.acento2, 0.42)}, transparent 72%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 25% at ${100 - cx}% 75%, ${hexA(paleta.acento, 0.12)}, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

/** Cámara 2D: el movimiento del plano, diseñado para su duración (una sola curva, sin ciclos). */
export function camara2D(anim: any, u: number): React.CSSProperties {
  const k = ease(anim.easing, u);
  const a = anim.recorrido; // 0.04–0.1
  switch (anim.tipo) {
    case "deriva-diagonal": return { transform: `translate(${mezclar(-a, a, k) * 260}px, ${mezclar(a, -a, k) * 180}px) scale(${1.04})` };
    case "empuje-lento": return { transform: `scale(${1 + a * k})` };
    case "paralaje-capas": return { transform: `translateX(${mezclar(a, -a, k) * 220}px) scale(1.03)` };
    case "inclinacion-perspectiva": return { transform: `perspective(1800px) rotateX(${mezclar(8, 2, k)}deg) rotateY(${mezclar(-6, 4, k)}deg) scale(1.02)` };
    case "acercamiento-foco": return { transform: `scale(${1.1 - a * 0.8 * k})`, filter: `blur(${Math.max(0, (1 - k * 3)) * 6}px)` };
    case "paneo-guiado": return { transform: `translateX(${mezclar(1, -1, k) * a * 400}px)` };
    case "asentamiento": return { transform: `translateY(${(1 - k) * 60}px) scale(${1.06 - 0.06 * k})` };
    case "barrido-lateral": return { transform: `translateX(${mezclar(-1, 1, k) * a * 380}px) rotate(${mezclar(-0.6, 0.4, k)}deg)` };
    case "zoom-revela": return { transform: `scale(${1.18 - 0.18 * k})` };
    case "rotacion-suave": return { transform: `rotate(${mezclar(-1.6, 0.8, k)}deg) scale(1.05)` };
    case "descenso": return { transform: `translateY(${mezclar(-1, 0.4, k) * a * 500}px)` };
    case "elevacion-2d": return { transform: `translateY(${mezclar(0.8, -0.6, k) * a * 500}px) scale(${1 + a * 0.4 * k})` };
    default: return {};
  }
}

/** Centro y tamaño del rectángulo del sujeto del layout. */
export const rect = (r: { x0: number; y0: number; x1: number; y1: number }) => ({ x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0, cx: (r.x0 + r.x1) / 2, cy: (r.y0 + r.y1) / 2 });
export { clamp, curva, mezclar, rng, TEXTO, W, H };
