// Escenas 1 a 5 y registro. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, aPantalla, brinca, camaraEn, crece, lim, mezcla, sacude, va, vive } from "@kit/base";
import { Contador, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Agua, Ausente, Burbujas, Cara, Corazon, Fondo, Huevo, Lado, Medula, Onda, PataGrande, ROSADO, Salamandra } from "./dibujos";
import { Censo, Cierre, Densidad, Hogar } from "./escenas-b";
export type E = { f: number; d: number; a: Record<string, number> };
const corte = (f: number, t: number) => f >= t;

/* ═════════ gancho: el cerebro vuelve a crecer, pero desaparecen ═════════ */
const Gancho: React.FC<E> = ({ f, d, a }) => {
  const t = a.aun - 2;
  if (!corte(f, t)) {
    const falta = va(f, a.pierde, 12, CURVA.viaje), brota = va(f, a.vuelve - 2, a.crecer - a.vuelve + 14, CURVA.viaje);
    const cam = camaraEn(f, [{ t: 0, x: 540, y: 925, z: 1 }, { t: a.pierde + 6, x: 540, y: 905, z: 1.12, curva: "camara" }, { t: a.vuelve - 3, x: 540, y: 880, z: 1.2, curva: "lineal" }, { t: a.vuelve + 8, x: 540, y: 840, z: 1.62, curva: "camara" }, { t: t + 2, x: 540, y: 845, z: 1.74, curva: "lineal" }]);
    return <Lienzo><Agua f={f} c={["#7BE3E0", "#1BA0B8", "#0E4A86"]} t="#0A3672" />
      <Capa cam={cam} p={0.7}><Fondo f={f} y={1400} lodo="#2C5B86" planta="#138F86" som="#143A66" /></Capa><Halo x={540} y={860} r={620} color="#FFF3B0" op={0.35} />
      <Capa cam={cam}><g transform={`translate(540 ${925 + vive(f, 9, 80)}) rotate(${vive(f, 1.4, 100) + sacude(f, a.pierde + 2, 4)}) scale(.94)`}><Cara f={f} abre={1} triste={0.75 * falta * (1 - brota)} cerebro={{ falta, brota }} mira={[0, falta > 0.1 && brota < 0.5 ? -0.9 : 0]} /></g>
        <Onda f={f} t0={a.crecer + 8} x={566} y={825} c={C.lima} r={150} /></Capa><SombraTitulo color="#083F6E" op={0.66} />
      <Etiqueta f={f} t0={2} t1={a.vuelve - 8} texto="CEREBRO" x={110} y={1330} a={aPantalla(cam, 512, 862)} />
      <Etiqueta f={f} t0={a.vuelve} texto="CRECE DE NUEVO" x={110} y={1330} a={aPantalla(cam, 566, 852)} /></Lienzo>;
  }
  const g = f - t, cam = camaraEn(g, [{ t: 0, x: 540, y: 925, z: 1.12 }, { t: d - t + 2, x: 540, y: 935, z: 0.96, curva: "lineal" }]);
  const G = [[270, 690, 0.42, 1], [800, 640, 0.4, -1], [800, 1160, 0.46, -1], [250, 1230, 0.44, 1]] as const, td = a.desapareciendo - t;
  return <Lienzo><Agua f={f} c={["#5FC4D8", "#1C6FA8", "#101F62"]} t="#0B1650" /><Capa cam={cam} p={0.7}><Fondo f={f} y={1440} lodo="#2B3F7A" planta="#1B6F92" som="#121C50" /></Capa>
    <Capa cam={cam}>{G.map(([x, y, s, q], i) => { const v = va(g, td - 6 + i * 6, 8, CURVA.lineal); return <g key={i} transform={`translate(${x + vive(f, 8, 90, i)} ${y + vive(f, 10, 80, i)}) scale(${q * s} ${s})`}><g opacity={1 - v}><Lado f={f} fase={i} /></g>{v > 0 && <Ausente f={f} op={0.85 * v} />}</g>; })}
      <g transform={`translate(540 ${935 + vive(f, 7, 80)}) scale(.56)`}><Lado f={f} fase={2} mira={[Math.sin(g / 9), 0]} /></g></Capa><SombraTitulo color="#0E2A66" op={0.66} />
    <Etiqueta f={g} t0={td + 16} texto="YA NO ESTÁN" x={110} y={1400} color="#FFC93C" a={aPantalla(cam, 250 - 60 + vive(f, 8, 90, 3), 1230 + 40 + vive(f, 10, 80, 3))} /></Lienzo>;
};

