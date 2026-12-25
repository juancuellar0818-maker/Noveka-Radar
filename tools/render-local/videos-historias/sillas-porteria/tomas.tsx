// Las 17 tomas de "Las sillas de la portería".
import React from "react";
import { azar, lim, sacude, vive } from "@kit/base";
import { Cam, camEntre, Escena, Luz, TINTA, V3 } from "@kit/mundo";
import { actuar, blanda, Clave, Mano, Personaje, Pose, REPOSO, Tipo, Vista } from "@kit/personaje";
import { Hora, LUZ, luzEntre, Op, porteria } from "./porteria";
import { CARMEN, F as Fo, HERNAN, LUZ_E, QUINTO, SOFI, vecino } from "./reparto";
import { Bunuelos, Destello, Gaseosa, Llamada, Matera, Minuta, Natilla, Nota, Pernil, Pocillo, puntaMinuta, Silla, SillaDeEl, Vela } from "./cosas";
type P = { f: number; d: number; a: Record<string, number>; F: number };
const salida = (x: number) => 1 - Math.pow(1 - lim(x), 3.2);
const camara = (f: number, K: [number, Cam, number?, ((x: number) => number)?][]): Cam => { let c = K[0][1]; for (const [t, q, d = 14, cu = blanda] of K.slice(1)) if (f >= t) c = camEntre(c, q, cu(lim((f - t) / d))); return c; };
const viva = (c: Cam, f: number, golpe = 0): Cam => ({ ...c, p: [c.p[0] + vive(f, 0.016, 170), c.p[1] + vive(f, 0.011, 130, 1) + golpe, c.p[2]], m: [c.m[0] + vive(f, 0.009, 150, 2), c.m[1] + golpe * 1.4, c.m[2]] });
const escena = (c: Cam, h: Hora | Luz, f: number, o: Partial<Op> & { hora: Hora }) => { const E = new Escena(c, typeof h === "string" ? LUZ[h] : h, f); porteria(E, { f, ...o }); return E; };
type Oa = { vista?: Vista; espejo?: boolean; base?: Partial<Pose>; z?: number; tiene?: any; suelo?: number | false; simple?: boolean; pose?: (p: Pose) => Pose };
const actor = (E: Escena, q: V3, t: Tipo, f: number, K: Clave[], o: Oa = {}) => {
  let p = actuar(f, K, o.base); const v = actuar(f - 4, K, o.base); if (o.pose) p = o.pose(p);
  const lag = lim((v.g - p.g) * 46 + (v.ladeo - p.ladeo) * 1.5 + (v.incl - p.incl) * 1.5, -26, 26) + vive(f, 1.6, 47, t.semilla), z = o.z ?? q[2], e = t.esc ?? 1, C: V3 = [q[0], q[1] + 1.05 * e, q[2]];
  if (o.suelo !== false) E.sombra(z - 0.012 * E.dir, [q[0], o.suelo ?? q[1], q[2]], 0.29 * e, 1);
  E.ficha(z, q, <Personaje tipo={t} pose={p} f={f} vista={o.vista} espejo={o.espejo} L={(c) => E.lit(c, C, 1.04)} lag={lag} tiene={o.tiene} simple={o.simple} />);
};
const andar = (f: number, v = 1): Partial<Pose> => { const w = f * 0.36 * v, s = Math.sin(w), c = Math.cos(w); return { pi: [s * 62, -Math.max(0, c) * 34], pd: [-s * 62, -Math.max(0, -c) * 34], salto: Math.abs(c) * 9, incl: 3, ladeo: s * 2 }; };
/** Caminar hacia o desde la cámara (piernas que suben y bajan). */
const marcha = (f: number, v = 1): Partial<Pose> => { const s = Math.sin(f * 0.42 * v); return { pi: [-48, -Math.max(0, s) * 46], pd: [48, -Math.max(0, -s) * 46], salto: Math.abs(s) * 12, ladeo: s * 2.5 }; };
const silla = (E: Escena, q: V3, o: { lado?: boolean; rot?: number; z?: number; esp?: boolean; esc?: number; sombra?: boolean } = {}) => { if (o.sombra !== false) E.sombra((o.z ?? q[2]) - 0.014 * E.dir, [q[0], 0, q[2]], 0.25, 0.7); E.ficha(o.z ?? q[2], q, <g transform={o.esp ? "scale(-1 1)" : undefined}><Silla L={(c) => E.lit(c, [q[0], q[1] + 0.5, q[2]], 1.06)} lado={o.lado} /></g>, o.esc ?? 0.92, { rot: o.rot }); };
const suya = (E: Escena, q: V3, giro = 0, z?: number) => E.ficha(z ?? q[2], q, <SillaDeEl L={(c) => E.lit(c, [q[0], q[1] + 0.5, q[2]], 1.05)} giro={giro} />);
const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
const brillitos = (f: number, t: number, x: number, y: number, r: number, n = 8) => { const z = azar(t * 7 + 3); return Array.from({ length: n }, (_, i) => { const a = z() * 6.283, q = r * (0.7 + z() * 0.6), g = 30 + z() * 28, k = (f - t - i * 2) / 18; return k <= 0 || k >= 1 ? null : <Destello key={i} x={x + Math.cos(a) * q} y={y + Math.sin(a) * q} r={g * Math.sin(k * 3.14)} />; }); };
const confeti = (f: number, n = 34) => Array.from({ length: n }, (_, i) => { const r = azar(i + 4), x = r() * 1080, v = 5 + r() * 5, y = ((f * v * 1.1 + r() * 2300) % 2150) - 120 - Math.max(0, 1 - f / 26) * 1500; return <rect key={i} x={x + vive(f, 30, 60, i)} y={y} width={22} height={13} rx={3} transform={`rotate(${f * 6 + i * 40} ${x} ${y})`} fill={["#FF5A7A", "#FFD23F", "#1FB88A", "#2F8BE6"][i % 4]} stroke={TINTA} strokeWidth={4} />; });

