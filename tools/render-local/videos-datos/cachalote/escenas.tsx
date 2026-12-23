// Escenas 1 a 5 y registro. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, aPantalla, brinca, camaraEn, lim, mezcla, sacude, superficie, va, vive } from "@kit/base";
import { Contador, Etiqueta, Medida, SombraTitulo } from "@kit/interfaz";
import { Aceite, Burbuja, Bus, Buzo, Cachalote, Craneo, Flecha, Mar, ORIFICIO, Onda, P2, Pulmones, Soplo, Zetas } from "./dibujos";
import { Barco, Cierre, Horas, Medir } from "./escenas-b";
export type E = { f: number; d: number; a: Record<string, number> };

/* ── el grupo dormido: el primer cuadro del video y también el último ── */
export const PRINCIPAL = { x: 372, y: 962, s: 0.86 };
export const Grupo: React.FC<{ f: number; cam: ReturnType<typeof camaraEn>; ojo?: number; mira?: P2; buzoX?: number; buzoY?: number }> = ({ f, cam, ojo = 0, mira, buzoX = -400, buzoY = 1100 }) => <>
  <Mar f={f} c={["#8BEAEA", "#1F9BCB", "#133F97"]} t="#0D2C78" />
  <Capa cam={cam} p={0.55} fondo>{([[70, 800, 0.4, 1], [585, 760, 0.42, 3], [1010, 830, 0.38, 5]] as const).map(([x, y, s, q]) => <g key={x} transform={`translate(${x + vive(f, 8, 160, q)} ${y + vive(f, 10, 130, q)}) rotate(${vive(f, 1.6, 170, q)}) scale(${s})`}><Cachalote f={f} luz={0.34} agua="#1C86BC" vista={q === 3 ? "espalda" : "lado"} fase={q} /></g>)}</Capa>
  <Capa cam={cam} p={0.82}><g transform={`translate(${800 + vive(f, 9, 150, 2)} ${930 + vive(f, 12, 120, 2)}) rotate(${vive(f, 1.8, 160, 2)}) scale(-.66 .66)`}><Cachalote f={f} luz={0.74} agua="#1B7FB8" fase={2} /></g></Capa>
  <Capa cam={cam}><g transform={`translate(${PRINCIPAL.x} ${PRINCIPAL.y + vive(f, 9, 120)}) rotate(${vive(f, 1.4, 150)}) scale(${PRINCIPAL.s})`}><Cachalote f={f} ojo={ojo} mira={mira} /></g></Capa>
  <Capa cam={cam} p={1.12}><g transform={`translate(${buzoX} ${buzoY + vive(f, 14, 70)}) rotate(${-6 + vive(f, 3, 50)}) scale(.66)`}><Buzo f={f} /></g></Capa>
</>;

/* ═════════ gancho ═════════ */
const Gancho: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, x: 540, y: 925, z: 1 }, { t: a.muertos + 4, x: 535, y: 922, z: 1.05, curva: "lineal" }, { t: a.siesta - 3, x: 535, y: 922, z: 1.06, curva: "lineal" }, { t: a.siesta - 2, x: 470, y: 800, z: 2.5, curva: "lineal" }, { t: d + 3, x: 466, y: 800, z: 2.2, curva: "lineal" }]), en = f < a.siesta - 6 ? 0 : 1;
  return <Lienzo><Grupo f={f} cam={cam} buzoX={mezcla(520, 900, va(f, -6, d + 20, CURVA.lineal))} />
    <Capa cam={cam}>{en > 0 && <Zetas f={f - a.siesta + 6} x={500} y={700} s={0.6} />}</Capa><SombraTitulo color="#083E78" op={0.62} />
    <Etiqueta f={f} t0={a.siesta} texto="CACHALOTE" x={110} y={1330} a={aPantalla(cam, PRINCIPAL.x - 10, PRINCIPAL.y + 40)} />
  </Lienzo>;
};

