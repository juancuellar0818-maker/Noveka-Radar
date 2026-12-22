// Las 17 tomas. Cada una: cámara con claves + actuación con claves + utilería que reacciona.
import React from "react";
import { azar, brinca, lim, mezcla, sacude, vive } from "@kit/base";
import { Cam, camEntre, Escena, Luz, TINTA, V3 } from "@kit/mundo";
import { actuar, blanda, Clave, Mano, Personaje, Pose, Tipo, Vista } from "@kit/personaje";
import { barrio, Hora, LUZ, luzEntre, Op, PerroEn } from "./barrio";
import { gente, LUCIA, NIDIA, OCTAVIO, SAMUEL } from "./reparto";
import { Billete, Celular, Cuchillo, Estallido, Estrellita, Hamburguesa, Moneda, Vapor } from "./cosas";
type P = { f: number; d: number; a: Record<string, number>; F: number };

/* ── cámara: claves [cuadro, cámara, duración, curva] ── */
const salidaRapida = (x: number) => 1 - Math.pow(1 - lim(x), 3.2);
const camara = (f: number, K: [number, Cam, number?, ((x: number) => number)?][]): Cam => { let c = K[0][1]; for (const [t, q, d = 14, cu = blanda] of K.slice(1)) if (f >= t) c = camEntre(c, q, cu(lim((f - t) / d))); return c; };
const viva = (c: Cam, f: number, k = 1, golpe = 0): Cam => ({ ...c, p: [c.p[0] + vive(f, 0.018 * k, 170), c.p[1] + vive(f, 0.012 * k, 130, 1) + golpe, c.p[2]], m: [c.m[0] + vive(f, 0.01 * k, 150, 2), c.m[1] + golpe * 1.4, c.m[2]] });
const escena = (c: Cam, h: Hora | Luz, f: number, o: Partial<Op> & { hora: Hora }) => { const E = new Escena(c, typeof h === "string" ? LUZ[h] : h, f); barrio(E, { f, ...o }); return E; };

/* ── actor: pose, arrastre del pelo, sombra y luz del punto donde está parado ── */
type Oa = { vista?: Vista; espejo?: boolean; base?: Partial<Pose>; z?: number; tiene?: any; suelo?: number | false; esc?: number; bl?: number; simple?: boolean; pose?: (p: Pose) => Pose; sinPiernas?: boolean; fase?: number };
const actor = (E: Escena, q: V3, t: Tipo, f: number, K: Clave[], o: Oa = {}) => {
  let p = actuar(f, K, o.base); const v = actuar(f - 4, K, o.base); if (o.pose) p = o.pose(p);
  const lag = lim((v.g - p.g) * 46 + (v.ladeo - p.ladeo) * 1.5 + (v.incl - p.incl) * 1.5, -26, 26) + vive(f, 1.6, 47, t.semilla), z = o.z ?? q[2], e = t.esc ?? 1, C: V3 = [q[0], q[1] + 1.05 * e, q[2]];
  if (o.suelo !== false) E.sombra(z - 0.012 * E.dir, [q[0], o.suelo ?? q[1], q[2]], 0.29 * e, 1);
  E.ficha(z, q, <Personaje tipo={t} pose={p} f={f + (o.fase ?? 0)} vista={o.vista} espejo={o.espejo} L={(c) => E.lit(c, C, 1.04)} lag={lag} tiene={o.tiene} simple={o.simple} sinPiernas={o.sinPiernas} />, o.esc ?? 1, { bl: o.bl });
};
const andar = (f: number, v = 1): Partial<Pose> => { const w = f * 0.36 * v, s = Math.sin(w), c = Math.cos(w); return { pi: [s * 62, -Math.max(0, c) * 34], pd: [-s * 62, -Math.max(0, -c) * 34], mi: [-s * 80 - 20, -230], md: [s * 80 + 10, -230], salto: Math.abs(c) * 9, incl: 3, ladeo: s * 2 }; };
const pasa = (E: Escena, f: number, i: number, x0: number, v: number, z: number, nino = false) => actor(E, [x0 + (v * f) / 30, 0, z], gente(i, nino), f, [], { vista: "p", espejo: v * E.dir < 0, simple: true, pose: (p) => ({ ...p, ...andar(f + i * 9, 1.05) }) });
const vecinos = (E: Escena, f: number) => { if (E.dir < 0) { pasa(E, f, 1, -3.4, 0.62, 8.9); pasa(E, f, 4, 3.3, -0.55, 8.75); pasa(E, f, 2, 0.4, 0.5, 9.1); } else pasa(E, f, 7, -4.2, 0.4, 1.7); };

/* ── utilería ── */
const L1 = (E: Escena, q: V3) => (c: string) => E.lit(c, q, 1.05);
const zM = (E: Escena, k = 1) => 0.22 + (0.03 + k * 0.004) * E.dir;
const burger = (E: Escena, x: number, z: number, f: number, o: { cae?: number; corte?: number; corte2?: number; cap?: number; esc?: number; empuja?: number; prensa?: number; vapor?: boolean } = {}) => {
  const t = o.cae === undefined ? 99 : f - o.cae, y = t < 5 ? ((5 - t) / 5) ** 1.4 * 0.62 : 0, ap = (t >= 5 ? sacude(t, 5, 0.24, 9, 4.5) : -0.08) + (o.prensa ?? 0), e = o.esc ?? 0.5, L = (c: string) => E.lit(c, [x, 1.2, z], 1.06);
  E.plano(zM(E, 0), [x, 0.983, z], [1, 0, 0], [0, 0, -1], [{ k: "c", x: 0.02, y: 0, rx: (0.3 * e) / 0.56, ry: 0.13, f: "#2A1030", s: false, nl: true, o: 0.4 }], { dos: true });
  E.ficha(zM(E), [x, 0.985 + y, z], <g transform={`skewX(${o.empuja ?? 0}) scale(${1 + ap * 0.7} ${1 - ap})`}>{o.vapor !== false && <g transform="translate(0 -370)"><Vapor f={f} n={4} alto={230} ancho={300} op={0.36} /></g>}<Hamburguesa L={L} corte={o.corte} corte2={o.corte2} cap={(o.cap ?? 0) + (t >= 5 ? Math.max(0, sacude(t, 6, 46, 12, 5)) : 0)} />{t >= 5 && t < 20 && <g transform="translate(0 -170)"><Estallido k={(t - 5) / 14} r={330} n={14} /></g>}</g>, e);
};
const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
const Espatula: React.FC<{ L: any }> = ({ L }) => <g><path d="M0 40V-120" stroke={TINTA} strokeWidth={26} strokeLinecap="round" /><path d="M0 40V-40" stroke={L("#8A3F22")} strokeWidth={12} strokeLinecap="round" /><path d="M0 -50V-120" stroke={L("#C9CEE4")} strokeWidth={10} /><path d="M-38 -118H38L32 -200H-32Z" fill={L("#C9CEE4")} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /><path d="M-14 -136V-182M12 -136V-182" stroke={TINTA} strokeWidth={6} /></g>;
const Bus: React.FC<{ L: any; f: number }> = ({ L, f }) => <g transform={`translate(0 ${vive(f, 5, 7)})`}>
  <path d="M-1500 -90V-1120Q-1500 -1230 -1390 -1230H1380Q1500 -1230 1500 -1100V-90Z" fill={L("#2F8BE6")} stroke={TINTA} strokeWidth={26} /><path d="M-1500 -520H1500V-360H-1500Z" fill={L("#FFC531")} stroke={TINTA} strokeWidth={14} /><path d="M-1500 -330H1500V-290H-1500Z" fill={L("#E8354A")} />
  {[-1360, -960, -560, -160, 240, 640, 1040].map((x, i) => <g key={x}><rect x={x} y={-1100} width={330} height={440} rx={34} fill={L("#BDE8F7")} stroke={TINTA} strokeWidth={20} />{i % 2 === 0 && <><circle cx={x + 165} cy={-790} r={92} fill={L(["#C98352", "#6B3D24", "#EDB98F", "#A8683C"][i / 2])} stroke={TINTA} strokeWidth={16} /><path d={`M${x + 78} -810Q${x + 80} -910 ${x + 165} -905Q${x + 252} -905 ${x + 252} -810Q${x + 165} -850 ${x + 78} -810Z`} fill={L("#1E1420")} stroke={TINTA} strokeWidth={12} /></>}<path d={`M${x + 40} -720L${x + 190} -1080`} stroke="#fff" strokeWidth={26} opacity={0.35} /></g>)}
  {[-950, 950].map((x) => <g key={x} transform={`translate(${x} -90) rotate(${f * 24})`}><circle r={190} fill={L("#2A2140")} stroke={TINTA} strokeWidth={24} /><circle r={92} fill={L("#B9BED8")} stroke={TINTA} strokeWidth={16} /><path d="M-80 0H80M0 -80V80" stroke={TINTA} strokeWidth={14} /></g>)}</g>;