const H0: V3 = [-1.15, 0.2, -1.45], HS: V3 = [-1.15, 0.03, -1.45]; // de pie / sentado
const sentado = (E: Escena, f: number, K: Clave[], o: Oa = {}) => { suya(E, [H0[0], 0.16, -1.6]); actor(E, HS, HERNAN, f, K, { suelo: false, ...o }); };
/** Mesa del salón comunal, en andas o en el piso. */
const Mesa: React.FC<{ L: any }> = ({ L }) => <g>{[-300, 300].map((x) => <g key={x}><path d={`M${x} -4V-300`} stroke={TINTA} strokeWidth={52} strokeLinecap="round" /><path d={`M${x} -4V-300`} stroke={L("#8A4A2A")} strokeWidth={28} strokeLinecap="round" /></g>)}<Fo d="M-360 -310H360V-262H-360Z" f={L("#8A4A2A")} /><Fo d="M-400 -346Q0 -362 400 -346V-306Q0 -296 -400 -306Z" f={L("#C8803F")} /><path d="M-340 -332H60" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.35} /></g>;

/* 1 · Se llevan las sillas; la cámara se le mete a él. */
const Gancho = ({ f, a }: P) => {
  const c = a.quitaron + 7, cam = viva(camara(f, [[0, { p: [-0.3, 1.45, 3.5], m: [-0.42, 0.98, -0.6], fov: 42, foco: 4.2, dof: 0.6 }], [1, { p: [-0.36, 1.45, 3.2], m: [-0.46, 1.0, -0.6], fov: 42, foco: 4.0, dof: 0.6 }, 40], [c, { p: [-0.95, 1.36, 0.95], m: [-1.13, 1.13, -1.45], fov: 34, foco: 2.4, dof: 1 }, 14, salida]]), f), E = escena(cam, "noche", f, { hora: "noche" });
  sentado(E, f, [[0, { cara: "sorpresa", g: 0.2, mx: 0.3 }], [14, { g: 0.6, mx: 0.8, cara: "duda", cy: -8 }, 10], [32, { g: 0.75, mx: 0.9, cara: "sorpresa", cy: -14 }, 9], [c + 8, { g: 0, mx: 0, cara: "duda", ladeo: 8, cy: 0 }, 9], [c + 22, { cara: "pena", ladeo: -5, mi: [-170, -430], md: [170, -430], gi: "abierta", gd: "abierta" }, 9]]);
  const x = -0.42 + f * 0.0165; actor(E, [x, 0, 0.35], CARMEN, f, [[0, { cara: "feliz" }]], { vista: "p", pose: (p) => ({ ...p, ...andar(f), mi: [-130, -330], md: [-150, -330], gd: "agarra" }) }); silla(E, [x - 0.42, 0.02 + Math.abs(Math.sin(f * 0.36)) * 0.02, 0.37], { lado: true, rot: -13 });
  const q = -1.8 + f * 0.034; silla(E, [q - 0.42, 0.24, -0.02], { lado: true, rot: -8 }); actor(E, [q, 0, 0.0], QUINTO, f, [[0, { cara: "risa" }]], { vista: "p", pose: (p) => ({ ...p, ...andar(f + 5, 1.1), mi: [-130, -330], md: [140, -330], gi: "agarra", gd: "agarra" }) }); silla(E, [q + 0.4, 0.24, 0.04], { lado: true, rot: 7, esp: true });
  return <>{E.render()}</>;
};

/* 2 y 8a · Doña Carmen en el mostrador. */
const CAM2: Cam = { p: [0.12, 1.44, 2.3], m: [-0.5, 0.98, -0.8], fov: 48, foco: 3.1, dof: 0.4 };
const Carmen = ({ f, a }: P) => {
  const cam = viva(camara(f, [[0, CAM2], [1, { ...CAM2, p: [0.08, 1.42, 2.02] }, 90]]), f), E = escena(cam, "noche", f, { hora: "noche" });
  silla(E, [-0.1, 0, -2.05]); silla(E, [0.32, 0, -2.05]);
  sentado(E, f, [[0, { g: 0.55, mx: 0.5, cara: "feliz" }], [a.me + 4, { cara: "ternura", ladeo: 7 }, 10], [a.sillita + 6, { cara: "risa", ladeo: -4, md: [190, -470], gd: "palma" }, 10]]);
  actor(E, [-0.06 + (1 - salida(f / 16)) * 0.7, 0, -0.42], CARMEN, f, [[0, { g: -0.6, cara: "feliz", mx: -0.5 }], [a.me - 3, { habla: 1, cara: "ternura", mi: [-70, -400], md: [60, -400], gi: "pide", gd: "pide", ladeo: -8 }, 10], [a.sillita, { mi: [-150, -500], gi: "senala", md: [90, -330], cara: "complice", ladeo: 6 }, 9], [a.sillita + 18, { habla: 0, cara: "feliz", ladeo: -4 }, 9]]);
  return <>{E.render()}</>;
};

/* 3 · El del quinto se va en el ascensor con dos. */
const Quinto = ({ f, d }: P) => {
  const t = 30, k = blanda(f / t), z = -0.55 - 2.35 * k, x = 0.7 + 0.55 * Math.min(1, k * 1.3), ci = blanda((f - (d - 24)) / 20), cam = viva(camara(f, [[0, { p: [0.35, 1.5, 2.0], m: [0.85, 1.0, -2.0], fov: 42, foco: 3.4, dof: 0.5 }], [1, { p: [0.75, 1.42, 0.9], m: [1.2, 1.08, -2.4], fov: 40, foco: 3.8, dof: 0.5 }, 48]]), f), E = escena(cam, "noche", f, { hora: "noche", asc: 1 - ci, piso: "1" });
  const an = f < t, y = an ? 0.2 : 0; silla(E, [x - 0.36, y, z + 0.02], { rot: an ? -5 : 0, sombra: false }); silla(E, [x + 0.36, y, z + 0.02], { rot: an ? 5 : 0, sombra: false });
  actor(E, [x, 0, z], QUINTO, f, [[0, { mi: [-150, -300], md: [150, -300], gi: "agarra", gd: "agarra", cara: "feliz" }], [t + 5, { cara: "risa", md: [150, -560], gd: "abierta", ladeo: -6 }, 9]], { vista: an ? "e" : "f", z: z + 0.04, pose: (p) => an ? { ...p, ...marcha(f) } : { ...p, rd: vive(f, 20, 14) } });
  return <>{E.render()}</>;
};

