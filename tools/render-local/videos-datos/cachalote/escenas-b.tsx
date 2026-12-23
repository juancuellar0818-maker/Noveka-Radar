// Escenas 6 a 9: el barco, el cerebro sin medir, las horas y la vuelta al primer cuadro.
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, aPantalla, brinca, camaraEn, lim, mezcla, sacude, superficie, va, vive } from "@kit/base";
import { Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Burbuja, Cachalote, Cerebro, Craneo, Lancha, Mar, OJO, Onda, Zetas } from "./dibujos";
import { Grupo, PRINCIPAL, type E } from "./escenas";
const parp = (f: number, t: number) => 1 - 0.95 * Math.exp(-Math.pow((f - t) / 2, 2));

/* ═════════ el barco ═════════ */
export const Barco: React.FC<E> = ({ f, d, a }) => {
  const t = a.toco, sp = superficie(700, 9, 430, f / 12), k1 = va(f, a.barco - 8, a.movieron - a.barco + 8, CURVA.viaje), bx = mezcla(mezcla(1500, 960, k1), 742, va(f, a.movieron, t - a.movieron, CURVA.lineal)) - 22 * va(f, t, 30), golpe = va(f, t, 16);
  const cam = camaraEn(f, [{ t: 0, z: 1.12, x: 470, y: 960 }, { t: a.barco + 16, z: 1.0, x: 540, y: 925, curva: "viaje" }, { t: a.hasta - 3, z: 1.05, x: 530, y: 915, curva: "lineal" }, { t: a.hasta - 2, z: 1.75, x: 570, y: 830, curva: "lineal" }, { t: t + 5, z: 1.85, x: 560, y: 830, curva: "lineal" }, { t: t + 17, z: 1.12, x: 530, y: 900, curva: "camara" }, { t: d + 3, z: 1.16, x: 528, y: 900, curva: "lineal" }]);
  const W = [[165, 1085, 0.6], [505, 1062, 0.66], [868, 1170, 0.6]];
  return <Lienzo><Mar f={f} c={["#FFC58A", "#E46A92", "#4B2C98"]} t="#38207E" rayos="#FFF0C0" claro={0.5} y0={640} />
    <Capa cam={cam} fondo><path d={`${sp.linea}L1400 -500L-300 -500Z`} fill="#FFDf9E" /><circle cx={250} cy={596} r={92} fill="#FFF6D0" /><path d={`${sp.linea}L1400 760L-300 760Z`} fill="#F28C8C" opacity={0.5} /></Capa>
    <Capa cam={cam}>{W.map(([x, y, s], i) => { const m = i === 1, ab = m ? va(f, t, 5) : va(f, t + 6 + i * 3, 7); return <g key={i} transform={`translate(${x - (m ? 34 * golpe : 0)} ${y + vive(f, 6, 110, i) + (m ? 26 * golpe : 0)}) rotate(${vive(f, 1.2, 120, i) + (m ? -5 * golpe + sacude(f, t, 5, 12, 12) : 0)}) scale(${i === 0 ? -s : s} ${s})`}><Cachalote f={f} luz={m ? 1 : 0.86} agua="#7A3F98" ojo={ab * parp(f, t + 17)} susto={m ? ab * (1 - 0.5 * va(f, t + 14, 14)) : 0} mira={m ? [0.7, -0.9] : [0.6, -0.5]} fase={i} /></g>; })}
      <path d={`${sp.linea}`} stroke="#FFF6E0" strokeWidth={10} fill="none" /><g transform={`translate(${bx} ${sp.y(bx) - 2}) rotate(${vive(f, 1.4, 46) + sacude(f, t, 3, 14, 14)})`}><Lancha f={f} /></g>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${bx + 270 + i * 50} ${716 + (i % 2) * 16}q24 -14 48 0`} stroke="#FFF6E0" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8 - i * 0.14} />)}
      {f > t && Array.from({ length: 12 }, (_, i) => { const q = lim((f - t - (i % 4)) / 26); return q <= 0 || q >= 1 ? null : <g key={i} transform={`translate(${505 + Math.cos(i * 2.4) * (30 + 110 * q)} ${745 + Math.abs(Math.sin(i * 2.4)) * 90 * q - 30 * q})`}><Burbuja r={7 + (i % 3) * 6} op={1 - q} /></g>; })}
      <Onda f={f} t0={t} x={520} y={742} c="#FFC93C" r={170} />{f < t && <Zetas f={f + 40} x={570} y={880} s={0.6} />}
    </Capa><SombraTitulo color="#5A1F60" op={0.72} />
    <Etiqueta f={f} t0={a.chile} t1={a.grupo} texto="DORMIDOS" x={110} y={1400} color="#FFC93C" a={aPantalla(cam, 505, 1090)} />
    <Etiqueta f={f} t0={a.movieron - 6} t1={a.hasta - 4} texto="QUIETOS" x={110} y={1400} color="#FFC93C" a={aPantalla(cam, 505, 1090)} />
    <Etiqueta f={f} t0={t + 12} texto="¡TOC!" x={130} y={1300} color="#FFC93C" cuerpo={44} a={aPantalla(cam, 505 - 34, 1130)} />
  </Lienzo>;
};

/* ═════════ nadie les ha medido el cerebro ═════════ */
export const Medir: React.FC<E> = ({ f, d, a }) => {
  const S = 2.5, x = 470, y = 1395 + vive(f, 9, 100), ab = va(f, a.nadie - 4, 14), g = brinca(f, a.cerebro - 5), med = va(f, a.medido - 4, 10);
  const cam = camaraEn(f, [{ t: 0, z: 1.5, x: x + OJO[0] * S, y: 1395 + OJO[1] * S }, { t: a.eso, z: 1.35, x: x + OJO[0] * S - 20, y: 1395 + OJO[1] * S, curva: "lineal" }, { t: a.nadie - 5, z: 1.33, x: x + OJO[0] * S - 22, y: 1395 + OJO[1] * S, curva: "lineal" }, { t: a.nadie - 4, z: 0.94, x: 540, y: 915, curva: "lineal" }, { t: d + 3, z: 1.07, x: 530, y: 900, curva: "lineal" }]), cx = x - 28 * S, cy = y - 216 * S;
  const onda = Array.from({ length: 60 }, (_, i) => { const u = i / 59, v = u * 6 + f / 9; return `${i ? "L" : "M"}${(u * 330).toFixed(1)} ${(26 * Math.sin(v * 3) * Math.sin(v * 1.3) + 12 * Math.sin(v * 9)).toFixed(1)}`; }).join("");
  return <Lienzo><Mar f={f} c={["#E79AD8", "#8447BC", "#2E1E78"]} t="#231560" rayos="#FFD9F0" claro={0.36} />
    <Capa cam={cam}><g transform={`translate(${x} ${y}) rotate(${vive(f, 1, 110)}) scale(${S})`}><Cachalote f={f} agua="#6A3FB0" velo={0.42 * ab} dentro={<g opacity={ab}><Craneo /></g>} /></g>
      {f < a.nadie && <Zetas f={f + 50} x={x + 100 * S} y={y - 215 * S} s={1.1} />}
      {ab > 0 && <Halo x={cx} cy={cy} y={cy} r={300 * ab} color="#FF9BB0" op={0.5} {...({} as any)} />}
      <g transform={`translate(${cx} ${cy}) scale(${ab * (0.9 + 0.35 * g) * (1 + vive(f, 0.03, 20))})`}><Cerebro f={f} s={1.35} /></g>
      {med > 0 && [[-60, -46], [0, -74], [62, -42]].map(([u, v], i) => <g key={i}><path d={`M${cx + u} ${cy + v}C${cx + u + 90} ${cy + v - 170} 720 ${600 + i * 30} 800 ${690 + i * 14}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - med} stroke={["#FFC93C", "#8FF3FF", "#B6F25C"][i]} strokeWidth={8} strokeLinecap="round" fill="none" /><circle cx={cx + u} cy={cy + v} r={13 * brinca(f, a.medido - 3 + i * 2)} fill="#fff" stroke="#33203F" strokeWidth={5} /></g>)}
      {med > 0 && <g transform={`translate(800 760) scale(${brinca(f, a.medido)})`}><rect x={-112} y={-86} width={224} height={172} rx={22} fill="#33203F" /><rect x={-98} y={-72} width={196} height={144} rx={14} fill="#10142E" />{f < a.cerebro + 2 ? <svg x={-92} y={-60} width={184} height={120} viewBox="0 -60 330 120"><path d={onda} stroke={C.lima} strokeWidth={9} fill="none" /></svg> : <text textAnchor="middle" y={42} fontFamily={`"Archivo Variable", sans-serif`} fontWeight={900} fontSize={128} fill="#FFC93C" transform={`scale(${brinca(f, a.cerebro + 2)})`}>?</text>}</g>}
    </Capa><SombraTitulo color="#3A1A6E" />
    <Etiqueta f={f} t0={a.verdad - 6} t1={a.pero - 6} texto="OJO CERRADO" x={110} y={1290} color="#FFB0E0" a={aPantalla(cam, x + OJO[0] * S, y + OJO[1] * S + 6)} />
    <Etiqueta f={f} t0={a.cerebro - 2} texto="SIN MEDIR" x={110} y={1330} color="#FF9BB0" cuerpo={40} a={aPantalla(cam, cx - 10, cy + 40)} />
  </Lienzo>;
};

