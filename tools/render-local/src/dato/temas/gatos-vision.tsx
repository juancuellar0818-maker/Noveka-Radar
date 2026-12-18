// Tema: ¿los gatos ven sin luz? (Mito o verdad). Dibujado desde cero para este video.
// Estructuras y pasos según la ficha visual (storyboards/datos/gatos-vision.json → ficha):
// pupila que se abre, córnea, cristalino, retina con bastones y conos, tapetum lucidum que devuelve la luz.
import React from "react";
import { clamp, ease, hexA, mezclar, tramo } from "../../anuncio/ui";
import { azar, Destello, Etiqueta, Fotones, LineaCorte, P, Rayo, zoomG } from "../recetas";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const PIEL = ["#0F1522", "#26324A"], LUNA = "#CFE3FF", BRILLO_OJO = "#A6F27E";
const IRIS = ["#EEF58A", "#A6CF4E", "#4C7A2E"], RETINA = "#F08CA2", TAPETUM = "#5EEAD4", BASTON = "#7FA8FF", CONO = "#FFB86B";
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;

// ── Cuarto de noche con ventana (gancho y remate) ──
const Cuarto: React.FC<{ luz: number; id: string }> = ({ luz, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-v`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LUNA} stopOpacity={0.9 * luz} /><stop offset="1" stopColor="#6E8FC8" stopOpacity={0.55 * luz} /></linearGradient>
      <linearGradient id={`${id}-haz`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LUNA} stopOpacity={0.22 * luz} /><stop offset="1" stopColor={LUNA} stopOpacity={0} /></linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="#070A12" />
    <rect x={0} y={1300} width={1080} height={620} fill="#0A0F1A" />
    <rect x={700} y={590} width={230} height={320} rx={8} fill={`url(#${id}-v)`} stroke="#1C2638" strokeWidth={10} />
    <line x1={815} y1={590} x2={815} y2={910} stroke="#1C2638" strokeWidth={8} /><line x1={700} y1={750} x2={930} y2={750} stroke="#1C2638" strokeWidth={8} />
    <polygon points="700,620 930,880 520,1310 170,1310" fill={`url(#${id}-haz)`} />
  </g>
);

const Gato: React.FC<{ hx: number; hy: number; luz: number; brillo: number; pupila: number; cola: number; id: string }> = ({ hx, hy, luz, brillo, pupila, cola, id }) => {
  const ojos: P[] = [[hx - 58, hy - 5], [hx + 58, hy - 5]];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-piel`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={PIEL[0]} /><stop offset="1" stopColor={mezclarHex(PIEL[0], PIEL[1], 0.35 + 0.65 * luz)} /></linearGradient>
        <radialGradient id={`${id}-iris`}><stop offset="0" stopColor={IRIS[0]} /><stop offset="0.6" stopColor={IRIS[1]} /><stop offset="1" stopColor={IRIS[2]} /></radialGradient>
        <filter id={`${id}-difuso`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation={16} /></filter>
      </defs>
      <path d={`M${hx + 190} ${hy + 370} C${hx + 330} ${hy + 395} ${hx + 390} ${hy + 280 - 70 * cola} ${hx + 300 - 30 * cola} ${hy + 190 - 50 * cola}`} fill="none" stroke={`url(#${id}-piel)`} strokeWidth={46} strokeLinecap="round" />
      <path d={`M${hx - 110} ${hy + 90} C${hx - 230} ${hy + 180} ${hx - 250} ${hy + 330} ${hx - 200} ${hy + 390} L${hx + 200} ${hy + 390} C${hx + 250} ${hy + 330} ${hx + 230} ${hy + 180} ${hx + 110} ${hy + 90} Z`} fill={`url(#${id}-piel)`} />
      <ellipse cx={hx - 70} cy={hy + 388} rx={56} ry={22} fill={PIEL[0]} /><ellipse cx={hx + 70} cy={hy + 388} rx={56} ry={22} fill={`url(#${id}-piel)`} />
      <polygon points={`${hx - 142},${hy - 30} ${hx - 122},${hy - 192} ${hx - 36},${hy - 112}`} fill={`url(#${id}-piel)`} />
      <polygon points={`${hx + 36},${hy - 112} ${hx + 122},${hy - 192} ${hx + 142},${hy - 30}`} fill={`url(#${id}-piel)`} />
      <polygon points={`${hx - 120},${hy - 60} ${hx - 112},${hy - 150} ${hx - 64},${hy - 108}`} fill="#3A2A3A" opacity={0.6} />
      <polygon points={`${hx + 64},${hy - 108} ${hx + 112},${hy - 150} ${hx + 120},${hy - 60}`} fill="#3A2A3A" opacity={0.6} />
      <ellipse cx={hx} cy={hy} rx={152} ry={132} fill={`url(#${id}-piel)`} />
      {/* luz de la ventana en el borde derecho del gato */}
      <path d={`M${hx + 60} ${hy - 120} A152 132 0 0 1 ${hx + 150} ${hy + 20}`} fill="none" stroke={LUNA} strokeOpacity={0.55 * luz} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${hx + 120} ${hy + 110} C${hx + 230} ${hy + 190} ${hx + 250} ${hy + 330} ${hx + 200} ${hy + 388}`} fill="none" stroke={LUNA} strokeOpacity={0.4 * luz} strokeWidth={5} strokeLinecap="round" />
      {ojos.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={62} fill={BRILLO_OJO} opacity={0.75 * brillo} filter={`url(#${id}-difuso)`} />
          <ellipse cx={x} cy={y} rx={40} ry={30} fill={`url(#${id}-iris)`} opacity={0.25 + 0.75 * Math.max(brillo, luz * 0.6)} />
          <ellipse cx={x} cy={y} rx={mezclar(5, 27, pupila)} ry={28} fill="#020305" />
          <ellipse cx={x} cy={y} rx={mezclar(5, 27, pupila) * 0.8} ry={22} fill={BRILLO_OJO} opacity={0.7 * brillo} />
          <circle cx={x - 12} cy={y - 10} r={6} fill="#FFFFFF" opacity={0.6 * luz} />
        </g>
      ))}
      <path d={`M${hx - 14} ${hy + 44} L${hx + 14} ${hy + 44} L${hx} ${hy + 60} Z`} fill="#C98A9A" opacity={0.5 + 0.4 * luz} />
      <path d={`M${hx} ${hy + 60} Q${hx - 16} ${hy + 80} ${hx - 34} ${hy + 72} M${hx} ${hy + 60} Q${hx + 16} ${hy + 80} ${hx + 34} ${hy + 72}`} fill="none" stroke="#5A6A86" strokeWidth={3} opacity={0.6} />
      {[-1, 1].map((s) => [0, 1, 2].map((j) => <line key={`${s}${j}`} x1={hx + s * 46} y1={hy + 58 + j * 8} x2={hx + s * 220} y2={hy + 28 + j * 30} stroke="#CBD5E1" strokeWidth={2} opacity={0.22 + 0.3 * luz} />))}
    </g>
  );
};
function mezclarHex(a: string, b: string, k: number) {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = n(a), B = n(b); return `#${A.map((v, i) => Math.round(mezclar(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join("")}`;
}

