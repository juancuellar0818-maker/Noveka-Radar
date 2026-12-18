// Tema: ¿por qué las hojas son verdes? (Por qué pasa). Dibujado desde cero para este video.
// Estructuras y pasos según la ficha visual (storyboards/datos/hojas-verdes.json → ficha):
// luz blanca con todos los colores, hoja, células, cloroplastos, tilacoides con clorofila,
// absorción de azul y rojo, la luz verde que rebota y llega al ojo.
import React from "react";
import { clamp, ease, mezclar, tramo } from "../../anuncio/ui";
import { azar, Destello, Etiqueta, Fotones, nmAColor, P, Rayo, zoomG } from "../recetas";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const AZUL = nmAColor(460), VERDE = nmAColor(535), ROJO = nmAColor(660), SOL = "#FFF4D6";
const ESPECTRO = [420, 460, 495, 535, 575, 610, 660];
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;

// ── Hoja (punta arriba en coordenadas locales, 760 de alto) ──
const Hoja: React.FC<{ x: number; y: number; ang: number; s: number; id: string; brillo?: number }> = ({ x, y, ang, s, id, brillo = 0 }) => {
  const venas = [1, 2, 3, 4, 5, 6, 7];
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}-h`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#1F7A35" /><stop offset="0.55" stopColor="#37B24D" /><stop offset="1" stopColor="#8CE99A" /></linearGradient>
      </defs>
      <path d="M0 380 L18 540" stroke="#2B8A3E" strokeWidth={16} strokeLinecap="round" />
      <path d="M0 380 C-260 200 -300 -150 0 -380 C300 -150 260 200 0 380 Z" fill={`url(#${id}-h)`} style={{ filter: brillo > 0 ? `drop-shadow(0 0 ${50 * brillo}px ${VERDE})` : undefined }} />
      <path d="M0 370 L0 -360" stroke="#C3FAE8" strokeWidth={7} opacity={0.6} />
      {venas.map((j) => { const yy = 320 - j * 88; const w = 200 - Math.abs(j - 3) * 26; return <g key={j} opacity={0.45}>
        <path d={`M0 ${yy} Q${w * 0.5} ${yy - 40} ${w} ${yy - 110}`} stroke="#C3FAE8" strokeWidth={4} fill="none" />
        <path d={`M0 ${yy} Q${-w * 0.5} ${yy - 40} ${-w} ${yy - 110}`} stroke="#C3FAE8" strokeWidth={4} fill="none" />
      </g>; })}
      <path d="M-40 -250 C-150 -120 -170 60 -110 200" stroke="#FFFFFF" strokeWidth={10} opacity={0.18} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Sol: React.FC<{ x: number; y: number; k: number; id: string }> = ({ x, y, k, id }) => (
  <g>
    <defs><radialGradient id={`${id}-sol`}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.25" stopColor={SOL} /><stop offset="1" stopColor={SOL} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={260 * (0.85 + 0.15 * k)} fill={`url(#${id}-sol)`} opacity={0.85} />
  </g>
);

// 1. Gancho: una hoja a pleno sol.
const HojaSol: React.FC<{ c: C }> = ({ c }) => {
  const k = ease("cubic-inout", c.u);
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#06100B" />
      <Sol x={980} y={300} k={k} id="hs" />
      {[0, 1, 2].map((i) => <Rayo key={i} pts={[[960 - i * 40, 330 + i * 30], [640 - i * 90, 860 + i * 60]]} k={tramo(c.t, 0.1 + i * 0.25, 1.2, "cubic-inout")} color={SOL} ancho={6} opac={0.7} cabeza={false} />)}
      <g transform={zoomG(k, { x: 560, y: 960, s: 1 }, { x: 560, y: 940, s: 1.1 }, 960)}>
        <Hoja x={560} y={980} ang={mezclar(28, 36, k)} s={0.92} id="hs" />
      </g>
    </Svg>
  );
};

