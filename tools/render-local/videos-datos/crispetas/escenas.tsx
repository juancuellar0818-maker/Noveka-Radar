// Escenas 1 a 6 y registro. Cada escena recibe f (cuadro local), d (duración) y a (anclas de palabras, en cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, Vol, aPantalla, brinca, camaraEn, crece, lim, mancha, mezcla, mezclaColor, sacude, useId, va, vive } from "@kit/base";
import { Contador, Destello, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Corte, CrispiMini, Estalla, Fondo, Gota, Grano, GranoMini, Llama, Llanta, Nino, Ondas, P2, Vaho, silueta } from "./dibujos";
import { Espuma, Reves, Salto, VaporPop } from "./escenas-b";
type E = { f: number; d: number; a: Record<string, number> };
type Cam = ReturnType<typeof camaraEn>;

/* ═════════ cocina (gancho y cierre) ═════════ */
const OX = 400, FONDO = 1150; // centro y piso de la olla
const MONTON: [number, number, number, number][] = Array.from({ length: 26 }, (_, i) => { const n = i < 9 ? 0 : i < 17 ? 1 : i < 23 ? 2 : 3, k = [i, i - 9, i - 17, i - 23][n], c = [9, 8, 6, 3][n]; return [OX - ((c - 1) * 48) / 2 + k * 48 + ((i * 17) % 13) - 6, FONDO - 62 - n * 44 + ((i * 29) % 11), 0.98 + ((i * 7) % 5) * 0.06, (i * 67) % 360]; });
const SALTAN = Array.from({ length: 9 }, (_, i) => ({ per: 38 + ((i * 7) % 17), off: i * 13.7, x: -130 + ((i * 97) % 260), dx: -120 + ((i * 149) % 250), h: 250 + ((i * 83) % 150) }));
const FRASCOS: [number, string, number][] = [[680, "#EF3A23", 86], [760, "#1FB36B", 64], [966, "#FF9A2E", 78], [1030, "#2F7BFF", 60]];
const VIDRIO = "M176 812L624 812L612 1100Q608 1156 552 1156L248 1156Q192 1156 188 1100Z";
const Cocina: React.FC<{ f: number; cam: Cam; nino?: React.ReactNode; golpe?: number }> = ({ f, cam, nino, golpe = 0 }) => {
  const id = useId("ck");
  return <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10164F" /><stop offset=".45" stopColor="#2B2C8E" /><stop offset=".8" stopColor="#6A43A6" /></linearGradient><linearGradient id={id + "n"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0F35" /><stop offset="1" stopColor="#3A50C8" /></linearGradient><linearGradient id={id + "m"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1B52" /><stop offset="1" stopColor="#0D0A24" /></linearGradient><clipPath id={id + "o"}><path d={VIDRIO} /></clipPath><clipPath id={id + "v"}><rect x={86} y={545} width={270} height={250} rx={12} /></clipPath></defs>
    <Capa cam={cam} p={0.5} fondo>
      <rect x={-600} y={-700} width={2300} height={2700} fill={`url(#${id})`} />
      <g stroke="#8C84F0" strokeWidth={4} opacity={0.2}>{Array.from({ length: 14 }, (_, i) => <line key={i} x1={-400} x2={1500} y1={100 + i * 92} y2={100 + i * 92} />)}{Array.from({ length: 28 }, (_, i) => { const r = Math.floor(i / 14); return <path key={i + 20} d={Array.from({ length: 7 }, (_, j) => `M${-300 + (i % 14) * 130 + r * 65} ${100 + (j * 2 + r) * 92}v92`).join("")} />; })}</g>
      <Trama caja={[-60, 0, 1200, 1250]} color="#0A0F35" op={0.55} paso={13} g={{ ang: 90, desde: 900, hasta: 120, max: 0.8 }} />
      <Halo x={420} y={1040} r={560} color="#FFB45E" op={0.42} />
      <rect x={72} y={531} width={298} height={278} rx={18} fill="#14104A" /><rect x={86} y={545} width={270} height={250} rx={12} fill={`url(#${id}n)`} /><g clipPath={`url(#${id}v)`}><circle cx={286} cy={618} r={38} fill="#FFF3C9" /><circle cx={300} cy={608} r={32} fill="#1C2A86" opacity={0.85} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={80 + i * 42} y={720 - ((i * 37) % 50)} width={38} height={140} fill={i % 2 ? "#141B5C" : "#1B2470"} />)}{Array.from({ length: 14 }, (_, i) => <rect key={i + 9} x={90 + ((i * 59) % 255)} y={724 + ((i * 23) % 60)} width={8} height={10} fill="#FFC93C" opacity={0.55 + 0.4 * Math.sin(f / 15 + i * 2)} />)}</g><path d="M221 545V795M86 670H356" stroke="#4A3FA8" strokeWidth={11} /><rect x={60} y={795} width={322} height={24} rx={8} fill="#7A62D8" />
      <rect x={640} y={712} width={420} height={20} rx={7} fill="#9A6BD8" /><rect x={640} y={732} width={420} height={9} fill="#3E2A86" />
      {FRASCOS.map(([x, c, h], i) => <g key={i} transform={`translate(${x} ${712 - h})`}><rect x={-27} width={54} height={h} rx={11} fill={c} /><rect x={6} width={21} height={h} rx={9} fill="#0A0F35" opacity={0.3} /><rect x={-22} y={-14} width={44} height={17} rx={6} fill="#F4EBDD" /><rect x={-19} y={12} width={8} height={h * 0.4} rx={4} fill="#fff" opacity={0.7} /></g>)}
    </Capa>
    <Capa cam={cam}>
      {nino}
      <rect x={-500} y={1240} width={2100} height={900} fill={`url(#${id}m)`} /><rect x={-500} y={1240} width={2100} height={30} fill="#B9C4F2" /><rect x={-500} y={1264} width={2100} height={10} fill="#5D62A8" />
      <Trama caja={[-200, 1280, 1500, 600]} color="#0D0A24" g={{ ang: 90, desde: 1270, hasta: 1620, max: 1 }} />
      {[160, 330, 500, 670, 840].map((x, i) => <g key={x} transform={`translate(${x} 1335)`}><circle r={34} cy={6} fill="#070516" /><circle r={34} fill="#3E3A7A" /><circle r={25} fill="#5D62A8" /><rect x={-5} y={-25} width={10} height={27} rx={4} fill={i === 1 ? C.lima : "#F4EBDD"} transform={`rotate(${i === 1 ? 70 : 0})`} /></g>)}
      <rect x={170} y={1402} width={740} height={420} rx={30} fill="#070516" /><rect x={196} y={1428} width={688} height={360} rx={18} fill="#2B1638" />
      {Array.from({ length: 11 }, (_, i) => <Llama key={i} f={f + 400} x={236 + i * 33} y={1232} h={62 + (i % 3) * 9} i={i} />)}
      <g fill="#0B0A20"><rect x={150} y={1156} width={500} height={16} rx={8} />{[180, 300, 400, 500, 620].map((x) => <rect key={x} x={x - 8} y={1156} width={16} height={86} rx={5} opacity={x === 180 || x === 620 ? 1 : 0.75} />)}</g>
      <g transform={`translate(${OX} 1156) scale(${1 + golpe * 0.03} ${1 - golpe * 0.04}) translate(${-OX} -1156)`}>
        <path d="M176 850Q104 846 106 896Q110 940 184 934" stroke="#EF3A23" strokeWidth={28} fill="none" strokeLinecap="round" /><path d="M624 850Q696 846 694 896Q690 940 616 934" stroke="#EF3A23" strokeWidth={28} fill="none" strokeLinecap="round" />
        <path d={VIDRIO} fill="#9FCBFF" opacity={0.17} />
        <g clipPath={`url(#${id}o)`}><rect x={170} y={1098} width={460} height={64} fill="#FFB02E" opacity={0.78} /><rect x={170} y={1098} width={460} height={7} fill="#FFE39A" />
          {MONTON.map(([x, y, s, r], i) => <g key={i} transform={`translate(${x} ${y + vive(f, 3, 21 + (i % 5) * 3, i) * (1 + golpe)})`}><CrispiMini s={s} r={r + vive(f, 5, 30, i)} i={i} /></g>)}
          {Array.from({ length: 12 }, (_, i) => <g key={i + 40} transform={`translate(${206 + i * 35} ${1132 + vive(f, 4, 13 + (i % 4), i * 2)})`}><GranoMini s={0.72} r={i * 63 + vive(f, 9, 11, i)} /></g>)}
        </g>
        {SALTAN.map((q, i) => { const p = ((((f + q.off) % q.per) + q.per) % q.per) / q.per, x = OX + q.x + q.dx * p, y = 990 - 4 * q.h * p * (1 - p) * 1.02 + 60 * p; return <g key={i} transform={`translate(${x} ${y})`} opacity={lim(p * 9) * lim((1 - p) * 9)}><CrispiMini s={0.96} r={p * 420 + i * 40} i={i} /></g>; })}
        <path d={VIDRIO} fill="none" stroke="#DCEBFF" strokeWidth={7} opacity={0.85} /><path d="M212 850L220 1080" stroke="#fff" strokeWidth={15} strokeLinecap="round" opacity={0.65} /><path d="M246 860L250 960" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.5} /><rect x={158} y={797} width={484} height={26} rx={13} fill="#EF3A23" /><rect x={178} y={801} width={230} height={7} rx={3} fill="#FF9A8A" />
      </g>
    </Capa></>;
};
const NX = 838, NY = 985;
const Olla: React.FC<E> = ({ f, d, a }) => {
  const t0 = a.cascara - 10, cam = camaraEn(f, [{ t: 0, z: 1, y: 925 }, { t: a.no - 4, z: 1.06, x: 520, y: 905, curva: "lineal" }, { t: a.cascara + 8, z: 1.6, x: 430, y: 800, curva: "camara" }, { t: a.ent - 5, z: 1.7, x: 425, y: 795, curva: "lineal" }, { t: a.ent + 12, z: 1.42, x: 700, y: 905, curva: "camara" }, { t: d + 6, z: 1.52, x: 725, y: 912, curva: "lineal" }]);
  const sube = va(f, t0, 15), cae = va(f, a.ent - 2, 12, CURVA.sale), gr = va(f, a.rompe - 1, 9), H: P2 = [430, mezcla(1010, 770, sube) + cae * 420 + vive(f, 7, 34)], t1 = va(f, a.rompe + 9, 7, CURVA.viaje), t2 = va(f, a.rompe + 14, 7, CURVA.viaje);
  const equis = (w: number, c: string) => <g stroke={c} strokeWidth={w} strokeLinecap="round" fill="none"><path d={`M320 660L${mezcla(320, 540, t1)} ${mezcla(660, 880, t1)}`} />{t2 > 0 && <path d={`M540 660L${mezcla(540, 320, t2)} ${mezcla(660, 880, t2)}`} />}</g>;
  return <Lienzo>
    <Cocina f={f} cam={cam} golpe={sacude(f, a.pop, 1.4) + sacude(f, a.suena - 2, 1.4)} nino={<g transform={`translate(${NX} ${NY}) scale(.92)`}><Nino f={f} mira={f < a.ent ? [-0.9, -0.25] : [-1, 0.15]} susto={brinca(f, a.pop + 1) * (1 - va(f, a.pop + 22, 14)) + brinca(f, a.ent + 3)} boca={brinca(f, a.suena - 1)} ladea={-5 * va(f, a.ent, 14)} /></g>} />
    <Capa cam={cam}>
      <Estalla f={f} t0={a.pop} x={OX} y={800} color="#FFE39A" r={250} n={14} />
      {Array.from({ length: 12 }, (_, i) => { const p = va(f, a.pop - 1, 30 + (i % 4) * 5, CURVA.lineal); if (p <= 0 || p >= 1) return null; const an = -Math.PI * (0.16 + (i / 11) * 0.68), v = 420 + (i % 3) * 90; return <g key={i} transform={`translate(${OX + Math.cos(an) * v * p} ${840 + Math.sin(an) * v * p * 1.35 + 520 * p * p})`}><CrispiMini s={1.25} r={p * 500 + i * 50} i={i} /></g>; })}
      {sube > 0 && cae < 1 && <g transform={`translate(${H[0]} ${H[1]}) rotate(${mezcla(-190, -8, sube) + vive(f, 5, 40)}) scale(${0.36 * lim(sube * 3)})`}><Grano f={f} grieta={gr} tiembla={f > a.rompe - 12 ? 1 : 0} /></g>}
      <Estalla f={f} t0={a.rompe} x={430} y={770} color="#FFC93C" r={190} />
      {t1 > 0 && cae < 0.3 && <>{equis(42, "#0A0F35")}{equis(27, "#FF4A3D")}</>}
      {f > a.ent && <Ondas f={f} t0={a.ent + 4} x={OX + 60} y={900} r={460} />}
    </Capa>
    <SombraTitulo />
    <Etiqueta f={f} t0={a.cascara + 1} t1={a.ent - 6} texto="LA CÁSCARA" x={560} y={1090} a={aPantalla(cam, H[0] + 60, H[1] + 40)} />
  </Lienzo>;
};
const Otra: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.34, x: 640, y: 910 }, { t: a.olla - 8, z: 1.26, x: 620, y: 912, curva: "lineal" }, { t: d - 5, z: 1, x: 540, y: 925, curva: "camara" }]), k = 1 - va(f, d - 22, 18, CURVA.viaje);
  return <Lienzo><Cocina f={f - d} cam={cam} golpe={sacude(f, a.escucha, 1.2) + sacude(f, a.proxima, 1.2)} nino={<g transform={`translate(${mezcla(NX, 800, k)} ${NY + 14 * k}) scale(.92)`}><Nino f={f - d} mira={[-0.9, mezcla(-0.25, 0.3, k)]} ladea={-15 * k} susto={0.35 * k} /></g>} />
    <Capa cam={cam}><Ondas f={f} t0={0} t1={d - 26} x={OX + 40} y={900} r={430} /></Capa><SombraTitulo />
    <Etiqueta f={f} t0={a.escucha} t1={d - 14} texto="¿OYES EL VAPOR?" x={120} y={1290} a={aPantalla(cam, 470, 1000)} /></Lienzo>;
};