// 1. Gancho: el gato en el cuarto oscuro, los ojos brillan; la cámara se acerca a los ojos.
const GatoNoche: React.FC<{ c: C }> = ({ c }) => {
  const k = ease("cubic-inout", c.u);
  return (
    <Svg>
      <g transform={zoomG(k, { x: 520, y: 930, s: 1.22 - 0.03 * Math.sin(Math.min(1, c.u * 6) * Math.PI) }, { x: 500, y: 880, s: 1.6 }, 900)}>
        <Cuarto luz={0.55} id="gn" />
        <Gato hx={470} hy={900} luz={0.55} brillo={0.55 + 0.45 * k} pupila={0.85} cola={k} id="gn" />
      </g>
    </Svg>
  );
};

// 2. La pupila se abre de rendija a casi un círculo; entra más luz.
const Pupila: React.FC<{ c: C }> = ({ c }) => {
  const kp = clamp((c.u - 0.04) / 0.94);
  const rx = mezclar(20, 250, kp);
  const r = azar(7);
  const fibras = Array.from({ length: 110 }, (_, i) => { const a = (i / 110) * Math.PI * 2 + r() * 0.03; return { a, o: 0.15 + r() * 0.35, l: 0.75 + r() * 0.25 }; });
  const rayos = [-3, -2, -1, 0, 1, 2, 3];
  return (
    <Svg>
      <defs>
        <radialGradient id="pu-iris"><stop offset="0.3" stopColor={IRIS[0]} /><stop offset="0.75" stopColor={IRIS[1]} /><stop offset="1" stopColor={IRIS[2]} /></radialGradient>
        <radialGradient id="pu-piel" cx="0.5" cy="0.45" r="0.7"><stop offset="0.45" stopColor="#1A2333" /><stop offset="1" stopColor="#06080D" /></radialGradient>
        <clipPath id="pu-ojo"><path d="M150 820 Q540 450 930 820 Q540 1190 150 820 Z" /></clipPath>
      </defs>
      <g transform={zoomG(c.u, { x: 540, y: 820, s: 1.18 }, { x: 540, y: 820, s: 1.0 })}>
        <rect x={-200} y={0} width={1480} height={1920} fill="url(#pu-piel)" />
        <g clipPath="url(#pu-ojo)">
          <circle cx={540} cy={820} r={340} fill="url(#pu-iris)" />
          {fibras.map((f, i) => <line key={i} x1={540 + Math.cos(f.a) * 130} y1={820 + Math.sin(f.a) * 130} x2={540 + Math.cos(f.a) * 330 * f.l} y2={820 + Math.sin(f.a) * 330 * f.l} stroke="#2E4A1C" strokeWidth={3} opacity={f.o} />)}
          <circle cx={540} cy={820} r={336} fill="none" stroke="#24361A" strokeWidth={14} opacity={0.7} />
          <ellipse cx={540} cy={820} rx={rx} ry={mezclar(300, 280, kp)} fill="#020305" />
          {rayos.map((j, i) => {
            const visible = Math.abs(j) <= kp * 3.4;
            const k = tramo(c.t, 0.3 + i * c.dur * 0.1, 1.4, "cubic-inout");
            return visible ? <Rayo key={i} pts={[[300 + j * 60, 380], [540 + j * rx * 0.28, 820]]} k={k} color={LUNA} ancho={7} opac={0.85} /> : null;
          })}
          <ellipse cx={430} cy={680} rx={54} ry={30} fill="#FFFFFF" opacity={0.75} transform="rotate(-25 430 680)" />
        </g>
        <path d="M150 820 Q540 450 930 820 Q540 1190 150 820 Z" fill="none" stroke="#05070B" strokeWidth={20} />
      </g>
      <Etiqueta x={540 + rx * 0.95} y={700} lx={830} ly={470} texto="pupila" k={tramo(c.t, c.dur * 0.35, 0.8)} color={c.plan.paleta.acento2} ancla="centro" />
    </Svg>
  );
};

