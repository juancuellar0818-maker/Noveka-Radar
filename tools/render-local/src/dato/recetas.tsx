// Recetas de explicación para datos curiosos (técnicas, no dibujos): rayos de luz con su color real,
// fotones que viajan una sola vez, etiquetas cortas con línea guía, cámara de zoom de escala, corte
// transversal y destellos de absorción. Cada video dibuja su tema desde cero en src/dato/temas/<id>.tsx
// y usa estas recetas para animarlo. Nada aquí se repite en bucle: todo avanza de inicio a fin del plano.
import React from "react";
import { getInputProps } from "remotion";
/** Código de color único por etiqueta para el QA automático (punto de ancla en magenta con azul = código). */
export const codigoEtiqueta = (texto: string) => { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) % 997; return 40 + (h % 54) * 4; };
import { clamp, ease, hexA, mezclar } from "../anuncio/ui";

export type P = [number, number];
export const LIENZO = { w: 1080, h: 1920, cx: 540, cy: 820 };

// Longitud de onda (nm) → color visible aproximado (Bruton). Para dibujar la luz con su color correcto.
export function nmAColor(nm: number): string {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm >= 645 && nm <= 750) { r = 1; }
  let f = 1;
  if (nm < 420) f = 0.3 + (0.7 * (nm - 380)) / 40; else if (nm > 700) f = 0.3 + (0.7 * (750 - nm)) / 50;
  const c = (v: number) => Math.round(255 * Math.pow(Math.max(0, v * f), 0.8)).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export const dPts = (pts: P[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
export function largo(pts: P[]) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
export function puntoEn(pts: P[], k: number) {
  const L = largo(pts); let resta = clamp(k) * L;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const s = Math.hypot(x1 - x0, y1 - y0);
    if (resta <= s || i === pts.length - 1) { const q = s ? clamp(resta / s) : 0; return { x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q, ang: Math.atan2(y1 - y0, x1 - x0) }; }
    resta -= s;
  }
  return { x: pts[0][0], y: pts[0][1], ang: 0 };
}

/** Rayo de luz que se dibuja de su origen a su destino (k 0→1). desvanece 0→1 lo apaga (absorción). */
export const Rayo: React.FC<{ pts: P[]; k: number; color: string; ancho?: number; opac?: number; cabeza?: boolean; desvanece?: number }> = ({ pts, k, color, ancho = 10, opac = 1, cabeza = true, desvanece = 0 }) => {
  const kk = clamp(k);
  if (kk <= 0 || opac <= 0) return null;
  const L = largo(pts), d = dPts(pts), off = L * (1 - kk), h = puntoEn(pts, kk);
  const trazo = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeDasharray: `${L} ${L}`, strokeDashoffset: off };
  return (
    <g opacity={opac * (1 - clamp(desvanece))}>
      <path d={d} {...trazo} stroke={color} strokeWidth={ancho * 3.4} strokeOpacity={0.16} />
      <path d={d} {...trazo} stroke={color} strokeWidth={ancho} strokeOpacity={0.9} />
      <path d={d} {...trazo} stroke="#FFFFFF" strokeWidth={ancho * 0.28} strokeOpacity={0.6} />
      {cabeza && kk < 0.995 && <circle cx={h.x} cy={h.y} r={ancho * 1.25} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 ${ancho * 1.4}px ${color})` }} />}
    </g>
  );
};

/** Fotones que salen uno tras otro y viajan UNA vez por el camino (sin bucle). hasta < 1: se detienen (se absorben). */
export const Fotones: React.FC<{ pts: P[]; t: number; t0: number; n: number; gap: number; viaje: number; color: string; r?: number; hasta?: number; destello?: boolean; estela?: number }> = ({ pts, t, t0, n, gap, viaje, color, r = 8, hasta = 1, destello = false, estela = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const s = t0 + i * gap; const k = (t - s) / viaje;
      if (k < 0) return null;
      if (k > hasta) {
        if (!destello) return null;
        const e = clamp((k - hasta) / 0.35); if (e >= 1) return null;
        const p = puntoEn(pts, hasta);
        return <circle key={i} cx={p.x} cy={p.y} r={r * (1 + e * 3)} fill="none" stroke={color} strokeWidth={3 * (1 - e)} opacity={1 - e} />;
      }
      const p = puntoEn(pts, k);
      return <g key={i}>
        {Array.from({ length: estela }, (_, e) => { const q = puntoEn(pts, Math.max(0, k - (e + 1) * 0.022)); return <circle key={e} cx={q.x} cy={q.y} r={r * (1 - (e + 1) / (estela + 1.5))} fill={color} opacity={0.5 * (1 - e / estela)} />; })}
        <circle cx={p.x} cy={p.y} r={r} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 ${r * 1.6}px ${color})` }} />
      </g>;
    })}
  </g>
);