/* ═════════ abrir el grano y hallar el agua ═════════ */
const GX = 540, GY = 905, AZULES: [string, string, string] = ["#3B62E8", "#2138A8", "#111A5C"];
const Motas: React.FC<{ f: number }> = ({ f }) => <g data-fondo={1}>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={((i * 397) % 1080) + vive(f, 9, 110 + i, i)} cy={(((i * 611) % 1700) - f * (0.5 + (i % 4) * 0.3) + 3400) % 1700 + 120} r={3 + (i % 4) * 3} fill="none" stroke="#C9D3FF" strokeWidth={2.5} opacity={0.3} />)}</g>;
const Abrir: React.FC<E> = ({ f, d, a }) => {
  const id = useId("ab"), cam = camaraEn(f, [{ t: 0, z: 0.9 }, { t: d, z: 1.02, curva: "lineal" }]), en = brinca(f, 0, "suave"), lin = va(f, a.grano - 5, a.maiz - a.grano + 4, CURVA.viaje), ab = va(f, a.maiz - 2, 15, CURVA.viaje);
  return <Lienzo><Fondo id={id + "f"} c={AZULES} t="#0E1446" cy={890} /><Motas f={f} /><Capa cam={cam}>
    <Halo x={GX} y={GY} r={620} color="#FFB02E" op={0.24} /><ellipse cx={GX} cy={GY + 420} rx={250 * en} ry={26} fill="#05060E" opacity={0.5} />
    <g transform={`translate(${GX} ${mezcla(420, GY, en)}) rotate(${mezcla(-40, 0, en) + vive(f, 1.2, 60)}) scale(1.03)`}>
      {ab > 0 && <Corte f={f} />}
      <defs><clipPath id={id}><rect x={-420 + 840 * ab} y={-460} width={840 * (1 - ab)} height={960} /></clipPath></defs>
      <g transform={`translate(${ab * 250} ${ab * 40}) rotate(${ab * 13})`} opacity={1 - va(f, a.maiz + 8, 6)}><g clipPath={`url(#${id})`}><Grano f={f} /></g></g>
      {lin > 0 && ab < 0.9 && <><path d={silueta(1.05)} fill="none" stroke={C.lima} strokeWidth={9} strokeDasharray="2300" strokeDashoffset={2300 * (1 - lin)} strokeLinecap="round" /><path d={`M-330 ${mezcla(-420, 400, lin)}H330`} stroke={C.lima} strokeWidth={6} strokeDasharray="22 14" opacity={1 - ab} /></>}
    </g></Capa><SombraTitulo color={C.foco} op={0.4} />
    <Etiqueta f={f} t0={a.grano} t1={a.maiz - 1} texto="GRANO DE MAÍZ" x={130} y={1300} a={aPantalla(cam, 470, 1080)} />
  </Lienzo>;
};
const Agua: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.02 }, { t: a.guarda, z: 1.1, y: 900, curva: "lineal" }, { t: a.gotica + 14, z: 1.42, x: 545, y: 812, curva: "camara" }, { t: d + 4, z: 1.5, x: 545, y: 806, curva: "lineal" }]), g = crece(f, a.gotica - 5);
  const id = useId("ag"); return <Lienzo><Fondo id={id + "f"} c={AZULES} t="#0E1446" cy={890} /><Motas f={f + 53} /><Capa cam={cam}>
    <Halo x={GX} y={GY} r={620} color="#FFB02E" op={0.24} /><ellipse cx={GX} cy={GY + 420} rx={250} ry={26} fill="#05060E" opacity={0.5} />
    <g transform={`translate(${GX} ${GY}) rotate(${vive(f, 1.2, 60)}) scale(1.03)`}><Corte f={f} gel={sacude(f, a.alm, 1.6, 30, 16)}>
      {f > a.alm - 3 && f < a.gotica && <path d="M-188 -80Q-190 -250 0 -262Q190 -250 188 -80Q160 130 0 138Q-160 130 -188 -80Z" fill="none" stroke={C.lima} strokeWidth={8} strokeDasharray="24 16" strokeDashoffset={-f * 3} opacity={va(f, a.alm - 3, 6)} />}
      <g transform="translate(0 -52)"><Halo x={0} y={0} r={230 * lim(g)} color="#5FC0FF" op={0.75} /><Gota f={f} s={0.98 * g} /></g></Corte></g>
    <Estalla f={f} t0={a.gotica} x={GX} y={850} color="#9FDBFF" r={170} />
    {f > a.agua && [0, 1].map((j) => { const k = ((f - a.agua) / 26 + j / 2) % 1; return <circle key={j} cx={GX} cy={852} r={100 + 120 * k} fill="none" stroke="#9FDBFF" strokeWidth={7 * (1 - k)} opacity={1 - k} />; })}
  </Capa><SombraTitulo color={C.foco} op={0.5} />
    <Etiqueta f={f} t0={a.alm} t1={a.gotica - 5} texto="ALMIDÓN" x={650} y={1290} color={C.crema} a={aPantalla(cam, 630, 930)} />
    <Etiqueta f={f} t0={a.gotica + 6} texto="GOTICA DE AGUA" x={130} y={1270} color="#8FD2FF" a={aPantalla(cam, 536, 890)} />
  </Lienzo>;
};