// Ojo en corte transversal (vista lateral, la luz entra por la izquierda). Se reutiliza dentro de este video.
const OjoCorte: React.FC<{ corte: number; luz: number; brilloRetina: number; id: string; gris?: number }> = ({ corte, luz, brilloRetina, id, gris = 0 }) => {
  const arco = (r: number, a0: number, a1: number) => `M${560 + r * Math.cos(a0)} ${820 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${560 + r * Math.cos(a1)} ${820 + r * Math.sin(a1)}`;
  const g = (d: number) => (d * Math.PI) / 180;
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#070B14" />
      <defs>
        <radialGradient id={`${id}-vitreo`} cx="0.45" cy="0.5"><stop offset="0" stopColor="#16263D" /><stop offset="1" stopColor="#0B1422" /></radialGradient>
        <clipPath id={`${id}-corte`}><rect x={0} y={480} width={1080} height={700 * corte} /></clipPath>
      </defs>
      <circle cx={560} cy={820} r={324} fill={`url(#${id}-vitreo)`} stroke="#CBD5E1" strokeWidth={8} opacity={1 - corte} /><ellipse cx={420} cy={700} rx={60} ry={28} fill="#FFFFFF" opacity={0.18 * (1 - corte)} transform="rotate(-35 420 700)" />
      <g clipPath={`url(#${id}-corte)`}>
        <circle cx={560} cy={820} r={322} fill={`url(#${id}-vitreo)`} />
        <path d={arco(322, g(-145), g(145))} fill="none" stroke="#CBD5E1" strokeWidth={18} />
        <path d={arco(300, g(-72), g(72))} fill="none" stroke={RETINA} strokeWidth={16} opacity={(0.55 + 0.45 * brilloRetina) * (1 - gris)} style={{ filter: `drop-shadow(0 0 ${14 * brilloRetina}px ${RETINA})` }} />
        <path d={arco(300, g(-72), g(72))} fill="none" stroke="#3B4658" strokeWidth={16} opacity={gris} />
        <path d={arco(313, g(-70), g(-8))} fill="none" stroke={TAPETUM} strokeWidth={9} opacity={(0.35 + 0.65 * luz) * (1 - gris)} />
        <path d={arco(313, g(-70), g(-8))} fill="none" stroke="#2B3A4A" strokeWidth={9} opacity={gris} />
        <path d="M298 636 Q170 820 298 1004" fill="rgba(158,197,255,0.12)" stroke="#9EC5FF" strokeWidth={10} />
        <line x1={322} y1={668} x2={322} y2={768} stroke="#86B24F" strokeWidth={22} strokeLinecap="round" />
        <line x1={322} y1={872} x2={322} y2={972} stroke="#86B24F" strokeWidth={22} strokeLinecap="round" />
        <ellipse cx={385} cy={820} rx={56} ry={118} fill="rgba(190,220,255,0.3)" stroke="#BFD8FF" strokeWidth={4} />
      </g>
    </g>
  );
};
const rayosOjo = (dy: number): P[] => [[100, 820 + dy], [236, 820 + dy * 0.92], [385, 820 + dy * 0.78], [858, 820]];

