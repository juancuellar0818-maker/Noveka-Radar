// Escenas 1 a 6 y registro. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, Vol, aPantalla, brinca, camaraEn, lim, mancha, mezcla, mezclaColor, sacude, useId, va, vive } from "@kit/base";
import { Destello, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Baston, Espejo, Estalla, Fondo, Foton, Gata, OR, OX, OY, OjoCorte, OjoGigante, RX, TOPE } from "./dibujos";
import { Apaga, Bigotes, Brillan, Sexta } from "./escenas-b";
type E = { f: number; d: number; a: Record<string, number> };
type Cam = ReturnType<typeof camaraEn>;
const parpadeo = (f: number, t: number) => 1 - 0.95 * Math.exp(-Math.pow((f - t) / 2, 2));

/* ═════════ cuarto con ventana (gancho y cierre) ═════════ */
const GY = 905;
const Cuarto: React.FC<{ f: number; cam: Cam; children: React.ReactNode }> = ({ f, cam, children }) => {
  const id = useId("cu");
  return <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#131A5C" /><stop offset=".6" stopColor="#2B2C8E" /><stop offset="1" stopColor="#4A2F86" /></linearGradient><linearGradient id={id + "c"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1550" /><stop offset=".7" stopColor="#2F55D8" /><stop offset="1" stopColor="#7C7BEA" /></linearGradient><clipPath id={id + "v"}><rect x={140} y={470} width={800} height={830} rx={26} /></clipPath></defs>
    <Capa cam={cam} p={0.6} fondo>
      <rect x={-600} y={-700} width={2300} height={2900} fill={`url(#${id})`} /><Trama caja={[-100, 0, 1300, 1600]} color="#0C1148" op={0.7} g={{ tipo: "radial", cx: 540, cy: 880, desde: 420, hasta: 1000, max: 0.95 }} />
      <rect x={106} y={436} width={868} height={898} rx={36} fill="#7A62D8" /><rect x={106} y={436} width={868} height={26} rx={13} fill="#B29CFF" /><rect x={140} y={470} width={800} height={830} rx={26} fill={`url(#${id}c)`} />
      <g clipPath={`url(#${id}v)`}><Halo x={742} y={650} r={420} color="#FFF0B8" op={0.55} /><circle cx={742} cy={650} r={112} fill="#FFF3C9" /><circle cx={712} cy={620} r={20} fill="#EBD79A" /><circle cx={780} cy={680} r={28} fill="#EBD79A" /><circle cx={738} cy={706} r={12} fill="#EBD79A" />
        {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={160 + ((i * 211) % 760)} cy={490 + ((i * 137) % 420)} r={2.5 + (i % 3) * 1.6} fill="#fff" opacity={0.45 + 0.45 * Math.sin(f / 13 + i * 2)} />)}
        {[0, 1].map((i) => <g key={i} transform={`translate(${((f * (0.5 + i * 0.25) + i * 520 + 600) % 1300) - 60} ${760 + i * 130})`} fill="#C9D3FF" opacity={0.28}><path d="M-120 30Q-130 -10 -80 -12Q-60 -54 -10 -40Q30 -70 66 -30Q124 -30 120 30Z" /></g>)}
        <path d="M100 1130Q300 1010 520 1090Q760 1000 980 1110V1340H100Z" fill="#1B2A86" /><path d="M100 1200Q340 1120 560 1180Q800 1110 980 1190V1340H100Z" fill="#111C62" />{Array.from({ length: 16 }, (_, i) => <rect key={i + 40} x={170 + ((i * 97) % 740)} y={1190 + ((i * 41) % 90)} width={9} height={12} rx={2} fill="#FFC93C" opacity={0.5 + 0.4 * Math.sin(f / 16 + i)} />)}</g>
      <path d="M540 470V1300" stroke="#7A62D8" strokeWidth={20} />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s < 0 ? 0 : 1080} 0) scale(${-s} 1)`}><Vol d={`M-300 80L190 80Q${206 + vive(f, 8, 95)} 760 ${120 + vive(f, 10, 95, 1)} 1000Q90 1200 ${132 + vive(f, 8, 95, 2)} 1420L-300 1420Z`} caja={[-300, 70, 530, 1360]} base="#C2356B" sombra="#7E1C56" ang={0} desde={0.5} paso={14}>{[20, 80, 140].map((x) => <path key={x} d={`M${x} 80Q${x + 20} 800 ${x - 20} 1420`} stroke="#8E2059" strokeWidth={12} fill="none" opacity={0.6} />)}</Vol></g>)}
      <rect x={-300} y={64} width={1700} height={26} rx={13} fill="#FFC93C" />
    </Capa>
    <Capa cam={cam}>
      <ellipse cx={540} cy={GY + 628} rx={420} ry={42} fill="#0A0D38" opacity={0.6} />
      <Vol d="M60 1530Q40 1490 120 1484L960 1484Q1040 1490 1020 1530L1050 1700Q1060 1780 980 1784L100 1784Q20 1780 30 1700Z" caja={[10, 1476, 1060, 320]} base="#F2B63C" sombra="#C8702A" canto="#6B2F3E" cantoDy={14} paso={13} ang={70} desde={0.4} /><path d="M90 1530H990" stroke="#FFE39A" strokeWidth={9} strokeLinecap="round" /><rect x={-500} y={1770} width={2100} height={700} fill="#1A1250" />
      {children}
    </Capa></>;
};
const Mirada: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1 }, { t: a.mira - 5, z: 1.08, y: 915, curva: "lineal" }, { t: a.ojos + 5, z: 1.92, y: 912, curva: "camara" }, { t: d + 3, z: 2.02, y: 912, curva: "lineal" }]), b = va(f, a.ojos - 2, 10), base = 0.42;
  return <Lienzo><Cuarto f={f} cam={cam}>
    <g transform={`translate(540 ${GY})`}><Gata f={f} pup={mezcla(0.55, 0.95, va(f, a.mira, 14))} brillo={Math.max(base * (1 - va(f, 14, 20)) + 0.08, b)} parpa={parpadeo(f, a.osc + 4)} orejas={[sacude(f, a.gato, 9), sacude(f, a.total, -9)]} mira={[vive(f, 0.35, 90) * (1 - b), 0]} /></g>
    <Estalla f={f} t0={a.ojos} x={428} y={GY - 8} color="#C9FF7A" r={150} /><Estalla f={f} t0={a.ojos} x={652} y={GY - 8} color="#C9FF7A" r={150} />
  </Cuarto><SombraTitulo color="#0E1450" /></Lienzo>;
};
const Luz: React.FC<E> = ({ f, d, a }) => {
  const g = f - d, cam = camaraEn(f, [{ t: 0, z: 1.75, y: 912 }, { t: a.hay - 6, z: 1.6, y: 914, curva: "lineal" }, { t: d - 4, z: 1, y: 925, curva: "camara" }]), b = va(f, a.brillan - 3, 8), k = mezcla(b, 0.5, va(f, d - 18, 16));
  return <Lienzo><Cuarto f={g} cam={cam}><g transform={`translate(540 ${GY})`}><Gata f={g} pup={mezcla(0.95, 0.55, va(f, d - 24, 20))} brillo={k} /></g><Estalla f={f} t0={a.brillan} x={428} y={GY - 8} color="#C9FF7A" r={150} /><Estalla f={f} t0={a.brillan} x={652} y={GY - 8} color="#C9FF7A" r={150} /></Cuarto><SombraTitulo color="#0E1450" />
    <Etiqueta f={f} t0={a.hay - 2} t1={d - 6} texto="HAY LUZ" x={110} y={1290} a={aPantalla(cam, 440, GY - 4)} /></Lienzo>;
};

/* ═════════ pupila ═════════ */
const Pupila: React.FC<E> = ({ f, d, a }) => {
  const id = useId("pu"), n = va(f, a.noche - 4, 16, CURVA.viaje), pup = 0.98 * va(f, a.abre - 3, a.luna - a.abre + 8, CURVA.viaje) + sacude(f, a.rayita, 0.03), lu = brinca(f, a.luna - 2, "suave");
  const cam = camaraEn(f, [{ t: 0, z: 0.96, y: 905 }, { t: a.noche - 4, z: 1.08, y: 905, curva: "lineal" }, { t: a.abre + 6, z: 0.98, y: 905, curva: "viaje" }, { t: d, z: 1.05, y: 905, curva: "lineal" }]), cx = 540, cy = 900, sx = mezcla(-140, 900, brinca(f, 0, "suave"));
  const mx = 858, my = 1240;
  return <Lienzo><g data-fondo={1}><rect width={1080} height={1920} fill={mezclaColor("#8E9BD0", "#1B2468", n)} /><Trama caja={[-10, 0, 1100, 1930]} color={mezclaColor("#5F6BAA", "#0C1140", n)} op={0.9} g={{ tipo: "radial", cx: 540, cy: 900, ry: 1.4, desde: 330, hasta: 900, max: 0.95 }} /></g>
    <Capa cam={cam}><g transform={`translate(${cx} ${cy}) rotate(${vive(f, 0.8, 80)})`}><OjoGigante f={f} pup={pup} noche={n} /></g>
      {f > a.rayita && f < a.noche && <path d={`M${cx - 58} ${cy - 262}Q${cx - 96} ${cy} ${cx - 58} ${cy + 262}M${cx + 58} ${cy - 262}Q${cx + 96} ${cy} ${cx + 58} ${cy + 262}`} stroke={C.lima} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="26 18" strokeDashoffset={-f * 3} />}
      {lu > 0 && <circle cx={cx} cy={cy} r={226} fill="none" stroke="#FFF0B8" strokeWidth={9} strokeDasharray="30 18" strokeDashoffset={-f * 3} opacity={lim(lu)} />}
    </Capa>
    {n < 1 && <g opacity={1 - n} transform={`translate(${sx} 1330)`}><Halo x={0} y={0} r={330} color="#FFD23C" op={0.8} />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30 + f})`} d="M-13 -112L0 -154L13 -112Z" fill="#FF9A1E" />)}<circle r={92} fill="#FFC93C" /><circle r={92} fill="none" stroke="#FFF0A8" strokeWidth={8} /><Trama caja={[-92, -92, 184, 184]} color="#FF8A1E" paso={11} g={{ ang: 50, desde: 10, hasta: 100, max: 0.8 }} clip={id} /><defs><clipPath id={id}><circle r={92} /></clipPath></defs></g>}
    {lu > 0 && <g transform={`translate(${mx} ${my + 60}) scale(${lu})`}><Halo x={0} y={0} r={280} color="#FFF0B8" op={0.7} /><circle r={112} fill="#C99A5A" cy={7} /><circle r={112} fill="#FFF3C9" /><circle cx={-32} cy={-30} r={21} fill="#EBD79A" /><circle cx={40} cy={28} r={29} fill="#EBD79A" /><circle cx={-14} cy={56} r={13} fill="#EBD79A" /></g>}
    <Estalla f={f} t0={a.luna} x={mx} y={my + 60} color="#FFF0B8" r={190} />
    <SombraTitulo color={mezclaColor("#3A4488", "#0C1140", n)} op={0.85} />
    <Etiqueta f={f} t0={a.rayita - 4} t1={a.noche - 4} texto="PUPILA CERRADA" x={100} y={1290} color="#FFC93C" a={aPantalla(cam, cx, cy + 120)} />
    <Etiqueta f={f} t0={a.abre + 8} texto="PUPILA ABIERTA" x={100} y={1290} a={aPantalla(cam, cx - 60, cy + 110)} />
  </Lienzo>;
};