/* ═════════ el agua se vuelve vapor y la cáscara aguanta ═════════ */
const FuegoFondo: React.FC<{ f: number; k: number; id: string }> = ({ f, k, id }) => <g data-fondo={1}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A0E3C" /><stop offset=".5" stopColor={mezclaColor("#2B2C8E", "#7A2358", k)} /><stop offset=".85" stopColor={mezclaColor("#3E45B0", "#F0562E", k)} /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1500]} color="#150A30" op={0.75} g={{ ang: 90, desde: 1150, hasta: 150, max: 0.9 }} />{Array.from({ length: 26 }, (_, i) => { const p = (f * (0.006 + (i % 5) * 0.002) + i * 0.137) % 1; return <circle key={i} cx={((i * 211) % 1080) + 26 * Math.sin(f / 14 + i)} cy={1500 - p * 1100} r={(3 + (i % 4) * 2) * k} fill={i % 2 ? "#FFC93C" : "#FF8A3D"} opacity={(1 - p) * 0.9} />; })}</g>;
const Vapor: React.FC<E> = ({ f, d, a }) => {
  const id = useId("va"), k = va(f, a.calor - 4, 22), hv = va(f, a.agua, 22), ev = va(f, a.vapor - 4, 34, CURVA.viaje), golpes = [a.cascara, a.no, a.deja + 2, a.salir], gp = golpes.reduce((s, t) => s + sacude(f, t, 1, 10, 6), 0), brillo = golpes.reduce((s, t) => s + (f >= t ? Math.exp(-(f - t) / 6) : 0), 0);
  const cam = camaraEn(f, [{ t: 0, z: 1.5, x: 540, y: 880 }, { t: a.calor + 12, z: 1, x: 540, y: 940, curva: "camara" }, { t: a.vapor, z: 1.12, y: 910, curva: "lineal" }, { t: a.cascara, z: 1.12, y: 870, curva: "lineal" }, { t: d, z: 1.16, x: 545, y: 862, curva: "lineal" }]);
  return <Lienzo><FuegoFondo f={f} k={k} id={id} /><Capa cam={cam}><g transform={`translate(${gp * 7} ${-gp * 5})`}>
    <Halo x={540} y={1240} r={620} color="#FF8A2E" op={0.7 * k} />
    {Array.from({ length: 9 }, (_, i) => <Llama key={i} f={f} x={180 + i * 90} y={1500} h={(260 + (i % 3) * 60) * k} i={i} caliente={1} />)}
    <g transform={`translate(${GX} ${GY - 20}) scale(${1 + gp * 0.02})`}><Corte f={f} calor={0.6 * k} infla={0.25 * ev + gp * 0.2} tiembla={hv} gel={0.5 * ev} golpe={lim(brillo)}>
      <g transform="translate(0 -52)"><Halo x={0} y={0} r={230} color={mezclaColor("#5FC0FF", "#DFF3FF", ev)} op={0.7} /><Gota f={f} s={0.98 * (1 - ev * 0.96)} hierve={hv} /></g>
      {Array.from({ length: 22 }, (_, i) => { const t = a.vapor - 6 + i * 1.5; if (f < t) return null; const an = i * 2.4, v = 0.5 + 0.5 * Math.sin(((f - t) / (13 + (i % 5) * 2)) * Math.PI - Math.PI / 2), R = (0.35 + 0.65 * v) * va(f, t, 14), x = Math.cos(an) * 205 * R, y = -46 + Math.sin(an) * 262 * R; return <g key={i} transform={`translate(${x} ${y * (Math.sin(an) > 0.5 ? 0.86 : 1)})`}><Vaho s={(0.95 + (i % 4) * 0.2) * brinca(f, t)} i={i} op={0.92} /></g>; })}
    </Corte></g>
    {golpes.map((t, i) => { const an = [-0.5, 2.7, -2.3, 0.35][i]; return <Estalla key={i} f={f} t0={t} x={GX + Math.cos(an) * 262} y={GY - 40 + Math.sin(an) * 270} color="#FFF3C9" r={105} n={8} />; })}
  </g></Capa><SombraTitulo color="#1A0E3C" />
    <Etiqueta f={f} t0={a.calor} t1={a.agua - 2} texto="CALOR" x={150} y={1130} color="#FFB45E" a={aPantalla(cam, 270, 1395)} />
    <Etiqueta f={f} t0={a.vapor} t1={a.cascara - 5} texto="VAPOR" x={700} y={1240} color="#BFE6FF" a={aPantalla(cam, 555, 850)} />
    <Etiqueta f={f} t0={a.cascara} texto="CÁSCARA: CERRADA" x={110} y={1280} a={aPantalla(cam, 306, 960)} />
  </Lienzo>;
};