// 3. Corte del ojo: la luz entra por la córnea y la pupila, el cristalino la enfoca en la retina.
const CorteOjo: React.FC<{ c: C }> = ({ c }) => {
  const corte = ease("cubic-inout", clamp(0.18 + (c.t / (c.dur * 0.3)) * 0.82));
  const kr = (i: number) => tramo(c.t, c.dur * 0.2 + i * c.dur * 0.05, c.dur * 0.5, "cubic-inout");
  const llega = clamp((c.t - c.dur * 0.62) / (c.dur * 0.35));
  const a = c.plan.paleta.acento2;
  // Las etiquetas viven fuera del grupo con zoom: sus puntos se pasan a pantalla con la misma cámara.
  const kz = ease("cubic-inout", c.u), zs = Math.exp(mezclar(Math.log(1.08), Math.log(1.32), kz)), zx = mezclar(520, 640, kz), zy = mezclar(830, 820, kz);
  const pant = (x: number, y: number) => ({ x: 540 + zs * (x - zx), y: 820 + zs * (y - zy) });
  const pCor = pant(244, 746), pCri = pant(385, 800), pRet = pant(820, 670);
  return (
    <Svg>
      <g transform={zoomG(kz, { x: 520, y: 830, s: 1.08 }, { x: 640, y: 820, s: 1.32 })}>
        <OjoCorte corte={corte} luz={0.3} brilloRetina={llega} id="co" />
        <LineaCorte k={corte} x0={220} x1={900} y0={480} y1={1180} color={a} />
        {[-70, 0, 70].map((dy, i) => <Rayo key={i} pts={rayosOjo(dy)} k={kr(i)} color={LUNA} ancho={7} />)}
        <Destello x={858} y={820} t={c.t} t0={c.dur * 0.72} color={RETINA} r={46} />
      </g>
      <g opacity={clamp((c.dur - c.t) / 0.45)}>
        <Etiqueta x={pCor.x} y={pCor.y} lx={pCor.x - 20} ly={pCor.y - 190} texto="córnea" k={tramo(c.t, c.dur * 0.3, 0.7)} color={a} ancla="centro" />
        <Etiqueta x={pCri.x} y={pCri.y} lx={pCri.x + 80} ly={pCri.y - 330} texto="cristalino" k={tramo(c.t, c.dur * 0.45, 0.7)} color={a} ancla="centro" />
        <Etiqueta x={pRet.x} y={pRet.y} lx={pRet.x - 40} ly={pRet.y - 120} texto="retina" k={tramo(c.t, c.dur * 0.66, 0.7)} color={a} ancla="centro" />
      </g>
    </Svg>
  );
};