// 2. La luz del sol: blanca, trae todos los colores mezclados.
const LuzBlanca: React.FC<{ c: C }> = ({ c }) => {
  const a = c.plan.paleta.acento2;
  const split: P = [430, 720];
  const kb = tramo(c.t, 0.1, c.dur * 0.35, "cubic-inout");
  const kf = (i: number) => tramo(c.t, 0.1 + c.dur * 0.3 + i * c.dur * 0.06, c.dur * 0.3, "cubic-inout");
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#05070B" />
      <g transform={zoomG(c.u, { x: 540, y: 820, s: 1.06 }, { x: 560, y: 860, s: 0.98 })}>
        <Sol x={150} y={360} k={c.u} id="lb" />
        <Hoja x={800} y={1150} ang={-50} s={0.62} id="lb" />
        <Rayo pts={[[170, 380], split]} k={kb} color="#FFFFFF" ancho={18} cabeza={kb < 1} />
        {ESPECTRO.map((nm, i) => <Rayo key={nm} pts={[split, [560 + i * 62, 1010 + i * 24]]} k={kf(i)} color={nmAColor(nm)} ancho={11} />)}
      </g>
      <Etiqueta x={300} y={550} lx={190} ly={680} texto="luz blanca" k={tramo(c.t, c.dur * 0.25, 0.7)} color={a} ancla="izq" />
      <Etiqueta x={640} y={980} lx={560} ly={1270} texto="colores" k={tramo(c.t, c.dur * 0.72, 0.7)} color={a} ancla="centro" />
    </Svg>
  );
};

// Tejido de la hoja: células alargadas con cloroplastos pegados a la pared.
const CELDAS = (() => {
  const r = azar(23); const out: { x: number; y: number; w: number; h: number; clo: { x: number; y: number; a: number }[] }[] = [];
  for (let j = 0; j < 3; j++) for (let i = -3; i < 11; i++) {
    const w = 124, h = 310, x = 540 + (i - 4) * 140 - w / 2 + (j % 2) * 70, y = 860 + (j - 1) * 340 - h / 2;
    const clo = Array.from({ length: 12 }, (_, q) => {
      const per = (q + r() * 0.4) / 12; const L = 2 * (w + h) - 60; let d = per * L;
      if (d < w - 30) return { x: x + 15 + d, y: y + 16, a: 0 }; d -= w - 30;
      if (d < h - 30) return { x: x + w - 16, y: y + 15 + d, a: 90 }; d -= h - 30;
      if (d < w - 30) return { x: x + w - 15 - d, y: y + h - 16, a: 0 }; d -= w - 30;
      return { x: x + 16, y: y + h - 15 - d, a: 90 };
    });
    out.push({ x, y, w, h, clo });
  }
  return out;
})();
const Tejido: React.FC<{ resalta?: number }> = ({ resalta = 0 }) => (
  <g>
    {CELDAS.map((cel, i) => (
      <g key={i}>
        <rect x={cel.x} y={cel.y} width={cel.w} height={cel.h} rx={40} fill="rgba(180,240,190,0.08)" stroke="#8CE99A" strokeWidth={5} opacity={0.9} />
        {cel.clo.map((q, k) => <ellipse key={k} cx={q.x} cy={q.y} rx={17} ry={10} transform={`rotate(${q.a} ${q.x} ${q.y})`} fill="#2FB344" stroke="#B2F2BB" strokeWidth={2} style={{ filter: resalta > 0 ? `drop-shadow(0 0 ${8 * resalta}px #51CF66)` : undefined }} />)}
      </g>
    ))}
  </g>
);