/** Destello de absorción o de rebote en un punto, una sola vez a partir de t0. */
export const Destello: React.FC<{ x: number; y: number; t: number; t0: number; color: string; r?: number }> = ({ x, y, t, t0, color, r = 30 }) => {
  const e = clamp((t - t0) / 0.5); if (e <= 0 || e >= 1) return null;
  return <g opacity={1 - e}><circle cx={x} cy={y} r={r * (0.4 + e)} fill={hexA(color, 0.35)} /><circle cx={x} cy={y} r={r * 0.3 * (1 - e)} fill="#FFFFFF" /></g>;
};

/** Etiqueta de 1 a 3 palabras con línea guía que nace en el punto que nombra. Siempre dentro de la zona segura. */
export const Etiqueta: React.FC<{ x: number; y: number; lx: number; ly: number; texto: string; k: number; color: string; tam?: number; ancla?: "izq" | "der" | "centro" }> = ({ x, y, lx, ly, texto, k, color, tam = 38, ancla }) => {
  if (k <= 0) return null;
  // Modo QA: "punto" dibuja solo el ancla con su código de color; "ocultar" no dibuja la etiqueta.
  const ip = getInputProps() as any, qa = ip?.qaEtiquetas;
  if (qa === "ocultar") return null;
  if (qa === "punto") return <rect x={Math.round(x) - 3} y={Math.round(y) - 3} width={7} height={7} fill={`rgb(255,0,${ip?.qaCodigos?.[texto] ?? codigoEtiqueta(texto)})`} shapeRendering="crispEdges" />;
  const kl = ease("cubic-inout", clamp(k * 1.7)), kt = clamp((k - 0.25) / 0.35);
  const ex = mezclar(x, lx, kl), ey = mezclar(y, ly, kl);
  const w = texto.length * tam * 0.56 + 44, h = tam + 26;
  const lado = ancla ?? (lx < x ? "izq" : "der");
  let rx = lado === "izq" ? lx - w : lado === "der" ? lx : lx - w / 2;
  rx = Math.max(92, Math.min(926 - w, rx));
  const ry = lado === "centro" ? ly - h - 2 : ly - h / 2;
  return (
    <g>
      <circle cx={x} cy={y} r={8 * clamp(k * 3)} fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={3} strokeLinecap="round" />
      <g opacity={kt} transform={`translate(0 ${(1 - kt) * 10})`}>
        <rect x={rx} y={ry} width={w} height={h} rx={h / 2} fill="rgba(5,7,11,0.74)" stroke={hexA(color, 0.75)} strokeWidth={2} />
        <text x={rx + w / 2} y={ry + h / 2 + tam * 0.35} textAnchor="middle" fontFamily="Inter Tight" fontWeight={800} fontSize={tam} fill="#F8FAFC">{texto}</text>
      </g>
    </g>
  );
};

/** Zoom de escala: la cámara viaja de una vista a otra con escala logarítmica (se siente como meterse en el objeto). */
export function zoomG(k: number, a: { x: number; y: number; s: number }, b: { x: number; y: number; s: number }, cy = LIENZO.cy) {
  const q = clamp(k);
  const s = Math.exp(mezclar(Math.log(a.s), Math.log(b.s), q));
  return `translate(${LIENZO.cx} ${cy}) scale(${s}) translate(${-mezclar(a.x, b.x, q)} ${-mezclar(a.y, b.y, q)})`;
}

/** Corte transversal: devuelve el alto revelado (0→1) y una línea de corte brillante que baja una vez. */
export const LineaCorte: React.FC<{ k: number; x0: number; x1: number; y0: number; y1: number; color: string }> = ({ k, x0, x1, y0, y1, color }) => {
  if (k <= 0 || k >= 1) return null;
  const y = mezclar(y0, y1, k);
  return <line x1={x0} x2={x1} y1={y} y2={y} stroke={color} strokeWidth={4} opacity={Math.sin(Math.PI * k)} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />;
};

/** Ruido determinista para fibras, células y texturas (cada video pasa su semilla). */
export function azar(semilla: number) { let s = semilla >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