/* ═════════ largo como un bus ═════════ */
const Largo: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.02, x: 540, y: 925 }, { t: a.aleta - 5, z: 1.06, x: 540, y: 925, curva: "lineal" }, { t: a.aleta - 4, z: 2.3, x: 400, y: 870, curva: "lineal" }, { t: d + 3, z: 2.55, x: 400, y: 870, curva: "lineal" }]), b = brinca(f, a.bus - 7, "suave"), by = mezcla(2100, 958, b), al = sacude(f, a.bus + 4, 2.5, 13, 10);
  const px = 330, py = 958 + vive(f, 8, 100);
  return <Lienzo><Mar f={f} c={["#C9F7D6", "#22B3A6", "#0D4C86"]} t="#0A3568" />
    <Capa cam={cam} p={0.6} fondo><g transform={`translate(980 ${880 + vive(f, 10, 120)}) scale(.36)`}><Cachalote f={f} luz={0.3} agua="#1A9AA0" vista="espalda" /></g></Capa>
    <Capa cam={cam}><g transform={`translate(${px} ${py}) rotate(${vive(f, 1.2, 130) - al}) scale(.86)`}><Cachalote f={f} agua="#12808F" /></g>
      <g transform={`translate(772 ${by + vive(f, 6, 70)}) rotate(${(1 - b) * 16 + vive(f, 1.2, 90) + al})`}><Bus f={f} /></g>
      {f > a.bus - 7 && Array.from({ length: 12 }, (_, i) => { const q = lim((f - a.bus + 7 - i * 1.5) / 40); return q <= 0 || q >= 1 ? null : <g key={i} transform={`translate(${650 + ((i * 53) % 250) + vive(f, 10, 20, i)} ${1420 - 780 * q})`}><Burbuja r={9 + (i % 4) * 6} op={1 - q} /></g>; })}
      {f < a.aleta - 4 && <Medida f={f} t0={a.parados - 6} de={[560, 526]} a={[560, 1392]} marcas={11} dur={18} />}
      {f >= a.aleta - 3 && <g transform={`translate(${px + 57} ${py - 60})`}><circle r={86 * brinca(f, a.aleta - 3)} fill="none" stroke={C.lima} strokeWidth={6} strokeDasharray="22 14" transform={`rotate(${f * 1.5})`} /></g>}
    </Capa><SombraTitulo color="#075060" op={0.66} />
    <Etiqueta f={f} t0={a.parados - 2} t1={a.aleta - 16} texto="12 METROS" x={490} y={1450} cuerpo={40} a={aPantalla(cam, 610 + 70, 1300)} />
    <Etiqueta f={f} t0={a.aleta - 1} texto="QUIETA" x={620} y={1240} a={aPantalla(cam, px + 60, py - 50)} />
  </Lienzo>;
};

/* ═════════ el aceite que flota ═════════ */
const Tanque: React.FC<E> = ({ f, d, a }) => {
  const S = 2.35, k = va(f, a.llena - 4, a.flota - a.llena, CURVA.viaje), sube = 74 * va(f, a.flota - 2, 16, CURVA.entra), x = 535, y = 1735 - sube + vive(f, 9, 90), abre = va(f, a.cabeza - 3, 12);
  const cam = camaraEn(f, [{ t: 0, z: 0.62, x: 540, y: 1250 }, { t: a.problema + 6, z: 0.94, x: 540, y: 960, curva: "viaje" }, { t: a.llena, z: 1.02, x: 520, y: 925, curva: "lineal" }, { t: d + 3, z: 1.08, x: 520, y: 915, curva: "lineal" }]);
  return <Lienzo><Mar f={f} c={["#A56BE0", "#5733A8", "#231A66"]} t="#1A1250" rayos="#FFE2B0" claro={0.34} />
    <Halo x={470} y={840} r={620 * k} color="#FFC22E" op={0.42} />
    <Capa cam={cam}><g transform={`translate(${x} ${y}) rotate(${vive(f, 1, 90) + sacude(f, a.flota, 2.4, 14, 12)}) scale(${S})`}><Cachalote f={f} agua="#5733A8" velo={0.5 * abre} dentro={<g opacity={abre}><Craneo /><Aceite f={f} k={k} /></g>} /></g>
      {[0, 1, 2].map((i) => { const g = brinca(f, a.flota - 3 + i * 3), q = ((f + i * 8) % 24) / 24; return g <= 0 ? null : <g key={i} transform={`translate(${[205, 850, 925][i]} ${[900, 800, 1010][i] - 60 * q}) scale(${g * (1.15 - i * 0.12)})`} opacity={1 - 0.75 * q * q}><Flecha /></g>; })}
      <Onda f={f} t0={a.flota - 2} x={x - 70} y={y - S * 375} c="#FFD95A" r={260} />
    </Capa><SombraTitulo color="#231558" />
    <Etiqueta f={f} t0={a.aceite - 4} texto="ACEITE" x={110} y={1330} color="#FFC93C" cuerpo={40} a={aPantalla(cam, x - 30 * S, y - 330 * S)} />
  </Lienzo>;
};