// 3. Zoom de escala: de la hoja a sus células llenas de cloroplastos.
const ZoomCelula: React.FC<{ c: C }> = ({ c }) => {
  const a = c.plan.paleta.acento2;
  const kA = ease("bezier-noveka", clamp(c.u / 0.42));
  const mezcla = clamp((c.u - 0.3) / 0.15);
  const kB = clamp((c.u - 0.3) / 0.7);
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#05100A" />
      <g opacity={1 - mezcla} transform={zoomG(kA, { x: 540, y: 860, s: 1 }, { x: 600, y: 800, s: 4.5 })}><Hoja x={540} y={880} ang={20} s={1} id="zc" /></g>
      <g opacity={mezcla} transform={zoomG(kB, { x: 542, y: 860, s: 1.1 }, { x: 542, y: 860, s: 2.2 })}><Tejido resalta={clamp((c.u - 0.7) / 0.2)} /></g>
      <Etiqueta x={542 - 124 * 1.2} y={760} lx={250} ly={470} texto="célula" k={tramo(c.t, c.dur * 0.62, 0.6)} color={a} ancla="centro" />
      <Etiqueta x={590} y={477} lx={700} ly={420} texto="cloroplastos" k={tramo(c.t, c.dur * 0.76, 0.6)} color="#51CF66" ancla="centro" />
    </Svg>
  );
};

// Cloroplasto en corte con sus pilas de tilacoides.
const PILAS = [-255, -128, 0, 128, 255].map((dx, i) => ({ x: 540 + dx, y: 840 + (i % 2 ? 40 : -30) }));
const Cloroplasto: React.FC<{ corte: number; apilado: (pila: number, disco: number) => number; brillo?: number }> = ({ corte, apilado, brillo = 0 }) => (
  <g>
    <defs>
      <clipPath id="clo-corte"><rect x={0} y={0} width={140 + 820 * corte} height={1920} /></clipPath>
      <linearGradient id="clo-disco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#69DB7C" /><stop offset="1" stopColor="#2B8A3E" /></linearGradient>
    </defs>
    <ellipse cx={540} cy={840} rx={410} ry={250} fill="none" stroke="#8CE99A" strokeWidth={4} strokeDasharray="12 14" opacity={1 - corte} />
    <g clipPath="url(#clo-corte)">
      <ellipse cx={540} cy={840} rx={410} ry={250} fill="rgba(90,180,90,0.16)" stroke="#8CE99A" strokeWidth={7} />
      <ellipse cx={540} cy={840} rx={392} ry={232} fill="none" stroke="#B2F2BB" strokeWidth={4} opacity={0.8} />
      {PILAS.slice(1).map((pl, i) => <line key={i} x1={PILAS[i].x + 40} y1={PILAS[i].y} x2={pl.x - 40} y2={pl.y} stroke="#69DB7C" strokeWidth={5} opacity={0.7} />)}
      {PILAS.map((pl, i) => Array.from({ length: 7 }, (_, d) => {
        const k = apilado(i, d); if (k <= 0) return null;
        const y = pl.y + (d - 3) * 26;
        return <rect key={`${i}-${d}`} x={pl.x - 52} y={y - 10 - (1 - k) * 60} width={104} height={20} rx={10} fill="url(#clo-disco)" stroke="#D3F9D8" strokeWidth={2} opacity={k} style={{ filter: brillo > 0 ? `drop-shadow(0 0 ${10 * brillo}px #51CF66)` : undefined }} />;
      }))}
    </g>
  </g>
);

// 4. Dentro del cloroplasto: pilas de tilacoides cargados de clorofila.
const DentroCloroplasto: React.FC<{ c: C }> = ({ c }) => {
  const a = c.plan.paleta.acento2;
  const corte = ease("cubic-inout", clamp(c.t / (c.dur * 0.32)));
  const apilado = (pila: number, disco: number) => ease("bezier-noveka", clamp((c.t - (c.dur * 0.2 + pila * 0.16 + disco * 0.06)) / 0.35));
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#04100A" />
      <g transform={zoomG(c.u, { x: 540, y: 840, s: 1.0 }, { x: 560, y: 840, s: 1.14 })}>
        <Cloroplasto corte={corte} apilado={apilado} brillo={clamp((c.u - 0.7) / 0.2)} />
        {corte > 0 && corte < 1 && <line x1={140 + 820 * corte} x2={140 + 820 * corte} y1={560} y2={1120} stroke={a} strokeWidth={4} opacity={Math.sin(Math.PI * corte)} />}
      </g>
      <Etiqueta x={PILAS[1].x} y={PILAS[1].y - 80} lx={300} ly={470} texto="tilacoides" k={tramo(c.t, c.dur * 0.55, 0.6)} color={a} ancla="centro" />
      <Etiqueta x={PILAS[3].x + 40} y={PILAS[3].y + 60} lx={740} ly={1240} texto="clorofila" k={tramo(c.t, c.dur * 0.72, 0.6)} color="#51CF66" ancla="centro" />
    </Svg>
  );
};