/* 4 y 15 · La minuta. */
const ManoEsc: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => <g transform={`translate(${x} ${y})`}>
  <path d="M-6 6L70 -170" stroke={TINTA} strokeWidth={40} strokeLinecap="round" /><path d="M-2 -4L70 -170" stroke="#2F6FD0" strokeWidth={20} strokeLinecap="round" /><path d="M-8 8L4 -20" stroke="#241A2E" strokeWidth={12} strokeLinecap="round" />
  <path d="M96 70C220 260 330 520 420 1100" stroke={TINTA} strokeWidth={164} fill="none" /><path d="M96 70C220 260 330 520 420 1100" stroke="#B0703F" strokeWidth={136} fill="none" /><path d="M210 300C290 500 350 740 420 1100" stroke={TINTA} strokeWidth={236} fill="none" /><path d="M210 300C290 500 350 740 420 1100" stroke="#A9CDF6" strokeWidth={208} fill="none" /><path d="M296 340C370 540 420 760 480 1100" stroke="#7FA6D8" strokeWidth={34} fill="none" />
  <Mano x={66} y={14} a={118 + vive(f, 3, 9)} gesto="agarra" esp={1} piel="#B0703F" som="#8A4E34" k={2.5} /></g>;
const escribe = (f: number, t: number, n: number) => lim((f - t) / n);
const TMin = ({ f, a }: P) => {
  const k = [escribe(f, 3, 34), escribe(f, a.anota + 8, 28), escribe(f, a.salen, 24)], i = k[2] > 0 ? 2 : k[1] > 0 ? 1 : 0, [x, y] = puntaMinuta(i, [0.62, 0.7, 0.62][i] * k[i]), z = 1.02 + f * 0.0011;
  return <Capa><g transform={`translate(540 800) scale(${z}) rotate(${vive(f, 0.4, 120)}) translate(-540 -800)`}><Minuta f={f} filas={[["7:40", "Sale 1 silla (302)", k[0]], ["8:15", "Salen 2 sillas (501)", k[1]], ["", "Total: 3 sillas", k[2]]]} /><ManoEsc x={x} y={y + vive(f, 9, 6)} f={f} /></g></Capa>;
};
const Cierre = ({ f, a }: P) => {
  const k = [escribe(f, 4, 30), escribe(f, a.doce, 24), escribe(f, a.vuelven, 36)], lista: [string, string, number][] = [["7:40", "Sale 1 silla (302)", 1], ["8:15", "Salen 2 sillas (501)", 1], ["9:05", "Sale la mesa", 1], ["11:20", "Sale MI silla", 1], ["12:00", "Vuelven todas", k[1]], ["", "las sillas.", k[2]]], i = k[2] > 0 ? 5 : 4, [x, y] = puntaMinuta(i, 0.62 * k[i - 3]), g = a.vuelven + 30;
  const cae = lim((f - g + 10) / 10); return <Capa><g transform={`translate(540 900) scale(${1.14 - f * 0.0008}) translate(-540 -940)`}><Minuta f={f} filas={lista} gota={salida((f - g) / 8)} />{cae > 0 && cae < 1 && <path d="M0 -40Q30 6 0 24Q-30 6 0 -40Z" transform={`translate(745 ${300 + 700 * cae * cae}) scale(1.3)`} fill="#8FD0FF" stroke={TINTA} strokeWidth={7} />}<ManoEsc x={x + 6} y={y + vive(f, 9, 6) + (k[2] >= 1 ? 60 : 0)} f={f} /></g></Capa>;
};

/* 5 · Hasta la mesa. */
const TMesa = ({ f, a }: P) => {
  const x = -1.25 + f * 0.037, cam = viva(camara(f, [[0, { p: [-0.1, 1.5, 2.9], m: [-0.5, 0.98, -0.7], fov: 42, foco: 3.6, dof: 0.5 }], [1, { p: [-0.35, 1.45, 2.6], m: [-0.62, 1.0, -0.7], fov: 42, foco: 3.4, dof: 0.5 }, 60]]), f), E = escena(cam, "noche", f, { hora: "noche", pocillo: false }), y = 0.2 + Math.abs(Math.sin(f * 0.38)) * 0.03;
  const L = (c: string) => E.lit(c, [-1.1, 1, -1.2], 1.05);
  sentado(E, f, [[0, { g: -0.4, cara: "sorpresa", md: [110, -400], gd: "agarra", mx: -0.4 }], [8, { cara: "susto", md: [40, -430], mi: [-40, -420], gi: "agarra", cy: -10 }, 8], [a.hasta, { g: 0.6, mx: 0.8 }, 12], [a.hasta + 14, { cara: "pena", ladeo: 6, cy: 0 }, 9]], { tiene: { d: <g transform="translate(-6 24) scale(.8)"><Pocillo L={L} f={f} /></g> } });
  E.sombra(0.2, [x, 0, 0.2], 0.7, 0.5); E.ficha(0.22, [x, y, 0.2], <Mesa L={(c: string) => E.lit(c, [x, 0.8, 0.2], 1.05)} />, 0.9);
  for (const [dx, i, ph] of [[-0.86, 3, 0], [0.86, 2, 6]] as const) actor(E, [x + dx, 0, 0.18], vecino(i), f, [[0, { cara: i === 3 ? "decidida" : "feliz" }]], { vista: "p", z: 0.21, pose: (p) => ({ ...p, ...andar(f + ph, 1.05), md: [dx < 0 ? 130 : -120, -360], mi: [dx < 0 ? 110 : -140, -350], gd: "agarra", gi: "agarra" }) });
  return <>{E.render()}</>;
};