/* ═════════ presión: cuatro veces una llanta ═════════ */
const Presion: React.FC<E> = ({ f, d, a }) => {
  const id = useId("pr"), tt = [0, 1, 2, 3].map((i) => a.cuatro - 6 + i * 9), v = (tt.reduce((s, t) => s + brinca(f, t), 0) / 4) * 0.94 + 0.05 * va(f, a.sube, 14), cx = 540, cy = 846, R = 258, an = (q: number) => (-215 + q * 250) * (Math.PI / 180), z = 1 + 0.035 * (f / d), P = (x: number, y: number): P2 => [540 + (x - 540) * z, 925 + (y - 925) * z];
  const arco = (r: number, q0: number, q1: number) => `M${cx + Math.cos(an(q0)) * r} ${cy + Math.sin(an(q0)) * r}A${r} ${r} 0 ${(q1 - q0) * 250 > 180 ? 1 : 0} 1 ${cx + Math.cos(an(q1)) * r} ${cy + Math.sin(an(q1)) * r}`;
  return <Lienzo><Fondo id={id + "f"} c={["#A8386E", "#5A2470", "#1D1042"]} t="#1D1042" cy={850} /><Motas f={f} />
    <g transform={`translate(540 925) scale(${z}) translate(-540 -925)`}>
      <Halo x={cx} y={cy} r={560} color="#FF6A3D" op={0.22 + 0.3 * v} />
      <g transform={`translate(${cx} ${cy}) scale(${0.8 + 0.2 * brinca(f, 0)}) rotate(${v > 0.6 ? 1.2 * Math.sin(f * 2.1) : 0}) translate(${-cx} ${-cy})`}>
        <rect x={cx - 44} y={cy + R - 14} width={88} height={84} rx={10} fill="#C98A2E" /><rect x={cx - 60} y={cy + R + 38} width={120} height={34} rx={9} fill="#FFC93C" />
        <g transform={`translate(${cx} ${cy})`}><Vol d={mancha(R + 34, R + 34, 24, 0, 1)} caja={[-310, -310, 620, 620]} base="#FFC93C" sombra="#D9781B" canto="#7D3410" cantoDy={16} ang={50} desde={0.45} paso={12} /></g>
        <defs><clipPath id={id}><circle cx={cx} cy={cy} r={R} /></clipPath></defs><circle cx={cx} cy={cy} r={R} fill="#FFF6E2" /><Trama caja={[cx - R, cy - R, 2 * R, 2 * R]} clip={id} color="#E8C08A" g={{ tipo: "radial", cx, cy, desde: 160, hasta: 300, max: 0.8 }} />
        <path d={arco(R - 36, 0, 1)} stroke="#D9C6A8" strokeWidth={34} fill="none" />{v > 0.01 && <path d={arco(R - 36, 0, Math.min(1, v))} stroke={mezclaColor("#FFB02E", "#EF3A23", v)} strokeWidth={34} fill="none" />}
        {Array.from({ length: 21 }, (_, i) => { const q = an(i / 20), g = i % 5 === 0; return <line key={i} x1={cx + Math.cos(q) * (R - 14)} y1={cy + Math.sin(q) * (R - 14)} x2={cx + Math.cos(q) * (R - (g ? 62 : 44))} y2={cy + Math.sin(q) * (R - (g ? 62 : 44))} stroke="#2A2140" strokeWidth={g ? 9 : 5} strokeLinecap="round" />; })}
        <g transform={`translate(${cx + (v > 0.2 ? 2.5 * Math.sin(f * 2.3) * v : 0)} ${cy + 10}) scale(${0.36 + 0.05 * v})`}><Grano f={f} calor={0.75 * v} infla={0.7 * v} tiembla={2 * v} paso={18} /></g>
        <g transform={`translate(${cx} ${cy}) rotate(${-215 + v * 250})`}><path d="M150 -13L226 0L150 13Z" fill="#2A2140" /></g>
      </g>
      {tt.map((t, i) => { const k = brinca(f, t); return k <= 0 ? null : <g key={i} transform={`translate(${255 + i * 190} ${1252 - 260 * (1 - va(f, t, 7, CURVA.sale))}) scale(${1 + sacude(f, t + 7, 0.12)} ${1 - sacude(f, t + 7, 0.16)})`}><Llanta r={88} rot={f * 2.2 + i * 30} /></g>; })}
      {tt.map((t, i) => <Estalla key={i} f={f} t0={t + 7} x={255 + i * 190} y={1312} color="#FFC93C" r={80} n={7} />)}
    </g><SombraTitulo color={C.foco} op={0.4} />
    <Contador f={f} t0={a.cuatro - 6} t1={a.cuatro + 24} hasta={4} x={300} y={1372} rotulo={["VECES LA PRESIÓN", "DE UNA LLANTA"]} formato={(n) => `×${Math.max(1, Math.floor(n + 0.02))}`} color="#FFC93C" />
    <Etiqueta f={f} t0={a.sube - 3} t1={a.cuatro + 40} texto="PRESIÓN" x={86} y={590} color="#FFC93C" a={P(372, 726)} />
  </Lienzo>;
};