// Dos pilas de tilacoides de cerca (planos 5 y 6 de este video).
const PilasCerca: React.FC<{ brillo: number }> = ({ brillo }) => (
  <g>
    {[{ x: 400, y: 1000 }, { x: 700, y: 1040 }].map((pl, i) => Array.from({ length: 6 }, (_, d) => (
      <rect key={`${i}-${d}`} x={pl.x - 120} y={pl.y + (d - 2.5) * 52 - 20} width={240} height={40} rx={20} fill="url(#pc-disco)" stroke="#D3F9D8" strokeWidth={3} style={{ filter: brillo > 0 ? `drop-shadow(0 0 ${18 * brillo}px #51CF66)` : undefined }} />
    )))}
    <line x1={520} y1={1000} x2={580} y2={1040} stroke="#69DB7C" strokeWidth={8} />
  </g>
);

// 5. La clorofila absorbe sobre todo la luz azul y la roja.
const Absorbe: React.FC<{ c: C }> = ({ c }) => {
  const absorbida = clamp((c.t - c.dur * 0.35) / (c.dur * 0.5));
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#04100A" />
      <defs><linearGradient id="pc-disco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#69DB7C" /><stop offset="1" stopColor="#2B8A3E" /></linearGradient></defs>
      <g transform={zoomG(c.u, { x: 560, y: 900, s: 1.08 }, { x: 540, y: 920, s: 0.98 })}>
        <PilasCerca brillo={absorbida} />
        <Rayo pts={[[150, 330], [400, 870]]} k={tramo(c.t, 0.15, c.dur * 0.3, "cubic-inout")} color={AZUL} ancho={14} desvanece={clamp((c.u - 0.75) / 0.25) * 0.6} />
        <Rayo pts={[[950, 330], [700, 910]]} k={tramo(c.t, 0.4, c.dur * 0.3, "cubic-inout")} color={ROJO} ancho={14} desvanece={clamp((c.u - 0.75) / 0.25) * 0.6} />
        <Fotones pts={[[150, 330], [400, 870]]} t={c.t} t0={0.6} n={9} gap={0.45} viaje={0.8} color={AZUL} r={9} destello />
        <Fotones pts={[[950, 330], [700, 910]]} t={c.t} t0={0.85} n={9} gap={0.45} viaje={0.8} color={ROJO} r={9} destello />
      </g>
      <Etiqueta x={240} y={530} lx={190} ly={450} texto="luz azul" k={tramo(c.t, c.dur * 0.3, 0.6)} color={AZUL} ancla="der" />
      <Etiqueta x={860} y={540} lx={900} ly={450} texto="luz roja" k={tramo(c.t, c.dur * 0.45, 0.6)} color={ROJO} ancla="izq" />
    </Svg>
  );
};