/* 6 · Videollamada. */
const CERCA: Cam = { p: [-0.98, 1.4, 0.7], m: [-1.13, 1.11, -1.45], fov: 38, foco: 2.05, dof: 1 };
const Hija = ({ f, d, a }: P) => {
  const c = a.no - 5;
  if (f < c) {
    const p = actuar(f, [[0, { cara: "risa", md: [170, -540], gd: "abierta" }], [a.papi - 4, { cara: "feliz", md: [90, -350], gd: "relajada", habla: 1, ladeo: 7 }, 10], [a.papi + 14, { cara: "antojo", ladeo: -7, mi: [-60, -400], md: [60, -400], gi: "pide", gd: "pide" }, 10], [c - 10, { habla: 0, cara: "duda" }, 8]]), E = escena(viva({ p: [-1.1, 1.5, -1.3], m: [0.2, 0.9, 1.6], fov: 52, foco: 0.6, dof: 1.2 }, f), "solo", f, { hora: "solo" }), en = 1 - salida(f / 11), v = sacude(f, 0, 12, 4, 12);
    return <>{E.render()}<Capa><circle cx={540} cy={800} r={820} fill="#8E5AE0" opacity={0.16} /><g transform={`translate(${540 + v} ${1255 + en * 900}) rotate(${-3 + vive(f, 1.2, 80)}) scale(${1.4 + f * 0.0009})`}><path d="M40 -40C80 120 130 420 190 700" stroke={TINTA} strokeWidth={170} fill="none" /><path d="M40 -40C80 120 130 420 190 700" stroke="#B0703F" strokeWidth={148} fill="none" /><path d="M98 170C126 300 160 480 200 700" stroke={TINTA} strokeWidth={226} fill="none" /><path d="M99 180C126 300 160 480 200 700" stroke="#A9CDF6" strokeWidth={200} fill="none" /><path d="M-60 -10Q-250 -60 -226 -230" stroke={TINTA} strokeWidth={86} strokeLinecap="round" fill="none" /><path d="M-60 -10Q-250 -60 -226 -230" stroke="#B0703F" strokeWidth={64} strokeLinecap="round" fill="none" /><Llamada f={f} pose={p} lag={vive(f, 8, 34)} />{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M250 ${-60 - i * 78}Q214 ${-74 - i * 78} 186 ${-66 - i * 78}`} stroke={TINTA} strokeWidth={70} strokeLinecap="round" fill="none" /><path d={`M250 ${-60 - i * 78}Q214 ${-74 - i * 78} 186 ${-66 - i * 78}`} stroke="#B0703F" strokeWidth={48} strokeLinecap="round" fill="none" /></g>)}</g></Capa></>;
  }
  const g = f - c, cam = viva(camara(g, [[0, CERCA], [1, { ...CERCA, p: [-1.02, 1.38, 0.48] }, d - c]]), f), E = escena(cam, { ...LUZ.solo, amb: [0.62, 0.56, 0.86] }, f, { hora: "solo" });
  sentado(E, g, [[0, { cara: "ternura", g: -0.15, my: 0.35, habla: 1, mi: [-80, -330], gi: "agarra" }], [a.hoy - c - 2, { cara: "feliz", ladeo: 6 }, 10], [a.turno - c + 10, { habla: 0, cara: "pena", ladeo: 3, my: 0.5 }, 9], [a.turno - c + 20, { cara: "triste", cy: 12, my: 0.8 }, 12]], { tiene: { i: <g transform="rotate(-8)"><rect x={-46} y={-130} width={92} height={160} rx={16} fill="#2A2140" stroke={TINTA} strokeWidth={11} /><circle cx={-22} cy={-106} r={10} fill="#7FB8FF" /></g> } });
  return <>{E.render()}</>;
};

/* 7 · El del quinto sale corriendo. */
const Corre = ({ f, d, a }: P) => {
  const c = a.ni - 3;
  if (f < c) {
    const s = 6, z = -0.1 + Math.max(0, f - s) * 0.07, cam = viva(camara(f, [[0, { p: [0.45, 1.5, -1.9], m: [0, 1.02, 2.6], fov: 46, foco: 4, dof: 0.4 }], [1, { p: [0.25, 1.45, -1.4], m: [0, 1.05, 3], fov: 44, foco: 4.4, dof: 0.4 }, c]]), f), E = escena(cam, "noche", f, { hora: "noche", puerta: salida((f - 20) / 12), carro: 0.5 - (f > 62 ? (f - 62) ** 2 * 0.012 : 0) });
    if (z < 5.4) actor(E, [0.55 - Math.min(1, z / 2.6) * 0.5, 0, Math.max(-0.1, z)], QUINTO, f, [[0, { mi: [-170, -380], md: [180, -520], gd: "agarra", cara: "decidida" }]], { vista: "e", pose: (p) => ({ ...p, ...marcha(f, 1.7), incl: vive(f, 5, 9), mi: [-150, -330 + vive(f, 60, 9)] }), tiene: { d: <g transform={`rotate(${vive(f, 24, 8)})`}><circle cy={26} r={20} fill="none" stroke={TINTA} strokeWidth={16} /><circle cy={26} r={20} fill="none" stroke="#FFD23F" strokeWidth={7} /><path d="M-8 46V96M10 46L22 92" stroke={TINTA} strokeWidth={22} strokeLinecap="round" /><path d="M-8 46V96M10 46L22 92" stroke="#C9CEE4" strokeWidth={10} strokeLinecap="round" /></g> } });
    return <>{E.render()}</>;
  }
  const g = f - c, cam = viva(camara(g, [[0, { p: [-0.6, 1.42, 0.9], m: [-1.1, 1.14, -1.45], fov: 38, foco: 2.4, dof: 1 }], [1, { p: [-0.75, 1.4, 0.6], m: [-1.1, 1.16, -1.45], fov: 38, foco: 2.1, dof: 1 }, d - c]]), f), E = escena(cam, "noche", f, { hora: "noche" });
  sentado(E, g, [[0, { g: 0.7, mx: 0.9, cara: "sorpresa", md: [190, -520], gd: "abierta", cy: -8 }], [14, { g: 0.1, mx: 0, cara: "duda", mi: [-190, -430], md: [190, -430], gi: "abierta", gd: "abierta", ladeo: 10, cy: 4 }, 10], [30, { ladeo: -6, cara: "pena" }, 10]]);
  return <>{E.render()}</>;
};

/* 8 · La última silla. */
const Ultima = ({ f, d, a }: P) => {
  const c = a.la - 5;
  if (f < c) {
    const cam = viva(camara(f, [[0, CAM2], [1, { ...CAM2, p: [0.08, 1.42, 2.0] }, c]]), f), E = escena(cam, "noche", f, { hora: "noche" });
    suya(E, [H0[0], 0.16, -1.6]); const s = blanda((f - a.ultima - 8) / 9);
    actor(E, [HS[0], HS[1] + s * 0.17, HS[2]], HERNAN, f, [[0, { g: 0.55, mx: 0.5, cara: "duda" }], [a.ultima + 2, { cara: "sorpresa", md: [40, -380], gd: "senala", ladeo: 6, cy: -8 }, 8], [a.ultima + 14, { g: -0.3, mx: -0.6, my: 0.5, cara: "susto" }, 8]], { suelo: false });
    actor(E, [-0.06 + (1 - salida(f / 14)) * 0.7, 0, -0.42], CARMEN, f, [[0, { g: -0.6, mx: -0.5, cara: "feliz" }], [12, { mi: [-60, -400], md: [60, -400], gi: "pide", gd: "pide", cara: "ternura", ladeo: -8 }, 10], [a.ultima - 4, { mi: [-215, -430], gi: "senala", cara: "complice", ladeo: 7 }, 9]]);
    return <>{E.render()}</>;
  }
  const g = f - c, x = -0.55 + g * 0.021, cam = viva(camara(g, [[0, { p: [-0.15, 1.45, 2.9], m: [-0.45, 0.98, -0.6], fov: 42, foco: 3.5, dof: 0.5 }], [1, { p: [0, 1.45, 2.7], m: [-0.3, 0.98, -0.6], fov: 42, foco: 3.3, dof: 0.5 }, d - c]]), f), E = escena(cam, "noche", f, { hora: "noche", asc: 1, piso: "1" });
  actor(E, H0, HERNAN, g, [[0, { g: 0.4, mx: 0.7, cara: "sorpresa", mi: [-130, -260] }], [12, { g: 0.75, cara: "pena", md: [180, -430], gd: "abierta" }, 12], [30, { cara: "triste", md: [128, -240], cy: 10 }, 12]], { suelo: false });
  actor(E, [x, 0, 0.1], CARMEN, g, [[0, { cara: "feliz" }]], { vista: "p", pose: (p) => ({ ...p, ...andar(f), mi: [130, -370], md: [150, -380], gi: "agarra", gd: "agarra" }) }); E.sombra(0.11, [x + 0.45, 0, 0.12], 0.25, 0.6); suya(E, [x + 0.45, 0, 0.12], g * 30);
  return <>{E.render()}</>;
};

/* 9 · De pie, solo. */
const Solo = ({ f, d, a }: P) => {
  const cam = viva(camara(f, [[0, { p: [-0.05, 1.35, 2.4], m: [-0.12, 1.12, -0.2], fov: 40, foco: 2.6, dof: 0.6 }], [1, { p: [0, 1.6, 5.3], m: [-0.02, 1.32, -0.6], fov: 40, foco: 5.6, dof: 0.4 }, d]]), f), E = escena(cam, "solo", f, { hora: "solo", reloj: 11.75, piso: "5" });
  actor(E, [-0.12, 0, -0.2], HERNAN, f, [[0, { cara: "triste", my: 0.6, cy: 10, mi: [-90, -250], md: [90, -250] }], [a.solo + 4, { cara: "cansancio", ladeo: 5, mx: -0.3 }, 14], [a.arriba - 4, { cy: -16, my: -0.9, mx: 0.2, g: 0.2, cara: "pena", ladeo: -5 }, 14], [a.arriba + 34, { cy: 14, my: 0.8, mx: 0, g: -0.1, cara: "triste", ladeo: 4 }, 16]]);
  const on = lim((f - a.solo) / 14), col = ["#FF5A7A", "#FFD23F", "#3BC4B0", "#FF8A2E", "#7FB8FF"];
  return <>{E.render()}<Capa><defs><linearGradient id="fies" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB84A" stopOpacity=".55" /><stop offset="1" stopColor="#FF5A7A" stopOpacity="0" /></linearGradient></defs><rect width={1080} height={430} fill="url(#fies)" opacity={on * (0.75 + vive(f, 0.15, 40))} />{Array.from({ length: 9 }, (_, i) => { const k = ((f + i * 21) % 96) / 96; return <Nota key={i} x={110 + ((i * 257) % 880) + vive(f, 22, 50, i)} y={190 + k * 330} k={0.85 + (i % 3) * 0.2} o={on * Math.sin(k * 3.14)} c={col[i % 5]} doble={i % 2 === 0} />; })}</Capa></>;
};

/* 10 · Suena el ascensor. */
const Doce = ({ f, a }: P) => {
  const n = 5 - Math.min(4, Math.floor(f / 10)), t = a.sono + 2, cam = viva(camara(f, [[0, { p: [0.5, 1.45, 2.1], m: [0.62, 1.22, -2.4], fov: 42, foco: 4.4, dof: 0.5 }], [1, { p: [0.62, 1.45, 1.4], m: [0.75, 1.28, -2.4], fov: 41, foco: 3.8, dof: 0.5 }, 62]]), f), E = escena(cam, luzEntre("solo", "noche", salida((f - t) / 10) * 0.5), f, { hora: "solo", reloj: 11.98 + lim(f / 20) * 0.02, piso: String(n), asc: salida((f - t - 14) / 40) * 0.12 });
  actor(E, [0.12, 0, -0.7], HERNAN, f, [[0, { mi: [-110, -240], md: [110, -240], cy: 10 }], [t, { cy: -12, salto: 14, ladeo: 6 }, 7], [t + 9, { salto: 0 }, 6]], { vista: "e" });
  return <>{E.render()}<Capa>{brillitos(f, t, 620, 420, 170, 7)}</Capa></>;
};

/* 11 · Llegan todos. */
const arriba = (f: number, i: number): Partial<Pose> => ({ mi: [-120, -560 + vive(f, 14, 20, i)], md: [120, -560 + vive(f, 14, 20, i)], gi: "agarra", gd: "agarra" });
const Llegan = ({ f, d, a }: P) => {
  const c1 = a.mesa - 5, c2 = a.edificio - 4;
  if (f < c1) {
    const op = salida(f / 14), k = blanda((f - 10) / 42), cam = viva(camara(f, [[0, { p: [0.7, 1.4, 1.5], m: [1.1, 1.1, -2.4], fov: 41, foco: 3.8, dof: 0.4 }], [1, { p: [0.75, 1.42, 1.9], m: [1.0, 1.1, -2.2], fov: 43, foco: 3.6, dof: 0.4 }, 50]]), f), E = escena(cam, luzEntre("solo", "fiesta", op), f, { hora: op > 0.4 ? "fiesta" : "solo", asc: op, piso: "1", reloj: 12 });
    ([[1.25, -2.85, 0, 0.25], [1.0, -3.2, 2, -0.1], [1.5, -3.25, 1, 0.35], [1.25, -3.5, 5, 0.1]] as const).forEach(([x, z, i, dx], j) => { const zz = z + k * 1.7, y = 1.12 * (j === 1 ? 0.98 : 1); if (j < 3) silla(E, [x + dx * k * -1.3, y + vive(f, 0.02, 14, i), zz + 0.01], { z: zz - 0.01, sombra: false, esc: 0.8 }); actor(E, [x + dx * k * -1.3, 0, zz], j === 0 ? CARMEN : vecino(i), f, [[0, { cara: "risa" }]], { pose: (p) => ({ ...p, ...marcha(f + j * 5), ...arriba(f, i) }) }); });
    return <>{E.render()}<Capa><rect width={1080} height={1920} fill="#FFE2A0" opacity={0.42 * Math.max(0, Math.sin(lim(f / 24) * 3.14))} style={{ mixBlendMode: "screen" }} />{brillitos(f, 6, 640, 700, 380, 10)}</Capa></>;
  }
  if (f < c2) {
    const g = f - c1, x = 0.95 - g * 0.017, cam = viva(camara(g, [[0, { p: [0.15, 1.6, 3.6], m: [0.1, 1.0, -0.6], fov: 43, foco: 3.8, dof: 0.4 }], [1, { p: [0.05, 1.6, 3.3], m: [0, 1.0, -0.6], fov: 43, foco: 3.5, dof: 0.4 }, 40]]), f), E = escena(cam, "fiesta", f, { hora: "fiesta", asc: 1, piso: "1", reloj: 12 });
    ([[1.15, -1.7, 1], [0.65, -1.3, 5], [0.15, -1.55, 0], [1.4, -1.0, 4]] as const).forEach(([X, z, i], j) => { if (i !== 4) silla(E, [X - g * 0.006, 1.12, z], { z: z - 0.01, sombra: false, esc: 0.8 }); actor(E, [X - g * 0.006, 0, z], vecino(i), f, [[0, { cara: j % 2 ? "feliz" : "risa" }]], { pose: (p) => ({ ...p, ...marcha(f + j * 7), ...arriba(f, i) }) }); });
    E.sombra(0.2, [x, 0, 0.2], 0.7, 0.5); E.ficha(0.22, [x, 0.2 + Math.abs(Math.sin(f * 0.38)) * 0.03, 0.2], <g><Mesa L={(c: string) => E.lit(c, [x, 0.8, 0.2], 1.05)} /><g transform="translate(-150 -346) scale(.8)"><Natilla L={(c) => E.lit(c, [x, 1, 0.2], 1.05)} /></g><g transform="translate(170 -346) scale(.8)"><Bunuelos L={(c) => E.lit(c, [x, 1, 0.2], 1.05)} /></g></g>, 0.9);
    for (const [dx, i, ph] of [[-0.86, 2, 0], [0.86, 3, 6]] as const) actor(E, [x + dx, 0, 0.18], vecino(i), f, [[0, { cara: "risa" }]], { vista: "p", espejo: true, z: 0.21, pose: (p) => ({ ...p, ...andar(f + ph, 1.05), md: [dx > 0 ? 130 : -120, -360], mi: [dx > 0 ? 110 : -140, -350], gd: "agarra", gi: "agarra" }) });
    return <>{E.render()}<Capa>{confeti(g + 10, 18)}</Capa></>;
  }
  const g = f - c2, cam = viva(camara(g, [[0, { p: [-0.05, 1.42, 2.3], m: [-0.1, 1.12, -0.2], fov: 38, foco: 2.5, dof: 1 }], [1, { p: [-0.05, 1.38, 1.8], m: [-0.1, 1.12, -0.2], fov: 37, foco: 1.9, dof: 1 }, d - c2]]), f), E = escena(cam, "fiesta", f, { hora: "fiesta", reloj: 12 });
  actor(E, [-0.1, 0, -0.2], HERNAN, g, [[0, { cara: "sorpresa", cy: -8, g: 0.3 }], [12, { mi: [-70, -410], md: [70, -410], gi: "abierta", gd: "abierta", g: 0 }, 10], [26, { cara: "llanto", ladeo: 6, cy: 6 }, 10]]);
  return <>{E.render()}<Capa>{confeti(g + 20)}</Capa></>;
};

/* La cena: mesa grande con mantel; los vecinos detrás. */
const LUGAR = [-1.0, -0.54, -0.06, 0.4, 0.82, 1.28];
const cena = (E: Escena, f: number, o: { lleno: boolean; brindis?: number; K?: Clave[] }) => {
  const b = o.brindis ?? 9999, L = (x: number) => (c: string) => E.lit(c, [x, 0.9, 0.6], 1.06), al = (i: number) => sacude(f, b + i * 2, 18, 12, 8);
  const cop = (c: string) => <g transform="translate(0 16)"><Fo d="M-26 -84H26L18 0H-18Z" f={c} w={9} /></g>, sube = (i: number, cara: any, hand = 1): Clave[] => [[0, { cara, g: (LUGAR[2] - (LUGAR[i] ?? 0)) * 0.5, md: [90, -400], gd: "agarra", mi: [-90, -350] }], [b + i * 2, { md: [130 * hand, -600], cara: "risa", g: 0, ladeo: i % 2 ? 5 : -5 }, 11]];
  LUGAR.forEach((x) => silla(E, [x, 0, -0.02], { sombra: false }));
  if (o.lleno) { [[0.2, 1], [0.62, 3], [1.06, 5]].forEach(([x, i], j) => actor(E, [x, 0.34, -0.75], vecino(i), f + j * 11, sube(j, "feliz"), { suelo: false, simple: true, pose: (p) => ({ ...p, salto: p.salto + al(j) }), tiene: { d: cop("#FF8A2E") } })); }
  const g: [number, Tipo, any][] = o.lleno ? [[0, vecino(2), "risa"], [1, CARMEN, "ternura"], [3, SOFI, "risa"], [4, LUZ_E, "feliz"], [5, QUINTO, "risa"]] : [[0, vecino(2), "feliz"], [1, CARMEN, "feliz"], [5, vecino(3), "feliz"]];
  g.forEach(([i, t, c]) => actor(E, [LUGAR[i], t === SOFI ? 0.36 : 0, t === SOFI ? 0.12 : 0.05], t, f + i * 13 * 0, sube(i, c), { suelo: false, pose: (p) => ({ ...p, salto: p.salto + al(i) }), tiene: { d: cop(["#E8354A", "#FF8A2E", "#1FB88A"][i % 3]) } }));
  actor(E, [LUGAR[2], 0, 0.06], HERNAN, f, o.K ?? [[0, { cara: "feliz", md: [100, -400], gd: "agarra" }], [b - 6, { md: [150, -590], cara: "ternura", ladeo: -5 }, 11], [b + 26, { cara: "risa", ladeo: 4 }, 10]], { suelo: false, tiene: { d: <g transform="translate(0 22) scale(.8)"><Pocillo L={L(0)} f={f} /></g> } });
  const fr = [Array.from({ length: 14 }, (_, i) => i)].flat(); E.sombra(0.98, [0.15, 0, 0.9], 1.3, 0.3);
  E.caja(1.0, [-1.28, 0, 0.35], [2.86, 0.6, 0.65], "#E8354A", { techo: "#FFF6E6", fr: [...fr.map((i) => ({ k: "c", x: 0.1 + i * 0.204, y: 0.6, rx: 0.1, ry: 0.1, f: "#FFF6E6", sw: 0.014 } as any)), { k: "r", x: -0.01, y: 0.58, w: 2.88, h: 0.05, f: "#FFF6E6", s: false } as any, ...fr.filter((i) => i % 2).map((i) => ({ k: "p", p: [[0.1 + i * 0.204, 0.36], [0.16 + i * 0.204, 0.28], [0.1 + i * 0.204, 0.2], [0.04 + i * 0.204, 0.28]], f: "#FFC93C", sw: 0.012 } as any))] });
  const pon = (x: number, z: number, el: React.ReactNode, e: number) => E.ficha(1.0 + z * 0.01, [x, 0.6, z], el, e);
  pon(-0.95, 0.6, <Bunuelos L={L(-0.9)} />, 0.62); pon(-0.6, 0.7, <Vela L={L(-0.6)} f={f} />, 0.62); pon(-0.24, 0.72, <Natilla L={L(-0.2)} />, 0.66); pon(0.16, 0.62, <Gaseosa L={L(0.1)} />, 0.6); pon(0.52, 0.72, <Pernil L={L(0.5)} />, 0.66); pon(0.9, 0.62, <Vela L={L(0.9)} f={f + 30} c="#1FB88A" />, 0.62); pon(1.24, 0.7, <g transform="translate(0 226)"><Matera L={L(1.2)} /></g>, 0.42);
};
const Vacias = ({ f, d, a }: P) => {
  const cam = viva(camara(f, [[0, { p: [0.1, 1.75, 5.1], m: [0.14, 0.98, 0.1], fov: 41, foco: 5, dof: 0.4 }], [a.dos - 2, { p: [0.55, 1.5, 3.1], m: [0.5, 0.92, 0], fov: 38, foco: 3.1, dof: 0.6 }, 20]]), f), E = escena(cam, "fiesta", f, { hora: "fiesta", reloj: 12.1, piso: "1" });
  cena(E, f, { lleno: false, K: [[0, { cara: "risa", md: [100, -400], gd: "agarra" }], [a.dos - 4, { g: 0.7, mx: 0.9, my: 0.4, cara: "duda" }, 10], [a.dos + 20, { cara: "pena", ladeo: 6 }, 10]] });
  return <>{E.render()}</>;
};

/* 13 · Vuelve el del quinto, y no viene solo. */
const Vuelve = ({ f, d, a }: P) => {
  const c = a.hija + 16;
  if (f < c || d - c < 18) {
    const t = a.con - 6, cam = viva(camara(f, [[0, { p: [0.15, 1.5, -0.9], m: [0, 1.02, 3], fov: 43, foco: 3.8, dof: 0.4 }], [t, { p: [-0.05, 1.35, -0.1], m: [-0.02, 0.85, 2.4], fov: 43, foco: 2.6, dof: 0.4 }, 26]]), f), E = escena(cam, "fiesta", f, { hora: "fiesta", puerta: salida((f - 6) / 13), carro: -0.9 }), k = blanda((f - 6) / 30), l = blanda((f - t) / 14), m = blanda((f - t + 4) / 26);
    actor(E, [0.0 + l * 0.6, 0, 5 - k * 2.5], QUINTO, f, [[0, { cara: "risa", md: [170, -540], gd: "abierta" }], [t, { mi: [-200, -400], md: [200, -400], gi: "palma", gd: "palma", cara: "feliz", g: 0 }, 11]], { pose: (p) => k < 1 || (l > 0 && l < 1) ? { ...p, ...marcha(f, 1.3) } : p });
    if (m > 0) { actor(E, [-0.42, 0, 5.6 - m * 3.1], LUZ_E, f, [[0, { cara: "risa", g: 0.1, md: [90, -400] }], [a.hija + 4, { cara: "ternura", mi: [-50, -420], md: [50, -420], gi: "puno", gd: "puno" }, 10]], { pose: (p) => m < 1 ? { ...p, ...marcha(f, 1.2) } : p }); actor(E, [0.12, 0, 5.4 - m * 3.25], SOFI, f, [[0, { cara: "risa" }], [a.hija - 2, { mi: [-150, -540], md: [150, -540], gi: "abierta", gd: "abierta" }, 9]], { pose: (p) => ({ ...p, ...(m < 1 ? marcha(f, 1.6) : { salto: Math.abs(Math.sin(f / 5)) * 34 }) }) }); }
    return <>{E.render()}</>;
  }
  const g = f - c, cam = viva({ p: [-0.05, 1.38, 1.7 - g * 0.008], m: [-0.1, 1.16, -0.2], fov: 37, foco: 1.9, dof: 1 }, f), E = escena(cam, "fiesta", f, { hora: "fiesta", reloj: 12.1 });
  actor(E, [-0.1, 0, -0.2], HERNAN, g, [[0, { cara: "sorpresa", cy: -10 }], [10, { cara: "llanto", mi: [-70, -430], md: [70, -430], gi: "abierta", gd: "abierta", cy: 4 }, 9]]); return <>{E.render()}</>;
};

/* 14 · Papi. */
const Papi = ({ f, d, a }: P) => {
  const c = a.vine - 4, E0 = { hora: "fiesta" as Hora, reloj: 12.1 };
  if (f < c) {
    const cam = viva(camara(f, [[0, { p: [0.5, 1.15, 2.7], m: [0.4, 0.72, 0.6], fov: 34, foco: 2.2, dof: 1 }], [1, { p: [0.45, 1.1, 2.35], m: [0.4, 0.74, 0.6], fov: 33, foco: 1.8, dof: 1 }, c]]), f), E = escena(cam, "fiesta", f, E0);
    actor(E, [0.78, 0, -0.1], LUZ_E, f, [[0, { cara: "ternura", mi: [-60, -400], md: [60, -400], g: -0.3 }]]); actor(E, [0.4, 0, 0.6], SOFI, f, [[0, { cara: "feliz", g: -0.45, mx: -0.4, my: -0.5, habla: 1, mi: [-60, -330], md: [60, -330] }], [a.como, { cara: "ternura", ladeo: 9, mi: [-140, -380], md: [140, -380], gi: "abierta", gd: "abierta" }, 10]]);
    return <>{E.render()}</>;
  }
  const g = f - c, k = blanda(g / 9), cam = viva(camara(g, [[0, { p: [0.12, 1.3, 3.2], m: [0.02, 0.8, 0.5], fov: 37, foco: 2.7, dof: 0.8 }], [1, { p: [0.05, 1.24, 2.85], m: [0.02, 0.76, 0.5], fov: 35, foco: 2.1, dof: 0.8 }, d - c]]), f), E = escena(cam, "fiesta", f, E0);
  actor(E, [0.72, 0, -0.35], LUZ_E, g, [[0, { cara: "ternura", mi: [-50, -430], md: [50, -430], gi: "puno", gd: "puno", g: -0.4 }], [20, { ladeo: 8, cara: "risa" }, 12]]); actor(E, [-0.72, 0, -0.35], CARMEN, g, [[0, { cara: "ternura", g: 0.4, mi: [-50, -420], md: [50, -420], gi: "pide", gd: "pide" }]]);
  actor(E, [-0.27, 0, 0.5], HERNAN, g, [[0, { sent: 1, g: 0.55, cara: "sorpresa", mi: [-150, -420], md: [230, -400], gi: "abierta", gd: "abierta" }], [8, { cara: "llanto", md: [150, -330], ladeo: 11, incl: 4, g: 0.45 }, 8], [28, { cara: "ternura", ladeo: 13 }, 12]]);
  actor(E, [1.0 - k * 0.72, 0.02 + Math.sin(k * 3.14) * 0.14, 0.52], SOFI, g, [[0, { g: -0.6, cara: "risa", mi: [-190, -430], md: [120, -440], gi: "abierta", gd: "abierta" }], [9, { mi: [-150, -390], md: [-60, -400], ladeo: -12, incl: -5, cara: "feliz" }, 9]], { suelo: 0 });
  return <>{E.render()}<Capa>{brillitos(g, 9, 540, 820, 420, 10)}</Capa></>;
};

/* 16 · Ocupadas. */
const Ocup = ({ f, d }: P) => { const k = blanda(f / d), cam = viva({ p: [-0.75 + k * 1.5, 1.45, 3.0], m: [-0.7 + k * 1.55, 0.98, 0], fov: 38, foco: 3, dof: 0.5 }, f), E = escena(cam, "fiesta", f, { hora: "fiesta", reloj: 12.2 }); cena(E, f, { lleno: true }); return <>{E.render()}</>; };
/* 17 · Brindis. */
const Final = ({ f, d, a }: P) => { const b = 8, cam = viva(camara(f, [[0, { p: [0.0, 1.55, 3.6], m: [0.02, 1.0, 0], fov: 38, foco: 3.6, dof: 0.4 }], [1, { p: [0.14, 1.72, 4.9], m: [0.14, 1.05, 0], fov: 41, foco: 5.2, dof: 0.4 }, d - 30]]), f), E = escena(cam, "fiesta", f, { hora: "fiesta", reloj: 12.25 }); cena(E, f, { lleno: true, brindis: b }); void a; return <>{E.render()}<Capa>{confeti(f, 26)}{brillitos(f, b + 8, 540, 760, 380, 9)}</Capa></>; };
void REPOSO;
export const TOMAS: Record<string, React.FC<P>> = { gancho: Gancho, carmen: Carmen, quinto: Quinto, minuta: TMin, mesa: TMesa, hija: Hija, corre: Corre, ultima: Ultima, solo: Solo, doce: Doce, llegan: Llegan, vacias: Vacias, vuelve: Vuelve, papi: Papi, cierre: Cierre, ocupadas: Ocup, final: Final };
