// Escenas 7 a 10: ojos que brillan, una sexta parte, se apaga la luz y los bigotes.
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, Vol, aPantalla, azar, brinca, camaraEn, lim, mezcla, mezclaColor, sacude, suave, useId, va, vive } from "@kit/base";
import { Destello, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Bombillo, Cabeza, Estalla, Fondo, Foton, Gata, Lineas, Linterna, Ondas, Persona, Raton, Vela } from "./dibujos";
type E = { f: number; d: number; a: Record<string, number> };

/* ═════════ por eso brillan ═════════ */
const MATA = (s: number, n: number, w: number, h: number): string => { const r = azar(s), p: [number, number][] = [[-60, 700]]; for (let i = 0; i <= n; i++) p.push([(i / n) * w, -h * (i % 2 ? 1 : 0.62) * (0.8 + r() * 0.35)]); p.push([w + 60, 700]); return suave(p, true, 0.9); };
const M1 = MATA(4, 13, 1300, 150), M2 = MATA(8, 9, 1300, 120), M3 = MATA(21, 15, 1300, 190);
export const Brillan: React.FC<E> = ({ f, d, a }) => {
  const id = useId("br"), on = va(f, a.eso - 1, 5), b = va(f, a.brillan - 2, 6), cam = camaraEn(f, [{ t: 0, z: 1, y: 925 }, { t: a.ojos, z: 1.1, y: 905, curva: "lineal" }, { t: a.brillan + 8, z: 1.38, y: 885, curva: "camara" }, { t: d + 3, z: 1.46, y: 882, curva: "lineal" }]), gx = 540, gy = 870, lx = 800 + vive(f, 8, 50), ly = 1330;
  return <Lienzo><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1040" /><stop offset=".6" stopColor="#1C3A8E" /><stop offset="1" stopColor="#1B6E7A" /></linearGradient><linearGradient id={id + "h"} gradientUnits="userSpaceOnUse" x1={lx} y1={ly} x2={gx - 150} y2={gy - 330}><stop offset="0" stopColor="#FFF3B0" stopOpacity=".85" /><stop offset="1" stopColor="#FFF3B0" stopOpacity="0" /></linearGradient></defs>
    <Capa cam={cam} p={0.5} fondo><rect x={-600} y={-600} width={2300} height={2800} fill={`url(#${id})`} /><Trama caja={[-100, 0, 1300, 1300]} color="#0A1040" op={0.7} g={{ ang: 90, desde: 1000, hasta: 200, max: 0.9 }} />{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 241) % 1100} cy={180 + ((i * 173) % 620)} r={2.5 + (i % 3) * 1.6} fill="#fff" opacity={0.4 + 0.4 * Math.sin(f / 12 + i)} />)}<circle cx={200} cy={620} r={62} fill="#FFF3C9" /><circle cx={226} cy={604} r={54} fill="#142463" /><path d={M3} transform="translate(-110 900)" fill="#16427E" /></Capa>
    <Capa cam={cam}>
      <g transform="translate(-110 1010)"><Vol d={M1} caja={[-70, -200, 1440, 900]} base="#1C7A5C" sombra="#0B3F52" paso={14} ang={80} desde={0.1} hasta={0.6} /></g>
      {on > 0 && <path d={`M${lx - 96} ${ly - 62}L${gx - 720} ${gy - 420}L${gx + 620} ${gy - 700}L${lx + 14} ${ly - 112}Z`} fill={`url(#${id}h)`} opacity={on * (0.9 + 0.06 * Math.sin(f))} />}
      <g transform={`translate(${gx} ${gy}) rotate(${vive(f, 1.5, 70)})`}><Cabeza f={f} luz={0.24 + 0.34 * on} pup={0.95} brillo={b} noche="#0B1440" orejas={[sacude(f, a.eso, 10), sacude(f, a.eso + 2, 8)]} /></g>
      {b > 0 && [-112, 112].map((x) => <g key={x} transform={`translate(${gx + x} ${gy - 8})`}>{Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36 + f * 1.4})`} d={`M-7 -92L0 ${-92 - 80 * b * (0.7 + 0.3 * Math.sin(f / 3 + i))}L7 -92Z`} fill="#D8FF9A" opacity={0.75} />)}</g>)}
      <Estalla f={f} t0={a.brillan} x={gx - 112} y={gy - 8} color="#C9FF7A" r={200} /><Estalla f={f} t0={a.brillan} x={gx + 112} y={gy - 8} color="#C9FF7A" r={200} />
      <g transform="translate(-110 1240)"><Vol d={M2} caja={[-70, -170, 1440, 900]} base="#25A06A" sombra="#0E5A56" canto="#073042" cantoDy={-10} paso={14} ang={80} desde={0.05} hasta={0.5} />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${40 + i * 58} ${40 + ((i * 53) % 200)}q18 -34 40 -30q-6 28 -40 30Z`} fill="#6FE08A" opacity={0.6} />)}</g>
      {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${100 + ((i * 137) % 900) + vive(f, 26, 60 + i * 5, i)} ${1010 + ((i * 71) % 260) + vive(f, 18, 47, i)})`}><circle r={16} fill="#E6FF7A" opacity={0.25 + 0.25 * Math.sin(f / 6 + i)} /><circle r={5} fill="#F6FFC0" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} /></g>)}
      <g transform={`translate(${lx} ${ly + 40}) rotate(${-24 + sacude(f, a.eso, 4)}) scale(1.15)`}><Linterna /></g>
    </Capa><SombraTitulo color="#0A1040" />
    <Etiqueta f={f} t0={a.brillan + 3} texto="LUZ DEVUELTA" x={100} y={1290} a={aPantalla(cam, gx - 112, gy + 20)} />
  </Lienzo>;
};

/* ═════════ una sexta parte ═════════ */
export const Sexta: React.FC<E> = ({ f, d, a }) => {
  const id = useId("sx"), z = 1 + 0.04 * (f / d), P = (x: number, y: number): [number, number] => [540 + (x - 540) * z, 925 + (y - 925) * z], v0 = va(f, a.basta + 2, 7), t = (i: number) => a.luz + i * Math.max(3, (a.tu - a.luz) / 6), n = [0, 1, 2, 3, 4, 5].reduce((s, i) => s + va(f, t(i), 7), 0) / 6, baja = va(f, a.luz - 8, 14, CURVA.viaje), corte = mezcla(1920, 925, baja);
  return <Lienzo><Fondo id={id} c={["#7A3CB8", "#3B2288", "#160E48"]} t="#150C46" cy={740} />
    <g transform={`translate(540 925) scale(${z}) translate(-540 -925)`}>
      <Halo x={790} y={690} r={480 * v0} color="#FFC24A" op={0.5} />
      <g transform={`translate(340 ${mezcla(940, 745, baja)}) scale(${mezcla(0.92, 0.6, baja)})`}><Cabeza f={f} luz={0.3 + 0.7 * v0} pup={mezcla(0.95, 0.6, v0)} mira={[0.8, -0.1]} noche="#1C1440" orejas={[0, sacude(f, a.sexta, 9)]} /></g>
      <g transform={`translate(800 ${mezcla(1130, 830, baja)}) scale(${mezcla(1.6, 1.2, baja)})`}><Vela f={f} k={v0} /></g><Estalla f={f} t0={a.basta + 3} x={800} y={mezcla(960, 690, baja)} color="#FFC93C" r={140} />
      {baja > 0 && <g transform={`translate(0 ${corte - 925})`}><rect x={-100} y={925} width={1280} height={1200} fill="#0F5F86" /><Trama caja={[-60, 925, 1200, 1050]} color="#0A2F5E" g={{ tipo: "radial", cx: 640, cy: 1160, desde: 260, hasta: 900, max: 0.95 }} /><rect x={-100} y={918} width={1280} height={12} fill={C.lima} /><Halo x={720} y={1160} r={640 * n} color="#FFC24A" op={0.7} />
        <g transform="translate(250 1190) scale(.82)"><Persona f={f} luz={0.28 + 0.72 * n} /></g>
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${565 + (i % 3) * 170} ${1120 + Math.floor(i / 3) * 196}) scale(.95)`}><Vela f={f} k={va(f, t(i), 7)} i={i} /></g>)}</g>}
    </g><SombraTitulo color="#160E48" />
    <Etiqueta f={f} t0={a.sexta} texto="EL GATO: 1" x={600} y={560} color="#FFC93C" a={P(796, mezcla(1090, 800, baja))} />
    <Etiqueta f={f} t0={a.necesitas} texto="TÚ: 6" x={100} y={1396} color="#FFC93C" a={P(565, 1330)} />
  </Lienzo>;
};