/* ═════════ el aire se expande ═════════ */
const Aire: React.FC<E> = ({ f, d, a }) => {
  const s = 0.9, y = 1250 - 90 * va(f, 0, a.aire, CURVA.viaje) - 60 * va(f, a.aire, a.empuja - a.aire, CURVA.lineal) - 66 * va(f, a.empuja - 3, 18), x = 430, k = va(f, a.subir, a.expande + 8 - a.subir, CURVA.viaje), abre = va(f, a.aire - 6, 12), sp = superficie(548, 13, 520, f / 13);
  const cam = camaraEn(f, [{ t: 0, z: 1, x: 540, y: 940 }, { t: a.pulmones, z: 1.12, x: 515, y: 985, curva: "viaje" }, { t: a.empuja - 2, z: 1.12, x: 515, y: 975, curva: "lineal" }, { t: a.empuja + 14, z: 1, x: 540, y: 925, curva: "camara" }, { t: d + 3, z: 1.02, x: 540, y: 925, curva: "lineal" }]);
  return <Lienzo><Mar f={f} c={["#D9FBEF", "#3CB9D6", "#1A53AC"]} t="#123C8E" claro={0.55} y0={500} />
    <Capa cam={cam} fondo><path d={`${sp.linea}L1400 -400L-300 -400Z`} fill="#A9ECFF" /><path d={sp.linea} stroke="#FFFFFF" strokeWidth={13} fill="none" /><path d={sp.linea} transform="translate(0 20)" stroke="#8FF3FF" strokeWidth={8} fill="none" opacity={0.7} /></Capa>
    <Capa cam={cam}><g transform={`translate(${x} ${y}) rotate(${vive(f, 1.4, 80)}) scale(${s})`}><Cachalote f={f} agua="#2C8FC4" velo={0.52 * abre} dentro={<g opacity={abre}><Craneo /><Aceite f={f} k={1} op={0.75} /><Pulmones f={f} k={k} /></g>} /></g>
      {[0, 1, 2, 3].map((i) => { const q = ((f * 0.8 + i * 26) % 104) / 104; return <g key={i} transform={`translate(${800 + vive(f, 16, 44, i * 2) + (i % 2) * 70} ${1480 - 900 * q})`}><Burbuja r={9 + 48 * q * q + 8 * q} op={lim(q * 8) * lim((1 - q) * 9)} /></g>; })}
      {[0, 1].map((i) => { const g = brinca(f, a.empuja - 3 + i * 4), q = ((f + i * 10) % 22) / 22; return g <= 0 ? null : <g key={i} transform={`translate(${[225, 645][i]} ${1330 - 70 * q}) scale(${g * 1.25})`} opacity={1 - 0.7 * q * q}><Flecha c="#FF8FA8" /></g>; })}
    </Capa><SombraTitulo color="#0B4E8E" op={0.8} />
    <Etiqueta f={f} t0={a.pulmones - 3} texto="PULMONES" x={110} y={1400} color="#FF9EB4" a={aPantalla(cam, x - 36, y - 10)} />
    <Etiqueta f={f} t0={a.expande - 2} t1={a.empuja + 2} texto="SE INFLA" x={650} y={1400} color="#8FF3FF" a={aPantalla(cam, x + 16, y - 60)} />
  </Lienzo>;
};