const Taxi: React.FC<{ L: any; f: number }> = ({ L, f }) => <g transform={`translate(0 ${vive(f, 4, 8)})`}><path d="M-520 -90V-250Q-510 -310 -420 -320L-300 -330L-190 -470Q-170 -500 -120 -500H140Q190 -500 220 -460L320 -330L470 -300Q520 -290 520 -230V-90Z" fill={L("#FFC531")} stroke={TINTA} strokeWidth={18} strokeLinejoin="round" /><path d="M-230 -330L-150 -450H-10V-330ZM30 -330V-450H140L230 -330Z" fill={L("#BDE8F7")} stroke={TINTA} strokeWidth={13} strokeLinejoin="round" /><path d="M-60 -500V-548H60V-500Z" fill={L("#FFF6E3")} stroke={TINTA} strokeWidth={12} /><path d="M-500 -210H505" stroke={L("#D9901A")} strokeWidth={14} />{[-300, 300].map((x) => <g key={x} transform={`translate(${x} -88) rotate(${f * 22})`}><circle r={96} fill={L("#2A2140")} stroke={TINTA} strokeWidth={16} /><circle r={46} fill={L("#D9DEEE")} stroke={TINTA} strokeWidth={10} /><path d="M-40 0H40" stroke={TINTA} strokeWidth={9} /></g>)}</g>;
/** Brazo de Nidia en primer término (el plano es su mirada). */
const Brazo: React.FC<{ L: any; dx?: number; gesto?: any; a?: number; esc?: number; ry?: number }> = ({ L, dx = 0, gesto = "palma", a = 180, esc = 1, ry = 1000 }) => { const d = `M0 0C${dx * 0.1} 190 ${dx * 0.7} 420 ${dx} ${ry}`, m = `M${dx * 0.42} 330C${dx * 0.62} 470 ${dx * 0.9} 760 ${dx} ${ry}`; return <g transform={`scale(${esc})`}><path d={d} stroke={TINTA} strokeWidth={84} fill="none" strokeLinecap="round" /><path d={d} stroke={L("#C98352")} strokeWidth={60} fill="none" strokeLinecap="round" /><path d={d} stroke={L("#A8634A")} strokeWidth={13} fill="none" transform="translate(20 0)" /><path d={m} stroke={TINTA} strokeWidth={128} fill="none" /><path d={m} stroke={L("#18A6A0")} strokeWidth={104} fill="none" /><path d={m} stroke={L("#137A80")} strokeWidth={22} fill="none" transform="translate(34 0)" /><Mano x={0} y={0} a={a} gesto={gesto} esp={1} piel={L("#C98352")} som={L("#A8634A")} k={1.55} /></g>; };
const brillitos = (f: number, t: number, x: number, y: number, r: number, n = 7) => { const z = azar(t * 7 + 3); return Array.from({ length: n }, (_, i) => { const a = z() * 6.283, q = r * (0.7 + z() * 0.6), g = 30 + z() * 26, k = (f - t - i * 2) / 16; return k <= 0 || k >= 1 ? null : <Estrellita key={i} x={x + Math.cos(a) * q} y={y + Math.sin(a) * q} r={g * Math.sin(k * 3.14)} />; }); };

/* ── posiciones y cámaras compartidas ── */
const N0: V3 = [0, 0.4, -0.66], O0: V3 = [-0.58, 0, 0.98], S0: V3 = [0.58, 0.22, 1.0];
const CAM_A: Cam = { p: [0.1, 1.5, 2.35], m: [0, 1.24, 0.1], fov: 31, foco: 2.25, dof: 1.2 }, CAM_B: Cam = { p: [0, 1.66, 6.5], m: [0, 1.2, 0.2], fov: 32, foco: 5.4, dof: 0.7 };
const CAM_POV: Cam = { p: [0, 1.95, -1.25], m: [0, 1.06, 0.6], fov: 47, foco: 1.75, dof: 0.6 };

/* 1 y 15 · Detalle de la hamburguesa que cae; la cámara retrocede y aparecen los dos clientes. */
const duo = ({ f, a }: P, vuelta: boolean) => {
  const k = vuelta ? a.dos - 12 : 13, t = k + 2 /* gancho: los dos clientes en cuadro antes de 1 s */, cam = viva(camara(f, [[0, CAM_A], [1, { ...CAM_A, p: [0.05, 1.5, 2.1] }, k], [k, CAM_B, 15, salidaRapida], [k + 15, { ...CAM_B, p: [0, 1.64, 6.0] }, 60]]), f, 1, sacude(f, 5, 0.03, 7, 5)), E = escena(cam, "noche", f, { hora: "noche", aviso: !vuelta });
  actor(E, N0, NIDIA, f, [[0, { cara: "feliz", mi: [-120, -300], md: [120, -300], my: 0.6 }], [5, { cy: 12, cara: "sorpresa" }, 5], [12, { cy: 0, cara: vuelta ? "ternura" : "antojo", my: 0.7 }, 10], [t + 4, { g: -0.55, mx: -0.5, my: 0, cara: vuelta ? "duda" : "sorpresa" }, 8], [t + 17, { g: 0.55, mx: 0.5, cara: vuelta ? "complice" : "pena" }, 8], [t + 30, { g: 0, mx: 0, my: 0.3, cara: vuelta ? "decidida" : "pena" }, 10]], { fase: vuelta ? 0 : 47 });
  burger(E, 0, 0.12, f, { cae: 0 });
  const en = (d: number) => 1 - brinca(f, t + d);
  actor(E, [O0[0] - en(0) * 1.3, 0, O0[2]], OCTAVIO, f, vuelta ? [[0, { g: 0.6, my: 0.5, cara: "pena", ladeo: 6 }], [t + 14, { cara: "triste", my: 0.8, ladeo: 9, md: [40, -300], mi: [-40, -300], gi: "puno", gd: "puno" }, 14], [t + 34, { g: 0.7, mx: 0.6, my: 0.2, cara: "pena" }, 10]] : [[0, { g: 0.6, my: 0.45, cara: "antojo" }], [t + 13, { g: 0.75, mx: 0.7, my: 0, cara: "enojo", ladeo: -4 }, 9], [t + 22, { mi: [-150, -270], md: [70, -330], gd: "senala", cara: "altivo", incl: 3 }, 11], [a.dos + 2, { g: 0.2, mx: -0.2, my: 0.4, cara: "antojo", md: [90, -260], gd: "relajada", incl: 6, ladeo: 4 }, 10], [a.dos + 18, { g: 0.75, mx: 0.8, my: 0, cara: "enojo", incl: 0, ladeo: -5 }, 8]]);
  actor(E, [S0[0] + en(4) * 1.2, S0[1], S0[2]], SAMUEL, f, vuelta ? [[0, { g: -0.6, my: 0.4, cara: "antojo" }], [t + 16, { g: -0.75, mx: -0.6, my: 0, cara: "duda" }, 9], [t + 30, { cara: "ternura", ladeo: -6 }, 10]] : [[0, { g: -0.6, my: 0.4, cara: "antojo", salto: 30 }], [t + 8, { salto: 0 }, 8], [t + 15, { g: -0.75, mx: -0.7, my: -0.2, cara: "susto", cx: 8 }, 8], [t + 28, { cara: "decidida", mi: [-110, -330], gi: "puno" }, 10], [a.dos + 4, { g: -0.4, mx: -0.2, my: 0.5, cara: "antojo", salto: 16, mi: [-60, -300] }, 8], [a.dos + 12, { salto: 0 }, 6], [a.dos + 22, { g: -0.75, mx: -0.8, my: -0.2, cara: "decidida", mi: [-130, -300] }, 8]], { suelo: false });
  return <>{E.render()}<Capa>{brillitos(f, 7, 540, 800, 330, 8)}</Capa></>;
};
const Gancho = (p: P) => duo(p, false), Eco = (p: P) => duo(p, true);