/* ═════════ 180 grados: se raja ═════════ */
const Rompe: React.FC<E> = ({ f, d, a }) => {
  const id = useId("ro"), T = va(f, 0, a.g180 + 14, CURVA.viaje), gr = va(f, a.cascara + 2, a.raja - a.cascara - 2, CURVA.sale) * 0.4 + 0.6 * va(f, a.raja - 1, 5), tm = lim(f / a.raja) * 1.6, gx = 455, gy = 905;
  const cam = camaraEn(f, [{ t: 0, z: 1 }, { t: a.grados, z: 1.06, curva: "lineal" }, { t: a.raja - 3, z: 1.12, x: 500, y: 890, curva: "viaje" }, { t: a.raja + 5, z: 1.26, x: 480, y: 830, curva: "camara" }, { t: d + 3, z: 1.32, x: 478, y: 824, curva: "lineal" }]), tY = 1150, tH = 500, niv = tH * 0.86 * T;
  return <Lienzo><FuegoFondo f={f + 90} k={1} id={id} /><Capa cam={cam}>
    <Halo x={gx} y={gy} r={600} color="#FFB02E" op={0.35 + 0.5 * gr} />{Array.from({ length: 11 }, (_, i) => <Llama key={i} f={f} x={40 + i * 100} y={1660} h={330 + (i % 3) * 70} i={i} caliente={1} />)}
    {gr > 0.5 && Array.from({ length: 14 }, (_, i) => <path key={i} transform={`translate(${gx} ${gy - 120}) rotate(${i * 25.7 + f})`} d={`M-14 -300L0 ${-300 - 420 * va(f, a.raja, 9)}L14 -300Z`} fill="#FFF3C9" opacity={0.5} />)}
    <g transform={`translate(${gx + Math.sin(f * 2.2) * 4 * tm} ${gy}) rotate(${Math.sin(f * 1.7) * 1.1 * tm}) scale(${0.96 + 0.05 * va(f, 0, a.raja, CURVA.lineal) + sacude(f, a.raja, 0.07)})`}><Grano f={f} calor={0.25 + 0.75 * T} infla={0.7 * T} tiembla={tm} grieta={gr} /></g>
    <Estalla f={f} t0={a.raja} x={gx} y={gy - 100} color="#FFE39A" r={430} n={18} />
    {f > a.raja && Array.from({ length: 10 }, (_, i) => { const p = va(f, a.raja, 26, CURVA.lineal), q = i * 1.9; return p < 1 ? <path key={i} transform={`translate(${gx + Math.cos(q) * (120 + 520 * p)} ${gy - 100 + Math.sin(q) * (120 + 420 * p) + 260 * p * p}) rotate(${p * 500 + i * 40}) scale(${1.1 - p * 0.5})`} d="M-26 6Q-14 -20 12 -16Q30 -8 24 10Q4 0 -26 6Z" fill={i % 2 ? "#E98A1C" : "#FFB42E"} stroke="#7D3410" strokeWidth={4} /> : null; })}
    <g transform={`translate(${mezcla(960, 865, brinca(f, 0, "suave"))} 0)`}><rect x={-34} y={tY - tH - 40} width={68} height={tH + 90} rx={34} fill="#0D1420" opacity={0.6} transform="translate(5 10)" /><rect x={-34} y={tY - tH - 40} width={68} height={tH + 90} rx={34} fill="#F4EBDD" /><circle cy={tY + 40} r={66} fill="#F4EBDD" /><circle cy={tY + 40} r={50} fill="#EF3A23" /><circle cx={-16} cy={tY + 24} r={11} fill="#FF9A8A" /><rect x={-17} y={tY - tH - 14} width={34} height={tH + 40} rx={17} fill="#D9C6A8" /><rect x={-17} y={tY - niv} width={34} height={niv + 30} rx={15} fill="#EF3A23" /><rect x={-10} y={tY - niv + 10} width={8} height={Math.max(0, niv - 10)} rx={4} fill="#FF9A8A" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={-34} x2={i % 5 ? -20 : -8} y1={tY - (i * tH) / 10.5} y2={tY - (i * tH) / 10.5} stroke="#2A2140" strokeWidth={5} />)}<circle cy={tY - niv} r={26 + 10 * Math.sin(f / 3)} fill="none" stroke={C.lima} strokeWidth={6} opacity={va(f, a.g180, 6)} /></g>
  </Capa><SombraTitulo color="#1A0E3C" /><Destello f={f} t={a.raja} max={0.7} color="#FFF3C9" />
    <Contador f={f} t0={6} t1={a.g180 + 14} desde={20} hasta={180} x={110} y={1380} cuerpo={74} rotulo={["GRADOS", "CENTÍGRADOS"]} formato={(n) => String(Math.round(n)).padStart(3, "0")} color="#FFB45E" />
  </Lienzo>;
};

export const ESCENAS: Record<string, React.FC<E>> = { olla: Olla, abrir: Abrir, agua: Agua, vapor: Vapor, presion: Presion, rompe: Rompe, espuma: Espuma, salto: Salto, vaho: VaporPop, reves: Reves, otra: Otra };