/* ═════════ el ajolote y sus branquias ═════════ */
const Branquias: React.FC<E> = ({ f, d, a }) => {
  const t = a.penachos - 4, x = mezcla(-420, 520, va(f, -6, a.ajolote + 16, CURVA.entra)) + 0.5 * f, y = 960 + vive(f, 12, 70);
  const cam = camaraEn(f, [{ t: 0, z: 0.98, x: 540, y: 925 }, { t: t, z: 1.05, x: 560, y: 925, curva: "lineal" }, { t: t + 1, z: 2.1, x: 640, y: 880, curva: "lineal" }, { t: a.son, z: 2.25, x: 640, y: 875, curva: "lineal" }, { t: a.son + 10, z: 2.7, x: 600, y: 880, curva: "camara" }, { t: d + 3, z: 2.85, x: 596, y: 880, curva: "lineal" }]);
  const S = 0.88, bx = x + 100 * S, by = y - 70 * S;
  return <Lienzo><Agua f={f} c={["#C5F7D2", "#26B59C", "#0B4F72"]} t="#083A5C" /><Capa cam={cam} p={0.6}><Fondo f={f} y={1330} lodo="#1E6A70" planta="#5CC98A" som="#0C3F50" /></Capa>
    <Capa cam={cam}><g transform={`translate(${x} ${y}) rotate(${vive(f, 1.6, 90) - 3 * (1 - va(f, 0, 24))}) scale(${S})`}><Lado f={f} pulso={va(f, a.son, 8)} mira={[0.4 * Math.sin(f / 13), 0]} /></g><Burbujas f={f + 20} x={x + 420} y={y - 40} n={5} alto={420} ancho={60} />
      {f > a.son && Array.from({ length: 16 }, (_, i) => { const q = ((f + i * 7) % 30) / 30, an = i * 1.9, R = 190 * (1 - q) + 22; return <g key={i} opacity={Math.sin(Math.PI * q)}><circle cx={bx + Math.cos(an) * R} cy={by + Math.sin(an) * R * 0.8} r={9} fill="#8FF3FF" stroke="#0C3F50" strokeWidth={2.5} /></g>; })}</Capa><SombraTitulo color="#06484F" op={0.66} />
    <Etiqueta f={f} t0={a.ajolote} t1={t - 8} texto="AJOLOTE" x={110} y={1330} a={aPantalla(cam, x - 60, y + 30)} />
    <Etiqueta f={f} t0={a.no} t1={a.son - 8} texto="NO SON OREJAS" x={110} y={1330} color="#FFC93C" a={aPantalla(cam, x + 168 * S, y - 62 * S)} />
    <Etiqueta f={f} t0={a.branquias - 6} texto="RESPIRA POR AQUÍ" x={110} y={1330} color="#8FF3FF" a={aPantalla(cam, x + 168 * S, y - 62 * S)} /></Lienzo>;
};

