// Recetas 3D DECLARATIVAS del Anuncio Pro (lote "Nichos variados", 2026-12-10).
// Cada receta arma su objeto desde cero con los parámetros de la semilla y devuelve piezas
// (geometrías de three.js) colgadas de grupos. La MISMA geometría la dibuja three.js
// (ObjetoPiezas en Escena3D.tsx) y la recibe Blender como malla (lib/blender.mjs →
// blender-pro/protagonista.py): los dos motores ruedan exactamente el mismo modelo.
// La animación es una sola curva por plano (sin ciclos): mueve grupos con anim(t, dur).
// JS puro (lo usan Node y la escena). Nada se guarda ni se reutiliza entre videos.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, rango, rng, uno } from "./diseno.js";

const V2 = (x, y) => new THREE.Vector2(x, y);
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const expo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
const backS = (x) => { x = clamp(x); const c = 1.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// ── Perfiles para tornear (LatheGeometry gira alrededor de Y) ──
function perfilCilindro(rb, rt, h, b = 0.02, n = 4) {
  const pts = [V2(0.0001, 0)];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(V2(rb - b + Math.cos(a) * b, b + Math.sin(a) * b)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(V2(rt - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
  pts.push(V2(0.0001, h));
  return pts;
}
function perfilCapsula(r, largo, n = 12) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(V2(Math.max(0.0001, Math.cos(a) * r), r + Math.sin(a) * r)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(V2(Math.max(0.0001, Math.cos(a) * r), largo - r + Math.sin(a) * r)); }
  return pts;
}
function perfilEsfera(r, n = 20) { return Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return V2(Math.max(0.0001, Math.cos(a) * r), Math.sin(a) * r); }); }
function perfilAnillo(R, r, n = 20) { return Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return V2(R + Math.cos(a) * r, Math.sin(a) * r); }); }

// ── Constructores de geometría ──
const G = {
  caja: (sx, sy, sz, radio = 0.03, seg = 4) => new RoundedBoxGeometry(sx, sy, sz, seg, Math.min(radio, Math.min(sx, sy, sz) * 0.49)),
  torno: (pts, seg = 64) => new THREE.LatheGeometry(pts, seg),
  extruido(contorno, grosor, bisel = 0.01, agujeros = []) {
    const s = new THREE.Shape(contorno.map(([x, y]) => V2(x, y)));
    for (const h of agujeros) s.holes.push(new THREE.Path(h.map(([x, y]) => V2(x, y))));
    const g = new THREE.ExtrudeGeometry(s, { depth: grosor, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 18 });
    g.translate(0, 0, -grosor / 2);
    return g;
  },
  tubo: (puntos, r, seg = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), seg, r, 10, false),
};
const circulo = (r, n = 28, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r]).reverse();

/** Ayudante: arma la lista de piezas y grupos. */
function armar() {
  const grupos = [], partes = [];
  return {
    grupos, partes,
    g(id, padre = null, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1]) { grupos.push({ id, padre, pos, rot, esc }); return id; },
    p(geo, mat, { g = null, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1], id } = {}) { partes.push({ id: id ?? `p${partes.length}`, geo, mat, g, pos, rot, esc }); },
  };
}
// Materiales (PBR): los dos motores los leen igual.
const M = {
  metal: (color, rough = 0.25, extra = {}) => ({ color, rough, metal: 1, ruido: 0.05, ...extra }),
  plastico: (color, rough = 0.45, coat = 0.3) => ({ color, rough, coat, ruido: 0.06 }),
  ceramica: (color) => ({ color, rough: 0.3, coat: 0.7, ruido: 0.04 }),
  mate: (color, rough = 0.75) => ({ color, rough, ruido: 0.1 }),
  vidrio: (color, extra = {}) => ({ color, rough: 0.08, trans: 0.92, ior: 1.5, coat: 0.6, ...extra }),
  emisivo: (color, fuerza = 2.5) => ({ color, rough: 0.4, emisivo: fuerza }),
};