/* ═════════ menos de dos horas al día: 7,1 % de 24 h = 1,7 h ═════════ */
export const Horas: React.FC<E> = ({ f, d, a }) => {
  const cx = 540, cy = 940, r = 372, k = va(f, 2, a.dos - 2, CURVA.viaje), ang = 25.6, P = (g: number, q: number) => [cx + q * Math.sin((g * Math.PI) / 180), cy - q * Math.cos((g * Math.PI) / 180)], arco = (g0: number, g1: number, q: number) => { const [x0, y0] = P(g0, q), [x1, y1] = P(g1, q); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${q} ${q} 0 ${g1 - g0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const cam = camaraEn(f, [{ t: 0, z: 0.94, x: 540, y: 930 }, { t: d + 3, z: 1.03, x: 540, y: 925, curva: "lineal" }]), mano = 360 * k + ang * brinca(f, a.dos - 1, "suave"), pt = P(ang / 2, r), pop = 1 + 0.35 * Math.exp(-Math.pow((f - a.dos - 3) / 4, 2));
  return <Lienzo><Mar f={f} c={["#5A82EA", "#2440A4", "#0D1458"]} t="#0A0F44" rayos="#C9D9FF" claro={0.3} />
    <Capa cam={cam}><circle cx={cx} cy={cy} r={r} fill="#101A60" opacity={0.55} /><circle cx={cx} cy={cy} r={r} fill="none" stroke="#0D1450" strokeWidth={78} /><circle cx={cx} cy={cy} r={r} fill="none" stroke="#3C58C8" strokeWidth={58} />
      <path d={arco(0, Math.max(0.5, 359 * k), r)} stroke="#6F8CF5" strokeWidth={58} fill="none" opacity={0.75} />
      {f >= a.dos - 2 && <path d={arco(0, ang * brinca(f, a.dos - 2, "suave"), r)} stroke="#FFC93C" strokeWidth={62 * pop} fill="none" />}
      {Array.from({ length: 24 }, (_, i) => { const [x0, y0] = P(i * 15, r - 27), [x1, y1] = P(i * 15, r - (i % 6 ? 6 : -12)); return <path key={i} d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#fff" strokeWidth={i % 6 ? 5 : 10} strokeLinecap="round" opacity={i / 24 <= k ? 1 : 0.45} />; })}
      <g transform={`translate(${cx} ${cy + 8 + vive(f, 7, 60)}) rotate(${vive(f, 2, 80)}) scale(.6)`}><Cachalote f={f} agua="#2440A4" /></g>
      <g transform={`rotate(${mano} ${cx} ${cy})`}><circle cx={cx} cy={cy - r} r={25} fill="#fff" stroke="#0D1450" strokeWidth={8} /></g>
      <Zetas f={f + 40} x={cx - 215} y={cy - 60} s={0.9} />
    </Capa><SombraTitulo color="#0B1254" />
    <Etiqueta f={f} t0={a.dos} texto="7 % DEL DÍA" x={640} y={716} color="#FFC93C" a={aPantalla(cam, pt[0], pt[1])} />
  </Lienzo>;
};

/* ═════════ cierre: abre un ojo y la cámara vuelve al primer cuadro ═════════ */
export const Cierre: React.FC<E> = ({ f, d, a }) => {
  const g = f - d, ex = PRINCIPAL.x + OJO[0] * PRINCIPAL.s, ey = PRINCIPAL.y + OJO[1] * PRINCIPAL.s, ojo = va(f, 2, 5) * (1 - va(f, d - 20, 6)) * parp(f, a.intentes - 2);
  const cam = camaraEn(f, [{ t: 0, x: ex, y: ey + 20, z: 3.3 }, { t: d - 20, x: ex, y: ey + 20, z: 3.05, curva: "lineal" }, { t: d, x: 540, y: 925, z: 1, curva: "camara" }]);
  return <Lienzo><Grupo f={g} cam={cam} ojo={ojo} mira={[0.9 * va(f, a.no, 6), -0.1]} buzoX={531 + 2.6 * g} buzoY={1100 + 90 * (1 - va(f, d - 20, 16))} /><SombraTitulo color="#083E78" op={0.62} /></Lienzo>;
};