/* ═════════ se apaga la luz ═════════ */
export const Apaga: React.FC<E> = ({ f, d, a }) => {
  const id = useId("ap"), t = a.luz, on = 1 - va(f, t - 1, 5) - (f < t - 1 ? 0.4 * Math.exp(-Math.pow((f - a.apaga - 4) / 4, 2)) + 0.3 * va(f, a.ultima - 4, t - a.ultima) : 0) /* un solo bajón suave: nada de parpadeo rápido */, L = lim(on), osc = va(f, t, 5), cam = camaraEn(f, [{ t: 0, z: 1.12, y: 905 }, { t: t, z: 1.02, y: 920, curva: "lineal" }, { t: d + 3, z: 1.14, y: 925, curva: "lineal" }]), gy = 1000, bx = 540, by = 610;
  const c = (x: string) => mezclaColor("#050820", x, 0.1 + 0.9 * L), viaja = (p: number) => { const q = (p % 1) * 2; return q < 1 ? [mezcla(bx, 446, q), mezcla(by + 60, gy - 10, q)] : [mezcla(446, 180, q - 1), mezcla(gy - 10, 1180, q - 1)]; };
  return <Lienzo><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c("#3A1F6E")} /><stop offset="1" stopColor={c("#A8486E")} /></linearGradient></defs>
    <Capa cam={cam} p={0.6} fondo><rect x={-500} y={-600} width={2100} height={2800} fill={`url(#${id})`} />{Array.from({ length: 15 }, (_, i) => <rect key={i} x={-240 + i * 110} y={-400} width={42} height={2000} fill={c("#6A2F7E")} opacity={0.35} />)}<rect x={690} y={690} width={220} height={260} rx={10} fill={c("#FFC93C")} /><rect x={712} y={712} width={176} height={216} fill={c("#2F7BFF")} /><path d="M712 928V860Q760 800 800 850Q850 790 888 846V928Z" fill={c("#1FB36B")} /></Capa>
    <Capa cam={cam}><rect x={-500} y={1500} width={2100} height={800} fill={c("#5A2A5E")} /><rect x={-500} y={1500} width={2100} height={16} fill={c("#FFB45E")} /><ellipse cx={540} cy={1560} rx={400} ry={44} fill={c("#3A1640")} />
      {L > 0 && <path d={`M${bx - 100} ${by}L${bx - 460} 1540H${bx + 460}L${bx + 100} ${by}Z`} fill="#FFE39A" opacity={0.2 * L} />}
      <g transform={`translate(540 ${gy}) scale(.86)`}><Gata f={f} luz={0.1 + 0.9 * L} noche="#0A0F34" pup={mezcla(0.4, 1, osc)} brillo={0.75 * L} orejas={[sacude(f, t, 12), sacude(f, t + 2, -12)]} cola={mezcla(1, 0.5, osc)} /></g>
      <g transform={`translate(${bx} ${by}) rotate(${vive(f, 2.4, 70)} 0 -700)`}><Bombillo on={L} /></g>
      {L > 0 && [0, 0.33, 0.66].map((o) => { const [x, y] = viaja(f / 34 + o); return <Foton key={o} f={f} x={x} y={y} s={0.62} />; })}
      {f >= t && f < t + 26 && Array.from({ length: 8 }, (_, i) => { const k = va(f, t, 26); return <circle key={i} cx={bx + Math.cos(i * 0.785) * 90 * k + 20} cy={by + 70 - 130 * k + Math.sin(i * 0.785) * 40} r={18 + 20 * k} fill="#6A74B8" opacity={0.35 * (1 - k)} />; })}
    </Capa><SombraTitulo color="#0A0A2A" />
    <Etiqueta f={f} t0={a.apaga - 2} t1={t - 3} texto="ÚLTIMA LUZ" x={640} y={850} color="#FFD95A" a={aPantalla(cam, bx + 14, by + 34)} />
    <Etiqueta f={f} t0={a.nada - 3} texto="CERO LUZ, CERO BRILLO" x={110} y={1310} color="#B9C6FF" a={aPantalla(cam, 446, gy)} />
  </Lienzo>;
};