/* 2 · Octavio saca el billete. */
const TOct = ({ f, a }: P) => {
  const b = a.billete - 4, g = b + 7, cam = viva(camara(f, [[0, { p: [-1.75, 1.52, 3.9], m: [-0.5, 1.12, 0.95], fov: 27, foco: 3.2, dof: 1.3 }], [1, { p: [-1.45, 1.5, 3.6], m: [-0.5, 1.12, 0.95], fov: 26, foco: 2.9, dof: 1.3 }, 34], [b + 2, { p: [-1.0, 1.42, 3.5], m: [-0.33, 1.12, 0.95], fov: 37, foco: 2.6, dof: 1.4 }, 12, salidaRapida]]), f), E = escena(cam, "noche", f, { hora: "noche", aviso: true });
  actor(E, N0, NIDIA, f, [[0, { cara: "duda", g: -0.4, mx: -0.4 }], [b + 4, { cara: "sorpresa", mx: -0.6, my: 0.2 }, 8], [b + 24, { cara: "antojo" }, 10]]);
  burger(E, 0.02, 0.12, f);
  actor(E, O0, OCTAVIO, f, [[0, { g: 0.35, cara: "altivo", ladeo: -5, mi: [-140, -260] }], [10, { cara: "neutra", md: [60, -300], gd: "agarra", my: 0.7, ladeo: 5 }, 12], [b - 5, { md: [40, -270], cy: 8 }, 6], [b, { md: [205, -455], cara: "altivo", my: 0, ladeo: -8, cy: -6, g: 0.1, rd: -14 }, 13], [b + 20, { mx: 0.8, cara: "complice", ladeo: -4 }, 9], [b + 32, { cara: "altivo", mx: 0.2, incl: -3 }, 10]],
    { tiene: { d: f > 11 && <g transform={`translate(14 ${-52 + 74 * (1 - lim((f - 11) / 11))}) rotate(${-10 + sacude(f, g, 16, 6, 6) + sacude(f, g + 15, 12, 5, 5)}) scale(${0.75 + lim((f - 11) / 11) * 0.6} ${0.75 + lim((f - 11) / 11) * 0.6 + sacude(f, g, 0.2, 5, 5)})`}><Billete L={L1(E, O0)} /></g> } });
  return <>{E.render()}<Capa>{brillitos(f, g, 850, 800, 180, 6)}</Capa></>;
};

/* 3 · Tres monedas, en picado. */
const TSam = ({ f, a }: P) => {
  const m = a.monedas - 3, cam = viva(camara(f, [[0, { p: [1.0, 2.05, 3.35], m: [0.55, 0.98, 1.0], fov: 26, foco: 2.6, dof: 1.3 }], [1, { p: [0.85, 1.98, 3.15], m: [0.55, 0.98, 1.0], fov: 25, foco: 2.4, dof: 1.3 }, 60]]), f), E = escena(cam, "noche", f, { hora: "noche" });
  burger(E, 0.02, 0.12, f);
  actor(E, S0, SAMUEL, f, [[0, { g: -0.3, cara: "duda", md: [60, -280], gd: "puno", mi: [-60, -280], gi: "puno", my: 0.6, ladeo: 5 }], [m - 5, { cy: 8, md: [30, -290] }, 5], [m, { md: [120, -350], gd: "pide", mi: [-40, -330], gi: "abierta", cy: -4, my: 0.9, mx: 0.4, rd: 170, cara: "susto" }, 11], [m + 18, { cara: "pena", my: -0.5, mx: -0.2, ladeo: -7 }, 10], [m + 34, { cara: "ternura", my: -0.6 }, 10]], { suelo: false,
    tiene: { d: f > m && <g transform="translate(6 -30)">{[0, 1, 2].map((i) => { const t = f - m - i * 3, y = t < 0 ? 0 : -Math.abs(Math.sin((Math.min(t, 24) / 24) * 6.283)) * 130 * Math.exp(-t / 14); return <g key={i} transform={`translate(${(i - 1) * 34} ${y - (i === 1 ? 12 : 0)})`}><Moneda L={L1(E, S0)} r={24} giro={t > 0 && t < 22 ? Math.cos(t * 0.8) : 0.94} /></g>; })}</g> } });
  return <>{E.render()}<Capa>{brillitos(f, m + 3, 700, 820, 150, 5)}</Capa></>;
};

/* 4 · Nidia entre los dos; la cámara encuentra el aviso. */
const TArr = ({ f, a }: P) => {
  const v = a.aviso - 10, x = f > v ? 0.9 : 0, cam = viva(camara(f, [[0, { p: [0.15, 1.72, 3.3], m: [0, 1.5, -0.7], fov: 27, foco: 3.7, dof: 1.5 }], [1, { p: [0.05, 1.7, 3.05], m: [0, 1.5, -0.7], fov: 27, foco: 3.4, dof: 1.5 }, 50], [v, { p: [1.3, 1.72, 3.1], m: [1.3, 1.52, 0], fov: 32, foco: 3.2, dof: 1.2 }, 12, salidaRapida], [v + 12, { p: [1.38, 1.7, 2.7], m: [1.3, 1.52, 0], fov: 34, foco: 2.8, dof: 1.2 }, 50]]), f), E = escena(cam, "noche", f, { hora: "noche", aviso: true });
  actor(E, [x ? 1.02 : 0, N0[1] + (x ? 0.02 : 0), x ? -0.37 : N0[2]], NIDIA, f, x ? [[v, { g: 0.7, cara: "pena", mx: 0.8, mi: [-60, -400], gi: "abierta" }, 1], [v + 16, { cara: "susto", cy: -8 }, 8], [v + 27, { cy: 12 }, 7], [v + 32, { cara: "triste", mx: 0.6, my: 0.2, ladeo: 6, cy: -2 }, 12], [v + 44, { g: 0.1, mx: 0, cara: "cansancio" }, 10]] : [[0, { g: -0.1, cara: "pena", mi: [-60, -390], md: [60, -390], gi: "puno", gd: "puno" }], [8, { g: -0.65, mx: -0.7, my: 0.2, cara: "antojo" }, 9], [a.izq, { g: 0.65, mx: 0.7, my: 0.35, cara: "ternura", ladeo: 5 }, 10], [a.izq + 18, { cara: "susto", ladeo: 0, g: 0.2 }, 8]]);
  if (!x) { burger(E, 0, 0.12, f); actor(E, [-0.5, 0, 1.3], OCTAVIO, f, [[0, {}], [14, { ladeo: 7, salto: 8 }, 8], [24, { ladeo: -2, salto: 0 }, 8]], { vista: "e", suelo: false }); actor(E, [0.46, 0.22, 1.3], SAMUEL, f, [[0, {}], [a.izq + 4, { ladeo: -9 }, 9]], { vista: "e", suelo: false }); }
  return <>{E.render()}</>;
};