// 6. El verde casi no se absorbe: rebota en la hoja y llega a tu ojo.
const Ojo: React.FC<{ x: number; y: number; recibe: number }> = ({ x, y, recibe }) => (
  <g>
    <path d={`M${x - 150} ${y} Q${x} ${y - 110} ${x + 150} ${y} Q${x} ${y + 110} ${x - 150} ${y} Z`} fill="#E9EEF5" stroke="#94A3B8" strokeWidth={5} />
    <circle cx={x} cy={y} r={58} fill="#6B4F3A" stroke={VERDE} strokeWidth={8 * recibe} style={{ filter: recibe > 0 ? `drop-shadow(0 0 ${30 * recibe}px ${VERDE})` : undefined }} />
    <circle cx={x} cy={y} r={26} fill="#05070B" />
    <circle cx={x - 18} cy={y - 18} r={9} fill="#FFFFFF" opacity={0.85} />
  </g>
);
const Rebota: React.FC<{ c: C }> = ({ c }) => {
  const golpe: P = [520, 1060];
  const kv = tramo(c.t, 0.2, c.dur * 0.3, "cubic-inout");
  const kr = tramo(c.t, 0.2 + c.dur * 0.3, c.dur * 0.35, "cubic-inout");
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#05070B" />
      <g transform={zoomG(c.u, { x: 540, y: 900, s: 1.04 }, { x: 560, y: 860, s: 0.96 })}>
        <g transform="translate(0 600) scale(1 0.55) translate(0 -380)"><Tejido /></g>
        <rect x={-200} y={1040} width={1480} height={12} fill="#8CE99A" opacity={0.5} />
        <Rayo pts={[[120, 360], [300, 1080]]} k={tramo(c.t, 0.05, c.dur * 0.3)} color={AZUL} ancho={10} desvanece={clamp((c.u - 0.5) / 0.3) * 0.7} />
        <Rayo pts={[[200, 330], [400, 1090]]} k={tramo(c.t, 0.15, c.dur * 0.3)} color={ROJO} ancho={10} desvanece={clamp((c.u - 0.5) / 0.3) * 0.7} />
        <Destello x={300} y={1080} t={c.t} t0={0.05 + c.dur * 0.3} color={AZUL} r={40} />
        <Destello x={400} y={1090} t={c.t} t0={0.15 + c.dur * 0.3} color={ROJO} r={40} />
        <Rayo pts={[[260, 330], golpe]} k={kv} color={VERDE} ancho={14} />
        <Rayo pts={[golpe, [790, 520]]} k={kr} color={VERDE} ancho={14} />
        <Destello x={golpe[0]} y={golpe[1]} t={c.t} t0={0.2 + c.dur * 0.3} color={VERDE} r={50} />
        <Ojo x={800} y={470} recibe={clamp((c.t - (0.2 + c.dur * 0.62)) / 0.5)} />
      </g>
      <Etiqueta x={680} y={760} lx={850} ly={860} texto="luz verde" k={tramo(c.t, c.dur * 0.55, 0.6)} color={VERDE} ancla="centro" />
    </Svg>
  );
};

// 7. Remate: la hoja completa; lo que sale de ella hacia ti es verde.
const RemateHoja: React.FC<{ c: C }> = ({ c }) => {
  const k = ease("cubic-inout", c.u);
  const salida = [-60, -30, 0, 30, 60];
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#06100B" />
      <Sol x={140} y={340} k={k} id="rh" />
      <g transform={zoomG(k, { x: 540, y: 900, s: 1.1 }, { x: 540, y: 880, s: 0.98 })}>
        <Hoja x={540} y={900} ang={mezclar(30, 24, k)} s={0.95} id="rh" brillo={clamp((c.u - 0.2) / 0.6)} />
        {salida.map((d, i) => { const ang = ((-70 + d) * Math.PI) / 180; const x0 = 540 + d * 3, y0 = 880; return <Rayo key={i} pts={[[x0, y0], [x0 + Math.cos(ang) * 520, y0 + Math.sin(ang) * 520]]} k={tramo(c.t, 0.4 + i * c.dur * 0.12, c.dur * 0.4, "cubic-inout")} color={VERDE} ancho={9} opac={0.8} />; })}
      </g>
    </Svg>
  );
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = {
  "hoja-sol": HojaSol, "luz-blanca": LuzBlanca, "zoom-celula": ZoomCelula, cloroplasto: DentroCloroplasto, absorbe: Absorbe, rebota: Rebota, "remate-hoja": RemateHoja,
};
