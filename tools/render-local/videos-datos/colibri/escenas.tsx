// Escenas del colibrí que se apaga de noche. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, aPantalla, brinca, camaraEn, crece, lim, mancha, mezcla, sacude, tallo, useId, va, vive } from "@kit/base";
import { Contador, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { MenuNoveka } from "@kit/menu";
import { Andes, CUERPO, Cantuta, Colibri, Corazon, Escarcha, Frente, Nevera, Nieve, Onda, Rama, Termometro } from "./dibujos";
type E = { f: number; d: number; a: Record<string, number> };

/* El ave posada: pico hacia arriba, como los colibríes en torpor. Centro 0,0; la rama pasa en y = 62. */
const Posado: React.FC<{ f: number; frio?: number; ojo?: number; hielo?: number; borde?: string; giro?: number; rayos?: number; dentro?: React.ReactNode; esponja?: number; pico?: number }> = ({ giro = 0, hielo = 0, f, ...r }) => <g transform={`rotate(${-44 + giro} 60 60)`}><Colibri f={f} patas {...r} />{hielo > 0 && <Escarcha f={f} k={hielo} />}</g>;
/* Señal de corazón: `lento` separa los latidos. */
const Pulso: React.FC<{ f: number; y: number; paso: number; c: string; v: number }> = ({ f, y, paso, c, v }) => { let s = ""; for (let x = -paso * 2; x < 1200 + paso; x += paso) { const q = x - ((f * v) % paso); s += `${s ? "L" : "M"}${q.toFixed(1)} ${y}h${(paso - 74).toFixed(1)}l12 -20l12 20l10 46l16 -150l14 128l10 -24`; } return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={s} stroke="#0A0F35" strokeWidth={22} opacity={0.5} /><path d={s} stroke={c} strokeWidth={10} /></g>; };

/* ═════════ gancho ═════════ */
const Gancho: React.FC<E> = ({ f, d, a }) => {
  const t = a.manana - 3;
  if (f < t) {
    const cam = camaraEn(f, [{ t: 0, x: 540, y: 935, z: 1.02 }, { t: t + 2, x: 570, y: 900, z: 1.2, curva: "lineal" }]), g = sacude(f, a.pero - 4, 3.2, 14, 12);
    return <Lienzo><Andes f={f} cam={cam} a="noche" astro={[230, 660]} /><Halo x={560} y={860} r={560} color="#8FA2FF" op={0.5} />
      <Capa cam={cam}><g transform={`translate(480 1010) scale(1.16)`}><Rama f={f} y={62} hielo={1} noche={1} /><Posado f={0} frio={0.72} ojo={0} hielo={1} esponja={1} borde="#DCEBFF" giro={-3 + g} /></g></Capa><Nieve f={f} /><SombraTitulo op={0.6} />
      <Etiqueta f={f} t0={3} t1={t - 8} texto="NO REACCIONA" x={110} y={1370} color="#CFE8FF" a={aPantalla(cam, 520, 985)} /></Lienzo>;
  }
  const g = f - t, q = va(g, 0, d - t, CURVA.viaje), cam = camaraEn(g, [{ t: 0, x: 540, y: 960, z: 1.14 }, { t: d - t, x: 560, y: 900, z: 1, curva: "camara" }]);
  return <Lienzo><Andes f={f} cam={cam} a="alba" b="dia" k={0.25 + 0.5 * q} astro={[780, 760]} /><Capa cam={cam}><g transform="translate(480 1010) scale(1.16)"><Rama f={f} y={220} hielo={0.5 * (1 - q)} noche={0.2} /></g>
    <g transform={`translate(${mezcla(420, 600, q)} ${mezcla(1060, 800, q) + vive(f, 8, 20)}) rotate(${mezcla(-34, -14, q)}) scale(1.12)`}><Colibri f={f} vuela /></g>{Array.from({ length: 9 }, (_, i) => <path key={i} d="M0 0q14 -16 34 -12q-8 18 -34 12Z" transform={`translate(${300 + i * 46 - g * (2 + (i % 3))} ${1090 + ((i * 37) % 90) + g * (2 + (i % 4))}) rotate(${i * 40 + g * 5})`} fill={i % 2 ? "#8C7BD0" : "#1FE3B5"} />)}</Capa><SombraTitulo color="#4A2470" op={0.6} /></Lienzo>;
};

/* ═════════ de día: mil latidos ═════════ */
const Dia: React.FC<E> = ({ f, d, a }) => {
  const k = va(f, a.corazon - 6, 9), cam = camaraEn(f, [{ t: 0, x: 540, y: 925, z: 1 }, { t: a.corazon - 6, x: 540, y: 925, z: 1.06, curva: "lineal" }, { t: a.corazon + 8, x: 560, y: 850, z: 1.4, curva: "camara" }, { t: d + 2, x: 560, y: 845, z: 1.48, curva: "lineal" }]);
  const x = mezcla(-260, 470, va(f, -6, 24, CURVA.camara)), y = 920 + vive(f, 12, 46), p = (f % 7) / 7;
  return <Lienzo><Andes f={f} cam={cam} a="dia" astro={[190, 640]} /><Capa cam={cam}>{[[905, 690, 0.7, -24], [880, 1180, 0.8, 16]].map(([cx, cy, s, r], i) => <g key={i} transform={`translate(${cx} ${cy}) rotate(${r}) scale(${s})`}><Cantuta f={f} fase={i} /></g>)}
    <g transform={`translate(${x} ${y}) rotate(-14) scale(1.02)`}><Colibri f={f} vuela rayos={k} dentro={k > 0 ? <g opacity={k} transform="translate(84 4) rotate(14)"><circle r={60 + 12 * p} fill="#FF4B6E" opacity={0.3} /><Corazon p={p} s={0.62} /></g> : undefined} /></g></Capa>
    {k > 0 && <g opacity={k}><Pulso f={f} y={1275} paso={118} c="#FF4B6E" v={17} /></g>}<SombraTitulo color="#12508E" op={0.62} />
    <Etiqueta f={f} t0={a.colibri} t1={a.corazon - 12} texto="COLIBRÍ NEGRO ANDINO" x={110} y={1370} a={aPantalla(cam, x - 10, y + 10)} />
    {f > a.corazon && <Contador f={f} t0={a.corazon + 6} t1={a.mil + 4} hasta={1000} x={110} y={1372} color="#FF8FA6" formato={(n) => `+${Math.round(n).toLocaleString("de-DE")}`.padStart(6, "\u00a0")} rotulo={["LATIDOS", "POR MINUTO"]} />}</Lienzo>;
};

/* ═════════ néctar y noche ═════════ */
const Noche: React.FC<E> = ({ f, d, a }) => {
  const t = a.problema - 4;
  if (f < t) {
    const cam = camaraEn(f, [{ t: 0, x: 560, y: 930, z: 1.06 }, { t: a.tomando - 4, x: 600, y: 930, z: 1.14, curva: "lineal" }, { t: a.tomando + 10, x: 690, y: 920, z: 1.72, curva: "camara" }, { t: t + 2, x: 720, y: 920, z: 1.84, curva: "lineal" }]);
    const c = va(f, a.tomando - 2, 9), n = mezcla(1, 0.25, va(f, a.tomando + 6, t - a.tomando, CURVA.lineal)), y = 940 + vive(f, 5, 40), bx = mezcla(190, 262, va(f, 0, 18, CURVA.camara));
    return <Lienzo><Andes f={f} cam={cam} a="dia" astro={[200, 620]} /><Capa cam={cam}><g transform={`translate(${bx} ${y + 76}) scale(.98)`}><Colibri f={f} vuela /></g>
      <g transform="translate(600 930) rotate(-2) scale(1.16)"><Cantuta f={0} corte={c} nectar={n} />{c > 0 && <g opacity={c}><path d={tallo([[-20, 4], [50, 2], [112, 0]], 15, 7)} fill="#2B2440" /><path d={`M108 0Q150 ${vive(f, 5, 9)} ${168 + vive(f, 14, 9)} -8M108 0Q150 ${vive(f, 5, 9)} ${168 + vive(f, 14, 9)} 8`} stroke="#FFC2CE" strokeWidth={5} strokeLinecap="round" fill="none" />{[0, 1, 2].map((i) => { const u = (f * 0.06 + i / 3) % 1; return <circle key={i} cx={150 - u * 160} cy={0} r={7} fill="#FFC93C" stroke="#8F5A12" strokeWidth={2} opacity={Math.sin(Math.PI * u)} />; })}</g>}</g></Capa><SombraTitulo color="#12508E" op={0.62} />
      <Etiqueta f={f} t0={a.tomando} texto="NÉCTAR" x={110} y={1370} color="#FFC93C" a={aPantalla(cam, 600 + 224 * 1.16, 926)} /></Lienzo>;
  }
  const g = f - t, k = va(g, 2, a.noche - t + 4, CURVA.viaje), fr = va(f, a.frio - 4, 16), cam = camaraEn(g, [{ t: 0, x: 540, y: 925, z: 1 }, { t: a.frio - t, x: 540, y: 930, z: 1.06, curva: "lineal" }, { t: d - t + 2, x: 560, y: 930, z: 1.22, curva: "viaje" }]), ti = fr * (Math.floor(f / 2) % 2 ? 1.6 : -1.6);
  return <Lienzo><Andes f={f} cam={cam} a="dia" b="noche" k={k} astro={[240, mezcla(900, 640, k)]} /><Capa cam={cam}><g transform="translate(900 1090) rotate(38) scale(.9)"><Cantuta f={f} nectar={0} /></g><g transform={`translate(${450 + ti} 1020) scale(1.06)`}><Rama f={f} y={62} noche={k} hielo={0.7 * fr} /><Posado f={f} ojo={f % 50 > 46 ? 0 : 1} frio={0.22 * fr} esponja={fr} borde={k > 0.5 ? "#A9B8FF" : undefined} giro={10} /></g></Capa>{k > 0.9 && <Nieve f={f} op={fr} />}<SombraTitulo op={0.6} />
    <Etiqueta f={f} t0={a.noche} t1={a.no - 8} texto="A 3.800 METROS" x={110} y={1370} color="#CFE8FF" a={aPantalla(cam, 470, 1010)} />
    <Etiqueta f={f} t0={a.no} texto="SIN COMIDA" x={110} y={1370} color="#FF8FA6" a={aPantalla(cam, 900 + 66, 1090 + 78)} /></Lienzo>;
};

/* ═════════ se apaga ═════════ */
const Apaga: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.su - 3, t2 = a.cuerpo - 8;
  if (f < t1) { const k = va(f, a.apaga - 2, 12, CURVA.viaje), cam = camaraEn(f, [{ t: 0, x: 600, y: 860, z: 1.5 }, { t: t1 + 2, x: 600, y: 850, z: 1.72, curva: "lineal" }]);
    return <Lienzo><Andes f={f} cam={cam} a="noche" astro={[220, 620]} /><Halo x={540} y={900} r={620} color="#8FA2FF" op={0.45 * (1 - k)} /><Capa cam={cam}><g transform="translate(480 1020) scale(1.06)"><Rama f={f} y={62} noche={1} hielo={0.8} /><Posado f={f * (1 - k)} ojo={1 - k} frio={0.22 + 0.4 * k} esponja={1} borde="#A9B8FF" giro={mezcla(6, -3, k)} /></g></Capa><rect data-qa="deco" width={1080} height={1920} fill="#050826" opacity={0.34 * k} /><SombraTitulo op={0.6} />
      <Etiqueta f={f} t0={a.apaga} texto="TORPOR" x={110} y={1370} color="#CFE8FF" a={aPantalla(cam, 520, 1000)} /></Lienzo>; }
  if (f < t2) { const g = f - t1, per = mezcla(8, 44, va(f, a.baja - 4, 14)), ph = g < a.baja - t1 ? (g % 8) / 8 : ((f - a.baja) % 40) / 40, fr = va(f, a.baja, a.cien - a.baja, CURVA.viaje), cam = camaraEn(g, [{ t: 0, x: 540, y: 925, z: 1.12 }, { t: t2 - t1, x: 540, y: 925, z: 0.98, curva: "lineal" }]);
    return <Lienzo><rect data-fondo={1} width={1080} height={1920} fill="#170F4A" /><Halo x={540} y={900} r={640} color={fr > 0.5 ? "#5E83E8" : "#FF4B6E"} op={0.5} /><Capa cam={cam}><g transform={`translate(540 ${870 + vive(f, 7, 70)}) rotate(${vive(f, 1.6, 80)}) scale(${crece(g, -8)})`}><Corazon p={ph} s={3.5} frio={0.75 * fr} /></g></Capa><Pulso f={g} y={1290} paso={per * 14} c={fr > 0.5 ? "#8FC4FF" : "#FF4B6E"} v={11} /><SombraTitulo color="#170F4A" op={0.7} />
      <Contador f={f} t0={a.baja - 6} t1={a.cien + 3} desde={1000} hasta={99} x={110} y={1372} color="#8FC4FF" formato={(n) => n < 100 ? "  <100" : Math.round(n).toLocaleString("de-DE").padStart(6, "\u00a0")} rotulo={["LATIDOS", "POR MINUTO"]} /></Lienzo>; }
  /* cámara térmica: el calor se retira hacia adentro */
  const g = f - t2, k = va(f, a.cuerpo, d - a.cuerpo - 8, CURVA.viaje), cam = camaraEn(g, [{ t: 0, x: 560, y: 930, z: 1.05 }, { t: d - t2 + 2, x: 570, y: 920, z: 1.2, curva: "lineal" }]), id = `term`;
  return <Lienzo><rect data-fondo={1} width={1080} height={1920} fill="#120A52" />{Array.from({ length: 22 }, (_, i) => <path key={i} data-fondo={1} d={`M-20 ${300 + i * 76 + vive(f, 10, 70, i)}H1100`} stroke="#2A1C86" strokeWidth={26} opacity={0.5} />)}
    <Capa cam={cam}><g transform="translate(470 1020) scale(1.14)"><path d={tallo([[-700, 140], [-300, 92], [60, 62], [420, 86], [800, 20]], 64, 40)} fill="#2B1FA0" /><g transform="rotate(-47 60 60)"><defs><clipPath id={id}><path d={CUERPO} /></clipPath></defs>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={tallo([[-150, 10], [-250, 10 + (i - 2) * 22], [-370, 10 + (i - 2) * 46]], 34, 44)} fill="#3B2FD0" />)}<path d={tallo([[240, -66], [330, -72], [424, -84]], 26, 6)} fill="#3B2FD0" />
      <path d={CUERPO} fill={["#F0412B", "#4A5CF0"][k > 0.5 ? 1 : 0]} stroke="#8FA2FF" strokeWidth={6} /><g clipPath={`url(#${id})`}><rect x={-200} y={-140} width={470} height={240} fill="#FF9A2E" opacity={1 - k} />{([["#7A3BE0", 1.5], ["#F0412B", 1.1], ["#FF9A2E", 0.76], ["#FFE14D", 0.45]] as const).map(([c, s], i) => <path key={i} d={mancha(230, 120, 11, 0.06, 4, f / 14 + i)} transform={`translate(74 -8) scale(${(s * mezcla(1.5, [0.9, 0.55, 0.3, 0.1][i], k)).toFixed(3)})`} fill={c} />)}</g><circle cx={202} cy={-76} r={15} fill="#120A52" /></g></g></Capa><SombraTitulo color="#120A52" op={0.7} />
    <Etiqueta f={f} t0={a.enfria - 6} texto="PIERDE CALOR" x={110} y={1370} color="#8FC4FF" a={aPantalla(cam, 540, 990)} /></Lienzo>;
};