/* 5 · No era para él: barrido hasta Lucía y contraplano. */
const lucia = (E: Escena, f: number, K: Clave[], q: V3 = [1.55, -0.02, 2.36], vista: Vista = "f", tiene?: any) => actor(E, q, LUCIA, f, K, { vista, tiene, suelo: 0, base: { sent: 0.8, mi: [-70, -200], md: [70, -200], pi: [-44, 0], pd: [44, 0] } });
const THer = ({ f, a }: P) => {
  const b = a.barre - 4, c = a.lucia - 4;
  if (f < c) {
    const cam = viva(camara(f, [[0, { p: [0.1, 1.5, -1.0], m: [0.5, 1.12, 1.0], fov: 36, foco: 2.05, dof: 1.2 }], [1, { p: [0.14, 1.48, -0.82], m: [0.5, 1.12, 1.0], fov: 35, foco: 1.9, dof: 1.2 }, b], [b, { p: [0.3, 1.5, -0.62], m: [1.14, 0.74, 2.36], fov: 34, foco: 3, dof: 1.1 }, 13, salidaRapida]]), f), E = escena(cam, "noche", f, { hora: "noche" });
    vecinos(E, f + 40);
    actor(E, S0, SAMUEL, f, [[0, { cara: "pena", my: -0.3 }], [14, { g: -0.45, cara: "duda", md: [150, -470], gd: "abierta" }, 7], [21, { g: 0.45 }, 7], [28, { g: -0.45 }, 7], [35, { g: 0.1, md: [120, -260] }, 8], [44, { cara: "ternura", my: -0.2, mi: [-40, -330], gi: "abierta" }, 10], [b - 6, { g: -0.8, mx: -0.8, my: 0.1, mi: [-190, -400], gi: "senala", ci: 1, cara: "feliz", ladeo: -4 }, 11]], { suelo: false });
    burger(E, -0.1, 0.12, f); lucia(E, f, [[b + 4, { ladeo: 8 }, 8]], undefined, "e"); PerroEn(E, 2.0, 2.05, f, false, -1); return <>{E.render()}</>;
  }
  const g = f - c, cam = viva(camara(g, [[0, { p: [1.95, 0.86, 5.35], m: [1.4, 0.58, 2.3], fov: 31, foco: 3.05, dof: 1.3 }], [1, { p: [1.8, 0.84, 5.0], m: [1.44, 0.58, 2.3], fov: 30, foco: 2.7, dof: 1.3 }, 40]]), f), E = escena(cam, "noche", f, { hora: "noche" });
  actor(E, S0, SAMUEL, f, [[0, { g: 0.6, cara: "ternura", mx: 0.5 }]], { suelo: false }); actor(E, N0, NIDIA, f, [[0, { g: 0.4, cara: "ternura" }]]);
  lucia(E, g, [[-20, { g: -0.5, mx: -0.5, my: -0.6, cara: "antojo" }], [8, { md: [150, -480], gd: "abierta", g: -0.15, cara: "risa", salto: 10, my: 0, mx: 0 }, 11], [15, { rd: 24, salto: 0 }, 5], [20, { rd: -20 }, 5], [25, { rd: 24 }, 5], [30, { rd: 0, cara: "ternura", ladeo: 7 }, 8]]); PerroEn(E, 1.02, 2.3, f, false, 1);
  return <>{E.render()}<Capa>{brillitos(g, 6, 560, 720, 330, 6)}</Capa></>;
};

/* 6 · La mirada de Nidia: la mano empuja la hamburguesa hacia Samuel. */
const TEsc = ({ f, a }: P) => {
  const e = a.empuja, k = salidaRapida((f - e) / 16), x = mezcla(vive(f, 0.05, 16) * lim((e - f) / 5), 0.42, k), cam = viva(camara(f, [[0, CAM_POV], [e, { ...CAM_POV, p: [0.12, 1.88, -1.05], m: [0.22, 1.08, 0.7] }, 16, salidaRapida], [e + 16, { ...CAM_POV, p: [0.2, 1.88, -0.95], m: [0.34, 1.08, 0.8], fov: 39 }, 45]]), f), E = escena(cam, "noche", f, { hora: "noche" }); vecinos(E, f + 70);
  actor(E, [-0.52, 0, 0.92], OCTAVIO, f, [[0, { cara: "antojo", my: 0.6 }], [e + 4, { cara: "sorpresa", mx: -0.8, cy: -8 }, 7], [e + 20, { cara: "enojo", g: -0.4, my: 0.2 }, 9], [e + 38, { cara: "duda", g: 0.5, mx: 0.4 }, 10]], { suelo: false });
  actor(E, [0.48, 0.34, 0.9], SAMUEL, f, [[0, { cara: "pena", my: 0.5 }], [e + 5, { cara: "sorpresa", cy: -10, mx: 0.1, my: 0.6 }, 7], [e + 20, { cara: "ternura", my: -0.5 }, 9], [e + 34, { cara: "risa", salto: 14 }, 8], [e + 42, { salto: 0 }, 7]], { suelo: false });
  burger(E, x, 0.05, f, { empuja: -sacude(f, e + 12, 12, 11, 6) - (k > 0 && k < 0.9 ? 9 * (1 - k) : 0) });
  const r = lim((f - e - 22) / 12), hx = x - 0.2 + r * 0.05; E.ficha(0.1, [hx, 1.12 - r * 0.35, -0.12 - r * 0.2], <Brazo L={L1(E, [0, 1.3, -0.3])} dx={150} gesto="palma" a={205} esc={0.72} />);
  return <>{E.render()}<Capa>{brillitos(f, e + 16, 420, 860, 260, 6)}</Capa></>;
};

/* 7 · Octavio se va, y con él el arriendo. */
const TSeva = ({ f, a }: P) => {
  const c = a.arriendo - 20;
  if (f < c) {
    const cam = viva(camara(f, [[0, { p: [0.2, 1.9, -2.3], m: [-0.02, 1.2, 1.6], fov: 34, foco: 4.0, dof: 1.1 }], [1, { p: [0.1, 1.85, -1.95], m: [-0.02, 1.2, 2.4], fov: 32, foco: 4.6, dof: 1.1 }, c]]), f), E = escena(cam, "noche", f, { hora: "noche" }), z = 1.3 + f * 0.052; vecinos(E, f + 110);
    actor(E, [0.02 - f * 0.002, z > 2.4 ? -0.13 : 0, z], OCTAVIO, f, [], { vista: "e", pose: (p) => ({ ...p, ...andar(f, 0.95), incl: 0, dx: Math.sin(f * 0.34) * 9, md: [150, -330], gd: "agarra" }), tiene: { d: <g transform={`translate(8 -34) rotate(${vive(f, 12, 13)}) scale(1.3)`}><Billete L={L1(E, [-0.5, 1, z])} /></g> } });
    actor(E, [-0.6, 0.3, 1.02], SAMUEL, f, [[0, { g: 0.3, cara: "ternura", my: 0.4 }], [16, { g: 0.7, mx: 0.7, cara: "duda", my: 0 }, 9], [36, { g: 0, mx: 0, cara: "pena", my: -0.4 }, 10]], { suelo: false, base: { mi: [-50, -300], md: [50, -300], gi: "agarra", gd: "agarra" }, tiene: { d: <g transform="translate(-46 0) scale(.4)"><Hamburguesa L={L1(E, [-0.6, 1, 1])} /></g> } });
    actor(E, [0.55, 0.3, -0.6], NIDIA, f, [[18, { ladeo: 6, md: [120, -440], gd: "abierta" }, 12], [34, { md: [120, -210], ladeo: 11, cy: 8, gd: "relajada" }, 14]], { vista: "e", suelo: false }); return <>{E.render()}</>;
  }
  const g = f - c, cam = viva(camara(g, [[0, { p: [1.15, 1.7, 3.6], m: [1.3, 1.52, 0], fov: 30, foco: 3.8, dof: 1.2 }], [1, { p: [1.2, 1.7, 3.2], m: [1.32, 1.52, 0], fov: 30, foco: 3.4, dof: 1.2 }, 58]]), f), E = escena(cam, "noche", f, { hora: "noche", aviso: true });
  actor(E, [0.95, 0.4, -0.42], NIDIA, g, [[0, { g: -0.45, cara: "triste", mx: -0.6, my: -0.1, ladeo: 4, mi: [-50, -330], md: [70, -330] }, 1], [16, { g: 0.7, mx: 0.8, my: -0.4, cara: "susto" }, 9], [30, { cara: "pena", ladeo: 7, mx: 0.6 }, 10], [42, { g: 0.1, cara: "cansancio", cy: 12, my: 0.6, mx: 0 }, 12]]); return <>{E.render()}</>;
};