// ════════════════════════════ RECETAS ════════════════════════════
export const RECETAS = {
  // ── Olla de natilla con cuchara de palo (comida casera) ──
  olla: {
    params: (r) => ({
      radio: rango(r, 0.78, 0.95), alto: rango(r, 0.62, 0.8), material: uno(r, ["aluminio", "peltre"]),
      colorPeltre: uno(r, ["#E9E3D6", "#2F4E7A", "#8E2F2B", "#F2F0EA"]), nivel: rango(r, 0.6, 0.82),
      natilla: uno(r, ["#8A5428", "#9A6331", "#7A4A22"]), asas: uno(r, ["laterales", "laterales-planas"]), madera: uno(r, ["#B07A45", "#C08A52", "#9A6A3C"]),
    }),
    build(m) {
      const a = armar(); const R = m.radio, A = m.alto, e = 0.035;
      const pts = [V2(0.0001, 0), V2(R * 0.92, 0), V2(R * 0.98, 0.03), V2(R, 0.1)];
      for (let i = 0; i <= 10; i++) pts.push(V2(R, 0.1 + (A - 0.12) * (i / 10)));
      for (let i = 0; i <= 8; i++) { const t = (i / 8) * Math.PI; pts.push(V2(R + e / 2 - Math.cos(t) * e / 2 + 0.012 * Math.sin(t), A + Math.sin(t) * e * 0.9)); }
      pts.push(V2(R - e * 0.2, A - 0.02), V2(R - e * 0.3, 0.06), V2(0.0001, 0.06));
      const cuerpo = m.material === "aluminio" ? M.metal("#C6CAD0", 0.32, { aniso: 0.5 }) : M.ceramica(m.colorPeltre);
      a.p(G.torno(pts, 96), cuerpo);
      if (m.material === "peltre") a.p(G.torno(perfilAnillo(R + 0.006, 0.018, 12), 96), M.ceramica("#1D1D21"), { pos: [0, A + 0.005, 0] });
      const nivelY = 0.06 + (A - 0.1) * m.nivel;
      // Superficie de la natilla: disco con borde levantado (se pega a la pared).
      const sup = [V2(0.0001, 0.018), V2(R * 0.6, 0.012), V2(R * 0.9, 0.006), V2(R - e * 0.35, 0.03), V2(R - e * 0.35, -0.02)];
      a.p(G.torno(sup, 96), { color: m.natilla, rough: 0.38, coat: 0.35, ruido: 0.08 }, { pos: [0, nivelY, 0] });
      // Asas
      for (const s of [-1, 1]) {
        if (m.asas === "laterales") a.p(G.torno(perfilAnillo(0.11, 0.022, 10), 40), cuerpo.metal ? cuerpo : M.ceramica("#1D1D21"), { pos: [s * (R + 0.09), A * 0.78, 0], rot: [Math.PI / 2, 0, 0], esc: [1, 1, 0.7] });
        else a.p(G.caja(0.24, 0.05, 0.3, 0.02), M.plastico("#151518", 0.5), { pos: [s * (R + 0.1), A * 0.82, 0] });
      }
      // Cuchara de palo (grupo animado: da una vuelta y se recuesta en el borde)
      a.g("cuchara", null, [0, nivelY, 0]);
      a.g("brazo", "cuchara", [R * 0.35, 0, 0], [0, 0, 0.0]);
      a.p(G.torno(perfilCapsula(0.035, 1.45), 24), M.mate(m.madera, 0.62), { g: "brazo", pos: [0, -0.05, 0], rot: [0, 0, -0.42] });
      a.p(G.torno(perfilEsfera(0.11, 14), 32), M.mate(m.madera, 0.6), { g: "brazo", pos: [0.0, -0.02, 0], esc: [1, 0.32, 0.72], rot: [0, 0, -0.42] });
      return { ...a, alto: nivelY + 1.35, ancho: R * 2.5 };
    },
    anim(m, t, dur, visual) {
      const k = ease(t / Math.max(1, dur * 0.92));
      const vuelta = visual === "producto-cierre" ? 0.9 : 2.2;
      return { cuchara: { rot: [0, -k * vuelta, 0] }, brazo: { rot: [0, 0, 0.05 * Math.sin(k * Math.PI)] } };
    },
  },

  // ── Consola de videojuegos acostada con su control (sin marca) ──
  consola: {
    params: (r) => ({
      ancho: rango(r, 1.45, 1.7), alto: rango(r, 0.24, 0.32), fondo: rango(r, 1.0, 1.2), color: uno(r, ["#16171B", "#ECECEF", "#23262E"]),
      franja: uno(r, ["frente", "lado", "arriba"]), rejillas: Math.floor(rango(r, 7, 13)), control: uno(r, ["#111216", "#F1F1F4", "#2C3E66", "#7A1F2B"]),
      gx: rango(r, -0.12, 0.12),
    }),
    build(m, semilla, extra = {}) {
      const a = armar(); const W = m.ancho, H = m.alto, D = m.fondo;
      const cuerpo = m.color === "#ECECEF" ? M.plastico(m.color, 0.32, 0.5) : M.plastico(m.color, 0.38, 0.6);
      a.p(G.caja(W, H, D, 0.06), cuerpo, { pos: [0, H / 2, 0] });
      a.p(G.caja(W * 0.98, H * 0.3, D * 0.98, 0.02), M.mate("#0B0C0F", 0.6), { pos: [0, H * 0.18, 0] });
      const luz = extra.acento ?? "#5B9BFF";
      if (m.franja === "frente") a.p(G.caja(W * 0.6, 0.018, 0.01, 0.005), M.emisivo(luz), { pos: [-W * 0.12, H * 0.62, D / 2 + 0.004] });
      else if (m.franja === "lado") a.p(G.caja(0.01, 0.018, D * 0.7, 0.005), M.emisivo(luz), { pos: [W / 2 + 0.004, H * 0.6, 0] });
      else a.p(G.caja(W * 0.5, 0.01, 0.025, 0.005), M.emisivo(luz), { pos: [0, H + 0.004, D * 0.36] });
      a.p(G.caja(W * 0.34, 0.012, 0.012, 0.004), M.mate("#050507", 0.5), { pos: [W * 0.18, H * 0.5, D / 2 + 0.003] }); // ranura del disco
      for (let i = 0; i < m.rejillas; i++) a.p(G.caja(0.022, 0.012, D * 0.5, 0.005), M.mate("#07080A", 0.7), { pos: [-W * 0.42 + i * 0.05, H + 0.002, -D * 0.12] });
      a.p(G.torno(perfilCilindro(0.05, 0.05, 0.012, 0.004), 32), M.metal("#C9CDD4", 0.3), { pos: [W * 0.38, H * 0.45, D / 2 + 0.006], rot: [Math.PI / 2, 0, 0] }); // botón de encendido
      // Control: cuerpo, mangos, palancas, cruceta y botones (grupo animado: entra deslizando y se asienta)
      a.g("control", null, [0.12 + m.gx, 0, D / 2 + 0.38], [0, -0.32, 0]);
      const cm = m.control === "#F1F1F4" ? M.plastico(m.control, 0.34, 0.5) : M.plastico(m.control, 0.42, 0.45);
      a.p(G.caja(0.62, 0.11, 0.34, 0.05), cm, { g: "control", pos: [0, 0.075, 0] });
      for (const s of [-1, 1]) {
        a.p(G.torno(perfilCapsula(0.085, 0.38), 32), cm, { g: "control", pos: [s * 0.24, 0.07, -0.02], rot: [Math.PI / 2 - 0.15, 0, s * -0.35] });
        a.p(G.torno(perfilCilindro(0.034, 0.03, 0.05, 0.01), 24), M.mate("#0A0A0C", 0.8), { g: "control", pos: [s * 0.11, 0.125, 0.05] });
        a.p(G.torno(perfilCilindro(0.05, 0.05, 0.016, 0.008), 28), M.mate("#141417", 0.85), { g: "control", pos: [s * 0.11, 0.17, 0.05] });
      }
      a.p(G.caja(0.09, 0.016, 0.028, 0.006), M.mate("#0B0B0E", 0.6), { g: "control", pos: [-0.2, 0.132, -0.06] });
      a.p(G.caja(0.028, 0.016, 0.09, 0.006), M.mate("#0B0B0E", 0.6), { g: "control", pos: [-0.2, 0.132, -0.06] });
      [[0.2, -0.1], [0.25, -0.06], [0.15, -0.06], [0.2, -0.02]].forEach(([x, z]) => a.p(G.torno(perfilCilindro(0.019, 0.019, 0.016, 0.006), 20), M.plastico("#0D0D10", 0.3, 0.8), { g: "control", pos: [x, 0.126, z] }));
      return { ...a, alto: H + 0.3, ancho: W * 1.2 };
    },
    anim(m, t, dur, visual) {
      const k = backS((t - 0.15) / 1.1);
      return visual === "producto-cierre" ? { control: { pos: [0.12 + m.gx, 0, m.fondo / 2 + 0.38], rot: [0, -0.32 + 0.2 * ease(t / dur), 0] } }
        : { control: { pos: [0.12 + m.gx + (1 - k) * 0.6, 0, m.fondo / 2 + 0.38 + (1 - k) * 0.25], rot: [0, -0.32 - (1 - k) * 0.5, 0] } };
    },
  },

  // ── Tenis (zapato) estilizado: suela de dos capas, capellada, puntera, cordones ──
  zapato: {
    params: (r) => ({
      largo: rango(r, 1.5, 1.7), ancho: rango(r, 0.52, 0.6), capellada: uno(r, ["#F4F2EE", "#1C1C20", "#C9B8A3", "#2B3A55", "#A23B3B"]),
      suela: uno(r, ["#FAFAF7", "#EDE6DA", "#1A1A1D"]), franja: uno(r, ["acento", "contraste", "ninguna"]), cordon: uno(r, ["#FFFFFF", "#111114", "#D9D4CC"]),
      alto: rango(r, 0.42, 0.52),
    }),
    build(m, semilla, extra = {}) {
      const a = armar(); const L = m.largo, Wd = m.ancho, A = m.alto;
      a.g("zapato");
      // Huella (en XY y luego acostada): punta redonda, cintura angosta, talón redondo.
      const huella = []; const N = 40;
      for (let i = 0; i < N; i++) {
        const t = (i / N) * Math.PI * 2; const x = Math.cos(t) * L / 2;
        const cintura = 1 - 0.18 * Math.exp(-((x + L * 0.05) ** 2) / (2 * (L * 0.12) ** 2));
        const punta = x > 0 ? 1 - 0.12 * (x / (L / 2)) ** 2 : 1;
        huella.push([x, Math.sin(t) * Wd / 2 * cintura * punta]);
      }
      a.p(G.extruido(huella, 0.035, 0.012), M.mate(m.suela === "#1A1A1D" ? "#141416" : "#3A2E25", 0.85), { g: "zapato", pos: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0] });
      a.p(G.extruido(huella, 0.09, 0.025), M.plastico(m.suela, 0.55, 0.1), { g: "zapato", pos: [0, 0.11, 0], rot: [Math.PI / 2, 0, 0], esc: [0.99, 0.99, 1] });
      // Capellada: perfil lateral extruido con bisel grande (talón alto, punta baja).
      const lado = [[-L * 0.47, 0], [L * 0.44, 0], [L * 0.49, A * 0.12], [L * 0.44, A * 0.3], [L * 0.2, A * 0.44], [-L * 0.08, A * 0.62], [-L * 0.3, A * 1.0], [-L * 0.46, A * 1.0], [-L * 0.5, A * 0.55]].map(([x, y]) => [x * 0.9, y * 0.85 + 0.02]);
      const cap = m.capellada === "#F4F2EE" ? M.plastico(m.capellada, 0.6, 0.1) : M.mate(m.capellada, 0.62);
      a.p(G.extruido(lado, Wd * 0.62, 0.11), cap, { g: "zapato", pos: [0, 0.16, 0] });
      // Boca del zapato y lengüeta
      a.p(G.torno(perfilAnillo(0.15, 0.035, 10), 40), M.mate("#141418", 0.7), { g: "zapato", pos: [-L * 0.36, 0.16 + A * 1.04, 0], esc: [1.25, 0.6, 1] });
      a.p(G.caja(0.26, 0.05, Wd * 0.42, 0.025), cap, { g: "zapato", pos: [-L * 0.17, 0.16 + A * 0.95, 0], rot: [0, 0, 0.75] });
      // Cordones cruzando el empeine
      for (let i = 0; i < 5; i++) { const x = -L * 0.12 + i * L * 0.075; const y = 0.16 + A * (0.8 - i * 0.075) + 0.11; a.p(G.caja(0.03, 0.022, Wd * 0.7, 0.01), M.mate(m.cordon, 0.7), { g: "zapato", pos: [x, y, 0], rot: [0, 0, 0.55 + i * 0.04] }); }
      // Franja lateral
      if (m.franja !== "ninguna") {
        const col = m.franja === "acento" ? (extra.acento ?? "#5B9BFF") : m.capellada === "#1C1C20" ? "#F4F2EE" : "#16161A";
        const fr = [[-L * 0.3, A * 0.15], [L * 0.15, A * 0.12], [L * 0.05, A * 0.3], [-L * 0.32, A * 0.42]];
        for (const s of [-1, 1]) a.p(G.extruido(fr, 0.006, 0.004), M.plastico(col, 0.45, 0.4), { g: "zapato", pos: [0, 0.18, s * (Wd * 0.31 + 0.112)] });
      }
      return { ...a, alto: A + 0.4, ancho: L * 1.05 };
    },
    anim(m, t, dur, visual) {
      if (visual === "producto-cierre") return { zapato: { pos: [0, 0, 0], rot: [0, 0.4 * ease(t / dur), 0] } };
      // Cae una sola vez y se asienta (rebote amortiguado).
      const caida = t < 0.45 ? 1 - (t / 0.45) ** 2 : 0; const reb = t >= 0.45 ? Math.exp(-6 * (t - 0.45)) * Math.abs(Math.sin((t - 0.45) * 9)) * 0.12 : 0;
      return { zapato: { pos: [0, caida * 0.9 + reb, 0], rot: [0, 0, (caida * 0.35 + reb * 0.6)] } };
    },
  },

  // ── Máquina de cortar (barbería): cuerpo, cuchilla con dientes, palanca y cable ──
  maquina: {
    params: (r) => ({
      largo: rango(r, 1.25, 1.45), color: uno(r, ["#141417", "#C9A35A", "#BFC4CB", "#7A2430"]), detalle: uno(r, ["#C9A35A", "#E8E8EC", "#111114"]),
      cable: r() > 0.35, textura: uno(r, ["lisa", "estrias"]),
    }),
    build(m) {
      // De pie, como se ve en el mesón de la barbería: mango redondeado, cuchilla arriba, cable abajo.
      const a = armar(); const L = m.largo, R = 0.2;
      a.g("maquina", null, [0, 0, 0], [0, 0, 0.1]);
      const cuerpo = m.color === "#C9A35A" || m.color === "#BFC4CB" ? M.metal(m.color, 0.3) : M.plastico(m.color, 0.36, 0.55);
      // Mango: cápsula que se angosta abajo (torno), un poco aplanada de frente.
      const perfil = []; const n = 18;
      for (let i = 0; i <= n; i++) { const y = (i / n) * L; const k = i / n; const rr = R * (0.78 + 0.22 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)) * (k > 0.93 ? Math.cos((k - 0.93) / 0.07 * Math.PI / 2) * 0.35 + 0.65 : 1); perfil.push(V2(Math.max(0.0001, i === 0 ? 0.0001 : rr), y)); }
      perfil.splice(1, 0, V2(R * 0.7, 0.0));
      a.p(G.torno(perfil, 48), cuerpo, { g: "maquina", pos: [0, 0.02, 0], esc: [1, 1, 0.72] });
      if (m.textura === "estrias") for (let i = 0; i < 10; i++) a.p(G.caja(R * 1.7, 0.014, 0.02, 0.005), M.mate("#0B0B0D", 0.7), { g: "maquina", pos: [0, 0.12 + i * 0.045, R * 0.66], rot: [0.12, 0, 0] });
      // Cabeza: soporte, cuchilla y dientes arriba
      a.p(G.caja(R * 2.1, 0.12, R * 1.25, 0.03), M.metal(m.detalle === "#111114" ? "#2A2A2E" : m.detalle, 0.28), { g: "maquina", pos: [0, L + 0.02, 0] });
      a.p(G.caja(R * 2.4, 0.07, 0.07, 0.012), M.metal("#D7DADF", 0.2), { g: "maquina", pos: [0, L + 0.11, 0.03] });
      for (let i = 0; i < 24; i++) a.p(G.caja(0.011, 0.07, 0.016, 0.003), M.metal("#D7DADF", 0.18), { g: "maquina", pos: [-R * 1.15 + i * (R * 2.3 / 23), L + 0.17, 0.045] });
      // Palanca al lado y botón al frente
      a.p(G.caja(0.04, 0.16, 0.08, 0.015), M.metal(m.detalle === "#111114" ? "#2A2A2E" : m.detalle, 0.28), { g: "maquina", pos: [R + 0.02, L * 0.78, 0] });
      a.g("boton", "maquina", [0, L * 0.5, R * 0.73]);
      a.p(G.caja(0.09, 0.16, 0.04, 0.018), M.plastico(m.detalle, 0.35, 0.6), { g: "boton" });
      if (m.cable) a.p(G.tubo([[0, 0.03, 0], [0.05, -0.0, 0.1], [0.35, 0.03, 0.3], [0.75, 0.03, 0.25], [1.0, 0.03, -0.1]], 0.028, 80), M.mate("#0E0E11", 0.55), { g: "maquina" });
      return { ...a, alto: L + 0.3, ancho: 0.95 };
    },
    anim(m, t, dur, visual) {
      // Se enciende una vez: el botón sube y la máquina vibra amortiguado (no en bucle).
      const on = visual === "producto-cierre" ? 0.3 : 0.5;
      const k = ease((t - on) / 0.3); const dt = Math.max(0, t - on - 0.25);
      const vib = t > on + 0.25 ? Math.exp(-3 * dt) * Math.sin(dt * 80) * 0.006 : 0;
      return { boton: { pos: [0, m.largo * 0.5 + k * 0.07, 0.2 * 0.73] }, maquina: { pos: [vib, 0, vib * 0.5], rot: [0, 0, 0.1] } };
    },
  },

  // ── Campana de recepción: base, cúpula metálica y pulsador ──
  campana: {
    params: (r) => ({
      radio: rango(r, 0.5, 0.62), base: uno(r, ["madera", "negra", "marmol"]), metal: uno(r, ["#D9B86A", "#D5D8DD", "#C08B5C"]),
      pulido: rango(r, 0.1, 0.22), alto: rango(r, 0.5, 0.65),
    }),
    build(m) {
      const a = armar(); const R = m.radio;
      const bm = m.base === "madera" ? M.mate("#6E4529", 0.55) : m.base === "negra" ? M.plastico("#121214", 0.35, 0.6) : M.ceramica("#E9E6E0");
      a.p(G.torno(perfilCilindro(R * 1.12, R * 1.06, 0.14, 0.03), 96), bm);
      a.p(G.torno(perfilCilindro(R * 0.98, R * 0.98, 0.02, 0.008), 96), M.metal(m.metal, m.pulido + 0.1), { pos: [0, 0.14, 0] });
      const cup = Array.from({ length: 24 }, (_, i) => { const t = (i / 23) * Math.PI / 2; return V2(Math.max(0.0001, Math.cos(t) * R), Math.sin(t) * m.alto * 0.62); });
      a.p(G.torno(cup, 128), M.metal(m.metal, m.pulido), { pos: [0, 0.16, 0] });
      a.g("pulsador", null, [0, 0.16 + m.alto * 0.62, 0]);
      a.p(G.torno(perfilCilindro(0.03, 0.03, 0.13, 0.008), 24), M.metal(m.metal, m.pulido + 0.05), { g: "pulsador" });
      a.p(G.torno(perfilEsfera(0.07, 16), 32), M.metal(m.metal, m.pulido), { g: "pulsador", pos: [0, 0.14, 0], esc: [1, 0.55, 1] });
      return { ...a, alto: 0.16 + m.alto * 0.62 + 0.2, ancho: R * 2.4 };
    },
    anim(m, t, dur, visual) {
      if (visual !== "producto-cierre") return { pulsador: { pos: [0, 0.16 + m.alto * 0.62, 0] } };
      // Suena una vez: el pulsador baja y vuelve.
      const k = t < 0.55 ? 0 : t < 0.7 ? (t - 0.55) / 0.15 : Math.max(0, 1 - (t - 0.7) / 0.35);
      return { pulsador: { pos: [0, 0.16 + m.alto * 0.62 - 0.06 * ease(k), 0] } };
    },
  },

  // ── Perro caliente en bandeja de cartón, con salsas y papitas ──
  perro: {
    params: (r) => ({
      largo: rango(r, 1.45, 1.65), pan: uno(r, ["#D79A52", "#C98A45", "#E0A863"]), salchicha: uno(r, ["#9A3F25", "#8A3420", "#A8502E"]),
      salsa1: uno(r, ["#F2C230", "#E0352B", "#F4EFE3"]), salsa2: uno(r, ["#E0352B", "#5A8F2E", "#F2C230"]), papitas: Math.floor(rango(r, 10, 18)), bandeja: uno(r, ["#E8DCC4", "#B83A33", "#F3F0EA"]),
      cebolla: r() > 0.3,
    }),
    build(m) {
      const a = armar(); const L = m.largo;
      // Bandeja
      a.p(G.caja(L * 1.08, 0.04, 0.78, 0.02), M.mate(m.bandeja, 0.8), { pos: [0, 0.02, 0] });
      for (const s of [-1, 1]) a.p(G.caja(L * 1.08, 0.16, 0.035, 0.015), M.mate(m.bandeja, 0.8), { pos: [0, 0.1, s * 0.38], rot: [s * 0.25, 0, 0] });
      // Pan: dos mitades (cápsulas aplastadas) acostadas a lo largo de X
      for (const s of [-1, 1]) a.p(G.torno(perfilCapsula(0.19, L), 40), { color: m.pan, rough: 0.6, coat: 0.15, ruido: 0.12 }, { pos: [L / 2, 0.2, s * 0.13], rot: [0, 0, Math.PI / 2], esc: [1, 1, 0.82] });
      a.p(G.torno(perfilCapsula(0.12, L * 1.08), 32), { color: m.salchicha, rough: 0.35, coat: 0.5, ruido: 0.06 }, { pos: [L * 0.54, 0.3, 0], rot: [0, 0, Math.PI / 2] });
      // Salsas en zigzag
      const zig = (amp, fase, y) => Array.from({ length: 14 }, (_, i) => [-L * 0.45 + (i / 13) * L * 0.9, y, Math.sin(i * 1.3 + fase) * amp]);
      a.p(G.tubo(zig(0.1, 0, 0.43), 0.022, 120), { color: m.salsa1, rough: 0.25, coat: 0.6 });
      a.p(G.tubo(zig(0.08, 1.6, 0.445), 0.018, 120), { color: m.salsa2, rough: 0.25, coat: 0.6 });
      // Papitas y cebolla (caen una vez: cada una es un grupo)
      const r = rng(Math.round(L * 1e5));
      for (let i = 0; i < m.papitas; i++) { const id = `papa${i}`; a.g(id, null, [rango(r, -L * 0.42, L * 0.42), 0.47 + rango(r, 0, 0.02), rango(r, -0.1, 0.1)], [rango(r, 0, 3), rango(r, 0, 3), 0]); a.p(G.caja(0.07, 0.014, 0.02, 0.005), { color: "#F0C35A", rough: 0.5, coat: 0.2 }, { g: id }); }
      if (m.cebolla) for (let i = 0; i < 8; i++) { const id = `ceb${i}`; a.g(id, null, [rango(r, -L * 0.4, L * 0.4), 0.46, rango(r, -0.08, 0.08)], [rango(r, 0, 3), 0, rango(r, 0, 3)]); a.p(G.caja(0.035, 0.035, 0.035, 0.01), { color: "#F4F1EA", rough: 0.3, trans: 0.3, coat: 0.4 }, { g: id }); }
      return { ...a, alto: 0.62, ancho: L * 1.15, _caen: a.grupos.filter((g) => /^(papa|ceb)/.test(g.id)).map((g) => ({ ...g })) };
    },
    anim(m, t, dur, visual, b) {
      const out = {}; if (!b?._caen) return out;
      b._caen.forEach((g, i) => { const t0 = 0.15 + i * 0.04; const k = visual === "producto-cierre" ? 1 : expo((t - t0) / 0.5); out[g.id] = { pos: [g.pos[0], g.pos[1] + (1 - k) * 0.9, g.pos[2]], rot: [g.rot[0] + (1 - k) * 2, g.rot[1], g.rot[2]] }; });
      return out;
    },
  },

  // ── Plato de mascota de acero con croquetas que caen ──
  plato: {
    params: (r) => ({
      radio: rango(r, 0.7, 0.85), alto: rango(r, 0.24, 0.32), acabado: uno(r, ["acero", "ceramica"]), color: uno(r, ["#D5D8DD", "#2F6FAE", "#E9E3D6", "#C04A3A"]),
      croqueta: uno(r, ["#7A4B26", "#8C5A2E", "#6B3F20"]), forma: uno(r, ["disco", "estrella", "hueso"]), n: Math.floor(rango(r, 34, 48)),
    }),
    build(m) {
      const a = armar(); const R = m.radio, A = m.alto;
      const pts = [V2(0.0001, 0.02), V2(R * 0.62, 0.02), V2(R * 0.66, 0)];
      for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(V2(R * (0.66 + 0.34 * k), A * k)); }
      for (let i = 0; i <= 6; i++) { const t = (i / 6) * Math.PI; pts.push(V2(R + 0.02 - Math.cos(t) * 0.02, A + Math.sin(t) * 0.02)); }
      for (let i = 12; i >= 0; i--) { const k = i / 12; pts.push(V2((R - 0.03) * (0.6 + 0.4 * k), 0.04 + (A - 0.04) * k)); }
      pts.push(V2(0.0001, 0.04));
      a.p(G.torno(pts, 96), m.acabado === "acero" ? M.metal(m.color === "#D5D8DD" ? m.color : "#CBD0D6", 0.2, { aniso: 0.4 }) : M.ceramica(m.color));
      a.p(G.torno(perfilAnillo(R * 0.66, 0.035, 12), 96), M.mate("#1A1A1D", 0.8), { pos: [0, 0.02, 0] });
      const r = rng(Math.round(R * 1e6));
      for (let i = 0; i < m.n; i++) {
        const ang = rango(r, 0, Math.PI * 2), d = Math.sqrt(r()) * (R * 0.55);
        const y = 0.07 + rango(r, 0, 0.08) + (1 - d / (R * 0.55)) * 0.06;
        const id = `cq${i}`; a.g(id, null, [Math.cos(ang) * d, y, Math.sin(ang) * d], [rango(r, -0.6, 0.6), rango(r, 0, 3), rango(r, -0.6, 0.6)]);
        const cm = { color: m.croqueta, rough: 0.7, ruido: 0.15 };
        if (m.forma === "disco") a.p(G.torno(perfilCilindro(0.055, 0.055, 0.035, 0.014), 18), cm, { g: id });
        else if (m.forma === "estrella") { const c = Array.from({ length: 10 }, (_, k) => { const rr = k % 2 ? 0.03 : 0.06; const aa = (k / 10) * Math.PI * 2; return [Math.cos(aa) * rr, Math.sin(aa) * rr]; }).reverse(); a.p(G.extruido(c, 0.025, 0.01), cm, { g: id, rot: [Math.PI / 2, 0, 0] }); }
        else { a.p(G.caja(0.09, 0.03, 0.035, 0.014), cm, { g: id }); for (const s of [-1, 1]) a.p(G.torno(perfilEsfera(0.028, 8), 12), cm, { g: id, pos: [s * 0.05, 0, 0] }); }
      }
      return { ...a, alto: A + 0.45, ancho: R * 2.3, _caen: a.grupos.map((g) => ({ ...g })) };
    },
    anim(m, t, dur, visual, b) {
      const out = {}; if (!b?._caen) return out;
      b._caen.forEach((g, i) => { const t0 = 0.1 + (i / b._caen.length) * Math.min(1.6, dur * 0.5); const k = visual === "producto-cierre" ? 1 : expo((t - t0) / 0.45); out[g.id] = { pos: [g.pos[0] * (0.4 + 0.6 * k), g.pos[1] + (1 - k) * 1.4, g.pos[2] * (0.4 + 0.6 * k)], rot: [g.rot[0] + (1 - k) * 3, g.rot[1], g.rot[2]] }; });
      return out;
    },
  },

  // ── Llaves del apartamento con llavero en forma de casa ──
  llaves: {
    params: (r) => ({
      metal1: uno(r, ["#D9B86A", "#C9CDD4", "#B8875A"]), metal2: uno(r, ["#C9CDD4", "#D9B86A", "#A9AEB6"]), llavero: uno(r, ["#E07A3F", "#2F6FAE", "#3E8E6B", "#B0466A", "#E9E3D6"]),
      material: uno(r, ["acrilico", "madera"]), dientes: Math.floor(rango(r, 4, 7)), abre: rango(r, 0.35, 0.6),
    }),
    build(m) {
      const a = armar();
      a.g("aro", null, [0, 0.9, 0], [0, 0, 0]);
      a.p(G.torno(perfilAnillo(0.16, 0.016, 10), 64), M.metal("#D0D4DA", 0.2), { g: "aro", rot: [Math.PI / 2, 0, 0] });
      const llave = (dientes) => { const c = [[0, 0.03], [0.9, 0.03], [0.95, 0], [0.9, -0.03]]; for (let i = dientes; i >= 0; i--) { const x = 0.25 + (i / dientes) * 0.6; c.push([x, -0.03 - (i % 2 ? 0.05 : 0.025)]); } c.push([0.2, -0.04], [0, -0.04]); return c; };
      const cabeza = circulo(0.17, 32, -0.15, 0);
      [[m.metal1, -m.abre, m.dientes], [m.metal2, m.abre * 0.7, m.dientes + 1]].forEach(([col, ang, d], i) => {
        const id = `llave${i}`; a.g(id, "aro", [0, -0.15, 0], [0, 0, -Math.PI / 2 + ang]);
        a.p(G.extruido(cabeza, 0.03, 0.012, [circulo(0.05, 20, -0.24, 0)]), M.metal(col, 0.24), { g: id, pos: [0.15, 0, i * 0.04] });
        a.p(G.extruido(llave(d), 0.025, 0.006), M.metal(col, 0.22), { g: id, pos: [0.15, 0, i * 0.04] });
      });
      a.g("casa", "aro", [0, -0.15, 0], [0, 0, 0.1]);
      const casa = [[-0.3, -0.62], [0.3, -0.62], [0.3, -0.25], [0, 0], [-0.3, -0.25]].reverse();
      const mat = m.material === "madera" ? M.mate("#B07A45", 0.6) : { color: m.llavero, rough: 0.12, coat: 0.8, trans: 0.25, ior: 1.45 };
      a.p(G.extruido(casa, 0.06, 0.02, [circulo(0.04, 20, 0, -0.12)]), mat, { g: "casa", pos: [0, -0.02, 0.06] });
      a.p(G.caja(0.12, 0.12, 0.02, 0.01), M.mate("#FFFFFF", 0.4), { g: "casa", pos: [0, -0.44, 0.1] }); // ventana
      return { ...a, alto: 2.0, ancho: 1.6 };
    },
    anim(m, t, dur, visual) {
      // Se balancea una vez y se asienta (amortiguado).
      const am = Math.exp(-2.6 * t) * Math.cos(t * 4.5);
      return { aro: { pos: [0, 0.9, 0], rot: [0, visual === "producto-cierre" ? 0.3 : 0, 0.22 * am] }, casa: { rot: [0, 0, 0.1 - 0.3 * am] } };
    },
  },

  // ── Frasco ámbar de droguería con tapa, etiqueta en blanco y cápsulas ──
  frasco: {
    params: (r) => ({
      radio: rango(r, 0.36, 0.44), alto: rango(r, 1.0, 1.25), vidrio: uno(r, ["#9A5414", "#7E4A1C", "#A86A2A"]), tapa: uno(r, ["#F4F3EF", "#1B1B1F", "#2F6FAE"]),
      etiqueta: uno(r, ["#F7F5F0", "#EEF2F6"]), banda: uno(r, ["acento", "gris"]), capsulas: Math.floor(rango(r, 2, 4)), capsula: uno(r, ["#E9E3D6", "#C8463D", "#3B6FB6"]),
    }),
    build(m, semilla, extra = {}) {
      const a = armar(); const R = m.radio, A = m.alto;
      const pts = [V2(0.0001, 0), V2(R - 0.04, 0), V2(R, 0.04), V2(R, A * 0.72)];
      for (let i = 1; i <= 8; i++) { const t = (i / 8) * Math.PI / 2; pts.push(V2(R * 0.55 + (R * 0.45) * Math.cos(t), A * 0.72 + A * 0.12 * Math.sin(t))); }
      pts.push(V2(R * 0.55, A * 0.9), V2(R * 0.55 - 0.03, A * 0.9), V2(R * 0.55 - 0.03, A * 0.74), V2(R - 0.035, A * 0.7), V2(R - 0.035, 0.05), V2(0.0001, 0.05));
      a.p(G.torno(pts, 96), M.vidrio(m.vidrio, { espesor: 0.05 }));
      a.p(G.torno([V2(R + 0.004, A * 0.15), V2(R + 0.004, A * 0.6)], 96), M.mate(m.etiqueta, 0.5), {});
      a.p(G.torno([V2(R + 0.006, A * 0.42), V2(R + 0.006, A * 0.5)], 96), m.banda === "acento" ? { color: extra.acento ?? "#5B9BFF", rough: 0.4 } : M.mate("#8A9099", 0.5));
      a.g("tapa", null, [0, A * 0.9, 0]);
      a.p(G.torno(perfilCilindro(R * 0.62, R * 0.6, A * 0.16, 0.02), 64), M.plastico(m.tapa, 0.4, 0.3), { g: "tapa" });
      for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2; a.p(G.caja(0.014, A * 0.13, 0.02, 0.005), M.plastico(m.tapa, 0.45, 0.2), { g: "tapa", pos: [Math.cos(an) * R * 0.62, A * 0.08, Math.sin(an) * R * 0.62], rot: [0, -an, 0] }); }
      for (let i = 0; i < m.capsulas; i++) a.p(G.torno(perfilCapsula(0.06, 0.3), 24), { color: i % 2 ? "#F4F1EA" : m.capsula, rough: 0.2, coat: 0.8 }, { pos: [R + 0.25 + i * 0.13, 0.06, 0.25 - i * 0.12], rot: [Math.PI / 2, 0, 0.6 + i * 0.5] });
      return { ...a, alto: A + 0.25, ancho: R * 2 + 0.9 };
    },
    anim(m, t, dur, visual) {
      if (visual !== "producto-cierre") return { tapa: { pos: [0, m.alto * 0.9, 0], rot: [0, 0.6 * ease(t / dur), 0] } };
      // La tapa se desenrosca una vez y sube.
      const k = ease((t - 0.2) / 1.4);
      return { tapa: { pos: [0, m.alto * 0.9 + 0.18 * k, 0], rot: [0, k * 2.4, 0] } };
    },
  },

  // ── Mancuerna hexagonal de caucho con mango cromado ──
  mancuerna: {
    params: (r) => ({
      largo: rango(r, 1.4, 1.65), radio: rango(r, 0.28, 0.34), caucho: uno(r, ["#151517", "#2A2C31", "#3A1E1E"]), anillo: uno(r, ["#C9CDD4", "#D9B86A"]), cara: rango(r, 0, 0.5),
    }),
    build(m) {
      const a = armar(); const L = m.largo, R = m.radio;
      a.g("pesa", null, [0, R, 0], [0, 0, 0]);
      for (const s of [-1, 1]) {
        a.p(G.torno(perfilCilindro(R, R, 0.34, 0.03), 6), M.mate(m.caucho, 0.62), { g: "pesa", pos: [s * (L / 2 - 0.17) + 0.17, 0, 0], rot: [0, 0, Math.PI / 2] });
        a.p(G.torno(perfilCilindro(R * 0.55, R * 0.55, 0.05, 0.012), 48), M.metal(m.anillo, 0.18), { g: "pesa", pos: [s * (L / 2 - 0.365) + 0.025, 0, 0], rot: [0, 0, Math.PI / 2] });
      }
      a.p(G.torno(perfilCilindro(0.07, 0.07, L - 0.66, 0.01), 48), M.metal("#D5D8DD", 0.3, { ruido: 0.25 }), { g: "pesa", pos: [(L - 0.66) / 2, 0, 0], rot: [0, 0, Math.PI / 2] });
      return { ...a, alto: R * 2 + 0.5, ancho: L * 1.1 };
    },
    anim(m, t, dur, visual) {
      if (visual === "producto-cierre") return { pesa: { pos: [0, m.radio, 0], rot: [m.cara + 0.3 * ease(t / dur), 0, 0] } };
      // Se levanta una vez y se asienta (un solo arco, sin repetir).
      const k = clamp((t - 0.2) / 1.6); const arco = Math.sin(Math.PI * ease(k));
      return { pesa: { pos: [0, m.radio + arco * 0.45, 0], rot: [m.cara + arco * 0.25, 0, arco * 0.12] } };
    },
  },

  // ════ Lote A de diciembre (2026-12-10): ropa, uñas, flores, juguetes, óptica, tienda, técnico, fiesta, spa y joyería ════
  // ── Blusa en gancho sobre un perchero de pie ──
  prenda: {
    params: (r) => ({
      color: uno(r, ["#2A2A31", "#1F2026", "#33313A"]), gancho: uno(r, ["madera", "metal"]), boton: uno(r, ["#D9B86A", "#F4F3EF", "#111114"]),
      ancho: rango(r, 0.95, 1.1), largo: rango(r, 1.05, 1.2), poste: uno(r, ["#1B1B1F", "#C9CDD4"]),
    }),
    build(m) {
      const a = armar(); const W = m.ancho, L = m.largo, H = 1.55;
      a.p(G.torno(perfilCilindro(0.32, 0.3, 0.05, 0.02), 64), M.metal(m.poste, 0.35));
      a.p(G.torno(perfilCilindro(0.025, 0.025, H, 0.01), 24), M.metal(m.poste, 0.3), { pos: [0, 0.05, 0] });
      a.g("cuelga", null, [0, H - 0.05, 0]);
      a.p(G.tubo([[0, 0.12, 0], [0, 0.2, 0], [0.07, 0.24, 0], [0.12, 0.18, 0]], 0.012, 40), M.metal("#C9CDD4", 0.25), { g: "cuelga", pos: [-0.06, -0.1, 0] });
      const gm = m.gancho === "madera" ? M.mate("#9A6B43", 0.5) : M.metal("#C9CDD4", 0.25);
      a.p(G.tubo([[-W * 0.52, -0.28, 0], [-W * 0.25, -0.16, 0], [0, -0.06, 0], [W * 0.25, -0.16, 0], [W * 0.52, -0.28, 0]], 0.025, 60), gm, { g: "cuelga" });
      const s = [[-W * 0.18, -0.12], [-W * 0.5, -0.26], [-W * 0.62, -0.55], [-W * 0.46, -0.62], [-W * 0.38, -0.46], [-W * 0.4, -0.12 - L], [W * 0.4, -0.12 - L], [W * 0.38, -0.46], [W * 0.46, -0.62], [W * 0.62, -0.55], [W * 0.5, -0.26], [W * 0.18, -0.12], [0, -0.26]];
      const tela = m.color === "#F1ECE3" ? M.mate(m.color, 0.85) : M.mate(m.color, 0.8);
      a.p(G.extruido(s, 0.08, 0.04), tela, { g: "cuelga" });
      for (let i = 0; i < 4; i++) a.p(G.torno(perfilCilindro(0.028, 0.028, 0.02, 0.006), 20), M.plastico(m.boton, 0.3, 0.6), { g: "cuelga", pos: [0, -0.38 - i * L * 0.2, 0.08], rot: [Math.PI / 2, 0, 0] });
      a.p(G.tubo([[-W * 0.18, -0.12, 0.07], [-W * 0.08, -0.22, 0.09], [0, -0.28, 0.09], [W * 0.08, -0.22, 0.09], [W * 0.18, -0.12, 0.07]], 0.022, 40), tela, { g: "cuelga" });
      return { ...a, alto: H + 0.1, ancho: W * 1.4 };
    },
    anim(m, t, dur, visual) {
      const H = 1.55; const k = visual === "producto-cierre" ? 0.4 : 1;
      const sw = Math.exp(-2.2 * t) * Math.sin(t * 4.2) * 0.12 * k;
      return { cuelga: { pos: [0, H - 0.05, 0], rot: [0, 0.35 * ease(t / dur) * (visual === "producto-cierre" ? 1 : 0.4), sw] } };
    },
  },

  // ── Frasco de esmalte de uñas con tapa alta y pincel ──
  esmalte: {
    params: (r) => ({
      color: uno(r, ["#C1121F", "#E85D9A", "#7A1E3A", "#D9A441", "#5B2A86"]), tapa: uno(r, ["#111114", "#D9B86A", "#F4F3EF"]),
      ancho: rango(r, 0.5, 0.6), alto: rango(r, 0.55, 0.68), segundo: r() > 0.4, color2: uno(r, ["#F2C6D2", "#1B1B1F", "#E9E3D6"]),
    }),
    build(m) {
      const a = armar(); const W = m.ancho, A = m.alto;
      a.p(G.caja(W, A, W * 0.8, 0.09), M.vidrio("#F6F2F2", { espesor: 0.04 }), { pos: [0, A / 2, 0] });
      a.p(G.caja(W * 0.86, A * 0.82, W * 0.66, 0.07), { color: m.color, rough: 0.15, coat: 0.9 }, { pos: [0, A * 0.45, 0] });
      a.p(G.torno(perfilCilindro(W * 0.22, W * 0.22, 0.08, 0.01), 40), M.vidrio("#F6F2F2"), { pos: [0, A, 0] });
      a.g("tapa", null, [0, A + 0.06, 0]);
      a.p(G.torno(perfilCilindro(W * 0.2, W * 0.18, A * 1.05, 0.03), 48), M.plastico(m.tapa, 0.25, 0.8), { g: "tapa" });
      a.p(G.torno(perfilCilindro(0.012, 0.012, A * 0.7, 0.004), 12), M.metal("#C9CDD4", 0.3), { g: "tapa", pos: [0, -A * 0.7, 0] });
      a.p(G.torno(perfilCapsula(0.035, 0.16), 16), { color: m.color, rough: 0.2, coat: 0.8 }, { g: "tapa", pos: [0, -A * 0.78, 0] });
      if (m.segundo) {
        a.p(G.caja(W * 0.7, A * 0.7, W * 0.56, 0.07), M.vidrio("#F6F2F2", { espesor: 0.03 }), { pos: [W * 1.05, A * 0.35, -W * 0.5], rot: [0, -0.4, 0] });
        a.p(G.caja(W * 0.6, A * 0.56, W * 0.46, 0.05), { color: m.color2, rough: 0.2, coat: 0.9 }, { pos: [W * 1.05, A * 0.31, -W * 0.5], rot: [0, -0.4, 0] });
        a.p(G.torno(perfilCilindro(W * 0.15, W * 0.13, A * 0.7, 0.02), 40), M.plastico(m.tapa, 0.25, 0.8), { pos: [W * 1.05, A * 0.72, -W * 0.5] });
      }
      return { ...a, alto: A * 2.2, ancho: W * (m.segundo ? 2.4 : 1.5) };
    },
    anim(m, t, dur, visual) {
      const base = m.alto + 0.06;
      if (visual === "producto-cierre") { const k = ease((t - 0.2) / 1.2); return { tapa: { pos: [0, base + 0.5 * k, 0], rot: [0, k * 2.2, 0.25 * k] } }; }
      const k = ease((t - 0.3) / 1.6); return { tapa: { pos: [0, base + 0.04 * k, 0], rot: [0, k * 1.2, 0] } };
    },
  },

  // ── Florero con rosas ──
  ramo: {
    params: (r) => ({
      rosa: uno(r, ["#C1121F", "#E85D9A", "#F4EFE6", "#E9A23B"]), florero: uno(r, ["#E9E6E0", "#1B1B1F", "#2F5D62", "#B9C7D6"]), n: Math.floor(rango(r, 5, 8)), alto: rango(r, 0.7, 0.85),
    }),
    build(m) {
      const a = armar(); const A = m.alto;
      const pts = [V2(0.0001, 0), V2(0.26, 0), V2(0.32, A * 0.3), V2(0.28, A * 0.7), V2(0.17, A * 0.92), V2(0.2, A), V2(0.17, A), V2(0.0001, A * 0.95)];
      a.p(G.torno(pts, 72), m.florero === "#B9C7D6" ? M.vidrio(m.florero) : M.ceramica(m.florero));
      a.g("flores", null, [0, A, 0]);
      const r = rng(Math.round(A * 1e5) + m.n);
      for (let i = 0; i < m.n; i++) {
        const an = (i / m.n) * Math.PI * 2 + rango(r, -0.3, 0.3); const ab = i === 0 ? 0 : rango(r, 0.18, 0.42); const L = rango(r, 0.75, 1.0);
        const x = Math.sin(ab) * Math.cos(an) * L, z = Math.sin(ab) * Math.sin(an) * L, y = Math.cos(ab) * L;
        a.p(G.tubo([[0, -0.1, 0], [x * 0.4, y * 0.45, z * 0.4], [x, y, z]], 0.014, 30), M.mate("#2E5A2C", 0.6), { g: "flores" });
        const cab = [V2(0.0001, -0.05), V2(0.07, -0.04), V2(0.12, 0.03), V2(0.13, 0.1), V2(0.1, 0.12), V2(0.0001, 0.08)];
        a.p(G.torno(cab, 24), { color: m.rosa, rough: 0.55, coat: 0.2, ruido: 0.12 }, { g: "flores", pos: [x, y, z], rot: [ab * Math.sin(an), 0, -ab * Math.cos(an)] });
        a.p(G.torno(perfilAnillo(0.05, 0.02, 12), 24), { color: m.rosa, rough: 0.5, ruido: 0.1 }, { g: "flores", pos: [x, y + 0.09, z], rot: [ab * Math.sin(an), 0, -ab * Math.cos(an)], esc: [1, 0.7, 1] });
        const hoja = [[0, 0], [0.08, 0.05], [0.16, 0], [0.08, -0.04]];
        a.p(G.extruido(hoja, 0.01, 0.004), M.mate("#3E7A3A", 0.55), { g: "flores", pos: [x * 0.6, y * 0.6, z * 0.6], rot: [0, an, 0.5] });
      }
      return { ...a, alto: A + 1.15, ancho: 1.3 };
    },
    anim(m, t, dur, visual) {
      const sw = Math.exp(-2.5 * t) * Math.sin(t * 5) * 0.06;
      return { flores: { pos: [0, m.alto, 0], rot: [sw, (visual === "producto-cierre" ? 0.5 : 0.2) * ease(t / dur), sw * 0.6] } };
    },
  },

  // ── Carro de juguete ──
  carrito: {
    params: (r) => ({
      color: uno(r, ["#C1121F", "#2F6FAE", "#F2C230", "#1B1B1F"]), franja: uno(r, ["#F4F3EF", "#111114", "acento"]), largo: rango(r, 1.4, 1.6),
    }),
    build(m, semilla, extra = {}) {
      const a = armar(); const L = m.largo, W = L * 0.5, rr = L * 0.15;
      a.g("auto");
      a.p(G.caja(L, L * 0.2, W, 0.08), M.plastico(m.color, 0.25, 0.9), { g: "auto", pos: [0, rr + L * 0.08, 0] });
      a.p(G.caja(L * 0.52, L * 0.18, W * 0.86, 0.07), M.plastico(m.color, 0.25, 0.9), { g: "auto", pos: [-L * 0.05, rr + L * 0.27, 0] });
      for (const s of [-1, 1]) a.p(G.caja(L * 0.44, L * 0.12, 0.01, 0.02), M.vidrio("#1E2A38", { trans: 0.3 }), { g: "auto", pos: [-L * 0.05, rr + L * 0.28, s * W * 0.43] });
      a.p(G.caja(0.01, L * 0.12, W * 0.74, 0.02), M.vidrio("#1E2A38", { trans: 0.3 }), { g: "auto", pos: [L * 0.21, rr + L * 0.28, 0], rot: [0, 0, -0.35] });
      const fr = m.franja === "acento" ? (extra.acento ?? "#5B9BFF") : m.franja;
      a.p(G.caja(L * 1.005, L * 0.035, W * 0.2, 0.01), M.plastico(fr, 0.4, 0.5), { g: "auto", pos: [0, rr + L * 0.185, 0] });
      for (const s of [-1, 1]) a.p(G.caja(0.03, 0.05, 0.1, 0.01), M.emisivo("#FFF3C4", 1.5), { g: "auto", pos: [L * 0.5, rr + L * 0.1, s * W * 0.32] });
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const id = `rueda${x}${z}`; a.g(id, "auto", [x * L * 0.32, rr, z * W * 0.5]);
        a.p(G.torno(perfilAnillo(rr * 0.68, rr * 0.32, 14), 32), M.mate("#141416", 0.7), { g: id, rot: [Math.PI / 2, 0, 0] });
        a.p(G.torno(perfilCilindro(rr * 0.42, rr * 0.42, 0.06, 0.01), 24), M.metal("#C9CDD4", 0.25), { g: id, pos: [0, 0, z * 0.02], rot: [Math.PI / 2, 0, 0] });
      }
      return { ...a, alto: rr + L * 0.4, ancho: L * 1.1 };
    },
    anim(m, t, dur, visual) {
      const L = m.largo, rr = L * 0.15;
      const k = visual === "producto-cierre" ? 1 : expo(t / 1.3); const x = -(1 - k) * 2.2;
      const giro = -x / rr; const out = { auto: { pos: [x, 0, 0], rot: [0, visual === "producto-cierre" ? 0.4 * ease(t / dur) : 0, 0] } };
      for (const [a1, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) out[`rueda${a1}${z}`] = { pos: [a1 * L * 0.32, rr, z * L * 0.25], rot: [0, 0, giro] };
      return out;
    },
  },

  // ── Gafas formuladas ──
  gafas: {
    params: (r) => ({
      marco: uno(r, ["#141417", "#6B3F20", "#C9A35A", "#2B3A55"]), forma: uno(r, ["redonda", "cuadrada"]), lente: uno(r, ["#DDE8F2", "#E8E0D2"]),
    }),
    build(m) {
      const a = armar(); const R = 0.3, y = 0.42;
      a.g("gafas");
      const mm = m.marco === "#C9A35A" ? M.metal(m.marco, 0.25) : M.plastico(m.marco, 0.3, 0.7);
      for (const s of [-1, 1]) {
        if (m.forma === "redonda") a.p(G.torno(perfilAnillo(R, 0.035, 12), 64), mm, { g: "gafas", pos: [s * 0.37, y, 0], rot: [Math.PI / 2, 0, 0] });
        else { const e = R * 0.95, i = R * 0.82; a.p(G.extruido([[-e, -e * 0.8], [e, -e * 0.8], [e, e * 0.8], [-e, e * 0.8]], 0.05, 0.02, [[[-i, -i * 0.78], [-i, i * 0.78], [i, i * 0.78], [i, -i * 0.78]]]), mm, { g: "gafas", pos: [s * 0.37, y, 0] }); }
        a.p(G.torno(perfilCilindro(R * 0.92, R * 0.92, 0.012, 0.004), 64), M.vidrio(m.lente, { trans: 0.95 }), { g: "gafas", pos: [s * 0.37, y, 0], rot: [Math.PI / 2, 0, 0] });
        a.p(G.tubo([[s * 0.66, y + 0.12, 0], [s * 0.7, y + 0.12, -0.3], [s * 0.7, y + 0.08, -0.75], [s * 0.69, y - 0.12, -0.95]], 0.022, 40), mm, { g: "gafas" });
      }
      a.p(G.tubo([[-0.1, y + 0.08, 0], [0, y + 0.14, 0], [0.1, y + 0.08, 0]], 0.025, 30), mm, { g: "gafas" });
      return { ...a, alto: y + 0.45, ancho: 1.6 };
    },
    anim(m, t, dur, visual) {
      if (visual === "producto-cierre") return { gafas: { pos: [0, 0, 0], rot: [0, -0.5 + 0.7 * ease(t / dur), 0] } };
      const k = ease(t / Math.min(dur, 2.4)); return { gafas: { pos: [0, 0.25 * (1 - k), 0], rot: [0.25 * (1 - k), -0.9 + 0.9 * k, 0] } };
    },
  },

  // ── Canasta de mercado con panela, harina y velitas ──
  canasta: {
    params: (r) => ({
      tejido: uno(r, ["#B88A55", "#8E6A3E", "#C9A46E"]), asa: uno(r, ["#6E4529", "#1B1B1F"]), harina: uno(r, ["#F4F1EA", "#E9E3D6"]), velas: Math.floor(rango(r, 3, 6)),
    }),
    build(m) {
      const a = armar(); const R = 0.62, A = 0.5;
      a.p(G.torno([V2(0.0001, 0), V2(R * 0.85, 0), V2(R, A), V2(R - 0.04, A), V2(R * 0.81, 0.04), V2(0.0001, 0.04)], 72), M.mate(m.tejido, 0.85));
      for (let i = 0; i < 5; i++) a.p(G.torno(perfilAnillo(R * (0.86 + i * 0.035), 0.018, 8), 72), M.mate(m.tejido, 0.9), { pos: [0, 0.08 + i * 0.1, 0] });
      a.p(G.tubo(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI; return [Math.cos(t) * R * 0.95, A + Math.sin(t) * 0.7, 0]; }), 0.035, 60), M.mate(m.asa, 0.6));
      a.g("panela", null, [-0.2, 0.25, 0.1]); a.p(G.caja(0.34, 0.2, 0.28, 0.04), M.mate("#8A5A2B", 0.75), { g: "panela" });
      a.g("harina", null, [0.18, 0.3, -0.12]); a.p(G.caja(0.32, 0.6, 0.22, 0.07), M.mate(m.harina, 0.8), { g: "harina" }); a.p(G.caja(0.325, 0.14, 0.225, 0.02), { color: "#C1121F", rough: 0.6 }, { g: "harina", pos: [0, 0.05, 0] });
      for (let i = 0; i < m.velas; i++) { const id = `vela${i}`; a.g(id, null, [-0.05 + i * 0.07, 0.35, 0.22], [0.2, 0, -0.3 + i * 0.12]); a.p(G.torno(perfilCilindro(0.025, 0.025, 0.55, 0.005), 16), M.mate("#F7F4EC", 0.6), { g: id }); }
      return { ...a, alto: A + 0.8, ancho: R * 2.3, _items: ["panela", "harina", ...Array.from({ length: m.velas }, (_, i) => `vela${i}`)] };
    },
    anim(m, t, dur, visual, b) {
      const out = {}; if (!b?._items) return out;
      b._items.forEach((id, i) => { const g = b.grupos.find((x) => x.id === id); const k = visual === "producto-cierre" ? 1 : expo((t - 0.1 - i * 0.12) / 0.55); out[id] = { pos: [g.pos[0], g.pos[1] + (1 - k) * 1.1, g.pos[2]], rot: g.rot }; });
      return out;
    },
  },

  // ── Caja de herramientas que se abre ──
  "caja-herramientas": {
    params: (r) => ({ color: uno(r, ["#C1121F", "#1F4E8C", "#E2B007", "#2F2F33"]), mango: uno(r, ["#111114", "#C9CDD4"]), largo: rango(r, 1.3, 1.5) }),
    build(m) {
      const a = armar(); const L = m.largo, W = L * 0.45, H = L * 0.35;
      const cm = M.plastico(m.color, 0.35, 0.5);
      a.p(G.caja(L, H, W, 0.05), cm, { pos: [0, H / 2, 0] });
      for (const s of [-1, 1]) a.p(G.caja(0.08, 0.07, 0.04, 0.01), M.metal("#C9CDD4", 0.3), { pos: [s * L * 0.3, H - 0.03, W / 2 + 0.02] });
      a.g("tapa", null, [0, H, -W / 2]);
      a.p(G.caja(L * 1.01, H * 0.28, W * 1.01, 0.05), cm, { g: "tapa", pos: [0, H * 0.14, W / 2] });
      a.p(G.tubo([[-L * 0.25, H * 0.28, W / 2], [-L * 0.22, H * 0.55, W / 2], [L * 0.22, H * 0.55, W / 2], [L * 0.25, H * 0.28, W / 2]], 0.035, 40), M.plastico(m.mango, 0.4, 0.4), { g: "tapa" });
      a.p(G.caja(L * 0.6, 0.04, 0.1, 0.02), M.metal("#C9CDD4", 0.25), { pos: [-L * 0.1, H - 0.08, 0.05], rot: [0, 0.2, 0] });
      a.p(G.torno(perfilCilindro(0.05, 0.05, 0.3, 0.02), 20), { color: "#E2B007", rough: 0.4 }, { pos: [L * 0.25, H - 0.05, -0.05], rot: [0, 0, Math.PI / 2] });
      return { ...a, alto: H * 1.9, ancho: L * 1.1 };
    },
    anim(m, t, dur, visual) {
      const L = m.largo, W = L * 0.45, H = L * 0.35; const k = ease((t - (visual === "producto-cierre" ? 0.2 : 0.5)) / 0.9);
      return { tapa: { pos: [0, H, -W / 2], rot: [-1.6 * k, 0, 0] } };
    },
  },

  // ── Globos de fiesta con su peso ──
  globo: {
    params: (r) => ({ c1: uno(r, ["#C1121F", "#D9B86A", "#E85D9A"]), c2: uno(r, ["#F4F3EF", "#2F6FAE", "#111114"]), c3: uno(r, ["#D9B86A", "#7A1E3A", "#5B2A86"]), alto: rango(r, 1.6, 1.9) }),
    build(m) {
      const a = armar(); const A = m.alto;
      a.p(G.caja(0.22, 0.16, 0.22, 0.04), M.metal("#D9B86A", 0.25), { pos: [0, 0.08, 0] });
      const gota = Array.from({ length: 22 }, (_, i) => { const t = (i / 21) * Math.PI; const rr = Math.sin(t) * (0.28 + 0.05 * Math.cos(t)); return V2(Math.max(0.0001, rr), -Math.cos(t) * 0.36); });
      [[m.c1, -0.32, A, 0.1], [m.c2, 0.3, A - 0.18, -0.1], [m.c3, 0.02, A + 0.25, -0.2]].forEach(([c, x, y, z], i) => {
        const id = `g${i}`; a.g(id, null, [x, y, z]);
        a.p(G.torno(gota, 48), { color: c, rough: 0.12, coat: 1 }, { g: id });
        a.p(G.torno(perfilCilindro(0.03, 0.018, 0.05, 0.005), 12), { color: c, rough: 0.3 }, { g: id, pos: [0, -0.41, 0] });
        a.p(G.tubo([[x, y - 0.41, z], [x * 0.6, (y - 0.4) * 0.55, z * 0.5], [0, 0.16, 0]], 0.006, 40), M.mate("#E9E6E0", 0.6));
      });
      return { ...a, alto: A + 0.65, ancho: 1.4 };
    },
    anim(m, t, dur, visual) {
      const A = m.alto; const out = {}; const base = [[-0.32, A, 0.1], [0.3, A - 0.18, -0.1], [0.02, A + 0.25, -0.2]];
      base.forEach(([x, y, z], i) => { const k = visual === "producto-cierre" ? 1 : expo((t - i * 0.12) / 0.9); const sw = Math.exp(-1.8 * t) * Math.sin(t * 3 + i) * 0.08; out[`g${i}`] = { pos: [x, y - (1 - k) * 0.5, z], rot: [sw, 0, sw] }; });
      return out;
    },
  },

  // ── Vela aromática en frasco de vidrio ──
  vela: {
    params: (r) => ({ vidrio: uno(r, ["#D8CBB8", "#9A5414", "#E9E6E0", "#2F4F4F"]), cera: uno(r, ["#F4EFE6", "#EAD9C6", "#F2D7DE"]), tapa: uno(r, ["#D9B86A", "#C9CDD4", "#6E4529"]), radio: rango(r, 0.38, 0.45) }),
    build(m) {
      const a = armar(); const R = m.radio, A = R * 1.9;
      a.p(G.torno(perfilCilindro(R, R, A, 0.04), 72), M.vidrio(m.vidrio, { espesor: 0.04 }));
      a.p(G.torno(perfilCilindro(R * 0.9, R * 0.9, A * 0.72, 0.02), 72), M.mate(m.cera, 0.6), { pos: [0, 0.03, 0] });
      a.p(G.torno(perfilCilindro(0.012, 0.012, 0.09, 0.004), 10), M.mate("#1B1B1F", 0.8), { pos: [0, A * 0.74, 0] });
      a.g("llama", null, [0, A * 0.74 + 0.09, 0]);
      a.p(G.torno(Array.from({ length: 14 }, (_, i) => { const t = (i / 13) * Math.PI; return V2(Math.max(0.0001, Math.sin(t) * 0.045 * (1 - i / 16)), -Math.cos(t) * 0.09 + 0.09); }), 24), M.emisivo("#FFB547", 4), { g: "llama" });
      a.p(G.torno(perfilCilindro(R * 1.03, R * 1.03, 0.08, 0.02), 72), M.metal(m.tapa, 0.3), { pos: [R * 1.6, 0, 0.3], rot: [0, 0, 0] });
      for (let i = 0; i < 3; i++) a.p(G.torno(perfilCilindro(0.015, 0.015, 0.9, 0.005), 8), M.mate("#6E4529", 0.8), { pos: [-R * 1.3 + i * 0.05, 0.02, 0.35 - i * 0.04], rot: [0, i * 0.3, Math.PI / 2 - 0.12] });
      return { ...a, alto: A + 0.35, ancho: R * 4 };
    },
    anim(m, t, dur) {
      const A = m.radio * 1.9; const k = expo((t - 0.2) / 0.8); const parpadeo = 1 + Math.exp(-1.5 * t) * Math.sin(t * 9) * 0.08;
      return { llama: { pos: [0, A * 0.74 + 0.09, 0], esc: [k * parpadeo, k * parpadeo, k * parpadeo] } };
    },
  },

  // ── Anillo con piedra en su estuche ──
  anillo: {
    params: (r) => ({ metal: uno(r, ["#D9B86A", "#D5D8DD", "#E0B4A0"]), piedra: uno(r, ["#F4F8FF", "#9BD3FF", "#FF9AB2"]), estuche: uno(r, ["#6B1E2E", "#141417", "#1F3A5F"]) }),
    build(m) {
      const a = armar(); const W = 0.8, H = 0.42;
      const terc = M.mate(m.estuche, 0.9);
      a.p(G.caja(W, H, W, 0.06), terc, { pos: [0, H / 2, 0] });
      a.p(G.caja(W * 0.86, 0.05, W * 0.86, 0.02), M.mate("#E9E3D6", 0.95), { pos: [0, H + 0.005, 0] });
      a.g("tapa", null, [0, H, -W / 2]);
      a.p(G.caja(W, H * 0.6, W, 0.06), terc, { g: "tapa", pos: [0, H * 0.3, W / 2] });
      a.g("anillo", null, [0, H + 0.25, 0.02]);
      a.p(G.torno(perfilAnillo(0.2, 0.035, 14), 72), M.metal(m.metal, 0.15), { g: "anillo", rot: [Math.PI / 2, 0, 0] });
      a.p(G.torno([V2(0.0001, -0.03), V2(0.08, 0.04), V2(0.06, 0.08), V2(0.0001, 0.09)], 8), { color: m.piedra, rough: 0.02, trans: 0.9, ior: 2.4, coat: 1 }, { g: "anillo", pos: [0, 0.24, 0] });
      for (let i = 0; i < 4; i++) { const an = (i / 4) * Math.PI * 2 + 0.4; a.p(G.caja(0.015, 0.08, 0.015, 0.005), M.metal(m.metal, 0.15), { g: "anillo", pos: [Math.cos(an) * 0.065, 0.24, Math.sin(an) * 0.065] }); }
      return { ...a, alto: H + 0.75, ancho: W * 1.5 };
    },
    anim(m, t, dur, visual) {
      const H = 0.42, W = 0.8; const k = ease((t - (visual === "producto-cierre" ? 0.1 : 0.35)) / 0.9);
      return { tapa: { pos: [0, H, -W / 2], rot: [-1.9 * k, 0, 0] }, anillo: { pos: [0, H + 0.25, 0.02], rot: [0, 0.8 * ease(t / dur), 0] } };
    },
  },

  // ── Balde con esponja del lavadero ──
  balde: {
    params: (r) => ({ color: uno(r, ["#1F4E8C", "#C1121F", "#E2B007", "#2F2F33"]), esponja: uno(r, ["#F2C94C", "#7BC67E", "#F28C38"]) }),
    build(m) {
      const a = armar(); const R = 0.55, A = 0.75;
      const pm = M.plastico(m.color, 0.35, 0.5);
      a.p(G.torno([V2(0.0001, 0), V2(R * 0.78, 0), V2(R, A), V2(R - 0.035, A), V2(R * 0.74, 0.035), V2(0.0001, 0.035)], 72), pm);
      a.p(G.torno(perfilAnillo(R * 1.0, 0.025, 10), 72), pm, { pos: [0, A, 0] });
      a.p(G.torno(perfilCilindro(R * 0.93, R * 0.93, 0.02, 0.005), 72), { color: "#DCEBFA", rough: 0.05, trans: 0.6, ior: 1.33 }, { pos: [0, A * 0.8, 0] });
      a.p(G.tubo(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI; return [Math.cos(t) * R * 0.98, A + Math.sin(t) * 0.5, 0]; }), 0.02, 60), M.metal("#C9CDD4", 0.3));
      a.g("esponja", null, [0.08, A + 0.08, 0.05]);
      a.p(G.caja(0.42, 0.18, 0.28, 0.06), M.mate(m.esponja, 0.95), { g: "esponja" });
      for (let i = 0; i < 5; i++) a.p(G.torno(Array.from({ length: 10 }, (_, j) => { const t = (j / 9) * Math.PI; return V2(Math.max(0.0001, Math.sin(t) * 0.07), -Math.cos(t) * 0.07); }), 16), { color: "#FFFFFF", rough: 0.05, trans: 0.7, ior: 1.33 }, { pos: [-0.25 + i * 0.12, A + 0.04 + (i % 2) * 0.05, -0.15 + (i % 3) * 0.1] });
      return { ...a, alto: A + 0.6, ancho: R * 2.4 };
    },
    anim(m, t, dur, visual) {
      const A = 0.75; const k = visual === "producto-cierre" ? 1 : expo((t - 0.15) / 0.7);
      return { esponja: { pos: [0.08, A + 0.08 + (1 - k) * 1.0, 0.05], rot: [0, 0.6 * (1 - k), 0.3 * (1 - k)] } };
    },
  },

  // ── Carrete de hilo con aguja y cinta de medir ──
  carrete: {
    params: (r) => ({ hilo: uno(r, ["#C1121F", "#1F4E8C", "#7A1E3A", "#2F6F4E"]), madera: uno(r, ["#C9A46E", "#B88A55"]), cinta: uno(r, ["#E2B007", "#F4F3EF"]) }),
    build(m) {
      const a = armar(); const H = 0.8;
      a.g("carrete", null, [0, 0, 0]);
      for (const y of [0, H - 0.08]) a.p(G.torno(perfilCilindro(0.42, 0.42, 0.08, 0.02), 64), M.mate(m.madera, 0.6), { g: "carrete", pos: [0, y, 0] });
      a.p(G.torno(perfilCilindro(0.33, 0.33, H - 0.16, 0.01), 64), M.mate(m.hilo, 0.8), { g: "carrete", pos: [0, 0.08, 0] });
      for (let i = 0; i < 9; i++) a.p(G.torno(perfilAnillo(0.333, 0.008, 6), 64), M.mate(m.hilo, 0.7), { g: "carrete", pos: [0, 0.12 + i * 0.065, 0] });
      a.g("aguja", null, [0.55, 0.5, 0.2], [0, 0, -0.5]);
      a.p(G.torno(perfilCilindro(0.012, 0.004, 0.9, 0.003), 12), M.metal("#D5D8DD", 0.12), { g: "aguja", pos: [0, -0.45, 0] });
      a.p(G.tubo([[0.33, 0.45, 0.05], [0.5, 0.6, 0.2], [0.55, 0.9, 0.2]], 0.006, 30), M.mate(m.hilo, 0.7));
      a.p(G.torno(perfilAnillo(0.3, 0.035, 8), 64), M.mate(m.cinta, 0.7), { pos: [-0.55, 0.04, 0.25], rot: [0, 0, 0] });
      return { ...a, alto: H + 0.5, ancho: 1.8 };
    },
    anim(m, t, dur, visual) {
      const k = visual === "producto-cierre" ? 1 : expo((t - 0.1) / 0.8);
      return { carrete: { pos: [0, 0, 0], rot: [0, 2.4 * (1 - k) + 0.3 * ease(t / dur), 0] }, aguja: { pos: [0.55, 0.5 + (1 - k) * 0.8, 0.2], rot: [0, 0, -0.5] } };
    },
  },

  // ── Cámara de fotos con lente ──
  camara: {
    params: (r) => ({ cuerpo: uno(r, ["#141417", "#2F2F33"]), detalle: uno(r, ["#C9CDD4", "#D9B86A"]), ancho: rango(r, 1.1, 1.25) }),
    build(m) {
      const a = armar(); const W = m.ancho, H = W * 0.62, D = W * 0.35;
      const cm = M.mate(m.cuerpo, 0.55);
      a.p(G.caja(W, H, D, 0.08), cm, { pos: [0, H / 2, 0] });
      a.p(G.caja(W * 0.32, H * 0.25, D * 0.8, 0.05), cm, { pos: [-W * 0.05, H + H * 0.1, 0] });
      a.p(G.caja(W * 0.22, H * 0.85, D * 0.4, 0.06), M.mate("#1B1B1F", 0.9), { pos: [W * 0.38, H / 2, D * 0.55] });
      a.p(G.torno(perfilCilindro(0.07, 0.07, 0.06, 0.01), 24), M.metal(m.detalle, 0.3), { pos: [W * 0.3, H + 0.02, 0] });
      a.g("lente", null, [-W * 0.05, H * 0.48, D / 2]);
      a.p(G.torno(perfilCilindro(H * 0.36, H * 0.33, D * 1.1, 0.02), 64), M.mate("#1B1B1F", 0.5), { g: "lente", rot: [Math.PI / 2, 0, 0] });
      a.p(G.torno(perfilAnillo(H * 0.36, 0.015, 8), 64), M.metal(m.detalle, 0.25), { g: "lente", pos: [0, 0, D * 0.6], rot: [Math.PI / 2, 0, 0] });
      a.p(G.torno(perfilCilindro(H * 0.27, H * 0.27, 0.02, 0.005), 64), { color: "#1E2A44", rough: 0.02, coat: 1 }, { g: "lente", pos: [0, 0, D * 1.1], rot: [Math.PI / 2, 0, 0] });
      a.g("flash", null, [W * 0.3, H + 0.1, 0]);
      a.p(G.caja(0.18, 0.08, 0.1, 0.02), { color: "#F4F3EF", rough: 0.15, coat: 1 }, { g: "flash" });
      return { ...a, alto: H * 1.5, ancho: W * 1.2 };
    },
    anim(m, t, dur, visual) {
      const W = m.ancho, H = W * 0.62, D = W * 0.35; const k = visual === "producto-cierre" ? 1 : expo((t - 0.1) / 0.8);
      const f = Math.max(0, 1 - Math.abs(t - 1.2) * 6);
      return { lente: { pos: [-W * 0.05, H * 0.48, D / 2 + (1 - k) * 0.4], rot: [0, 0, 0] }, flash: { pos: [W * 0.3, H + 0.1, 0], esc: [1 + f * 0.3, 1 + f * 0.3, 1 + f * 0.3] } };
    },
  },

  // ── Maleta de viaje con ruedas ──
  maleta: {
    params: (r) => ({ color: uno(r, ["#1F4E8C", "#C1121F", "#2F6F4E", "#E2B007", "#141417"]), alto: rango(r, 1.15, 1.3) }),
    build(m) {
      const a = armar(); const H = m.alto, W = H * 0.68, D = H * 0.36;
      const pm = M.plastico(m.color, 0.3, 0.6);
      a.p(G.caja(W, H, D, 0.1), pm, { pos: [0, H / 2 + 0.08, 0] });
      for (let i = 0; i < 4; i++) a.p(G.caja(0.03, H * 0.86, D * 1.02, 0.01), M.plastico(m.color, 0.2, 0.7), { pos: [-W * 0.3 + i * W * 0.2, H / 2 + 0.08, 0] });
      for (const s of [-1, 1]) for (const z of [-1, 1]) a.p(G.torno(perfilCilindro(0.05, 0.05, 0.05, 0.01), 20), M.mate("#1B1B1F", 0.5), { pos: [s * W * 0.38, 0.05, z * D * 0.35], rot: [0, 0, Math.PI / 2] });
      a.g("asa", null, [0, H + 0.08, 0]);
      for (const s of [-1, 1]) a.p(G.caja(0.03, 0.55, 0.03, 0.01), M.metal("#C9CDD4", 0.25), { g: "asa", pos: [s * W * 0.18, 0.27 - 0.55, 0] });
      a.p(G.caja(W * 0.42, 0.05, 0.06, 0.02), M.mate("#1B1B1F", 0.5), { g: "asa", pos: [0, 0.0, 0] });
      a.p(G.caja(0.28, 0.16, 0.02, 0.01), { color: "#F4F3EF", rough: 0.6 }, { pos: [W * 0.2, H * 0.7, D / 2 + 0.02], rot: [0, 0, 0.15] });
      return { ...a, alto: H + 0.75, ancho: W * 1.5 };
    },
    anim(m, t, dur, visual) {
      const H = m.alto; const k = ease((t - (visual === "producto-cierre" ? 0.1 : 0.4)) / 0.8);
      return { asa: { pos: [0, H + 0.08 + k * 0.5, 0], rot: [0, 0, 0] } };
    },
  },

  // ── Caja de regalo con moño ──
  regalo: {
    params: (r) => ({ papel: uno(r, ["#C1121F", "#2F6F4E", "#1F4E8C", "#7A1E3A"]), cinta: uno(r, ["#D9B86A", "#F4F3EF", "#C9CDD4"]), lado: rango(r, 0.85, 1.0) }),
    build(m) {
      const a = armar(); const L = m.lado, H = L * 0.75;
      const pm = M.mate(m.papel, 0.55); const cm = { color: m.cinta, rough: 0.3, coat: 0.6 };
      a.p(G.caja(L * 0.96, H, L * 0.96, 0.02), pm, { pos: [0, H / 2, 0] });
      a.p(G.caja(L * 0.12, H * 1.002, L * 0.97, 0.005), cm, { pos: [0, H / 2, 0] });
      a.p(G.caja(L * 0.97, H * 1.002, L * 0.12, 0.005), cm, { pos: [0, H / 2, 0] });
      a.g("tapa", null, [0, H, 0]);
      a.p(G.caja(L, H * 0.22, L, 0.02), pm, { g: "tapa", pos: [0, H * 0.11, 0] });
      a.p(G.caja(L * 0.12, H * 0.225, L * 1.005, 0.005), cm, { g: "tapa", pos: [0, H * 0.11, 0] });
      a.p(G.caja(L * 1.005, H * 0.225, L * 0.12, 0.005), cm, { g: "tapa", pos: [0, H * 0.11, 0] });
      for (const s of [-1, 1]) a.p(G.torno(perfilAnillo(0.13, 0.035, 10), 40), cm, { g: "tapa", pos: [s * 0.12, H * 0.22 + 0.1, 0], rot: [Math.PI / 2, s * 0.5, 0] });
      a.p(G.torno(perfilCilindro(0.05, 0.05, 0.07, 0.02), 20), cm, { g: "tapa", pos: [0, H * 0.22, 0] });
      return { ...a, alto: H + 0.65, ancho: L * 1.6 };
    },
    anim(m, t, dur, visual) {
      const H = m.lado * 0.75; if (visual === "producto-cierre") return { tapa: { pos: [0, H, 0], rot: [0, 0.4 * ease(t / dur), 0] } };
      const k = expo((t - 0.1) / 0.8); return { tapa: { pos: [0, H + (1 - k) * 0.9, 0], rot: [0, 1.2 * (1 - k), 0] } };
    },
  },

  // ── Vaso con lápices de colores ──
  lapices: {
    params: (r) => ({ vaso: uno(r, ["#E9E6E0", "#1F4E8C", "#2F2F33"]), n: Math.floor(rango(r, 6, 9)) }),
    build(m) {
      const a = armar(); const R = 0.32, A = 0.7;
      a.p(G.torno([V2(0.0001, 0), V2(R, 0), V2(R * 1.05, A), V2(R * 1.0, A), V2(R * 0.95, 0.03), V2(0.0001, 0.03)], 64), M.ceramica(m.vaso));
      const cols = ["#C1121F", "#E2B007", "#2F6F4E", "#1F4E8C", "#E85D9A", "#F28C38", "#5B2A86", "#111114", "#7BC67E"];
      const items = [];
      for (let i = 0; i < m.n; i++) {
        const id = `l${i}`; items.push(id); const an = (i / m.n) * Math.PI * 2; const rr = 0.17;
        a.g(id, null, [Math.cos(an) * rr, 0.08, Math.sin(an) * rr], [Math.sin(an) * 0.18, 0, -Math.cos(an) * 0.18]);
        a.p(G.torno(perfilCilindro(0.035, 0.035, 1.0, 0.004), 6), M.mate(cols[i % cols.length], 0.5), { g: id });
        a.p(G.torno([V2(0.035, 0), V2(0.0001, 0.12)], 6), M.mate("#E9C99A", 0.7), { g: id, pos: [0, 1.0, 0] });
        a.p(G.torno([V2(0.012, 0), V2(0.0001, 0.04)], 6), M.mate(cols[i % cols.length], 0.5), { g: id, pos: [0, 1.08, 0] });
      }
      return { ...a, alto: 1.45, ancho: 1.0, _items: items };
    },
    anim(m, t, dur, visual, b) {
      const out = {}; if (!b?._items) return out;
      b._items.forEach((id, i) => { const g = b.grupos.find((x) => x.id === id); const k = visual === "producto-cierre" ? 1 : expo((t - 0.1 - i * 0.07) / 0.5); out[id] = { pos: [g.pos[0], g.pos[1] + (1 - k) * 1.2, g.pos[2]], rot: g.rot }; });
      return out;
    },
  },

  // ── Copa de helado con tres bolas ──
  helado: {
    params: (r) => ({ b1: uno(r, ["#F7E7CE", "#F4B6C2", "#7B4B2A"]), b2: uno(r, ["#9BD3A8", "#F7E7CE", "#E85D75"]), b3: uno(r, ["#5B3A21", "#F4B6C2", "#FCE38A"]), copa: uno(r, ["#E9F2FF", "#F4EFE6"]) }),
    build(m) {
      const a = armar();
      a.p(G.torno([V2(0.0001, 0), V2(0.3, 0), V2(0.3, 0.04), V2(0.05, 0.08), V2(0.04, 0.4), V2(0.42, 0.62), V2(0.45, 0.66), V2(0.0001, 0.6)], 72), M.vidrio(m.copa, { espesor: 0.03 }));
      const bola = Array.from({ length: 18 }, (_, i) => { const t = (i / 17) * Math.PI; return V2(Math.max(0.0001, Math.sin(t) * 0.24), -Math.cos(t) * 0.22); });
      [[m.b1, -0.16, 0.8, 0.05], [m.b2, 0.17, 0.8, -0.04], [m.b3, 0.0, 1.05, 0.0]].forEach(([c, x, y, z], i) => { const id = `b${i}`; a.g(id, null, [x, y, z]); a.p(G.torno(bola, 40), { color: c, rough: 0.55, ruido: 0.05 }, { g: id }); });
      a.g("cereza", null, [0.0, 1.32, 0.02]);
      a.p(G.torno(Array.from({ length: 12 }, (_, i) => { const t = (i / 11) * Math.PI; return V2(Math.max(0.0001, Math.sin(t) * 0.07), -Math.cos(t) * 0.07); }), 24), { color: "#C1121F", rough: 0.1, coat: 1 }, { g: "cereza" });
      a.p(G.tubo([[0, 0.06, 0], [0.03, 0.14, 0], [0.08, 0.2, 0]], 0.006, 20), M.mate("#2F6F4E", 0.6), { g: "cereza" });
      a.p(G.caja(0.05, 0.5, 0.02, 0.01), M.mate("#D9A860", 0.7), { pos: [0.28, 1.05, 0], rot: [0, 0, -0.4] });
      return { ...a, alto: 1.55, ancho: 1.1 };
    },
    anim(m, t, dur, visual) {
      const out = {}; const base = [[-0.16, 0.8, 0.05], [0.17, 0.8, -0.04], [0.0, 1.05, 0.0], [0, 1.32, 0.02]];
      ["b0", "b1", "b2", "cereza"].forEach((id, i) => { const k = visual === "producto-cierre" ? 1 : expo((t - 0.1 - i * 0.15) / 0.5); const [x, y, z] = base[i]; out[id] = { pos: [x, y + (1 - k) * 1.3, z], rot: [0, 0, 0] }; });
      return out;
    },
  },

  // ── Tabla de picar con un corte de carne y cuchillo ──
  tabla: {
    params: (r) => ({ madera: uno(r, ["#A9773F", "#8E5E2E", "#C08A50"]), carne: uno(r, ["#A4282E", "#B23A3A"]) }),
    build(m) {
      const a = armar(); const L = 1.4, W = 0.85;
      a.p(G.caja(L, 0.09, W, 0.04), M.mate(m.madera, 0.65), { pos: [0, 0.045, 0] });
      a.p(G.torno(perfilAnillo(0.06, 0.015, 8), 24), M.mate(m.madera, 0.6), { pos: [L / 2 - 0.12, 0.09, 0], rot: [Math.PI / 2, 0, 0] });
      a.g("carne", null, [-0.12, 0.09, 0.02]);
      a.p(G.caja(0.7, 0.16, 0.45, 0.07), { color: m.carne, rough: 0.45, coat: 0.3, ruido: 0.06 }, { g: "carne", pos: [0, 0.08, 0] });
      a.p(G.caja(0.72, 0.05, 0.08, 0.02), M.mate("#F1E4D3", 0.6), { g: "carne", pos: [0, 0.14, -0.2] });
      a.g("cuchillo", null, [0.3, 0.12, 0.3], [0, -0.5, 0]);
      a.p(G.caja(0.6, 0.012, 0.11, 0.005), M.metal("#D5D8DD", 0.12), { g: "cuchillo", pos: [0.3, 0, 0] });
      a.p(G.caja(0.32, 0.05, 0.07, 0.02), M.mate("#1B1B1F", 0.5), { g: "cuchillo", pos: [-0.16, 0, 0] });
      for (let i = 0; i < 2; i++) a.p(G.torno(perfilCilindro(0.05, 0.05, 0.04, 0.01), 16), M.mate("#3E7A3A", 0.7), { pos: [-0.55 + i * 0.1, 0.11, 0.3 - i * 0.05], rot: [Math.PI / 2, 0, 0] });
      return { ...a, alto: 0.7, ancho: L * 1.1 };
    },
    anim(m, t, dur, visual) {
      const k = visual === "producto-cierre" ? 1 : expo((t - 0.15) / 0.7); const k2 = visual === "producto-cierre" ? 1 : expo((t - 0.45) / 0.6);
      return { carne: { pos: [-0.12, 0.09 + (1 - k) * 0.9, 0.02], rot: [0, 0.5 * (1 - k), 0] }, cuchillo: { pos: [0.3 + (1 - k2) * 0.8, 0.12, 0.3], rot: [0, -0.5, 0] } };
    },
  },

  // ── Pila de ropa doblada (mantel y toallas) ──
  "ropa-doblada": {
    params: (r) => ({ c1: uno(r, ["#F4F3EF", "#E9E3D6"]), c2: uno(r, ["#1F4E8C", "#7A1E3A", "#2F6F4E"]), c3: uno(r, ["#E9E6E0", "#D9B86A", "#9BD3FF"]), mantel: uno(r, ["#C1121F", "#F4F3EF"]) }),
    build(m) {
      const a = armar(); const items = [];
      [[m.c1, 0.16], [m.c2, 0.13], [m.c3, 0.14], [m.mantel, 0.12]].reduce((y, [c, h], i) => { const id = `p${i}`; items.push(id); a.g(id, null, [((i % 2) - 0.5) * 0.04, y + h / 2, 0], [0, (i - 1.5) * 0.05, 0]); a.p(G.caja(1.0, h, 0.7, h * 0.45), M.mate(c, 0.95), { g: id }); return y + h; }, 0);
      a.p(G.caja(1.01, 0.03, 0.12, 0.01), M.mate("#D9B86A", 0.5), { g: "p3", pos: [0, 0.0, 0.2] });
      return { ...a, alto: 1.0, ancho: 1.4, _items: items };
    },
    anim(m, t, dur, visual, b) {
      const out = {}; if (!b?._items) return out;
      b._items.forEach((id, i) => { const g = b.grupos.find((x) => x.id === id); const k = visual === "producto-cierre" ? 1 : expo((t - 0.1 - i * 0.14) / 0.5); out[id] = { pos: [g.pos[0], g.pos[1] + (1 - k) * 1.2, g.pos[2]], rot: [0, g.rot[1] + (1 - k) * 0.6, 0] }; });
      return out;
    },
  },

  // ── Par de maracas ──
  maracas: {
    params: (r) => ({ c1: uno(r, ["#C1121F", "#E2B007", "#2F6F4E"]), c2: uno(r, ["#1F4E8C", "#F28C38", "#E85D9A"]), franja: uno(r, ["#F4F3EF", "#111114"]) }),
    build(m) {
      const a = armar();
      const perfil = [V2(0.0001, 0), V2(0.035, 0), V2(0.035, 0.45), V2(0.12, 0.55), V2(0.2, 0.7), V2(0.22, 0.82), V2(0.18, 0.95), V2(0.0001, 1.0)];
      [[m.c1, "m0", -0.25, -0.25], [m.c2, "m1", 0.25, 0.25]].forEach(([c, id, x, rz]) => {
        a.g(id, null, [x, 0.05, 0], [0, 0, rz]);
        a.p(G.torno(perfil, 48), { color: c, rough: 0.25, coat: 1 }, { g: id });
        a.p(G.torno(perfilAnillo(0.215, 0.018, 8), 48), { color: m.franja, rough: 0.3, coat: 1 }, { g: id, pos: [0, 0.78, 0] });
        a.p(G.torno(perfilCilindro(0.036, 0.036, 0.42, 0.01), 16), M.mate("#8E5E2E", 0.6), { g: id });
      });
      return { ...a, alto: 1.25, ancho: 1.3 };
    },
    anim(m, t, dur, visual) {
      const s = visual === "producto-cierre" ? 0.6 : 1; const w = Math.sin(t * 11) * 0.12 * s * Math.exp(-0.4 * t);
      return { m0: { pos: [-0.25, 0.05, 0], rot: [0, 0, -0.25 + w] }, m1: { pos: [0.25, 0.05, 0], rot: [0, 0, 0.25 - w] } };
    },
  },

  // ── Rueda de bicicleta con rayos ──
  rueda: {
    params: (r) => ({ rin: uno(r, ["#C1121F", "#1F4E8C", "#E2B007", "#C9CDD4"]) }),
    build(m) {
      const a = armar(); const R = 0.62;
      a.g("rueda", null, [0, R + 0.05, 0]);
      a.p(G.torno(perfilAnillo(R, 0.05, 14), 96), M.mate("#1B1B1F", 0.75), { g: "rueda", rot: [Math.PI / 2, 0, 0] });
      a.p(G.torno(perfilAnillo(R - 0.07, 0.022, 10), 96), M.metal(m.rin, 0.25), { g: "rueda", rot: [Math.PI / 2, 0, 0] });
      a.p(G.torno(perfilCilindro(0.06, 0.06, 0.12, 0.02), 24), M.metal("#C9CDD4", 0.25), { g: "rueda", pos: [0, 0, -0.06], rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2; a.p(G.tubo([[Math.cos(an) * 0.05, Math.sin(an) * 0.05, (i % 2 ? 0.04 : -0.04)], [Math.cos(an + 0.3) * (R - 0.08), Math.sin(an + 0.3) * (R - 0.08), 0]], 0.005, 4), M.metal("#D5D8DD", 0.2), { g: "rueda" }); }
      a.p(G.torno(perfilAnillo(0.16, 0.012, 8), 48), M.metal("#8A8F98", 0.3), { g: "rueda", pos: [0, 0, 0.09], rot: [Math.PI / 2, 0, 0] });
      return { ...a, alto: R * 2 + 0.2, ancho: R * 2.4 };
    },
    anim(m, t, dur, visual) {
      const R = 0.62; const giro = visual === "producto-cierre" ? -t * 1.2 : -t * 5 * Math.exp(-0.35 * t);
      return { rueda: { pos: [0, R + 0.05, 0], rot: [0, 0.5, giro] } };
    },
  },
};
// La consola, el zapato y el frasco usan el acento del video (franja de luz, banda).
export const SUJETOS_DECLARATIVOS = new Set(Object.keys(RECETAS));