/* ═════════ tres grados: termómetro, nevera y récord ═════════ */
const Record: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.como - 3, t2 = a.nunca - 3;
  if (f < t1) { const k = va(f, a.uno - 2, a.grados - a.uno + 4, CURVA.viaje), cam = camaraEn(f, [{ t: 0, x: 540, y: 930, z: 1.04 }, { t: t1 + 2, x: 540, y: 920, z: 1.14, curva: "lineal" }]), v = mezcla(38, 3.26, k);
    return <Lienzo><Andes f={f} cam={cam} a="noche" astro={[880, 640]} /><Capa cam={cam}><g transform="translate(380 1040) scale(.92)"><Rama f={f} y={62} noche={1} hielo={1} /><Posado f={0} ojo={0} frio={mezcla(0.4, 0.85, k)} hielo={k} esponja={1} borde="#DCEBFF" giro={-3} /></g><g transform={`translate(820 1180) scale(${1.02 * brinca(f, 0, "suave")})`}><Termometro f={f} k={mezcla(1, 0.06, k)} c={k > 0.6 ? "#4FA8FF" : "#F0412B"} /></g></Capa><Nieve f={f} n={30} /><SombraTitulo op={0.6} />
      <Contador f={f} t0={6} t1={a.grados + 2} desde={38} hasta={3.26} x={110} y={1372} color="#8FD8FF" formato={() => v.toFixed(v < 10 ? 2 : 1).replace(".", ",").padStart(4, "\u00a0")} rotulo={["GRADOS", "CENTÍGRADOS"]} /></Lienzo>; }
  if (f < t2) { const g = f - t1, e = brinca(g, 0, "suave"), cam = camaraEn(g, [{ t: 0, x: 540, y: 950, z: 0.98 }, { t: t2 - t1 + 2, x: 520, y: 960, z: 1.14, curva: "lineal" }]);
    return <Lienzo><rect data-fondo={1} width={1080} height={1920} fill="#FF9A6A" />{Array.from({ length: 9 }, (_, i) => <path key={i} data-fondo={1} d={`M${i * 135} 0V1440`} stroke="#F27E58" strokeWidth={8} />)}<rect data-fondo={1} y={1440} width={1080} height={480} fill="#8A3A4E" /><Capa cam={cam}><g transform={`translate(550 1000) scale(${(0.86 + 0.14 * e).toFixed(3)})`}><Nevera f={f}><g transform="translate(-70 108) scale(.56)"><Posado f={0} ojo={0} frio={0.66} hielo={0.9} esponja={1} giro={-3 + sacude(g, 2, 4)} /></g></Nevera></g></Capa><SombraTitulo color="#8A2F4A" op={0.62} />
      <Etiqueta f={f} t0={a.dentro} texto="IGUAL DE FRÍO" x={110} y={1400} color="#8FD8FF" a={aPantalla(cam, 515, 1090)} /></Lienzo>; }
  const g = f - t2, cam = camaraEn(g, [{ t: 0, x: 620, y: 900, z: 1.5 }, { t: d - t2 + 2, x: 560, y: 930, z: 1.1, curva: "camara" }]);
  return <Lienzo><Andes f={f} cam={cam} a="noche" astro={[230, 640]} /><Halo x={560} y={880} r={620} color="#9FD0FF" op={0.6} /><Capa cam={cam}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -330L26 -520H-26Z" transform={`translate(560 900) rotate(${i * 30 + f * 0.5})`} fill="#CFE8FF" opacity={0.2} />)}<g transform="translate(470 1010) scale(1.1)"><Rama f={f} y={62} noche={1} hielo={1} /><Posado f={0} ojo={0} frio={0.85} hielo={1} esponja={1} borde="#F4FBFF" giro={-3} /></g><Onda f={f} t0={a.fria} x={560} y={930} c="#CFE8FF" r={330} /></Capa><Nieve f={f} /><SombraTitulo op={0.6} />
    <Etiqueta f={f} t0={a.medido} texto="RÉCORD: 3,26 °C" x={110} y={1370} color="#8FD8FF" a={aPantalla(cam, 510, 985)} /></Lienzo>;
};