/* ═════════ no termina de crecer ═════════ */
const Larva: React.FC<E> = ({ f, d, a }) => {
  const t = a.puede - 3;
  if (f < t) {
    const k = va(f, a.termina - 4, 18, CURVA.viaje), cam = camaraEn(f, [{ t: 0, z: 1.06, x: 540, y: 930 }, { t: t + 2, z: 0.98, x: 540, y: 925, curva: "lineal" }]), sx = mezcla(280, 640, va(f, 0, t + 6, CURVA.lineal));
    return <Lienzo><rect data-fondo={1} width={1080} height={1920} fill="#F7C46B" /><Agua f={f} c={["#FFE2A0", "#F0A860", "#1C8FA6"]} t="#B4586A" claro={0.15} />
      <Capa cam={cam}><path d="M-300 838C-100 806 200 822 520 812S900 830 1400 806V2300H-300Z" fill="#1B94AE" /><path d="M-300 800C-60 760 260 784 560 772S940 796 1400 764V868C1000 850 700 880 380 862S-60 880 -300 862Z" fill="#7A4A34" stroke="#4A2A2A" strokeWidth={6} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-60 + i * 48} 782q${vive(f, 7, 40, i)} -26 ${6 + vive(f, 9, 40, i)} -44`} stroke="#1FB36B" strokeWidth={9} strokeLinecap="round" fill="none" />)}
        <g transform={`translate(${sx} ${690 + Math.abs(vive(f, 5, 20))}) scale(.62)`}><Salamandra f={f} /></g>
        <path d="M-300 1420C0 1380 400 1440 1400 1400V2300H-300Z" fill="#0B4F72" />
        <g transform={`translate(${520 + vive(f, 14, 90)} ${1120 + vive(f, 10, 70)}) rotate(${vive(f, 2, 80) - 5 * k}) scale(.84)`}><Lado f={f} mira={[0, -0.8]} /></g><Burbujas f={f} x={890} y={1080} n={4} alto={210} ancho={50} /></Capa><SombraTitulo color="#7A3550" op={0.62} />
      <Etiqueta f={f} t0={6} texto="OTRAS SÍ CAMBIAN" x={110} y={530} color="#FFF3B0" a={aPantalla(cam, sx - 20, 690)} />
      <Etiqueta f={f} t0={a.termina} texto="ÉL SE QUEDA ASÍ" x={110} y={1380} a={aPantalla(cam, 480, 1140)} /></Lienzo>;
  }
  const g = f - t, cam = camaraEn(g, [{ t: 0, z: 1.2, x: 540, y: 1000 }, { t: d - t + 2, z: 1.02, x: 540, y: 935, curva: "lineal" }]), tc = a.crias - t, tl = a.todavia - t;
  return <Lienzo><Agua f={f} c={["#FFC7E0", "#C15BB4", "#4A2492"]} t="#381A78" rayos="#FFF0C8" /><Capa cam={cam} p={0.8}><Fondo f={f} y={1360} lodo="#5B2E8A" planta="#8E4FC0" som="#33165E" /></Capa>
    <Capa cam={cam}><g transform={`translate(540 ${800 + vive(f, 9, 70)}) rotate(${vive(f, 1.5, 90)}) scale(.92)`}><Lado f={f} mira={[0, 0.8]} /></g>
      {Array.from({ length: 9 }, (_, i) => { const x = 180 + (i % 5) * 178 + (i > 4 ? 88 : 0), y = 1120 + (i > 4 ? 130 : 0) + (i % 2) * 24, n = brinca(g, tc - 4 + i * 2), h = va(g, tl - 8 + i * 3, 9, CURVA.lineal); return <g key={i} transform={`translate(${x + vive(f, 5, 40, i)} ${y - 46 * h})`}>{h < 1 && <g transform={`scale(${n * (1 + 0.5 * h)})`} opacity={1 - h}><Huevo f={f} i={i} /></g>}{h > 0 && <g transform={`scale(${(i % 2 ? -0.19 : 0.19) * h} ${0.19 * h}) rotate(${vive(f, 9, 26, i)})`}><Lado f={f * 1.8} fase={i} bebe /></g>}</g>; })}</Capa><SombraTitulo color="#5A2470" op={0.64} />
    <Etiqueta f={g} t0={tc} t1={tl - 4} texto="SUS CRÍAS" x={110} y={1370} color="#FFF3B0" a={aPantalla(cam, 180 + vive(f, 5, 40, 0), 1120 - 46 * va(g, tl - 8, 9, CURVA.lineal))} />
    <Etiqueta f={g} t0={a.larva - t - 4} texto="AÚN ES LARVA" x={110} y={1370} a={aPantalla(cam, 420, 815 + vive(f, 9, 70))} /></Lienzo>;
};

/* ═════════ la pata ═════════ */
const PataE: React.FC<E> = ({ f, d, a }) => {
  const k = va(f, a.joven, a.otra - a.joven + 6, CURVA.viaje), h = va(f, a.huesos - 4, 8), m = va(f, a.musculos - 3, 8), n = va(f, a.nervios - 3, 8), ido = va(f, a.pierde + 2, 12, CURVA.sale);
  const cam = camaraEn(f, [{ t: 0, z: 0.86, x: 540, y: 900 }, { t: a.si, z: 0.95, x: 540, y: 900, curva: "camara" }, { t: a.huesos - 6, z: 1.0, x: 540, y: 930, curva: "lineal" }, { t: a.huesos + 4, z: 1.03, x: 540, y: 935, curva: "camara" }, { t: d + 3, z: 1.08, x: 540, y: 935, curva: "lineal" }]), giro = vive(f, 1.6, 60) + sacude(f, a.pierde + 3, 5) + sacude(f, a.otra + 4, 4);
  return <Lienzo><Agua f={f} c={["#8FA8FF", "#3E46C8", "#17145E"]} t="#110E48" rayos="#DCE4FF" claro={0.3} /><Halo x={540} y={920} r={640} color={C.lima} op={0.12 + 0.2 * k} />
    <Capa cam={cam}><g transform={`translate(540 965) scale(.86) rotate(${giro} 0 -470)`}><path d={`M-700 -760H700V-486C420 -420 260 -400 128 -432H-128C-260 -400 -420 -420 -700 -486Z`} fill={ROSADO.som} stroke={ROSADO.canto} strokeWidth={6} /><path d="M-700 -760H700V-540C420 -470 260 -450 100 -470H-100C-260 -450 -420 -470 -700 -540Z" fill={ROSADO.base} />
      <PataGrande f={f} k={k} hueso={h} musculo={m} nervio={n} />
      {f < a.si + 4 && ido < 1 && <g transform={`translate(${ido * 160} ${ido * 620}) rotate(${ido * 40})`} opacity={1 - ido * 0.6}><g clipPath="url(#pcorte)"><defs><clipPath id="pcorte"><path d="M-400 -122H400V900H-400Z" /></clipPath></defs><PataGrande f={f} k={1} hueso={0} musculo={0} nervio={0} /></g></g>}</g>
      <Onda f={f} t0={a.otra + 5} x={540} y={1100} c={C.lima} r={260} /></Capa><SombraTitulo color="#1C1C78" op={0.7} />
    {f > a.si && f < a.huesos - 6 && <Contador f={f} t0={a.joven} t1={a.otra + 6} hasta={6} x={110} y={1340} rotulo={["SEMANAS", "APROX."]} />}
    <Etiqueta f={f} t0={a.huesos} t1={a.musculos - 8} texto="HUESOS" x={110} y={1370} color="#FFF3DC" a={aPantalla(cam, 511, 1000)} />
    <Etiqueta f={f} t0={a.musculos} t1={a.nervios - 8} texto="MÚSCULOS" x={110} y={1370} color="#FF8FA6" a={aPantalla(cam, 479, 974)} />
    <Etiqueta f={f} t0={a.nervios} texto="NERVIOS" x={110} y={1370} color="#FFE14D" a={aPantalla(cam, 540, 1085)} /></Lienzo>;
};

/* ═════════ médula y corazón ═════════ */
const Repara: React.FC<E> = ({ f, d, a }) => {
  const t = a.corazon - 5, k = va(f, a.medula - 2, 14, CURVA.viaje), y = 940 + vive(f, 9, 80);
  if (f < t) {
    const cam = camaraEn(f, [{ t: 0, z: 0.98, x: 540, y: 925 }, { t: a.medula - 4, z: 1.12, x: 530, y: 920, curva: "viaje" }, { t: a.medula + 6, z: 1.7, x: 520, y: 905, curva: "camara" }, { t: t + 2, z: 1.78, x: 520, y: 905, curva: "lineal" }]);
    return <Lienzo><Agua f={f} c={["#6C5BD8", "#3A1E92", "#170A48"]} t="#0F0638" rayos="#D8C8FF" claro={0.26} /><Halo x={540} y={930} r={600} color="#FFD34D" op={0.2 + 0.2 * k} />
      <Capa cam={cam}><g transform={`translate(520 ${y}) rotate(${vive(f, 1.2, 90)}) scale(.92)`}><Lado f={f} rayos={va(f, 0, 9)} dentro={<g opacity={va(f, 2, 8)}><Medula f={f} k={k} /><g transform="translate(196 34)"><Corazon f={f} s={0.42} /></g></g>} /></g><Onda f={f} t0={a.medula + 11} x={520} y={y - 36} c="#FFE14D" r={120} /></Capa><SombraTitulo color="#241064" op={0.7} />
      <Etiqueta f={f} t0={a.repara - 6} texto="MÉDULA ESPINAL" x={110} y={1330} color="#FFE14D" a={aPantalla(cam, 420, y - 38 * 0.92 - 6)} /></Lienzo>;
  }
  const g = f - t, r = va(f, a.dejar - 6, a.cicatriz - a.dejar + 8, CURVA.viaje), cam = camaraEn(g, [{ t: 0, z: 0.86, x: 540, y: 925 }, { t: 9, z: 1.02, x: 540, y: 925, curva: "camara" }, { t: d - t + 2, z: 1.14, x: 545, y: 930, curva: "lineal" }]);
  return <Lienzo><Agua f={f} c={["#FF9AB0", "#B8245E", "#4A0C3E"]} t="#380830" rayos="#FFE0E4" claro={0.3} /><Halo x={540} y={940} r={560 + 30 * Math.sin(f / 4)} color="#FFC2CE" op={0.45} />
    <Capa cam={cam}><g transform={`translate(540 ${930 + vive(f, 8, 60)}) rotate(${vive(f, 2, 70)}) scale(${crece(g, -8)})`}><Corazon f={f} s={4.1} herida={1 - r} />
      {r > 0 && r < 1 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(18 + ((i * 17) % 36)) * 4.1} cy={(20 + ((i * 23) % 54)) * 4.1} r={(12 + (i % 3) * 7) * Math.abs(Math.sin(f / 4 + i))} fill={i % 3 ? "#D9F942" : "#F5FFB0"} stroke="#5B7A10" strokeWidth={3} />)}</g><Onda f={f} t0={a.cicatriz + 4} x={680} y={1090} c="#fff" r={210} /></Capa><SombraTitulo color="#5A0F3C" op={0.68} />
    <Etiqueta f={f} t0={a.corazon} t1={a.dejar - 7} texto="CORAZÓN" x={110} y={1370} color="#FFC2CE" a={aPantalla(cam, 470, 1040)} />
    <Etiqueta f={f} t0={a.cicatriz - 4} texto="SIN CICATRIZ" x={110} y={1370} a={aPantalla(cam, 650, 1085)} /></Lienzo>;
};

export const ESCENAS: Record<string, React.FC<E>> = { gancho: Gancho, branquias: Branquias, larva: Larva, pata: PataE, repara: Repara, hogar: Hogar, densidad: Densidad, censo: Censo, cierre: Cierre };