/* 8 · De día: todo pasa de largo. */
const TVac = ({ f }: P) => {
  const cam = viva(camara(f, [[0, { p: [-1.1, 1.5, 9.4], m: [0.15, 1.5, 0], fov: 30, foco: 9, dof: 0.4 }], [1, { p: [-0.5, 1.45, 7.6], m: [0.1, 1.42, 0], fov: 29, foco: 7.6, dof: 0.4 }, 80]]), f), E = escena(cam, "dia", f, { hora: "dia", aviso: true, bombillos: 0 });
  actor(E, [0, 0.34, -0.3], NIDIA, f, [[0, { cara: "feliz", md: [190, -500], gd: "abierta", g: -0.4, mx: -0.6 }], [14, { rd: 22, g: 0.2 }, 6], [22, { rd: -16, g: 0.5, mx: 0.6 }, 7], [32, { md: [70, -400], gd: "puno", cara: "triste", rd: 0, ladeo: 10, cy: 14, g: 0.2 }, 14], [56, { cara: "cansancio", g: -0.1 }, 10]]);
  pasa(E, f, 1, 0.5, 0.62, 1.7); pasa(E, f, 3, -1.75, 0.34, 1.6); PerroEn(E, 1.35, 2.0, f, true, -1);
  const bx = -2 + f * 0.36; if (bx < 9) E.ficha(6, [bx, -0.13, 6], <Bus L={L1(E, [0, 1, 6])} f={f} />, 1.0, { bl: 0 });
  const tx = 9 - (f - 26) * 0.27; if (f > 24) E.ficha(4.3, [tx, -0.13, 4.3], <g transform="scale(-1 1)"><Taxi L={L1(E, [0, 1, 4])} f={-f} /></g>, 1.15);
  const hx = -2 + f * 0.05; E.ficha(2.3, [hx, 0.08 + Math.abs(Math.sin(f / 7)) * 0.16, 2.3], <g transform={`rotate(${f * 13})`}><path d="M-34 -28L10 -40L38 -12L30 30L-14 38L-40 10Z" fill="#FFF6E3" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" /><path d="M-16 -10L8 8L20 -8" stroke="#D8C8A0" strokeWidth={6} fill="none" /></g>);
  return <>{E.render()}</>;
};

/* 9 · El celular adelante, ella atrás sin manos. */
const cel = (E: Escena, q: V3, f: number, titulo: string, sub: string, m: [string, boolean, number][], vib: number, e = 0.6) => { E.plano(zM(E, 1), [q[0], 0.984, q[2]], [1, 0, 0], [0, 0, -1], [{ k: "c", x: 0, y: 0, rx: (0.22 * e) / 0.6, ry: 0.07, f: "#1A0A2E", s: false, nl: true, o: 0.45 }], { dos: true }); E.ficha(zM(E, 2), [q[0], 0.985 + 0.045 * e, q[2]], <Celular L={(c) => c} titulo={titulo} sub={sub} f={f} vibra={vib} msgs={m} />, e); };
const cocina = (r = 0.5): Clave[] => [[0, { mi: [-90, -330], md: [170, -350], gd: "agarra", gi: "agarra", incl: 2 }, 1], ...Array.from({ length: 12 }, (_, i): Clave => [i * 9 * (0.5 / r), { md: i % 2 ? [205, -385] : [160, -310], cy: i % 2 ? 6 : -2 }, Math.round((9 * 0.5) / r)])];
const orden = (k: Clave[]) => [...k].sort((x, y) => x[0] - y[0]);
const TCel = ({ f, a }: P) => {
  const c = a.manos - 22, vib = (t: number) => (f >= t && f < t + 12 ? 1 : 0), ap = (t: number) => brinca(f, t);
  if (f < c) {
    const cam = viva(camara(f, [[0, { p: [0.5, 1.5, 2.5], m: [0.08, 1.24, -0.6], fov: 32, foco: 2.4, dof: 1.2 }], [1, { p: [0.45, 1.5, 2.35], m: [0.06, 1.24, -0.6], fov: 32, foco: 2.2, dof: 1.2 }, 20], [22, { p: [0.4, 1.5, 2.2], m: [-0.02, 1.26, -0.6], fov: 32, foco: 3.1, dof: 1.2 }, 14]]), f), E = escena(cam, "tarde", f, { hora: "tarde" });
    actor(E, [-0.42, 0.24, -1.25], NIDIA, f, orden([...cocina(), [6, { g: 0.6, mx: 0.8, cara: "duda" }, 9], [24, { cara: "susto", g: 0.7 }, 9]]), { tiene: { d: <g transform="rotate(22)"><Espatula L={L1(E, [-0.5, 1, -1.2])} /></g> } });
    cel(E, [0.31, 0, 0.12], f, "Pedidos", "3 sin leer", [["¿Hay domicilio?", false, ap(2)], ["¿Cuánto vale|la especial?", false, ap(14)], ["¿Hola?", false, ap(28)]], vib(2) + vib(14) + vib(28), 0.52); return <>{E.render()}</>;
  }
  const g = f - c, cam = viva(camara(g, [[0, { p: [-0.15, 1.5, 1.15], m: [-0.72, 1.28, -1.5], fov: 33, foco: 2.7, dof: 1 }], [1, { p: [-0.35, 1.48, 0.7], m: [-0.74, 1.3, -1.5], fov: 33, foco: 2.3, dof: 1 }, 80]]), f), E = escena(cam, "tarde", f, { hora: "tarde" });
  actor(E, [-0.78, 0.2, -1.55], NIDIA, g, orden([...cocina(0.4), [0, { g: 0.5, mx: 0.8, cara: "susto" }, 1], [14, { g: -0.4, mx: -0.5, my: 0.8, cara: "pena" }, 8], [30, { g: 0.6, mx: 0.8, my: 0, cara: "susto" }, 7], [44, { g: -0.3, my: 0.8, mx: -0.3, cara: "pena" }, 8], [58, { g: 0.1, cara: "llanto", my: -0.3 }, 9]]), { tiene: { d: <g transform="rotate(20)"><Espatula L={L1(E, [-0.7, 1, -1.5])} /></g>, i: <g transform={`translate(-6 -20) rotate(${vive(g, 8, 11)}) scale(.3)`}><Hamburguesa L={L1(E, [-0.7, 1, -1.5])} sinPapel /></g> } });
  E.ficha(-1.4, [-1.25, 1.0, -1.35], <Vapor f={f * 1.6} n={5} alto={420} ancho={420} op={0.34} />); E.ficha(-1.4, [-0.3, 0.95, -1.35], <Vapor f={f * 1.5 + 20} n={4} alto={380} ancho={260} op={0.3} />);
  return <>{E.render()}</>;
};

/* 10 · Se apagan los bombillos y baja la reja. */
const TApa = ({ f, a }: P) => {
  const b = a.apaga, on = 1 - lim((f - b) / 26), re = f < b + 28 ? 0 : salidaRapida((f - b - 28) / 9) * 0.97, cam = viva(camara(f, [[0, { p: [0.6, 1.6, 5.2], m: [0, 1.5, 0], fov: 32, foco: 5.5, dof: 0.6 }], [1, { p: [0.35, 1.45, 7.7], m: [0.05, 1.32, 0], fov: 33, foco: 7.2, dof: 0.6 }, 90]]), f, 1, sacude(f, b + 37, 0.035, 6, 5)), E = escena(cam, luzEntre("oscuro", "noche", on), f, { hora: on > 0.02 ? "noche" : "oscuro", bombillos: on, reja: re, encendida: on > 0.5, aviso: true });
  actor(E, [0, 0.2, -0.5], NIDIA, f, [[0, { cara: "cansancio", my: 0.4, g: -0.2 }], [10, { md: [170, -530], gd: "agarra", cara: "triste", my: -0.5, g: 0.3 }, 11], [b + 2, { md: [130, -300], my: 0.4, cy: 10 }, 9], [b + 16, { mi: [-200, -590], md: [200, -590], gi: "agarra", gd: "agarra", my: -0.6, g: 0, cara: "triste" }, 11], [b + 28, { mi: [-120, -260], md: [120, -260], cy: 16 }, 9]]); PerroEn(E, 0.55, 1.9, f, true, -1);
  return <>{E.render()}<Capa><rect width={1080} height={1920} fill="#0E0830" opacity={0.22 * (1 - on)} /></Capa></>;
};

/* 11 · Alguien toca. */
const TToc = ({ f, a }: P) => {
  const t = a.toc - 2, g = [t, t + 8, t + 16], go = g.reduce((s, x) => s + sacude(f, x, 0.028, 5, 3.5), 0), cam = viva(camara(f, [[0, { p: [0.45, 1.5, -0.12], m: [0.02, 1.14, -1.7], fov: 40, foco: 1.75, dof: 1 }], [1, { p: [0.3, 1.5, -0.2], m: [0.02, 1.16, -1.7], fov: 38, foco: 1.6, dof: 1 }, 62]]), f, 1, go), luz: Luz = { ...LUZ.oscuro, focos: [{ p: [0.6, 1.4, -0.4], c: [0.5, 0.42, 0.3], r: 1.5 }] }, E = escena(cam, luz, f, { hora: "oscuro", bombillos: 0, reja: 1, encendida: false });
  actor(E, [0, 0.12, -1.7], NIDIA, f, [[0, { cara: "cansancio", cy: 22, my: 0.9, ladeo: 9, mi: [-70, -360], md: [70, -360], gi: "puno", gd: "puno", g: -0.2 }, 1], [t + 3, { cy: 6, ladeo: 2, cara: "duda", my: 0.2 }, 7], [t + 11, { cy: -12, cara: "sorpresa", my: -0.1, g: 0.2, ladeo: 0, salto: 10 }, 8], [t + 20, { salto: 0, cy: 0, g: 0.35, mx: 0.3, cara: "susto", mi: [-60, -390], md: [60, -390] }, 9], [t + 34, { cara: "duda", ladeo: -7 }, 9]]);
  return <>{E.render()}<Capa>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-100 ${420 + i * 128 + go * 900}L1180 ${330 + i * 128 + go * 900}v26L-100 ${452 + i * 128 + go * 900}Z`} fill="#FFD98A" opacity={0.055} />)}{g.map((x) => f >= x && f < x + 9 && <g key={x} transform="translate(930 520)" opacity={0.9}><Estallido k={(f - x + 1) / 10} r={190} n={9} /></g>)}</Capa></>;
};

/* 12 · La reja sube: Samuel con todo su salón. */
const NINOS: [number, number, number, number][] = [[-0.62, 1.15, 0, 5], [0.08, 1.45, 1, 9], [1.12, 1.35, 2, 12], [-1.15, 1.75, 3, 2], [-0.28, 2.0, 4, 15], [0.72, 1.95, 5, 6], [1.6, 2.05, 6, 11], [-1.65, 2.25, 7, 4], [0.3, 2.45, 8, 8], [1.15, 2.6, 9, 1], [-0.75, 2.6, 11, 13]];
const salon = (E: Escena, f: number, quieto = 0) => NINOS.forEach(([x, z, i, r]) => { const h = Math.abs(Math.sin((f + r * 5) / 7.5)) * 46 * (1 - quieto), b = (f + r * 3) % 40 < 20; actor(E, [x, 0.1 + (z - 1.1) * 0.12, z], gente(i + 1, true), f + r * 9, [[0, { cara: (["risa", "feliz", "antojo", "risa"] as const)[i % 4], g: (i % 3) * 0.25 - 0.25, my: -0.1 }]], { simple: true, suelo: 0, pose: (p) => ({ ...p, salto: h, md: [120, -540 - h * 0.4], gd: "abierta", rd: vive(f, 18, 13, r), mi: b ? [-120, -520] : [-110, -260], gi: b ? "abierta" : "relajada" }) }); });
const TSal = ({ f, a }: P) => {
  const c = a.salon + 34, re = 1 - salidaRapida((f - a.sube) / 18);
  if (f < c) {
    const cam = viva(camara(f, [[0, { p: [0.2, 1.85, -2.2], m: [0.18, 1.1, 1.5], fov: 34, foco: 3.2, dof: 1 }], [a.sube, { p: [0.1, 2.02, -1.5], m: [0.12, 0.98, 1.5], fov: 41, foco: 2.8, dof: 0.8 }, 50]]), f, 1, sacude(f, a.sube + 16, 0.03, 6, 5)), E = escena(cam, luzEntre("oscuro", "tarde", 1 - re), f, { hora: "tarde", reja: re, bombillos: 0, encendida: false });
    vecinos(E, f); salon(E, f, f < a.salon - 4 ? 0.75 : 0);
    actor(E, [0.14, 0.34, 0.9], SAMUEL, f, [[0, { cara: "feliz" }], [a.sube + 16, { cara: "risa", mi: [-190, -560], md: [190, -560], gi: "abierta", gd: "abierta", salto: 30 }, 12], [a.sube + 28, { salto: 0 }, 7], [a.salon - 2, { mi: [-200, -400], md: [200, -400], cara: "decidida", g: 0.3 }, 10], [a.salon + 16, { cara: "risa", g: -0.1 }, 8]], { suelo: false });
    actor(E, [-0.42, 0.2, -0.62], NIDIA, f, [[a.sube + 20, { cy: -10, mi: [-120, -420], md: [120, -420], gi: "abierta", gd: "abierta" }, 9]], { vista: "e", suelo: false });
    return <>{E.render()}<Capa><rect width={1080} height={1920} fill="#FFE2A0" opacity={0.32 * Math.max(0, Math.sin(lim((f - a.sube) / 26) * 3.14))} style={{ mixBlendMode: "screen" }} />{f > a.salon && Array.from({ length: 26 }, (_, i) => { const r = azar(i + 4), x = r() * 1080, v = 5 + r() * 5, y = -60 + (f - a.salon) * v * 1.5 - r() * 600; return <rect key={i} x={x + vive(f, 30, 30, i)} y={y} width={22} height={13} rx={3} transform={`rotate(${f * 9 + i * 40} ${x} ${y})`} fill={["#FF5A7A", "#FFD23F", "#1FB88A", "#2F8BE6"][i % 4]} stroke={TINTA} strokeWidth={4} />; })}</Capa></>;
  }
  const g = f - c, cam = viva(camara(g, [[0, { p: [-0.2, 1.8, 3.0], m: [0, 1.56, -0.6], fov: 27, foco: 3.3, dof: 1.2 }], [1, { p: [-0.1, 1.78, 2.7], m: [0, 1.58, -0.6], fov: 26, foco: 3, dof: 1.2 }, 40]]), f), E = escena(cam, "tarde", f, { hora: "tarde", bombillos: lim(g / 14) });
  actor(E, N0, NIDIA, g, [[0, { cara: "sorpresa", mi: [-60, -400], md: [60, -400], gi: "abierta", gd: "abierta" }, 1], [9, { cara: "llanto", ladeo: 5, cy: 6 }, 10], [22, { cara: "risa", ladeo: -5, cy: -6, salto: 12, mi: [-90, -430], md: [90, -430], gi: "puno", gd: "puno" }, 10]]);
  actor(E, [0.62, 0.22, 1.2], SAMUEL, f, [[c + 8, { ladeo: 8 }, 8]], { vista: "e", suelo: false }); actor(E, [-0.7, 0, 1.3], gente(2, true), f, [[0, { md: [120, -560], gd: "abierta" }]], { vista: "e", suelo: false });
  return <>{E.render()}<Capa>{brillitos(g, 12, 540, 720, 380, 9)}</Capa></>;
};

/* 13 · El asistente contesta, ella cocina. */
const chispas = (f: number) => Array.from({ length: 5 }, (_, i) => { const k = (f / 22 + i / 5) % 1; return <circle key={i} cx={(i - 2) * 40 + (i - 2) * k * 60} cy={-k * 160 + k * k * 130} r={9 * (1 - k)} fill="#FFD23F" stroke={TINTA} strokeWidth={4} />; });
const TNov = ({ f, a }: P) => {
  const c1 = a.cel - 34, c2 = a.cel + 26;
  if (f < c1) {
    const cam = viva(camara(f, [[0, { p: [-1.6, 2.3, 6.3], m: [0, 1.3, 0], fov: 31, foco: 6.4, dof: 0.6 }], [1, { p: [-0.9, 2.2, 5.7], m: [0, 1.32, 0], fov: 31, foco: 5.8, dof: 0.6 }, 60]]), f), E = escena(cam, "tarde", f, { hora: "tarde", canasta: false }), h = <g transform="translate(0 -20) scale(.34)"><Hamburguesa L={L1(E, [0, 1.3, 0])} /></g>;
    actor(E, [0.05, 0.42, -0.45], NIDIA, f, [[0, { cara: "risa", md: [170, -470], gd: "agarra", mi: [-140, -420], gi: "agarra" }], [9, { g: -0.6, mx: -0.6, mi: [-190, -430], cara: "sorpresa" }, 7], [20, { g: 0.6, mx: 0.6, md: [200, -480], cara: "susto" }, 7], [32, { g: -0.5, mx: -0.6, cy: 8, cara: "pena" }, 7], [42, { g: 0.2, mx: 0, my: 0.3, cara: "duda" }, 7]], { tiene: { d: h, i: h } });
    [[-1.0, 1.0, 3], [-0.42, 1.15, 0], [0.3, 1.1, 1], [0.92, 1.0, 5], [-0.75, 1.7, 7], [0.0, 1.75, 4], [0.66, 1.7, 9]].forEach(([x, z, i]) => actor(E, [x, 0, z], gente(i + 1, true), f + i * 8, [], { vista: "e", simple: true, pose: (p) => ({ ...p, salto: Math.abs(Math.sin((f + i * 6) / 7)) * 30, md: [100, -560], gd: i % 2 ? "abierta" : "dos", rd: vive(f, 16, 14, i), ladeo: vive(f, 5, 22, i) }) })); return <>{E.render()}</>;
  }
  if (f < c2) {
    const g = f - c1, ap = (t: number) => brinca(g, t), cam = viva(camara(g, [[0, { p: [0.5, 1.5, 2.45], m: [0.12, 1.25, -0.5], fov: 32, foco: 2.3, dof: 1.2 }], [1, { p: [0.46, 1.48, 2.15], m: [0.16, 1.27, -0.5], fov: 32, foco: 2.0, dof: 1.2 }, 60]]), f), E = escena(cam, "tarde", f, { hora: "tarde" });
    actor(E, [-0.45, 0.2, -1.2], NIDIA, g, orden([...cocina(), [0, { cara: "feliz", g: -0.2 }, 2]]), { tiene: { d: <g transform="rotate(22)"><Espatula L={L1(E, [-0.5, 1, -1.2])} /></g> } });
    cel(E, [0.32, 0, 0.12], f, "Nidia", "Asistente Noveka", [["¿Me guardas|dos especiales?", false, ap(2)], ["¡Listo! Pedido|anotado", true, ap(16)], ["¿Y domicilio?", false, ap(32)], ["¡Claro! ¿A qué|dirección?", true, ap(44)]], g < 10 || (g > 31 && g < 38) ? 0.6 : 0, 0.55);
    const p = E.px([0.32, 1.35, 0.12]); return <>{E.render()}<Capa>{brillitos(g, 17, p.x, p.y, 330, 6)}{brillitos(g, 45, p.x, p.y, 330, 6)}</Capa></>;
  }
  const g = f - c2, vu = lim((g - 4) / 20), cam = viva(camara(g, [[0, { p: [-0.1, 1.55, 1.7], m: [-0.28, 1.38, -1.4], fov: 33, foco: 3, dof: 1 }], [1, { p: [-0.2, 1.55, 1.35], m: [-0.3, 1.4, -1.4], fov: 33, foco: 2.7, dof: 1 }, 55]]), f), E = escena(cam, "tarde", f, { hora: "tarde" });
  actor(E, [-0.45, 0.2, -1.4], NIDIA, g, [[0, { md: [150, -330], gd: "agarra", cara: "decidida", my: 0.5, mi: [-120, -340], gi: "puno" }, 1], [1, { md: [150, -290] }, 3], [4, { md: [205, -440], my: -0.9, cara: "sorpresa", g: 0.2 }, 6], [22, { md: [150, -340], cara: "risa", my: 0, cy: 6 }, 5], [27, { cy: 0, g: 0.5 }, 8]], { tiene: { d: <g transform="rotate(26)"><Espatula L={L1(E, [-0.5, 1.2, -1.2])} /></g> } });
  const yb = g < 4 ? 0 : Math.sin(vu * 3.14) * 0.62; E.ficha(-1.35, [0.06, 1.12 + yb, -1.35], <g transform={`translate(0 -50) rotate(${vu * 360})`}><ellipse rx={92} ry={34} fill={E.lit("#7A3A24", [0, 1.2, -1.3])} stroke={TINTA} strokeWidth={13} /><ellipse cx={-14} cy={-9} rx={58} ry={14} fill={E.lit("#A8583A", [0, 1.2, -1.3])} /></g>); E.ficha(-1.34, [0.06, 1.05, -1.35], <g>{chispas(f)}<Vapor f={f * 1.6} n={4} alto={320} ancho={220} op={0.5} /></g>);
  return <>{E.render()}</>;
};

/* 14 · Cuarta pared. */
const TBio = ({ f, a }: P) => {
  const y = a.ya, cam = viva(camara(f, [[0, { p: [0.2, 1.62, 3.0], m: [0, 1.5, -0.4], fov: 28, foco: 3.4, dof: 1.3 }], [1, { p: [0.05, 1.58, 2.25], m: [0, 1.5, -0.4], fov: 29, foco: 2.65, dof: 1.3 }, 13, salidaRapida], [y, { p: [0.1, 1.6, 2.6], m: [0, 1.5, -0.4], fov: 29, foco: 3, dof: 1.3 }, 12]]), f), E = escena(cam, "tarde", f, { hora: "tarde" });
  actor(E, [0, 0.4, -0.4], NIDIA, f, [[0, { g: 0.5, cara: "decidida", mx: 0.4 }], [3, { g: 0, mx: 0, cara: "complice", md: [120, -470], gd: "senala", mi: [-120, -320], gi: "puno", cy: -6, ladeo: -5 }, 10], [15, { md: [70, -250], rd: 178, cara: "feliz", my: 0.5 }, 9], [24, { md: [70, -230] }, 4], [27, { md: [70, -256] }, 3], [y - 2, { md: [150, -500], gd: "palma", rd: 0, cara: "risa", my: 0, ladeo: 5 }, 14], [y + 8, { rd: 24 }, 4], [y + 13, { rd: -20 }, 4], [y + 18, { rd: 20 }, 4], [y + 24, { g: -0.8, mx: -0.7, cara: "decidida", md: [100, -340], gd: "agarra", ladeo: 0, rd: 0 }, 9]]);
  actor(E, [-0.82, 0.05, 1.0], gente(4, true), f, [[0, { md: [120, -540], gd: "abierta" }]], { vista: "e", suelo: false, pose: (p) => ({ ...p, rd: vive(f, 20, 13), salto: Math.abs(Math.sin(f / 7)) * 20 }) });
  burger(E, 0.62, 0.15, f, { esc: 0.42 }); cel(E, [-0.62, 0, 0.12], f, "Nidia", "Asistente Noveka", [["¡Pedido listo!", true, 1], ["¡Gracias!", false, brinca(f, 24)]], 0, 0.34);
  return <>{E.render()}</>;
};

/* 16 · El cuchillo. */
const TCor = ({ f, a }: P) => {
  const b = a.baja + 6, go = sacude(f, b + 4, 0.035, 6, 4) + sacude(f, b + 30, 0.02, 5, 4) + sacude(f, b + 43, 0.02, 5, 4), co = f < b + 7 ? 0 : 1 - Math.exp(-(f - b - 7) / 5) * Math.cos((f - b - 7) / 3.4), cam = viva(camara(f, [[0, { ...CAM_POV, p: [0, 1.86, -1.15] }], [1, { ...CAM_POV, p: [0, 1.8, -0.95], fov: 38 }, b], [b + 5, { ...CAM_POV, p: [0, 1.86, -1.2], fov: 41 }, 12, salidaRapida], [b + 24, { ...CAM_POV, p: [0, 1.9, -1.35], fov: 47 }, 16]]), f, 1, go), E = escena(cam, "noche", f, { hora: "noche" }); vecinos(E, f + 20);
  actor(E, [-0.52, 0, 0.92], OCTAVIO, f, [[0, { cara: "pena", my: 0.5, mx: 0.3 }], [8, { cara: "susto", my: -0.5, cy: -8 }, 8], [b + 6, { cara: "sorpresa", my: 0.6, cy: -12 }, 6], [b + 24, { cara: "llanto", my: 0.2, cy: 0, ladeo: 6 }, 10], [b + 38, { cara: "ternura", mx: 0.6 }, 9]], { suelo: false });
  actor(E, [0.48, 0.34, 0.9], SAMUEL, f, [[0, { cara: "duda", my: 0.4 }], [9, { cara: "susto", my: -0.6, cy: -8 }, 8], [b + 7, { cara: "sorpresa", my: 0.6, salto: 14 }, 6], [b + 20, { cara: "risa", salto: 0 }, 9], [b + 36, { mx: -0.7, cara: "feliz", ladeo: -5 }, 9]], { suelo: false });
  const b2 = b + 27, b3 = b + 40, co2 = f < b2 + 3 ? 0 : f < b3 + 3 ? Math.min(1, 1 - Math.exp(-(f - b2 - 3) / 4) * Math.cos((f - b2 - 3) / 3)) : 2 - Math.exp(-(f - b3 - 3) / 4) * Math.cos((f - b3 - 3) / 3), prensa = [b, b2, b3].reduce((s, t) => s + (f >= t && f < t + 4 ? 0.2 * lim((f - t + 1) / 3) : f >= t + 4 ? sacude(f, t + 4, -0.13, 7, 5) : 0), 0); burger(E, 0, 0.1, f, { prensa, corte: Math.max(0, co) * 0.85, corte2: co2, esc: 0.54 });
  const chop = (t: number, x: number) => { const k = f < t - 6 ? 0 : f < t ? blanda((f - t + 6) / 6) : 1, y = f < t ? 1.42 : f < t + 4 ? 1.42 - 0.44 * lim((f - t) / 3) ** 2 : 0.98 + 0.5 * lim((f - t - 4) / 6); if (f >= t - 6 && f < t + 7) E.ficha(0.1, [x * (0.4 + 0.6 * k), y, -0.02], <g><g transform="translate(-14 0)"><Cuchillo L={L1(E, [0, 1.4, 0])} /></g><g transform="translate(6 96)"><Brazo L={L1(E, [0, 1.3, -0.3])} dx={170} gesto="puno" a={180} esc={0.85} ry={1500} /></g></g>, 0.6); };
  chop(b2, -0.19); chop(b3, 0.19); // desde adentro la imagen va en espejo
  const sube = brinca(f, 3), ba = f < b ? 0 : lim((f - b) / 4) ** 2, sal = lim((f - b - 14) / 10), yy = 1.0 + sube * 0.42 + (f >= b - 7 && f < b ? 0.09 * lim((f - b + 7) / 6) : 0) - ba * (sube * 0.42 + 0.02) + sal * 0.5;
  const lat = 1 - blanda((f - b + 14) / 11); if (f < b + 20) E.ficha(0.1, [-0.02 - lat * 0.3 - sal * 0.5, yy, -0.02], <g><g transform="translate(-14 0)"><Cuchillo L={L1(E, [0, 1.4, 0])} /></g><g transform="translate(6 96)"><Brazo L={L1(E, [0, 1.3, -0.3])} dx={170} gesto="puno" a={180} esc={0.85} ry={1500} /></g></g>, 0.6);
  return <>{E.render()}<Capa>{f >= b + 4 && f < b + 7 && <rect width={1080} height={1920} fill="#FFF6D8" opacity={[0.75, 0.4, 0.15][f - b - 4]} />}<g transform="translate(540 1010)"><Estallido k={(f - b - 4) / 16} r={420} n={16} /></g>{brillitos(f, b + 9, 540, 960, 400, 9)}</Capa></>;
};

/* 17 · Todos en el andén. */
const TFin = ({ f }: P) => {
  const cam = viva(camara(f, [[0, { p: [0.5, 0.95, 5.5], m: [0.24, 0.71, 2.2], fov: 32, foco: 3.3, dof: 1 }], [1, { p: [0.4, 1.0, 5.9], m: [0.22, 0.74, 2.2], fov: 32, foco: 3.7, dof: 0.9 }, 34], [36, { p: [0.15, 1.6, 9.7], m: [0.15, 1.16, 2.0], fov: 33, foco: 7.6, dof: 0.5 }, 66]]), f), E = escena(cam, "noche", f, { hora: "noche", canasta: false }), tr = (q: V3, e = 0.42, piel = OCTAVIO.piel) => <g transform={`translate(-40 -30) scale(${e})`}><Hamburguesa L={L1(E, q)} cuarto sinPapel />{[-62, -14, 34, 82, 128].map((x, i) => <g key={x} strokeLinecap="round" fill="none"><path d={`M${x} 22L${x + (i < 2 ? 8 : -8)} -44`} stroke={TINTA} strokeWidth={56} /><path d={`M${x} 26L${x + (i < 2 ? 8 : -8)} -44`} stroke={L1(E, q)(piel)} strokeWidth={34} /></g>)}</g> /* dedos por delante del pan */;
  const s: Partial<Pose> = { sent: 0.85, pi: [-46, 0], pd: [46, 0] }, come = (t: number, c: any): Clave[] => [[0, { mi: [-40, -290], md: [40, -290], gi: "agarra", gd: "agarra", cara: "antojo", my: 0.5, cy: 0 }, 1], [t, { mi: [-26, -400], md: [26, -400], cy: 12, cara: "risa" }, 9], [t + 9, { mi: [-50, -290], md: [50, -290], cy: -6, cara: c, my: 0 }, 9], [t + 40, { mi: [-26, -400], md: [26, -400], cy: 12, cara: "risa" }, 9], [t + 50, { mi: [-50, -290], md: [50, -290], cy: 0, cara: c }, 9]];
  actor(E, [-0.66, 0.02, 2.2], OCTAVIO, f, orden([...come(8, "ternura"), [26, { g: 0.6, mx: 0.6, my: 0.3 }, 10], [66, { g: 0.3, cara: "risa" }, 10]]), { base: s, suelo: 0, tiene: { d: tr([-0.7, 0.6, 2.2]) } });
  actor(E, [0.02, 0.02, 2.26], SAMUEL, f, orden([...come(14, "feliz"), [30, { g: 0.6, mx: 0.6, my: 0.2, cara: "ternura" }, 10], [72, { g: -0.5, mx: -0.5, cara: "risa" }, 9]]), { base: s, suelo: 0, tiene: { d: tr([0, 0.6, 2.2], 0.46, SAMUEL.piel) } });
  lucia(E, f, orden([...come(4, "risa"), [40, { g: -0.5, mx: -0.5, cara: "ternura", ladeo: -8 }, 10]]), [0.52, 0.02, 2.28], "f", { d: tr([0.5, 0.6, 2.2], 0.36, LUCIA.piel) });
  actor(E, [1.08, 0.02, 2.2], NIDIA, f, [[0, { mi: [-60, -290], md: [70, -300], g: -0.6, mx: -0.6, my: 0.3, cara: "ternura", ladeo: -4 }, 1], [22, { cara: "risa", cy: -6 }, 9], [40, { cara: "feliz", ladeo: 4, cy: 0 }, 10], [70, { g: 0, mx: 0, my: 0, cara: "complice" }, 10]], { base: s, suelo: 0, tiene: { i: <g transform="translate(20 -30) scale(.3)"><Hamburguesa L={L1(E, [1, 0.8, 2.2])} cuarto sinPapel /></g> } });
  PerroEn(E, -1.3, 2.25, f, false, 1);
  return <>{E.render()}</>;
};
export const TOMAS: Record<string, React.FC<P>> = { gancho: Gancho, octavio: TOct, samuel: TSam, arriendo: TArr, hermanita: THer, escoge: TEsc, seva: TSeva, vacio: TVac, celular: TCel, apaga: TApa, toca: TToc, salon: TSal, noveka: TNov, bio: TBio, eco: Eco, corta: TCor, final: TFin };