// Capa de fotorreceptores (vista de cerca de la retina). La luz llega desde arriba; detrás, el tapetum.
const COLUMNAS = Array.from({ length: 24 }, (_, i) => ({ x: 120 + i * 36, cono: i % 6 === 3 }));
const Fotorreceptores: React.FC<{ encendido: (i: number) => number; tapetum: number }> = ({ encendido, tapetum }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#070B14" />
    <rect x={60} y={500} width={960} height={640} rx={30} fill="#0E1726" />
    <rect x={60} y={1110} width={960} height={50} rx={14} fill={TAPETUM} opacity={0.25 + 0.75 * tapetum} style={{ filter: `drop-shadow(0 0 ${22 * tapetum}px ${TAPETUM})` }} />
    {COLUMNAS.map((col, i) => {
      const e = encendido(i);
      if (col.cono) return (
        <g key={i}>
          <rect x={col.x - 12} y={600} width={24} height={250} rx={12} fill="#3B2F25" />
          <path d={`M${col.x - 14} 850 L${col.x + 14} 850 L${col.x} 990 Z`} fill={CONO} opacity={0.55 + 0.45 * e} />
        </g>
      );
      return (
        <g key={i}>
          <rect x={col.x - 10} y={560} width={20} height={250} rx={10} fill="#22304A" />
          <rect x={col.x - 10} y={810} width={20} height={280} rx={10} fill={BASTON} opacity={0.35 + 0.65 * e} style={{ filter: e > 0.05 ? `drop-shadow(0 0 ${16 * e}px ${BASTON})` : undefined }} />
          {[0, 1, 2, 3, 4, 5, 6].map((d) => <line key={d} x1={col.x - 9} x2={col.x + 9} y1={830 + d * 36} y2={830 + d * 36} stroke="#0E1726" strokeWidth={3} opacity={0.6} />)}
        </g>
      );
    })}
  </g>
);

// 4. Zoom de escala del ojo a la retina: muchos bastones (luz débil) y pocos conos.
const Retina: React.FC<{ c: C }> = ({ c }) => {
  const kz = ease("cubic-inout", clamp(c.t / (c.dur * 0.32)));
  const capa = clamp((c.t - c.dur * 0.22) / 0.4);
  const a = c.plan.paleta.acento2;
  const llegada = (i: number) => c.dur * 0.38 + (i % 8) * 0.22 + Math.floor(i / 8) * 0.07;
  const encendido = (i: number) => (COLUMNAS[i].cono ? 0.15 : clamp((c.t - (llegada(i) + 0.55)) / 0.4));
  return (
    <Svg>
      <g opacity={1 - capa} transform={zoomG(kz, { x: 560, y: 820, s: 1 }, { x: 858, y: 820, s: 6 })}><OjoCorte corte={1} luz={0.3} brilloRetina={0.6} id="re" /></g>
      <g opacity={capa} transform={zoomG(c.u, { x: 540, y: 830, s: 1.12 }, { x: 540, y: 830, s: 1.0 })}>
        <Fotorreceptores encendido={encendido} tapetum={0.2} />
        {COLUMNAS.map((col, i) => (col.cono ? null : <Fotones key={i} pts={[[col.x, 330], [col.x, 900]]} t={c.t} t0={llegada(i)} n={1} gap={1} viaje={0.6} color={LUNA} r={7} hasta={1} destello estela={6} />))}
      </g>
      <Etiqueta x={COLUMNAS[8].x} y={960} lx={300} ly={1230} texto="bastones" k={tramo(c.t, c.dur * 0.5, 0.7)} color={a} ancla="centro" />
      <Etiqueta x={COLUMNAS[15].x} y={930} lx={760} ly={1230} texto="conos" k={tramo(c.t, c.dur * 0.68, 0.7)} color={CONO} ancla="centro" />
    </Svg>
  );
};