/* ═════════ tiembla y se calienta ═════════ */
const Tiembla: React.FC<E> = ({ f, d, a }) => {
  const k = va(f, a.tiembla, d - a.tiembla, CURVA.lineal), v = va(f, a.tiembla - 3, 6), dx = v * (f % 2 ? 4.5 : -4.5), cam = camaraEn(f, [{ t: 0, x: 540, y: 930, z: 1.02 }, { t: a.tiembla, x: 560, y: 920, z: 1.1, curva: "lineal" }, { t: a.tiembla + 12, x: 560, y: 920, z: 1.34, curva: "camara" }, { t: d + 2, x: 560, y: 920, z: 1.42, curva: "lineal" }]);
  return <Lienzo><Andes f={f} cam={cam} a="noche" b="alba" k={va(f, 0, d, CURVA.lineal)} astro={[820, mezcla(1000, 760, k)]} /><Halo x={560} y={950} r={560} color="#FF9A3C" op={0.5 * k} /><Capa cam={cam}><g transform="translate(470 1020) scale(1.06)"><Rama f={f} y={62} noche={1 - 0.7 * k} hielo={1 - k} /><g transform={`translate(${dx} ${-dx * 0.5})`}><Posado f={f} ojo={0} frio={0.8 * (1 - k)} hielo={1 - k} esponja={1} borde={k < 0.5 ? "#DCEBFF" : "#FFE3CF"} giro={-3} rayos={0.6 * v} dentro={<g opacity={v}><path d={mancha(104, 58, 10, 0.05, 3, f / 5)} transform="translate(56 6)" fill="#FF6A3C" stroke="#FFE14D" strokeWidth={6} />{[-1, 0, 1].map((i) => <path key={i} d={`M${-24 + i * 6} ${-4 + i * 26}Q40 ${-26 + i * 24} 128 ${4 + i * 18}`} stroke="#FFE14D" strokeWidth={7} strokeLinecap="round" fill="none" />)}</g>} /></g>
    {v > 0 && [0, 1, 2].map((i) => <g key={i} fill="none" stroke="#FFE14D" strokeWidth={8} strokeLinecap="round" opacity={0.35 + 0.5 * (((f >> 2) + i) % 3 === 0 ? 1 : 0)}><path d={`M${-190 - i * 34} ${-80 + i * 20}q-26 40 0 80`} /><path d={`M${250 + i * 34} ${-20 + i * 10}q26 40 0 80`} /></g>)}</g></Capa><SombraTitulo color="#2A1A66" op={0.62} />
    <Etiqueta f={f} t0={a.tiembla} t1={a.puede - 2} texto="MÚSCULOS" x={110} y={1370} color="#FFC93C" a={aPantalla(cam, 540, 980)} />
    {f > a.puede + 6 && <Contador f={f} t0={a.media - 2} t1={a.hora + 12} hasta={30} x={110} y={1372} color="#FFC93C" rotulo={["MINUTOS", "O MENOS"]} />}</Lienzo>;
};

