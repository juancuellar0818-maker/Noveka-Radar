// Escenas 1 a 5 y registro. Cada escena recibe f (cuadro local), d (duración) y a (anclas de palabras, en cuadros).
import React from "react";
import { Brillo, C, CURVA, Capa, Halo, Lienzo, Trama, Vol, aPantalla, azar, brinca, camaraEn, crece, lim, sacude, mancha, mezcla, mezclaColor, suave, superficie, tallo, useId, va, vive } from "@kit/base";
import { Contador, Destello, Etiqueta, Foco, Lupa, SombraTitulo } from "@kit/interfaz";
import { Chispa, CloroMini, Hoja, Luz, Mariquita, Mata, Retono, Sol } from "./dibujos";
import { Azucar, Cloroplasto, Rebote, Trampa, Vieja } from "./escenas-b";
export type E = { f: number; d: number; a: Record<string, number> };
type P2 = [number, number];
type Cam = ReturnType<typeof camaraEn>;
const AZUL = "#3D8BFF", ROJA = "#FF4A3D", VLUZ = "#6CFF5E";

/* ═════════ jardín (gancho, devuelve, otra) ═════════ */
const PIEDRAS = (() => { const r = azar(9), o: { x: number; y: number; w: number; h: number; q: number; s: number }[] = []; for (let i = 0; i < 90; i++) { const y = 1235 + Math.pow(r(), 1.25) * 420; o.push({ x: -60 + r() * 1200, y, w: 11 + r() * 24, h: 8 + r() * 13, q: r() * 180, s: i }); } return o; })();
const LADO: [number, number, number][] = [[120, 0.95, 0], [945, 1, 2], [255, 0.72, 2], [840, 0.74, 1], [-70, 1.15, 1], [1150, 1.2, 0], [330, 0.5, 0], [765, 0.5, 0]];
const RAICES: number[][] = [[-150, 60, -60, 240, 22], [160, 70, 70, 250, 22], [-290, 90, -90, 130, 15], [300, 80, 110, 140, 15], [30, 330, 20, 200, 18]];
const NUBE = "M-120 22Q-128 -6 -84 -8Q-74 -44 -30 -36Q6 -66 44 -34Q92 -34 90 -4Q132 0 122 22Z";
const Jardin: React.FC<{ f: number; cam: Cam; retonos?: number; ilumina?: number; golpes?: [number, number][]; dentro?: React.ReactNode; bicho?: React.ReactNode }> = ({ f, cam, retonos = -999, ilumina = 0, golpes, dentro, bicho }) => {
  const id = useId("ja"), suelo = superficie(1180, 10, 900, 0.6), col1 = superficie(1075, 34, 760, 1.2), col2 = superficie(1130, 26, 560, 3.1);
  const brotes = (delante: boolean) => LADO.map(([x, s, t], i) => ((i % 2 === 0 || i > 3) !== delante ? <g key={i} transform={`translate(${x} ${suelo.y(x) + (delante ? 18 : 10)})`}><Retono f={f} t0={retonos + i * 9} s={s * 1.15} tipo={t} /></g> : null));
  return <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0F35" /><stop offset=".3" stopColor="#1C2478" /><stop offset=".5" stopColor="#4A47BE" /><stop offset=".62" stopColor="#B768B4" /><stop offset=".68" stopColor="#FF9C78" /></linearGradient>
      <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2438" /><stop offset=".35" stopColor="#2B1638" /><stop offset="1" stopColor="#120C28" /></linearGradient>
    </defs>
    <Capa cam={cam} p={0.25} fondo>
      <rect x={-600} y={-700} width={2300} height={2600} fill={`url(#${id})`} />
      <Trama caja={[-60, 0, 1200, 1130]} color="#0A0F35" op={0.55} paso={13} g={{ ang: 90, desde: 1000, hasta: 180, max: 0.8 }} />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 283.7) % 1080} cy={(i * 167.3) % 560} r={1.6 + (i % 3)} fill="#fff" opacity={0.3 + 0.3 * Math.sin(f / 13 + i * 2)} />)}
    </Capa>
    <Capa cam={cam} p={0.4} fondo>
      <Sol f={f} x={548} y={905} r={228} rayos={18} />
      {[[130, 720, 1.05, 0], [905, 640, 1.2, 2], [860, 880, 0.8, 4], [215, 930, 0.7, 5]].map(([x, y, s, q], i) => <g key={i} transform={`translate(${x + vive(f, 26, 420, q)} ${y}) scale(${s})`}><path d={NUBE} fill="#E7A9C8" opacity={0.62} /><path d="M-120 22Q-60 6 20 12Q80 16 122 22Z" fill="#8C6BC8" opacity={0.55} /></g>)}
    </Capa>
    <Capa cam={cam} p={0.6} fondo><defs><clipPath id={id + "c"}><path d={col1.area} /></clipPath></defs><path d={col1.area} fill="#2C4A9A" /><Trama clip={id + "c"} caja={[-60, 1040, 1200, 160]} color="#6E7BE0" op={0.7} paso={12} g={{ ang: 90, desde: 1200, hasta: 1030, max: 0.7 }} /><path d={col1.linea} stroke="#8FA0F5" strokeWidth={5} fill="none" /></Capa>
    <Capa cam={cam} p={0.8} fondo><path d={col2.area} fill="#125A78" /><path d={col2.linea} stroke="#3FB6A8" strokeWidth={5} fill="none" /></Capa>
    <Capa cam={cam}>
      {brotes(false)}
      <g transform="translate(540 1190) scale(0.86)"><Mata f={f} ilumina={ilumina} golpes={golpes} /></g>
      {dentro}
      <path d={suelo.area} fill={`url(#${id}s)`} />
      <Trama caja={[-200, 1230, 1480, 1000]} color="#120C28" paso={12} g={{ ang: 90, desde: 1240, hasta: 1640, max: 1.1 }} />
      {PIEDRAS.map((p) => <rect key={p.s} x={-p.w / 2} y={-p.h / 2} width={p.w} height={p.h} rx={p.h * 0.46} transform={`translate(${p.x} ${p.y}) rotate(${p.q})`} fill={["#F4EBDD", "#D9A98F", "#A2718A"][p.s % 3]} opacity={lim(1.05 - (p.y - 1230) / 400) * 0.85} />)}
      <g fill="#C98B5E">{RAICES.map(([x, y, mx, my, w], i) => <path key={i} d={tallo([[540 + (i === 4 ? 4 : 0), 1186], [540 + mx, 1186 + my * 0.55], [540 + x * 0.8, 1186 + my + y * 0.4], [540 + x + vive(f, 7, 100, i), 1186 + my + y]], w, 3)} />)}</g>
      <path d={superficie(1180, 10, 900, 0.6, 1212).area} fill="#1B7C58" /><path d={suelo.linea} stroke="#7FE36C" strokeWidth={9} fill="none" />
      {Array.from({ length: 44 }, (_, i) => { const x = -40 + i * 27.3 + (i % 3) * 7, h = 20 + ((i * 7) % 22), y = suelo.y(x); return <path key={i} d={`M${x - 6} ${y + 5}Q${x + vive(f, 5, 70, i)} ${y - h * 0.6} ${x + 5 + vive(f, 8, 70, i)} ${y - h}Q${x + 6} ${y - h * 0.4} ${x + 6} ${y + 5}Z`} fill={i % 2 ? "#2FBF6C" : "#1B9A60"} />; })}
      {brotes(true)}
      {bicho}
    </Capa>
  </>;
};
const HERO: P2 = [480, 720];
const JardinGancho: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1, y: 925 }, { t: a.verde - 6, z: 1.045, y: 915, curva: "lineal" }, { t: a.verde + 18, z: 1.42, x: 500, y: 760, curva: "camara" }, { t: d + 10, z: 1.52, x: 500, y: 745, curva: "lineal" }]);
  const t1 = a.luz - 2, kA = va(f, t1, 13, CURVA.lineal), kR = va(f, t1 + 7, 13, CURVA.lineal), t3 = a.menos - 6, kV = va(f, t3, 11, CURVA.lineal), kV2 = va(f, t3 + 11, 22, CURVA.lineal), w = va(f, 4, 150, CURVA.lineal);
  return <Lienzo>
    <Jardin f={f} cam={cam} retonos={a.verdes - 6} golpes={[[a.plantas - 2, 9], [t1 + 13, 5], [t1 + 20, 5], [t3 + 11, 10]]} bicho={<Mariquita f={f} x={mezcla(300, 590, w)} y={1178 - Math.abs(Math.sin(f / 5)) * 3} rot={-2} s={0.8} />} dentro={<>
      <Luz f={f} de={[60, 300]} a={[HERO[0] - 30, HERO[1] - 10]} k={kA} color={AZUL} op={1 - va(f, t1 + 13, 5)} /><Chispa f={f} t0={t1 + 13} x={HERO[0] - 30} y={HERO[1] - 10} color={AZUL} />
      <Luz f={f} de={[190, 230]} a={[HERO[0] + 30, HERO[1] + 70]} k={kR} color={ROJA} op={1 - va(f, t1 + 20, 5)} /><Chispa f={f} t0={t1 + 20} x={HERO[0] + 30} y={HERO[1] + 70} color={ROJA} />
      {kV2 <= 0 ? <Luz f={f} de={[130, 260]} a={[HERO[0] + 20, HERO[1] + 10]} k={kV} color={VLUZ} ancho={16} /> : <Luz f={f} de={[HERO[0] + 20, HERO[1] + 10]} a={[1080, 330]} k={kV2} color={VLUZ} ancho={16} />}
      <Chispa f={f} t0={t3 + 11} x={HERO[0] + 20} y={HERO[1] + 10} color={VLUZ} r={120} />
    </>} />
    <SombraTitulo />
    <Etiqueta f={f} t0={t3 + 12} texto="LUZ VERDE: REBOTA" x={470} y={1040} a={aPantalla(cam, HERO[0] + 20, HERO[1] + 10)} />
  </Lienzo>;
};
const DIANAS: P2[] = [[485, 715], [660, 850], [390, 850], [560, 790]];
const JardinDevuelve: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.5, x: 520, y: 800 }, { t: a.es - 4, z: 1.6, x: 530, y: 790, curva: "lineal" }, { t: a.devuelve + 14, z: 1.12, x: 540, y: 880, curva: "camara" }, { t: d, z: 1.08, x: 540, y: 890, curva: "lineal" }]);
  const il = va(f, a.devuelve - 3, 9) * (1 - 0.35 * va(f, a.devuelve + 14, 40));
  return <Lienzo>
    <Jardin f={f + 900} cam={cam} ilumina={il} golpes={[[905, 5], [900 + a.verde + 3, 5], [900 + a.queda - 6, 6], [900 + a.devuelve - 5, 14]]} bicho={<Mariquita f={f} x={760} y={1178} s={0.8} mira={-1} />} dentro={<>
      {il > 0.01 && <Halo x={540} y={820} r={700} color="#7CFF6B" op={il * 0.65} />}
      {DIANAS.map((p, i) => { const t = a.verde - 10 + i * 13, c = i % 2 ? ROJA : AZUL; return <g key={i}><Luz f={f} de={[p[0] - 330, p[1] - 330]} a={p} k={va(f, t, 13, CURVA.lineal)} color={c} op={1 - va(f, t + 13, 5)} /><Chispa f={f} t0={t + 13} x={p[0]} y={p[1]} color={c} /></g>; })}
      {Array.from({ length: 13 }, (_, i) => { const an = -Math.PI * (0.02 + (i / 12) * 0.96); return <Luz key={i} f={f} de={[540 + Math.cos(an) * 90, 800 + Math.sin(an) * 90]} a={[540 + Math.cos(an) * 900, 800 + Math.sin(an) * 900]} k={va(f, a.devuelve - 4 + (i % 4) * 5, 34, CURVA.lineal)} color={VLUZ} ancho={15} largo={260} />; })}
    </>} />
    <SombraTitulo /><Destello f={f} t={a.devuelve} max={0.35} color="#C8FF9E" />
    <Etiqueta f={f} t0={a.verde + 3} t1={a.devuelve - 6} texto="SE QUEDA: AZUL Y ROJA" x={300} y={1080} color="#8FC4FF" a={aPantalla(cam, 540, 830)} />
    <Etiqueta f={f} t0={a.devuelve + 1} texto="TE DEVUELVE: VERDE" x={330} y={1100} a={aPantalla(cam, 560, 800)} />
  </Lienzo>;
};
const JardinOtra: React.FC<E> = ({ f, d }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.08, x: 540, y: 890 }, { t: d - 8, z: 1, x: 540, y: 925, curva: "camara" }]), k = va(f, 0, d - 4);
  return <Lienzo><Jardin f={f - d} cam={cam} ilumina={0.6 * (1 - va(f, 0, 24))} bicho={<Mariquita f={f} x={mezcla(760, 300, va(f, 0, d - 4, CURVA.viaje))} y={1178 - 210 * Math.sin(Math.PI * k)} vuela={1} s={0.8} />} /><SombraTitulo /></Lienzo>;
};