// 5. El tapetum lucidum devuelve la luz que pasó: los bastones la reciben otra vez.
const Tapetum: React.FC<{ c: C }> = ({ c }) => {
  const a = c.plan.paleta.acento2;
  const tap = tramo(c.t, c.dur * 0.25, 0.8);
  const cols = [2, 5, 8, 11, 14, 17, 20];
  const bajada = (j: number) => c.dur * 0.12 + j * 0.28;
  const encendido = (i: number) => {
    if (COLUMNAS[i].cono) return 0.15;
    const j = cols.findIndex((q) => Math.abs(q - i) <= 1);
    if (j < 0) return 0.35;
    const primera = clamp((c.t - (bajada(j) + 0.45)) / 0.3) * 0.5;
    const segunda = clamp((c.t - (bajada(j) + 1.05)) / 0.3) * 0.5;
    return 0.35 + 0.65 * (primera + segunda);
  };
  return (
    <Svg>
      <g transform={zoomG(c.u, { x: 540, y: 900, s: 1.02 }, { x: 540, y: 980, s: 1.2 }, 860)}>
        <Fotorreceptores encendido={encendido} tapetum={tap} />
        {cols.map((ci, j) => {
          const x = COLUMNAS[ci].x;
          const pts: P[] = [[x - 40, 330], [x, 1112], [x + 40, 330]];
          return <g key={j}>
            <Fotones pts={pts} t={c.t} t0={bajada(j)} n={1} gap={1} viaje={1.6} color={LUNA} r={8} hasta={0.92} destello estela={6} />
            <Destello x={x} y={1112} t={c.t} t0={bajada(j) + 0.8} color={TAPETUM} r={40} />
          </g>;
        })}
      </g>
      <Etiqueta x={700} y={1170} lx={620} ly={1260} texto="tapetum lucidum" k={tramo(c.t, c.dur * 0.3, 0.7)} color={TAPETUM} ancla="centro" />
    </Svg>
  );
};

// 6. Sin nada de luz: los rayos se apagan, la retina y el tapetum no tienen qué devolver.
const SinLuz: React.FC<{ c: C }> = ({ c }) => {
  const apaga = clamp((c.u - 0.02) / 0.3);
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#0B1322" />
      <g transform={zoomG(c.u, { x: 640, y: 820, s: 1.3 }, { x: 560, y: 840, s: 0.95 })} opacity={1 - apaga * 0.3}>
        <OjoCorte corte={1} luz={0.9 * (1 - apaga)} brilloRetina={1 - apaga} gris={apaga} id="sl" />
        {[-70, 0, 70].map((dy, i) => <Rayo key={i} pts={rayosOjo(dy)} k={1} cabeza={false} color={LUNA} ancho={7} desvanece={clamp(apaga * 1.3 - i * 0.05)} />)}
      </g>
    </Svg>
  );
};

// 7. Remate: el mismo cuarto; la luz de la ventana se va y el brillo de los ojos se apaga con ella.
const RemateGato: React.FC<{ c: C }> = ({ c }) => {
  const luz = mezclar(0.55, 0.08, ease("cubic-inout", clamp((c.u - 0.05) / 0.9)));
  return (
    <Svg>
      <g transform={zoomG(c.u, { x: 500, y: 900, s: 1.2 }, { x: 470, y: 895, s: 2.1 }, 900)}>
        <Cuarto luz={luz} id="rg" />
        <Gato hx={470} hy={900} luz={luz} brillo={clamp((luz - 0.08) / 0.47)} pupila={mezclar(0.85, 1, c.u)} cola={1 - c.u * 0.5} id="rg" />
      </g>
    </Svg>
  );
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = {
  "gato-noche": GatoNoche, pupila: Pupila, "corte-ojo": CorteOjo, retina: Retina, tapetum: Tapetum, "sin-luz": SinLuz, "remate-gato": RemateGato,
};