/* ═════════ el ojo en corte ═════════ */
const Corte: React.FC<E> = ({ f, d, a }) => {
  const id = useId("ct"), k1 = va(f, a.entra - 4, a.luz - a.entra + 12, CURVA.viaje), k2 = va(f, a.enfoca - 4, 15, CURVA.viaje), ret = va(f, a.retina - 1, 8), xl = OX - 138, foco: [number, number] = [OX + OR - 52, OY];
  const cam = camaraEn(f, [{ t: 0, z: 0.98, x: 530, y: 905 }, { t: a.crist, z: 1.06, x: 500, y: 905, curva: "lineal" }, { t: a.enfoca + 8, z: 1.12, x: 540, y: 905, curva: "camara" }, { t: a.retina + 8, z: 1.4, x: 640, y: 905, curva: "camara" }, { t: d + 3, z: 1.46, x: 650, y: 905, curva: "lineal" }]), en = 0.86 + 0.14 * brinca(f, 0, "suave");
  return <Lienzo><Fondo id={id} c={["#6A3FC0", "#3A2590", "#170F4C"]} t="#150C46" cy={900} />
    {Array.from({ length: 22 }, (_, i) => <circle key={i} data-fondo={1} cx={(i * 397) % 1080} cy={(((i * 611) % 1700) - f * (0.5 + (i % 4) * 0.3) + 3400) % 1700 + 120} r={4 + (i % 4) * 3} fill="none" stroke="#D9C9FF" strokeWidth={2.5} opacity={0.3} />)}
    <Capa cam={cam}><Halo x={OX} y={OY} r={620} color="#B58CFF" op={0.4} /><g transform={`translate(${OX} ${OY}) scale(${en}) translate(${-OX} ${-OY})`}><OjoCorte f={f} abre={va(f, a.entra - 8, 14)} lente={va(f, a.crist - 2, 6) * (1 - va(f, a.enfoca + 10, 10))} ret={ret} />
      {[-2, -1, 0, 1, 2].map((i) => { const y = OY + i * 56, x0 = -300, L = xl - x0, x1 = x0 + L * k1; return <g key={i}>{k1 > 0 && <><path d={`M${x0} ${y}L${x1} ${y}`} stroke="#FFD23C" strokeWidth={16} strokeLinecap="round" /><path d={`M${x0} ${y}L${x1} ${y}`} stroke="#FFF6C4" strokeWidth={6} strokeLinecap="round" strokeDasharray="44 30" strokeDashoffset={-f * 9} /></>}{k2 > 0 && <><path d={`M${xl} ${y}L${mezcla(xl, foco[0], k2)} ${mezcla(y, foco[1], k2)}`} stroke="#FFD23C" strokeWidth={14} strokeLinecap="round" /><path d={`M${xl} ${y}L${mezcla(xl, foco[0], k2)} ${mezcla(y, foco[1], k2)}`} stroke="#FFF6C4" strokeWidth={5} strokeDasharray="40 26" strokeDashoffset={-f * 9} /></>}</g>; })}
      {ret > 0 && <><Halo x={foco[0]} y={foco[1]} r={200} color="#FFE36B" op={0.95 * ret} /><circle cx={foco[0]} cy={foco[1]} r={24 + 5 * Math.sin(f / 2)} fill="#FFF6C4" /></>}</g>
      <Estalla f={f} t0={a.retina} x={foco[0]} y={foco[1]} color="#FFE36B" r={190} />
    </Capa><SombraTitulo color="#170F4C" />
    <Etiqueta f={f} t0={a.luz - 2} t1={a.crist - 3} texto="LUZ" x={96} y={1210} color="#FFD95A" a={aPantalla(cam, 150, OY + 112)} />
    <Etiqueta f={f} t0={a.crist} t1={a.retina - 6} texto="CRISTALINO" x={150} y={1290} color="#BFE8FF" a={aPantalla(cam, xl, OY + 132)} />
    <Etiqueta f={f} t0={a.retina} texto="RETINA" x={560} y={1330} color="#FFB45E" a={aPantalla(cam, OX + Math.cos(0.72) * (OR - 50), OY + Math.sin(0.72) * (OR - 50))} />
  </Lienzo>;
};