/* ═════════ sol, prisma y abanico ═════════ */
const BANDAS = ["#8B5CFF", "#3D8BFF", "#2FD6E8", "#4BE86A", "#FFD93C", "#FF9A2E", "#FF4A3D"];
const SolEsc: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.12, x: 400, y: 860 }, { t: a.trae, z: 1.06, x: 470, y: 890, curva: "lineal" }, { t: a.colores + 6, z: 1, x: 560, y: 935, curva: "camara" }, { t: d + 4, z: 1.03, x: 580, y: 945, curva: "lineal" }]);
  const S: P2 = [215, 700], PR: P2 = [520, 860], kh = va(f, a.luz - 8, 12, CURVA.viaje), pr = brinca(f, a.trae - 8, "suave"), id = useId("ab"), an0 = Math.atan2(PR[1] - S[1], PR[0] - S[0]);
  const n: P2 = [-Math.sin(an0), Math.cos(an0)], L0 = Math.hypot(PR[0] - S[0], PR[1] - S[1]) * kh + (pr > 0.5 ? 0 : 900 * kh), e: P2 = [S[0] + Math.cos(an0) * L0, S[1] + Math.sin(an0) * L0];
  const haz = `M${S[0] + n[0] * 30} ${S[1] + n[1] * 30}L${e[0] + n[0] * 26} ${e[1] + n[1] * 26}L${e[0] - n[0] * 26} ${e[1] - n[1] * 26}L${S[0] - n[0] * 30} ${S[1] - n[1] * 30}Z`, G = (i: number) => -0.16 + (i / 7) * 1.12;
  return <Lienzo><Foco f={f} cy={860} centro="#1B2450" />
    <Capa cam={cam}>
      <Halo x={760} y={1050} r={620} color="#5A6BFF" op={0.2 * va(f, a.todos, 20)} />
      {BANDAS.map((c, i) => {
        const k = va(f, a.todos - 5 + (6 - i) * 3, 14); if (k <= 0) return null;
        const L = 900 * k + 1, a0 = G(i), a1 = G(i + 1) + 0.004, w = vive(f, 0.008, 60, i), p = (an: number, r: number) => `${(PR[0] + 40 + Math.cos(an + w) * r).toFixed(1)} ${(PR[1] + 4 + Math.sin(an + w) * r).toFixed(1)}`, dd = `M${p(a0, 20)}L${p(a0, L)}L${p(a1, L)}L${p(a1, 20)}Z`;
        return <g key={i}><defs><clipPath id={id + i}><path d={dd} /></clipPath></defs><path d={dd} fill={c} /><Trama clip={id + i} caja={[520, 640, 640, 1100]} color={mezclaColor(c, "#0A0F35", 0.5)} g={{ tipo: "radial", cx: PR[0], cy: PR[1], desde: 180, hasta: 760, max: 0.95 }} />
          {[0, 1, 2].map((j) => { const r = (f * 9 + j * 300 + i * 90) % 900; return r < L ? <circle key={j} cx={PR[0] + 40 + Math.cos((a0 + a1) / 2) * r} cy={PR[1] + Math.sin((a0 + a1) / 2) * r} r={7 + r * 0.008} fill="#fff" opacity={0.75} /> : null; })}</g>;
      })}
      {kh > 0 && <><path d={haz} fill="#FFFDF2" /><path d={haz} fill="none" stroke="#fff" strokeWidth={22} opacity={0.16} />{[0, 1, 2, 3, 4].map((j) => { const k = (f * 0.028 + j / 5) % 1; return k < kh ? <circle key={j} cx={mezcla(S[0], PR[0], k)} cy={mezcla(S[1], PR[1], k)} r={8} fill="#FFC93C" /> : null; })}</>}
      <Sol f={f} x={S[0]} y={S[1]} r={150} rayos={14} />
      {pr > 0 && <g transform={`translate(${PR[0] + 18} ${PR[1] + mezcla(-420, 0, Math.min(pr, 1.03))}) rotate(${mezcla(-50, 6, pr) + vive(f, 1.5, 70)})`} opacity={va(f, a.trae - 8, 3)}>
        <Vol d="M0 -128Q8 -128 14 -118L122 72Q130 90 108 92L-108 92Q-130 90 -122 72L-14 -118Q-8 -128 0 -128Z" caja={[-130, -130, 260, 230]} base="#BFD8FF" sombra="#5F7BEA" canto="#3648B8" cantoDx={8} cantoDy={12} ang={60} desde={0.3} paso={11}><path d="M-60 92L20 -100L46 -56L-14 92Z" fill="#fff" opacity={0.5} /></Vol>
        <path d="M0 -122L-114 82" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9} /></g>}
      <Chispa f={f} t0={a.trae} x={PR[0]} y={PR[1]} color="#fff" r={150} />
    </Capa><SombraTitulo color={C.foco} op={0.5} />
    <Etiqueta f={f} t0={a.luz + 2} t1={a.todos + 2} texto="LUZ BLANCA" x={440} y={620} color={C.crema} a={aPantalla(cam, 370, 782)} />
    <Etiqueta f={f} t0={a.colores - 6} texto="TODOS LOS COLORES" x={150} y={1230} a={aPantalla(cam, 740, 1040)} />
  </Lienzo>;
};