/* ═════════ no estaba muerto ═════════ */
const AlbaFondo: React.FC<{ f: number; cam: any }> = ({ f, cam }) => <Andes f={f} cam={cam} a="alba" b="dia" k={0.3} astro={[800, 720]} />;
const Cierre: React.FC<E> = ({ f, d, a }) => {
  const t = a.estaba2 - 3;
  if (f < t) { const o = brinca(f, a.muerto - 6), cam = camaraEn(f, [{ t: 0, x: 600, y: 850, z: 1.7 }, { t: a.muerto - 6, x: 600, y: 840, z: 1.8, curva: "lineal" }, { t: a.muerto + 6, x: 600, y: 830, z: 2.05, curva: "camara" }, { t: t + 2, x: 600, y: 830, z: 2.1, curva: "lineal" }]);
    return <Lienzo><AlbaFondo f={f} cam={cam} /><Capa cam={cam}><g transform="translate(480 1020) scale(1.06)"><Rama f={f} y={62} noche={0.2} /><Posado f={f} ojo={o} esponja={1 - 0.6 * lim(o)} giro={-3 + 5 * lim(o)} /></g><Onda f={f} t0={a.muerto - 4} x={606} y={830} c={C.lima} r={90} /></Capa><SombraTitulo color="#4A2470" op={0.62} /></Lienzo>; }
  const g = f - t, q = va(g, 0, d - t + 6, CURVA.viaje), cam = camaraEn(g, [{ t: 0, x: 540, y: 960, z: 1.12 }, { t: d - t + 2, x: 540, y: 925, z: 1, curva: "lineal" }]), x = mezcla(440, 620, q), y = mezcla(1040, 850, q) + vive(f, 10, 26);
  return <Lienzo><AlbaFondo f={f} cam={cam} /><Halo x={800} y={720} r={420} color="#FFF0A8" op={0.5} /><Capa cam={cam}><g transform="translate(480 1020) scale(1.06)"><Rama f={f} y={200} noche={0.2} /></g><g transform={`translate(${x} ${y}) rotate(${mezcla(-30, -10, q)}) scale(1.12)`}><Colibri f={f} vuela rayos={0} /></g></Capa><SombraTitulo color="#4A2470" op={0.62} />
    <Etiqueta f={f} t0={a.ahorrando - 2} texto="LISTO PARA VOLAR" x={110} y={1370} a={aPantalla(cam, x + 20, y + 4)} /></Lienzo>;
};

/* ═════════ final: rompe la cuarta pared y abre el menú ═════════ */
const Menu: React.FC<E> = ({ f, d, a }) => <MenuNoveka f={f} d={d} a={a as any} actual="colibri" otros={["ajolote", "cachalote", "gato", "pez-globo", "crispetas", "plantas"]} fondo={<AlbaFondo f={f} cam={{ x: 540, y: 925, z: 1, r: 0 }} />} personaje={(p) => <g transform="translate(0 -110)"><Frente f={f} {...p} /></g>} punta={[0, 180]} grande={1.34} />;

export const ESCENAS: Record<string, React.FC<E>> = { gancho: Gancho, dia: Dia, noche: Noche, apaga: Apaga, record: Record, tiembla: Tiembla, cierre: Cierre, menu: Menu };