/* ═════════ retina de cerca: bastones, espejo y rebote ═════════ */
const Mundo: React.FC<{ f: number; cam: Cam; crece?: (i: number) => number; on: (i: number) => number; esp: number; golpe: number; children?: React.ReactNode }> = ({ f, cam, crece = () => 1, on, esp, golpe, children }) => {
  const id = useId("mu");
  return <><Fondo id={id} c={["#4A3AC8", "#2A1F8E", "#120B48"]} t="#100A40" cy={880} />
    <Capa cam={cam} p={0.5} fondo>{Array.from({ length: 16 }, (_, i) => <path key={i} d={mancha(46 + (i % 4) * 16, 50 + (i % 3) * 18, 10, 0.1, i + 1, f / 30)} transform={`translate(${((i * 263) % 1300) - 100} ${360 + ((i * 197) % 520) + vive(f, 9, 80, i)})`} fill="#8E7BE8" opacity={0.16} />)}</Capa>
    <Capa cam={cam}><Espejo f={f} k={esp} golpe={golpe} x={XF} />{Array.from({ length: 16 }, (_, j) => j - 2).map((i) => <Baston key={i} f={f} i={i} k={crece(i)} on={lim(on(i))} />)}{children}</Capa></>;
};
const XF = RX(5) + 45; // hueco por donde se cuela la luz
const prende = (f: number, t: number, dura = 60) => (f < t ? 0 : va(f, t, 5) * (1 - 0.65 * va(f, t + 14, dura)));
const Bastones: React.FC<E> = ({ f, d, a }) => {
  const caen: [number, number][] = [[4, a.atrapan + 8], [7, a.luz + 5], [2, a.debil + 5], [9, a.debil + 12]];
  const cam = camaraEn(f, [{ t: 0, z: 1.12, y: 900 }, { t: a.bast, z: 1.02, y: 925, curva: "viaje" }, { t: a.atrapan + 8, z: 1.24, x: 500, y: 925, curva: "camara" }, { t: d, z: 1.2, x: 540, y: 935, curva: "lineal" }]);
  return <Lienzo><Mundo f={f} cam={cam} esp={0} golpe={-1} crece={(i) => brinca(f, a.ahi - 6 + Math.abs(i - 5.5) * 3.4, "suave")} on={(i) => caen.reduce((s, [j, t]) => s + (i === j ? prende(f, t) : 0), 0)}>
    {caen.map(([j, t], i) => { const p = va(f, t - 24, 24, CURVA.lineal); return f > t - 24 && p < 1 ? <Foton key={i} f={f} x={RX(j)} y={mezcla(300, 860, p)} /> : null; })}
    {Array.from({ length: 5 }, (_, i) => { const p = ((f + i * 23) % 70) / 70; return <circle key={i} cx={120 + i * 210 + vive(f, 20, 60, i)} cy={420 + p * 200} r={9} fill="#FFE36B" opacity={0.7 * Math.sin(p * Math.PI)} />; })}
    {caen.map(([j, t], i) => <Estalla key={i} f={f} t0={t} x={RX(j)} y={870} color="#FFE36B" r={120} />)}
  </Mundo><SombraTitulo color="#120B48" />
    <Etiqueta f={f} t0={a.bast} t1={a.luz - 4} texto="BASTONES" x={680} y={1290} color="#E3B0FF" a={aPantalla(cam, RX(7), 1060)} />
    <Etiqueta f={f} t0={a.luz + 6} texto="LUZ ATRAPADA" x={110} y={1330} color="#FFE36B" a={aPantalla(cam, RX(4), 1090)} />
  </Lienzo>;
};
const CAM0 = { z: 1.2, x: 540, y: 935 };
const Espejito: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.choca + 3, p = va(f, a.escapa - 12, t1 - a.escapa + 12, CURVA.lineal), cam = camaraEn(f, [{ t: 0, ...CAM0 }, { t: a.escapa, z: 1.24, x: 540, y: 930, curva: "lineal" }, { t: t1 + 3, z: 1.24, x: 545, y: 1010, curva: "camara" }, { t: d, z: 1.16, x: 545, y: 1000, curva: "lineal" }]), g = f - t1;
  return <Lienzo><Mundo f={f + 400} cam={cam} esp={va(f, a.escapa, 18)} golpe={g} on={(i) => (i === 9 || i === 2 ? 0.35 * (1 - va(f, 0, 20)) : 0)}>
    {f > a.escapa - 12 && <Foton f={f} x={XF} y={g < 0 ? mezcla(420, TOPE - 24, p) : TOPE - 24 - 34 * Math.abs(Math.sin(g / 7)) * Math.exp(-g / 40)} dy={g < 0 ? -1 : 0} />}
    <Estalla f={f} t0={t1} x={XF} y={TOPE} color="#B8FFE6" r={260} n={16} />
  </Mundo><SombraTitulo color="#120B48" />
    <Etiqueta f={f} t0={a.escapa} t1={a.espejo - 4} texto="SE ESCAPA" x={680} y={700} color="#FFE36B" a={aPantalla(cam, XF, g < 0 ? mezcla(420, TOPE - 24, p) : TOPE - 30)} />
    <Etiqueta f={f} t0={a.tap - 2} texto="TAPETUM: ESPEJO" x={100} y={1370} color="#5CF2C8" a={aPantalla(cam, 330, TOPE + 30)} />
  </Lienzo>;
};
const Rebote: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.bast + 2, p = va(f, a.rebota, t1 - a.rebota, CURVA.sale), x1 = RX(7), cam = camaraEn(f, [{ t: 0, z: 1.16, x: 545, y: 1000 }, { t: t1, z: 1.24, x: 600, y: 950, curva: "viaje" }, { t: d + 3, z: 1.14, x: 560, y: 960, curva: "viaje" }]);
  const mas: [number, number, number][] = [[2, 3, a.otra], [9, 10, a.otra + 6], [4, 5, a.op], [0, 1, a.op + 6]];
  return <Lienzo><Mundo f={f + 500} cam={cam} esp={1} golpe={f - a.rebota} on={(i) => (i === 7 ? prende(f, t1, 200) : 0) + mas.reduce((s, m) => s + (i === m[1] ? prende(f, m[2] + 10, 200) : 0), 0)}>
    {f < t1 && <Foton f={f} x={mezcla(XF, x1, p)} y={mezcla(TOPE - 24, 960, p)} dx={-0.45} dy={0.9} />}<path d={`M${XF} ${TOPE - 24}L${mezcla(XF, x1, p)} ${mezcla(TOPE - 24, 960, p)}`} stroke={C.lima} strokeWidth={8} strokeDasharray="22 16" opacity={1 - va(f, a.op, 12)} />
    <Estalla f={f} t0={t1} x={x1} y={960} color="#FFE36B" r={190} n={14} />
    {mas.map(([i, j, t], n) => { const q = va(f, t, 10, CURVA.lineal), q0 = va(f, t - 9, 9, CURVA.lineal), xa = RX(i) + 45; return f < t - 9 || q >= 1 ? null : <Foton key={n} f={f} s={0.8} x={mezcla(xa, RX(j), q)} y={f < t ? mezcla(700, TOPE - 20, q0) : mezcla(TOPE - 20, 1000, q)} dy={f < t ? -1 : 1} />; })}
    {mas.map(([, j, t], n) => <Estalla key={n} f={f} t0={t + 10} x={RX(j)} y={1000} color="#FFE36B" r={120} />)}
  </Mundo><SombraTitulo color="#120B48" />
    <Etiqueta f={f} t0={a.otra - 4} texto="SEGUNDA OPORTUNIDAD" x={100} y={1350} color="#FFE36B" a={aPantalla(cam, x1, 1040)} />
  </Lienzo>;
};
void Destello;
export const ESCENAS: Record<string, React.FC<E>> = { mirada: Mirada, pupila: Pupila, corte: Corte, bastones: Bastones, espejo: Espejito, rebote: Rebote, brillan: Brillan, sexta: Sexta, apaga: Apaga, bigotes: Bigotes, luz: Luz };