/* ═════════ bigotes y oído, todo en líneas ═════════ */
export const Bigotes: React.FC<E> = ({ f, d, a }) => {
  const id = useId("bi"), k = va(f, 0, 26, CURVA.viaje), av = va(f, a.guia - 6, a.big - a.guia + 6, CURVA.viaje), toca = va(f, a.big - 3, 6) * (1 - va(f, a.oido + 6, 12)), oye = va(f, a.oido - 3, 7), gx = 590 - 60 * av, gy = 900;
  const cam = camaraEn(f, [{ t: 0, z: 1.02, x: 570, y: 900 }, { t: a.guia - 6, z: 1.1, x: 570, y: 900, curva: "lineal" }, { t: a.big + 2, z: 1.3, x: 400, y: 950, curva: "camara" }, { t: a.oido - 10, z: 1.32, x: 405, y: 950, curva: "lineal" }, { t: a.oido + 6, z: 1.12, x: 640, y: 850, curva: "camara" }, { t: d + 3, z: 1.16, x: 645, y: 850, curva: "lineal" }]);
  return <Lienzo><Fondo id={id} c={["#101852", "#0A0F38", "#050718"]} t="#040615" cy={900} />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} data-fondo={1} cx={((i * 397) % 1080) + vive(f, 10, 100, i)} cy={((i * 611) % 1500) + 200} r={2 + (i % 3)} fill="#7C93FF" opacity={0.25 + 0.2 * Math.sin(f / 15 + i)} />)}
    <Capa cam={cam}>
      {f > a.guia - 12 && [0, 1, 2].map((i) => { const q = ((f - a.guia + 12) / 60 + i / 3) % 1; return <circle key={i} cx={gx} cy={gy + 60} r={260 + 420 * q} fill="none" stroke="#5C74F0" strokeWidth={4} opacity={0.5 * (1 - q)} />; })}
      <g fill="#0D1545" stroke="#7C93FF" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" opacity={va(f, a.guia - 10, 12)}><path d="M-260 760Q-250 700 -190 704L40 704Q110 706 112 776L112 1010L-260 1010Z" /><path d="M20 940Q22 880 80 880Q146 882 146 944L146 1290Q146 1330 106 1330L-260 1330" /><path d="M96 1330L104 1410M-120 1330V1410" /><path d="M-260 1010H20" /></g>
      <path d="M-200 1412H1400" stroke="#4A5FCC" strokeWidth={7} strokeDasharray="60 22" opacity={k} />
      <g transform={`translate(${gx} ${gy}) rotate(${vive(f, 1.6, 70) - 3 * oye})`}><Lineas f={f} k={k} oreja={-16 * oye + sacude(f, a.oido, 9)} toca={toca} oye={oye} /></g>
      {f > a.big && <><Ondas f={f} t0={a.big} x={170} y={985} r={200} w={11} /><Estalla f={f} t0={a.big} x={170} y={985} color={C.lima} r={150} /></>}
      <g transform={`translate(${960 + vive(f, 5, 11)} 1362)`}><Raton f={f} k={va(f, a.oido - 14, 10)} /></g>
      {oye > 0 && <Ondas f={f} t0={a.oido - 3} x={930} y={1330} r={760} n={4} a0={-2.55} a1={-1.35} w={14} />}
    </Capa><SombraTitulo color="#050718" />
    <Etiqueta f={f} t0={a.tampoco - 2} t1={a.guia - 6} texto="NO VE NADA" x={110} y={1300} color="#B9C6FF" a={aPantalla(cam, gx - 112, gy - 4)} />
    <Etiqueta f={f} t0={a.big + 2} t1={a.oido - 8} texto="BIGOTES" x={600} y={1330} a={aPantalla(cam, gx - 190, gy + 100)} />
    <Etiqueta f={f} t0={a.oido} texto="OÍDO" x={760} y={560} a={aPantalla(cam, gx + 170, gy - 240)} />
  </Lienzo>;
};
void Destello; void brinca;
