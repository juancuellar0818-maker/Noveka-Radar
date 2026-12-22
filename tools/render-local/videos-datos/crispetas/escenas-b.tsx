// Escenas 7 a 10: espuma, salto, el pop y el grano al revés.
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, aPantalla, azar, brinca, camaraEn, crece, lim, mezcla, mezclaColor, sacude, superficie, useId, va, vive } from "@kit/base";
import { Destello, Etiqueta, Lupa, SombraTitulo } from "@kit/interfaz";
import { Crispeta, Estalla, Fondo, Grano, GranoMini, Llama, Ondas, P2, Vaho } from "./dibujos";
type E = { f: number; d: number; a: Record<string, number> };

/* ═════════ espuma ═════════ */
const BURB = (() => { const r = azar(12), o: P2[] = []; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) o.push([i * 58 + (Math.abs(j) % 2) * 29 + (r() - 0.5) * 12, j * 50 + (r() - 0.5) * 12]); return o; })();
const DEST = "M0 -34Q4 -4 34 0Q4 4 0 34Q-4 4 -34 0Q-4 -4 0 -34Z";
export const Espuma: React.FC<E> = ({ f, d, a }) => {
  const id = useId("es"), t = (i: number) => (i === 7 ? a.alm - 4 : a.alm + 2 + i * ((a.infla + 10 - a.alm) / 7)), frio = va(f, a.dura - 2, 16), S = mezcla(1.15, 1.72, va(f, a.sale, a.infla + 18 - a.sale)), L: P2 = [748, 740], R = 178 * crece(f, a.espuma - 6);
  const cam = camaraEn(f, [{ t: 0, z: 1.42, x: 540, y: 860 }, { t: a.sale, z: 1.3, x: 540, y: 880, curva: "lineal" }, { t: a.infla + 14, z: 0.98, x: 540, y: 925, curva: "camara" }, { t: d + 4, z: 1.04, x: 545, y: 920, curva: "lineal" }]), gx = 490, gy = 965;
  return <Lienzo><Fondo id={id} c={[mezclaColor("#D8502E", "#2A8FB8", frio), mezclaColor("#8E2A5C", "#1F4FA6", frio), mezclaColor("#2C1050", "#131D66", frio)]} t={mezclaColor("#2C1050", "#0E1550", frio)} cy={940} />
    {Array.from({ length: 18 }, (_, i) => <circle key={i} data-fondo={1} cx={((i * 223) % 1080) + vive(f, 14, 90, i)} cy={((((i * 331) % 1300) - f * (0.8 + (i % 3) * 0.4) + 2600) % 1300) + 300} r={5 + (i % 4) * 4} fill={mezclaColor("#FFC98A", "#BFEFFF", frio)} opacity={0.35} />)}
    <Capa cam={cam}><Halo x={gx} y={gy} r={640} color={mezclaColor("#FFB02E", "#BFEFFF", frio)} op={0.4} />
      <ellipse cx={gx} cy={gy + 370} rx={300 * va(f, a.sale, 30)} ry={28} fill="#120A2E" opacity={0.45} />
      <g transform={`translate(${gx} ${gy}) rotate(${vive(f, 2 * (1 - frio), 40)})`}>
        <g transform={`scale(${0.62 * (1 - va(f, a.infla, 16))})`}><Grano f={f} calor={1} infla={0.6} grieta={1} tiembla={1} /></g>
        <g transform={`translate(0 ${-60 * (1 - va(f, a.sale, 18))}) scale(${S * (1 + sacude(f, a.infla + 4, 0.09) + sacude(f, a.dura, 0.05, 7, 6))})`}><Crispeta f={frio > 0.6 ? 0 : f} frio={0.15 + 0.85 * frio} k={(i) => brinca(f, t(i), "suave") * (1 + (1 - frio) * vive(f, 0.03, 22, i))} paso={9} /></g>
        {f > a.alm && frio < 0.8 && [0, 1, 2, 3, 4, 5].map((i) => { const p = ((f - a.alm) / 30 + i / 6) % 1; return <g key={i} transform={`translate(${-250 + i * 100 + 30 * Math.sin(p * 6 + i)} ${-180 - p * 260})`}><Vaho s={0.8 + p} i={i} op={(1 - p) * 0.6 * (1 - frio)} /></g>; })}
      </g>
      {[[-250, -170], [270, -60], [-220, 190], [60, -290], [250, 210]].map(([x, y], i) => { const k = va(f, a.dura + i * 3, 18); return k > 0 && k < 1 ? <path key={i} transform={`translate(${gx + x} ${gy + y}) scale(${Math.sin(k * Math.PI) * 1.4}) rotate(${k * 60})`} d={DEST} fill="#fff" /> : null; })}
    </Capa><SombraTitulo color="#1A0E3C" />
    <Lupa x={L[0]} y={L[1]} r={R}><rect x={500} y={500} width={500} height={500} fill="#EFA64A" /><Trama caja={[560, 550, 380, 380]} color="#B9621E" g={{ ang: 50, desde: 900, hasta: 1220, max: 0.9 }} />
      {BURB.map(([x, y], i) => { const k = mezcla(0.42, 1, va(f, a.espuma - 2 + (i % 9), 18)) * (1 + (1 - frio) * vive(f, 0.07, 18, i)); return <g key={i} transform={`translate(${L[0] + x} ${L[1] + y}) scale(${k})`}><circle r={31} fill="#FFFAEC" /><circle r={25} fill={mezclaColor("#FFD98A", "#FFEFC9", frio)} /><path d="M-15 -4Q-13 -16 0 -17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>; })}</Lupa>
    <Etiqueta f={f} t0={a.sale - 4} t1={a.infla - 3} texto="ALMIDÓN" x={690} y={1260} color={C.crema} a={aPantalla(cam, gx + 40, gy + 30)} />
    <Etiqueta f={f} t0={a.espuma} t1={a.dura - 3} texto="ESPUMA" x={690} y={1010} color="#FFD98A" a={[L[0], L[1] + 60]} />
    <Etiqueta f={f} t0={a.dura} texto="SE ENFRÍA: DURA" x={420} y={1290} color="#BFEFFF" a={aPantalla(cam, gx + 40, gy + 120)} />
  </Lienzo>;
};

/* ═════════ salto con patica ═════════ */
export const Salto: React.FC<E> = ({ f, d, a }) => {
  const id = useId("sa"), PISO = 1240, tS = a.sale - 3, vuela = f >= tS, q = (g: number) => lim((g - tS) / (d - tS + 4)), v = vuela ? q(f) : 0, pr = vuela ? 0 : va(f, a.empuja - 2, tS - a.empuja, CURVA.viaje), pata = brinca(f, a.patica - 6) * (1 - 0.72 * pr), S = 1.16, sube = (u: number) => 1280 * (1.55 * u - 0.62 * u * u);
  const cx = 540 + 90 * v, cy = vuela ? PISO - 250 * S - sube(v) : PISO - (150 + 104 * pata) * S, rot = vuela ? 760 * v : vive(f, 3, 40) - 8 * pr;
  const cam = camaraEn(f, [{ t: 0, z: 1.02, y: 930 }, { t: a.patica + 6, z: 1.22, y: 1020, curva: "camara" }, { t: tS, z: 1.32, y: 1050, curva: "lineal" }, { t: tS + 14, z: 0.98, x: 570, y: 520, curva: "camara" }, { t: d + 4, z: 0.98, x: 610, y: -270, curva: "lineal" }]), ac = superficie(PISO - 26, 6 + 16 * Math.abs(sacude(f, tS, 1, 14, 14)), 420, f / 9);
  return <Lienzo><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12185E" /><stop offset=".55" stopColor="#3B3BB0" /><stop offset="1" stopColor="#A04A8C" /></linearGradient><clipPath id={id + "k"}><rect x={-700} y={PISO - 90} width={2500} height={90} /></clipPath></defs><rect data-fondo={1} width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1930]} color="#12185E" op={0.7} g={{ ang: 90, desde: 1300, hasta: 200, max: 0.9 }} />
    <Capa cam={cam} p={0.55} fondo>{Array.from({ length: 24 }, (_, i) => <g key={i} transform={`translate(${((i * 263) % 1200) - 60} ${1080 - ((i * 171) % 1900) + vive(f, 16, 70, i)})`}><Vaho s={1 + (i % 4) * 0.5} i={i} op={0.16} color="#CFE0FF" /></g>)}{v > 0 && Array.from({ length: 16 }, (_, i) => <rect key={i + 30} x={((i * 197) % 1100) - 20} y={900 - ((i * 271) % 1900)} width={7} height={190} rx={4} fill="#fff" opacity={0.22} />)}</Capa>
    <Capa cam={cam}>
      <Halo x={540} y={1330} r={600} color="#FF8A2E" op={0.6} />
      <rect x={-700} y={PISO} width={2500} height={54} fill="#C7D0F5" /><rect x={-700} y={PISO + 36} width={2500} height={18} fill="#6D74B8" /><rect x={-700} y={PISO + 54} width={2500} height={900} fill="#140C34" />
      {Array.from({ length: 15 }, (_, i) => <Llama key={i} f={f} x={-60 + i * 88} y={PISO + 190} h={120 + (i % 3) * 22} i={i} />)}
      {[70, 190, 900, 1010, 300].map((x, i) => <g key={i} transform={`translate(${x} ${PISO - 42 - Math.abs(Math.sin(f / 3 + i * 2)) * 9})`}><GranoMini s={2} r={i * 70 + vive(f, 8, 12, i)} /></g>)}
      <path d={ac.area} clipPath={`url(#${id}k)`} fill="#FFB02E" opacity={0.62} /><path d={ac.linea} stroke="#FFE9A8" strokeWidth={7} fill="none" />
      {v > 0 && [4, 3, 2, 1].map((j) => { const u = q(f - j * 2.6); return u > 0 ? <circle key={j} cx={540 + 90 * u} cy={PISO - 250 * S - sube(u) + 60} r={170 - j * 26} fill="#FFF1CE" opacity={0.2 - j * 0.035} /> : null; })}
      <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${S * (1 + 0.07 * pr)} ${S * (1 - 0.06 * pr)})`}><Crispeta f={f} pata={Math.max(0.02, vuela ? 1 : pata)} semilla={9} frio={0.75} /></g>
      {pr > 0 && [-1, 1].map((s) => [0, 1].map((j) => <path key={`${s}${j}`} d={`M${540 + s * (110 + j * 46)} ${PISO - 20}q${s * 22} ${-26 - 16 * pr} 0 ${-52 - 30 * pr}`} stroke={C.lima} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 2 + j)} />))}
      <Estalla f={f} t0={tS} x={540} y={PISO - 20} color="#FFE39A" r={300} n={14} />
      {vuela && Array.from({ length: 12 }, (_, i) => { const p = va(f, tS, 24, CURVA.lineal), an = -Math.PI * (0.1 + (i / 11) * 0.8); return p < 1 ? <circle key={i} cx={540 + Math.cos(an) * 420 * p} cy={PISO - 20 + Math.sin(an) * 330 * p + 330 * p * p} r={13 * (1 - p * 0.5)} fill="#FFC93C" /> : null; })}
      {vuela && <path d={`M${cx - 250} ${cy + 60}A258 258 0 0 1 ${cx + 60} ${cy - 250}`} transform={`rotate(${f * 9} ${cx} ${cy})`} stroke={C.lima} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />}
    </Capa><SombraTitulo color="#12185E" />
    <Etiqueta f={f} t0={a.patica} t1={a.empuja + 14} texto="PATICA DE ALMIDÓN" x={110} y={1370} color={C.crema} a={aPantalla(cam, 545, PISO - 70)} />
    <Etiqueta f={f} t0={a.vueltas - 4} texto="SALTO CON GIRO" x={150} y={1290} a={aPantalla(cam, cx, cy)} />
  </Lienzo>;
};

/* ═════════ el pop es el vapor ═════════ */
export const VaporPop: React.FC<E> = ({ f, d, a }) => {
  const id = useId("vp"), t0 = a.golpe - 1, gx = 540, gy = 950, ten = lim(f / t0), sal = va(f, a.escapa, t0 - a.escapa, CURVA.viaje), G = f >= t0;
  const cam = camaraEn(f, [{ t: 0, z: 1.3, y: 900 }, { t: a.escapa, z: 1.46, y: 880, curva: "lineal" }, { t: t0, z: 1.5, y: 875, curva: "lineal" }, { t: t0 + 9, z: 0.98, y: 915, curva: "camara" }, { t: d + 4, z: 1.03, y: 912, curva: "lineal" }]);
  return <Lienzo><Fondo id={id} c={["#2F7BFF", "#1D3FB8", "#0E1656"]} t="#0A1046" cy={880} />
    {G && Array.from({ length: 24 }, (_, i) => <path key={i} data-fondo={1} transform={`translate(540 860) rotate(${i * 15 + f * 0.5})`} d="M-34 -1500L34 -1500L0 -200Z" fill="#9FD0FF" opacity={0.17} />)}
    <Capa cam={cam}><Halo x={gx} y={gy - 80} r={680} color="#CFEBFF" op={0.35 + (G ? 0.3 : 0)} />
      {G && <Ondas f={f} t0={t0} x={gx} y={gy - 90} r={760} n={4} color="#fff" />}
      {f > a.escapa && Array.from({ length: G ? 40 : 10 }, (_, i) => { const t = G ? t0 - 2 + (i % 8) : a.escapa + i * 2, p = va(f, t, G ? 34 + (i % 5) * 5 : 20), an = G ? i * 2.4 : -1.57 + ((i % 5) - 2) * 0.16, R = (G ? 300 + (i % 4) * 95 : 250) * p; return p <= 0 ? null : <g key={i} transform={`translate(${gx + Math.cos(an) * R} ${gy - 130 + Math.sin(an) * R * 1.05})`}><Vaho s={(G ? 1.1 : 0.6) + p * (G ? 1.6 + (i % 3) * 0.4 : 0.8)} i={i} op={G ? 0.95 - 0.4 * p : (1 - p) * 0.9} color="#F4FBFF" /></g>; })}
      <g transform={`translate(${gx + (G ? 0 : Math.sin(f * 2.4) * 5 * ten)} ${gy}) rotate(${G ? sacude(f, t0, 9, 16, 12) : Math.sin(f * 1.9) * 1.6 * ten}) scale(${(0.72 + 0.05 * ten) * (1 + sacude(f, t0, 0.16, 12, 8) + sacude(f, a.pop, 0.1, 10, 7))})`}><Grano f={f} calor={0.8} infla={0.5 * ten} tiembla={ten} grieta={G ? 1 : 0.35 + 0.5 * sal} />{G && <g transform={`translate(0 -120) scale(${1.15 * brinca(f, t0 + 2)})`}><Crispeta f={f} semilla={21} frio={0.6} /></g>}</g>
      <Estalla f={f} t0={t0} x={gx} y={gy - 120} color="#EAF6FF" r={560} n={20} /><Estalla f={f} t0={a.pop} x={gx} y={gy - 100} color={C.lima} r={330} />
    </Capa><SombraTitulo color="#0E1656" /><Destello f={f} t={t0} max={0.8} />
    <Etiqueta f={f} t0={a.vapor} t1={t0 - 2} texto="VAPOR ATRAPADO" x={130} y={1290} color="#BFE6FF" a={aPantalla(cam, 520, 960)} />
    <Etiqueta f={f} t0={t0 + 3} texto="POP = VAPOR" x={330} y={1310} a={aPantalla(cam, 540, 1010)} />
  </Lienzo>;
};

/* ═════════ volteado al revés ═════════ */
export const Reves: React.FC<E> = ({ f, d, a }) => {
  const id = useId("rv"), t = a.volteado - 4, g = va(f, t, 14, CURVA.viaje), sx = Math.cos(g * Math.PI), cr = g > 0.5, cam = camaraEn(f, [{ t: 0, z: 1.02 }, { t: t, z: 1.1, curva: "lineal" }, { t: t + 14, z: 1.18, y: 915, curva: "camara" }, { t: d + 4, z: 1.24, y: 912, curva: "lineal" }]), gx = 540, gy = 915;
  return <Lienzo><Fondo id={id} c={[cr ? "#22B07E" : "#1B8E86", "#0E5F78", "#0A2350"]} t="#081B40" cy={915} />
    {Array.from({ length: 16 }, (_, i) => <g key={i} data-fondo={1} transform={`translate(${(i * 257) % 1080} ${((((i * 389) % 1500) + f * 0.7) % 1700) + 100}) rotate(${f * (i % 2 ? 0.8 : -0.8) + i * 40})`} opacity={0.3}><GranoMini s={0.9 + (i % 3) * 0.35} /></g>)}
    <Capa cam={cam}><Halo x={gx} y={gy} r={600} color="#FFE39A" op={0.42} /><ellipse cx={gx} cy={gy + 400} rx={270} ry={26} fill="#05122E" opacity={0.5} />
      <g transform={`translate(${gx} ${gy + vive(f, 8, 50)}) rotate(${vive(f, 2, 60)}) scale(${Math.max(0.04, Math.abs(sx)) * (1 + sacude(f, t + 14, 0.09))} ${1 + 0.12 * Math.sin(g * Math.PI) - sacude(f, t + 14, 0.09)})`}>
        {!cr ? <g transform="scale(.9)"><Grano f={f} /></g> : <g transform="scale(1.72)"><Crispeta f={f} semilla={33} paso={9} /></g>}
      </g>
      {g > 0 && [0, 1].map((s) => <path key={s} transform={`rotate(${s * 180 + f * 3} ${gx} ${gy})`} d={`M${gx - 396} ${gy + 30}A396 396 0 0 1 ${gx - 60} ${gy - 392}`} stroke={C.lima} strokeWidth={15} strokeLinecap="round" fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - va(f, t + s * 3, 14))} opacity={1 - va(f, a.reves + 12, 12)} />)}
      <Estalla f={f} t0={t + 10} x={gx} y={gy} color="#FFE39A" r={430} n={16} />
    </Capa><SombraTitulo color="#0A2350" />
    <Etiqueta f={f} t0={a.comes - 2} t1={t - 7} texto="CÁSCARA AFUERA" x={130} y={1310} color="#FFC93C" a={aPantalla(cam, 560, 1000)} />
    <Etiqueta f={f} t0={t + 13} texto="ALMIDÓN AFUERA" x={100} y={520} color={C.crema} a={aPantalla(cam, 400, 800)} />
    <Etiqueta f={f} t0={a.reves} texto="CÁSCARA ADENTRO" x={420} y={1310} color="#FFC93C" a={aPantalla(cam, 526, 962)} />
  </Lienzo>;
};