/* ═════════ el truco: soltar burbujas ═════════ */
const Truco: React.FC<E> = ({ f, d, a }) => {
  const s = 0.86, x = 470, t = a.sueltan, N = 8, fin = a.siesta + 4, T = (i: number) => (i ? mezcla(a.unas - 6, fin, (i - 1) / (N - 2)) : t), hechos = Array.from({ length: N }, (_, i) => va(f, T(i), 12)).reduce((p, q) => p + q, 0), y = 985 - 34 * va(f, 0, t, CURVA.lineal) + 9 * hechos + vive(f, 5, 70);
  const cam = camaraEn(f, [{ t: 0, z: 1.75, x: 505, y: 770 }, { t: a.ano, z: 1.95, x: 480, y: 720, curva: "lineal" }, { t: t + 4, z: 2.05, x: 465, y: 640, curva: "viaje" }, { t: a.unas - 5, z: 1.9, x: 465, y: 630, curva: "lineal" }, { t: a.unas - 4, z: 0.92, x: 500, y: 925, curva: "lineal" }, { t: d + 3, z: 1.0, x: 505, y: 930, curva: "lineal" }]), ox = x + ORIFICIO[0] * s, oy = y + ORIFICIO[1] * s;
  return <Lienzo><Mar f={f} c={["#B4F6FF", "#2BA9EA", "#1748B4"]} t="#12389A" claro={0.5} />
    <Capa cam={cam} p={0.6} fondo>{[[60, 900, 0.42], [960, 840, 0.46]].map(([u, v, w], i) => <g key={i} transform={`translate(${u} ${v + vive(f, 9, 110, i)}) scale(${w})`}><Cachalote f={f} luz={0.3} agua="#2E9FE0" vista={i ? "lado" : "espalda"} fase={i} /></g>)}</Capa>
    <Capa cam={cam}><g transform={`translate(${x} ${y}) rotate(${vive(f, 1.2, 100)}) scale(${s})`}><Cachalote f={f} agua="#1F86D0" /></g>
      {Array.from({ length: N }, (_, i) => <g key={i} transform={`translate(${ox + (i % 3) * 5} ${oy})`}><Soplo f={f - T(i)} s={i ? 1.15 : 1.35} dura={i ? 40 : 84} alto={i ? 250 : 300} /></g>)}
      {f < t && f > t - 14 && <g transform={`translate(${ox} ${oy - 4})`}><Burbuja r={24 * va(f, t - 14, 14)} /></g>}
      <Onda f={f} t0={t} x={ox} y={oy} c="#BFF3FF" r={90} />{f > a.unas - 10 && <Zetas f={f - a.unas} x={x + 110} y={y - 170} s={0.8} />}
    </Capa><SombraTitulo color="#0B3E92" op={0.72} />
    <Etiqueta f={f} t0={a.burbujas - 2} t1={a.unas - 8} texto="NARIZ" x={110} y={690} color="#BFF3FF" cuerpo={40} a={aPantalla(cam, ox + 2, oy + 16)} />
    <Contador f={f} t0={a.unas} t1={fin} desde={2} hasta={8} x={520} y={1360} rotulo={["VECES", "POR SIESTA"]} formato={(n) => String(Math.round(n))} color="#8FF3FF" cuerpo={72} />
  </Lienzo>;
};
export const ESCENAS: Record<string, React.FC<E>> = { gancho: Gancho, largo: Largo, aceite: Tanque, aire: Aire, truco: Truco, barco: Barco, medir: Medir, horas: Horas, cierre: Cierre };