/* ═════════ entrar a la hoja y células ═════════ */
const ESPONJA: number[][] = [[-120, 1335, 120, 74], [120, 1300, 96, 82], [330, 1360, 130, 70], [560, 1310, 104, 84], [780, 1365, 128, 72], [1000, 1310, 104, 82], [1200, 1350, 110, 78]];
const CELULA: P2[] = [[-74, -190], [-46, -232], [0, -242], [46, -232], [74, -190], [79, -60], [76, 90], [72, 190], [44, 236], [0, 246], [-44, 236], [-72, 190], [-78, 80], [-76, -70]];
const CLOROS = Array.from({ length: 10 }, (_, i) => { const r = azar(70 + i); return Array.from({ length: 10 }, (_, j) => [(j % 2 ? 1 : -1) * (36 + r() * 10), -186 + Math.floor(j / 2) * 88 + r() * 26, 0.92 + r() * 0.22]); });
const Tejido: React.FC<{ f: number; c0: number; k0: number; onda?: number; cam: Cam }> = ({ f, c0, k0, onda, cam }) => {
  const id = useId("te");
  return <>
    <Capa cam={cam} p={0.3} fondo><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B3A6A" /><stop offset=".45" stopColor="#0A5C72" /><stop offset="1" stopColor="#062B4A" /></linearGradient></defs>
      <rect x={-900} y={-900} width={2900} height={3800} fill={`url(#${id})`} /><Trama caja={[-300, -100, 1700, 2300]} color="#1FA08A" op={0.35} paso={14} g={{ tipo: "radial", cx: 540, cy: 1000, desde: 900, hasta: 100, max: 0.8 }} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${i * 320 - 200} -200L${i * 320 - 60} -200L${i * 320 - 420} 2000L${i * 320 - 620} 2000Z`} fill="#7FE0D0" opacity={0.07} />)}</Capa>
    <Capa cam={cam}>
      <path d={superficie(560, 7, 500, f / 40, 610).area} fill="#C8F59A" /><path d={superficie(560, 7, 500, f / 40).linea} stroke="#F2FFD8" strokeWidth={8} fill="none" />
      {Array.from({ length: 10 }, (_, i) => { const k = brinca(f, c0 - 10 + i * 1.5); return k <= 0 ? null : <g key={i} transform={`translate(${-300 + i * 190} 660) scale(${k})`}><Vol d={mancha(97, 56, 12, 0.05, 20 + i, f / 30)} caja={[-104, -62, 208, 124]} base="#A9E4D6" sombra="#3E9FA6" canto="#1E6D80" cantoDy={7} /><circle cx={-20 + (i % 3) * 18} cy={4} r={19} fill="#3E7FC0" /><circle cx={-24 + (i % 3) * 18} cy={-1} r={7} fill="#BFE6FF" /></g>; })}
      {CLOROS.map((cl, i) => {
        const k = brinca(f, c0 - 2 + Math.abs(i - 5) * 3); if (k <= 0) return null; const dd = suave(CELULA.map(([x, y], j) => [x + vive(f, 2.5, 80, j + i), y] as P2));
        return <g key={i} transform={`translate(${-330 + i * 174} 975) scale(${(0.6 + 0.4 * k) * (1 + sacude(f, (onda ?? 9999) + Math.abs(i - 5) * 2.5, 0.09))} ${k * (1 - sacude(f, (onda ?? 9999) + Math.abs(i - 5) * 2.5, 0.09))})`}><defs><clipPath id={`${id}c${i}`}><path d={dd} /></clipPath></defs><path d={dd} transform="translate(5 10)" fill="#06364A" /><path d={dd} fill="#1C8F78" />
          <Trama clip={`${id}c${i}`} caja={[-90, -250, 180, 510]} color="#0B5566" g={{ ang: 60, desde: -120, hasta: 260, max: 0.9 }} /><ellipse rx={46} ry={176} fill="#46C3BC" opacity={0.55} /><ellipse cx={-8} cy={-12} rx={34} ry={150} fill="#8FEBDC" opacity={0.28} /><path d={dd} fill="none" stroke="#B6F3A0" strokeWidth={8} />
          {i % 3 === 1 && <g transform="translate(6 40)"><circle r={26} fill="#8A5CE8" /><circle r={11} cx={4} cy={3} fill="#4B2BA8" /><circle r={6} cx={-9} cy={-10} fill="#E3D5FF" /></g>}
          {cl.map(([cx, cy, s], j) => { const q = brinca(f, k0 + ((i * 3 + j * 2) % 17)); return q <= 0 ? null : <g key={j} transform={`translate(${cx + vive(f, 5, 90, j + i)} ${cy + vive(f, 13, 120 + j * 6, j * 1.7 + i)})`}><CloroMini f={f} s={s * q * 1.02} i={j + i} /></g>; })}
          <path d="M-58 -170Q-62 -205 -38 -216" stroke="#F2FFE0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} /></g>;
      })}
      {ESPONJA.map(([x, y, rx, ry], i) => { const k = brinca(f, c0 + 6 + i * 2); return k <= 0 ? null : <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><Vol d={mancha(rx, ry, 9, 0.13, 40 + i, f / 24)} caja={[-rx * 1.2, -ry * 1.3, rx * 2.4, ry * 2.6]} base="#17806E" sombra="#08455A" canto="#052F42" borde="#7FDC96" bordeW={7} />{[[-0.4, -0.2], [0.35, 0.25], [0.1, -0.5]].map(([u, v], j) => { const q = brinca(f, k0 + 4 + j * 4 + i); return q <= 0 ? null : <g key={j} transform={`translate(${u * rx} ${v * ry + vive(f, 5, 90, j)})`}><CloroMini f={f} s={0.9 * q} i={j} /></g>; })}</g>; })}
      {[-250, -60, 130, 370, 700, 900, 1090, 1280].map((x, i) => <g key={i} transform={`translate(${x} 1492)`}><Vol d={mancha(92, 46, 12, 0.05, 60 + i)} caja={[-98, -52, 196, 104]} base="#7CC9C4" sombra="#2C7F92" canto="#134C66" cantoDy={7} /></g>)}
      <g transform="translate(537 1492)">{[-1, 1].map((s) => <g key={s} transform={`translate(${s * (30 + vive(f, 5, 70))} 0) scale(${s} 1)`}><Vol d="M-8 -44Q30 -56 46 -20Q56 6 40 34Q24 54 -6 44Q16 0 -8 -44Z" caja={[-12, -58, 72, 116]} base="#5FE07C" sombra="#14794F" canto="#0A4A40" /></g>)}</g>
    </Capa>
  </>;
};
const Entrar: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.05 }, { t: d, z: 1.35, y: 900, curva: "lineal" }]), t0 = Math.min(a.hoja, d - 16) - 8, sal = va(f, d - 9, 10, CURVA.sale), R = f < t0 ? 0 : 190 * crece(f, t0) + 1500 * sal, id = useId("en"), c2 = camaraEn(0, [{ t: 0, z: 1.25, x: 540, y: 1000 }]);
  return <Lienzo><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1C2A8A" /><stop offset="1" stopColor="#0A5C72" /></linearGradient></defs><rect data-fondo={1} width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1930]} color="#4C7BFF" op={0.4} paso={14} g={{ ang: 45, desde: 1500, hasta: 0, max: 0.7 }} />
    <Capa cam={cam}><g transform={`translate(700 1720) rotate(${-14 + vive(f, 1.4, 70)})`}><Hoja L={1420} A={470} curva={-120} onda={f / 30} paso={15} nervios={9} canto={26} /></g><Mariquita f={f} x={mezcla(250, 420, va(f, 0, d, CURVA.lineal))} y={1190 - f * 0.9} rot={-24} s={1.35} /></Capa>
    <Lupa x={540} y={910} r={R}><g transform={`translate(540 910) scale(${mezcla(0.42, 1, sal)}) translate(-540 -910)`}><Tejido f={f} c0={-60} k0={9999} cam={c2} /></g></Lupa><SombraTitulo />
  </Lienzo>;
};
const Celulas: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.25, x: 540, y: 1000 }, { t: a.celulas + 12, z: 1.02, x: 540, y: 985, curva: "camara" }, { t: a.flotan - 6, z: 1.06, curva: "lineal" }, { t: a.cloro + 6, z: 2.05, x: 560, y: 985, curva: "camara" }, { t: d + 6, z: 2.2, x: 566, y: 975, curva: "lineal" }]);
  return <Lienzo><Tejido f={f} c0={-60} k0={a.flotan - 6} onda={a.celulas - 4} cam={cam} />
    <Capa cam={cam}>{Array.from({ length: 10 }, (_, i) => { const k = va(f, a.celulas - 4 + Math.abs(i - 5) * 2.5, 12), x = -330 + i * 174; return k > 0 && k < 1 ? <rect key={i} x={x - 84} y={725} width={168} height={500} rx={84} fill="none" stroke={C.lima} strokeWidth={12 * (1 - k)} transform={`translate(${x} 975) scale(${1 + 0.1 * k}) translate(${-x} -975)`} /> : null; })}</Capa>
    <SombraTitulo color="#06223F" />
    <Etiqueta f={f} t0={a.celulas + 4} t1={a.flotan - 2} texto="CÉLULA" x={150} y={1290} a={aPantalla(cam, 366, 1120)} />
    <Etiqueta f={f} t0={a.cloro + 4} texto="CLOROPLASTO" x={600} y={1240} a={aPantalla(cam, 578, 1008)} />
  </Lienzo>;
};

/* ═════════ medio millón por mm² ═════════ */
const NUBE500: P2[] = Array.from({ length: 500 }, (_, i) => { const an = i * 2.39996, r = Math.sqrt((i + 0.5) / 500) * 270; return [Math.cos(an) * r, Math.sin(an) * r]; });
const Millon: React.FC<E> = ({ f, d, a }) => {
  const R = 262 * crece(f, a.hay - 14), cx = 540, cy = 850, id = useId("mi"), z = 1 + 0.03 * (f / d), k = va(f, a.hay - 4, a.millon + 8 - (a.hay - 4), CURVA.viaje), P = (x: number, y: number): P2 => [540 + (x - 540) * z, 925 + (y - 925) * z];
  return <Lienzo><Foco f={f} cy={860} />
    <g transform={`translate(540 925) scale(${z}) translate(-540 -925)`}>
      <g transform={`translate(0 ${mezcla(60, 0, brinca(f, 0, "suave"))})`}>
        <g transform="translate(110 1150)"><Vol d="M10 0L850 0Q860 0 860 10L860 142Q860 152 850 152L10 152Q0 152 0 142L0 10Q0 0 10 0Z" caja={[0, 0, 860, 152]} base={C.crema} sombra="#C9A98C" canto="#8A6A5E" cantoDy={14} ang={80} desde={0.3} hasta={1.4} />
          {Array.from({ length: 29 }, (_, i) => <line key={i} x1={38 + i * 28} x2={38 + i * 28} y1={0} y2={i % 10 === 0 ? 74 : i % 5 === 0 ? 54 : 34} stroke="#2A2140" strokeWidth={i % 5 === 0 ? 7 : 5} />)}
          <g fontFamily="JetBrains Mono" fontWeight={800} fill="#2A2140" textAnchor="middle">{[0, 1, 2].map((n) => <text key={n} x={38 + n * 280} y={122} fontSize={42}>{n}</text>)}<text x={800} y={126} fontSize={28}>CM</text></g></g>
        <defs><clipPath id={id}><rect x={110} y={900} width={860} height={250} /></clipPath></defs><g clipPath={`url(#${id})`}><g transform={`translate(200 1190) rotate(${78 + vive(f, 0.8, 60)})`}><Hoja L={760} A={150} curva={-40} onda={f / 30} /></g></g>
        <rect x={538} y={1092} width={28} height={28} fill={C.lima} opacity={0.35 + 0.25 * Math.sin(f / 4)} /><rect x={538} y={1092} width={28} height={28} fill="none" stroke={C.lima} strokeWidth={5} />
      </g>
      {R > 4 && <path d={`M${cx - R * 0.93} ${cy + R * 0.38}L538 1092M${cx + R * 0.93} ${cy + R * 0.38}L566 1092`} stroke={C.lima} strokeWidth={4} opacity={0.8} />}
      <Lupa x={cx} y={cy} r={R}><rect x={200} y={450} width={700} height={700} fill="#0A4A4C" /><Trama caja={[230, 490, 620, 620]} color="#052F38" g={{ ang: 45, desde: 900, hasta: 1350, max: 0.9 }} />
        {NUBE500.map(([x, y], i) => { const on = lim((k * 506 - i) / 6); return <g key={i} transform={`translate(${cx + x * 0.9} ${cy + y * 0.9}) rotate(${((i * 47) % 180) + vive(f, 10, 80, i)}) scale(${on ? 1 + 0.6 * Math.sin(Math.PI * on) : 0.55})`}><ellipse rx={9.4} ry={6.2} fill={on ? (i % 3 ? "#3FD468" : "#8DEB6E") : "#0F6A5E"} />{on > 0 && <ellipse cx={-3} cy={-2} rx={2.6} ry={1.4} fill="#F0FFD8" />}</g>; })}</Lupa>
    </g><SombraTitulo color={C.foco} op={0.4} />
    <Etiqueta f={f} t0={a.mm} texto="1 MM²" x={690} y={1010} a={P(566, 1106)} />
    <Etiqueta f={f} t0={a.hay + 8} texto="CADA PUNTO = MIL" x={86} y={570} color={C.crema} cuerpo={26} a={P(415, 672)} />
    <Contador f={f} t0={a.hay - 4} t1={a.millon + 8} hasta={500000} x={200} y={1345} cuerpo={74} formato={(n) => { const s = String(Math.round(n / 1000) * 1000).padStart(6, "0"); return s.slice(0, 3) + "." + s.slice(3); }} rotulo={["CLOROPLASTOS", "EN 1 MM²"]} />
  </Lienzo>;
};

export const ESCENAS: Record<string, React.FC<E>> = { jardin: JardinGancho, sol: SolEsc, entrar: Entrar, celulas: Celulas, millon: Millon, cloroplasto: Cloroplasto, trampa: Trampa, azucar: Azucar, rebote: Rebote, vieja: Vieja, devuelve: JardinDevuelve, otra: JardinOtra };