const _cache = new Map();
/** Modelo armado (geometrías) del plano: memorizado por sujeto + parámetros + acento. */
export function modeloDe(p, acento) {
  const clave = `${p.sujeto}|${JSON.stringify(p.modelo)}|${acento}`;
  if (!_cache.has(clave)) _cache.set(clave, RECETAS[p.sujeto].build(p.modelo, p.semilla, { acento }));
  return _cache.get(clave);
}
/** Tamaño (ancho, alto) para encuadrar y altura del piso (el objeto apoya en y = 0 local). */
export function tamDeclarativo(p) { const b = modeloDe(p, "#5B9BFF"); return [b.ancho, b.alto]; }

/** Transformaciones de los grupos en el instante t (las de la receta, más las animadas). */
export function gruposEn(p, b, t, dur) {
  const anim = RECETAS[p.sujeto].anim(p.modelo, t, dur, p.visual, b) ?? {};
  const out = {};
  for (const g of b.grupos) { const a = anim[g.id] ?? {}; out[g.id] = { pos: a.pos ?? g.pos, rot: a.rot ?? g.rot, esc: a.esc ?? g.esc }; }
  return out;
}

/** Malla para Blender: posiciones e índices (vértices fusionados) de cada pieza. */
export function mallaDe(geo) {
  let g = geo.clone(); g.deleteAttribute("normal"); g.deleteAttribute("uv"); if (g.attributes.uv1) g.deleteAttribute("uv1");
  g = mergeVertices(g, 1e-5);
  const pos = Array.from(g.attributes.position.array, (v) => +v.toFixed(5));
  const idx = g.index ? Array.from(g.index.array) : Array.from({ length: pos.length / 3 }, (_, i) => i);
  return { v: pos, i: idx };
}
/** Exporta el modelo armado (grupos + piezas con su malla) para protagonista.py. */
export function exportarBlender(b) {
  return { grupos: b.grupos, partes: b.partes.map((x) => ({ id: x.id, g: x.g, pos: x.pos, rot: x.rot, esc: x.esc, mat: x.mat, malla: mallaDe(x.geo) })) };
}
