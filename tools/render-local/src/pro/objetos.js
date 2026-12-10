// Objetos 3D por nicho, modelados por procedimiento con three.js (licencia propia, sin descargas).
// JS puro (sin React): lo usa la escena y también Node, para medir el tamaño real de cada objeto
// en los chequeos de encuadre. Cada objeto sale centrado, con su lado más largo = 2 unidades,
// mirando hacia +Z (su "cara" de frente a la cámara).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// ───────── Materiales ─────────
/** Material de una parte. rol: principal (lleva el material del video), secundario, acento (brilla con la paleta), oscuro. */
export function crearMaterial(estilo, rol, natural, paleta) {
  const c = new THREE.Color(natural || "#CBD5E1");
  const luz = new THREE.Color(paleta?.luz || "#3B82F6");
  const acento = new THREE.Color(paleta?.acento || "#60A5FA");
  if (rol === "acento") return new THREE.MeshStandardMaterial({ color: acento, emissive: acento, emissiveIntensity: 1.4, roughness: 0.3, toneMapped: false });
  if (rol === "oscuro") return new THREE.MeshPhysicalMaterial({ color: "#11151C", roughness: 0.35, metalness: 0.4, clearcoat: 0.6 });
  if (rol === "pantalla") return new THREE.MeshStandardMaterial({ color: "#0B1220", emissive: luz, emissiveIntensity: 0.25, roughness: 0.65 });
  if (rol === "secundario") {
    if (estilo === "neon") return new THREE.MeshPhysicalMaterial({ color: "#151A24", roughness: 0.3, metalness: 0.6, clearcoat: 1 });
    return new THREE.MeshPhysicalMaterial({ color: c.clone().multiplyScalar(0.55), roughness: 0.45, metalness: 0.5, clearcoat: 0.5 });
  }
  switch (estilo) {
    case "vidrio":
      return new THREE.MeshPhysicalMaterial({ color: c.clone().lerp(new THREE.Color("#FFFFFF"), 0.45), transmission: 0.92, thickness: 0.9, roughness: 0.06, ior: 1.45, clearcoat: 1, iridescence: 0.35, attenuationColor: c, attenuationDistance: 2.2 });
    case "metal-cepillado":
      return new THREE.MeshPhysicalMaterial({ color: c.clone().lerp(new THREE.Color("#C0C6CF"), 0.45), metalness: 0.95, roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.25, anisotropy: 0.8 });
    case "ceramica":
      return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.2 });
    case "neon":
      return new THREE.MeshPhysicalMaterial({ color: c.clone().multiplyScalar(0.25), emissive: luz.clone().lerp(c, 0.35), emissiveIntensity: 0.4, roughness: 0.25, metalness: 0.2, clearcoat: 1 });
    case "plastico-mate":
    default:
      return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, metalness: 0, sheen: 0.4, sheenRoughness: 0.6 });
  }
}

// ───────── Ayudas de geometría ─────────
const caja = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cil = (rt, rb, h, s = 48) => new THREE.CylinderGeometry(rt, rb, h, s);
const esf = (r, s = 48) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));
const tor = (r, t, a = Math.PI * 2) => new THREE.TorusGeometry(r, t, 24, 72, a);
const torno = (pts, s = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), s);
const extruir = (shape, prof, bisel = 0.04) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: prof, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 4, curveSegments: 32 });
  g.center();
  return g;
};
const forma = (pts, cerrar = true) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  if (cerrar) s.closePath();
  return s;
};
const redondeada = (w, h, r) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

// ───────── Constructores (cada uno recibe m(rol, colorNatural) y devuelve partes) ─────────
// parte: [geometría, material, posición?, rotación?, escala?]
const B = {
  pan: (m) => {
    const g = esf(1, 64); g.scale(1.25, 0.62, 0.72);
    const corte = (x) => [tor(0.5, 0.05, Math.PI), m("secundario", "#7A4A22"), [x, 0.33, 0], [0, Math.PI / 2, 0.3], [1, 0.8, 1]];
    return [[g, m("principal", "#C98A4B")], corte(-0.6), corte(0), corte(0.6)];
  },
  croissant: (m) => {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const a = -1.1 + (i * 2.2) / 4, r = 0.42 - Math.abs(i - 2) * 0.09;
      const g = esf(r, 40); g.scale(1, 0.8, 1.15);
      p.push([g, m("principal", "#D4954F"), [Math.sin(a) * 0.95, -Math.cos(a) * 0.45 + 0.2, 0], [0, 0, a]]);
    }
    return p;
  },
  bandeja: (m) => [[caja(2.4, 0.12, 1.5, 0.05), m("principal", "#9CA3AF")], [caja(2.5, 0.2, 0.08, 0.04), m("secundario"), [0, 0.12, 0.72]], [caja(2.5, 0.2, 0.08, 0.04), m("secundario"), [0, 0.12, -0.72]],
    ...[-0.7, 0, 0.7].map((x) => { const g = esf(0.32, 32); g.scale(1, 0.6, 0.8); return [g, m("acento"), [x, 0.25, 0]]; })],
  horno: (m) => [[caja(2, 1.7, 1.4, 0.12), m("principal", "#B45309")], [caja(1.3, 0.8, 0.06, 0.05), m("pantalla"), [-0.2, 0.05, 0.71]], [caja(1.1, 0.6, 0.02, 0.04), m("acento"), [-0.2, 0.05, 0.73]],
    ...[0.45, 0.05, -0.35].map((y) => [cil(0.09, 0.09, 0.1, 24), m("secundario"), [0.75, y, 0.72], [Math.PI / 2, 0, 0]])],
  torta: (m) => [[cil(1, 1, 0.8, 64), m("principal", "#F9A8D4"), [0, -0.4, 0]], [cil(0.68, 0.68, 0.6, 64), m("principal", "#FBCFE8"), [0, 0.3, 0]], [tor(0.68, 0.06), m("acento"), [0, 0.02, 0], [Math.PI / 2, 0, 0]], [cil(0.05, 0.05, 0.45, 16), m("secundario", "#FDE68A"), [0, 0.82, 0]], [esf(0.07, 16), m("acento"), [0, 1.08, 0]]],
  cupcake: (m) => [[cil(0.75, 0.55, 0.8, 48), m("secundario", "#EC4899"), [0, -0.5, 0]], [esf(0.8, 48), m("principal", "#FDF2F8"), [0, 0.1, 0], null, [1, 0.75, 1]], [esf(0.55, 48), m("principal", "#FCE7F3"), [0, 0.55, 0], null, [1, 0.8, 1]], [esf(0.16, 24), m("acento"), [0, 1.0, 0]]],
  taladro: (m) => [[cil(0.32, 0.32, 1.6, 48), m("principal", "#F59E0B"), [0.1, 0.45, 0], [0, 0, Math.PI / 2]], [caja(0.45, 1.2, 0.55, 0.12), m("principal", "#F59E0B"), [-0.2, -0.35, 0], [0, 0, -0.18]],
    [caja(0.7, 0.35, 0.65, 0.08), m("oscuro"), [-0.32, -1.0, 0]], [cil(0.2, 0.26, 0.35, 32), m("secundario"), [1.05, 0.45, 0], [0, 0, Math.PI / 2]], [cil(0.05, 0.05, 0.75, 16), m("secundario", "#D1D5DB"), [1.55, 0.45, 0], [0, 0, Math.PI / 2]]],
  tornillo: (m) => {
    const p = [[cil(0.5, 0.5, 0.25, 6), m("principal", "#D1D5DB"), [0, 0.95, 0]], [cil(0.2, 0.2, 1.7, 32), m("principal", "#D1D5DB"), [0, 0, 0]], [new THREE.ConeGeometry(0.2, 0.35, 32), m("principal", "#D1D5DB"), [0, -1.02, 0], [Math.PI, 0, 0]]];
    for (let i = 0; i < 9; i++) p.push([tor(0.21, 0.035), m("secundario"), [0, 0.7 - i * 0.17, 0], [Math.PI / 2 + 0.12, 0, 0]]);
    return p;
  },
  "caja-herramientas": (m) => [[caja(2.2, 1.1, 1.1, 0.1), m("principal", "#DC2626"), [0, -0.2, 0]], [caja(2.25, 0.2, 1.15, 0.06), m("secundario"), [0, 0.25, 0]], [tor(0.42, 0.07, Math.PI), m("oscuro"), [0, 0.38, 0]], [caja(0.3, 0.16, 0.05, 0.03), m("acento"), [0, 0.1, 0.57]]],
  "llave-inglesa": (m) => {
    const s = redondeada(0.38, 2.2, 0.18);
    const cab = new THREE.Shape(); cab.absarc(0, 0, 0.55, 0.9, Math.PI * 2 + 0.25, false); cab.lineTo(0.12, 0.1); cab.lineTo(0.12, 0.6); cab.closePath();
    return [[extruir(s, 0.16), m("principal", "#9CA3AF"), [0, -0.3, 0]], [extruir(cab, 0.18), m("principal", "#9CA3AF"), [0, 0.95, 0]], [cil(0.12, 0.12, 0.2, 24), m("secundario"), [0, -1.2, 0], [Math.PI / 2, 0, 0]]];
  },
  smartphone: (m) => [[caja(1.0, 2.05, 0.11, 0.14), m("principal", "#94A3B8")], [caja(0.9, 1.92, 0.02, 0.11), m("pantalla"), [0, 0, 0.058]], [caja(0.3, 0.07, 0.02, 0.03), m("oscuro"), [0, 0.88, 0.07]], [cil(0.07, 0.07, 0.05, 24), m("oscuro"), [-0.28, 0.78, -0.07], [Math.PI / 2, 0, 0]]],
  audifonos: (m) => [[tor(0.9, 0.08, Math.PI), m("principal", "#E5E7EB"), [0, 0.1, 0]], ...[-1, 1].flatMap((sx) => [[cil(0.42, 0.42, 0.32, 48), m("principal", "#E5E7EB"), [sx * 0.9, -0.15, 0], [0, 0, Math.PI / 2]], [cil(0.34, 0.34, 0.08, 48), m("oscuro"), [sx * 0.74, -0.15, 0], [0, 0, Math.PI / 2]], [tor(0.2, 0.03), m("acento"), [sx * 1.07, -0.15, 0], [0, Math.PI / 2, 0]]])],
  cargador: (m) => [[caja(1.0, 1.0, 0.8, 0.18), m("principal", "#F1F5F9"), [0, 0.3, 0]], [caja(0.08, 0.4, 0.2, 0.02), m("secundario", "#D1D5DB"), [-0.22, 0.95, 0]], [caja(0.08, 0.4, 0.2, 0.02), m("secundario", "#D1D5DB"), [0.22, 0.95, 0]], [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.1, -0.7, 0.2), new THREE.Vector3(-0.4, -1.0, 0.1), new THREE.Vector3(0.3, -1.2, 0)]), 48, 0.07, 12), m("principal", "#F1F5F9")], [caja(0.15, 0.08, 0.04, 0.01), m("acento"), [0, 0.3, 0.41]]],
  gancho: (m) => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, -0.4, 0), new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(1.2, -0.4, 0), new THREE.Vector3(1.1, -0.55, 0), new THREE.Vector3(-1.1, -0.55, 0)], true);
    const h = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0.18, 0.85, 0), new THREE.Vector3(0.02, 1.02, 0), new THREE.Vector3(-0.15, 0.88, 0)]);
    return [[new THREE.TubeGeometry(c, 120, 0.06, 16, true), m("principal", "#C4B5A0")], [new THREE.TubeGeometry(h, 48, 0.04, 12), m("secundario", "#D1D5DB")]];
  },
  camiseta: (m) => [[caja(2, 0.3, 1.5, 0.12), m("principal", "#3B82F6"), [0, -0.3, 0]], [caja(2, 0.3, 1.5, 0.12), m("principal", "#3B82F6"), [0, 0.02, 0]], [tor(0.3, 0.05, Math.PI), m("secundario"), [0, 0.2, 0.55], [-Math.PI / 2, 0, 0]], [caja(0.4, 0.04, 0.25, 0.02), m("acento"), [0, 0.19, -0.4]]],
  etiqueta: (m) => {
    const s = forma([[-0.7, -1], [0.7, -1], [0.7, 0.55], [0, 1.1], [-0.7, 0.55]]);
    s.holes.push(new THREE.Path().absarc(0, 0.6, 0.13, 0, Math.PI * 2, true));
    return [[extruir(s, 0.06, 0.03), m("principal", "#F5F5F4")], [caja(0.9, 0.12, 0.02, 0.02), m("acento"), [0, -0.1, 0.06]], [caja(0.6, 0.08, 0.02, 0.02), m("secundario"), [0, -0.4, 0.06]]];
  },
  tenis: (m) => {
    const s = forma([[-1.3, -0.35], [1.1, -0.35], [1.35, -0.15], [1.2, 0.1], [0.4, 0.25], [-0.2, 0.75], [-1.1, 0.8], [-1.35, 0.3]]);
    return [[extruir(s, 0.8, 0.12), m("principal", "#F8FAFC")], [caja(2.8, 0.22, 0.95, 0.1), m("secundario", "#64748B"), [0, -0.45, 0]], [caja(0.9, 0.12, 0.85, 0.05), m("acento"), [-0.25, 0.25, 0], [0, 0, -0.35]]];
  },
  control: (m) => {
    const s = new THREE.Shape(); s.absellipse(0, 0, 1.25, 0.7, 0, Math.PI * 2, false);
    return [[extruir(s, 0.35, 0.12), m("principal", "#334155")], ...[-1, 1].map((sx) => { const g = esf(0.5, 32); g.scale(1, 1.1, 0.6); return [g, m("principal", "#334155"), [sx * 0.85, -0.45, 0]]; }),
      [caja(0.5, 0.15, 0.1, 0.03), m("secundario"), [-0.6, 0.1, 0.3]], [caja(0.15, 0.5, 0.1, 0.03), m("secundario"), [-0.6, 0.1, 0.3]],
      ...[[0.55, 0.28], [0.8, 0.05], [0.55, -0.18], [0.3, 0.05]].map(([x, y]) => [cil(0.09, 0.09, 0.1, 20), m("acento"), [x, y, 0.3], [Math.PI / 2, 0, 0]])];
  },
  cartucho: (m) => [[caja(1.5, 1.9, 0.3, 0.1), m("principal", "#6B7280")], [caja(1.15, 0.9, 0.04, 0.05), m("acento"), [0, 0.3, 0.16]], ...[0, 1, 2, 3, 4].map((i) => [caja(0.12, 0.25, 0.05, 0.02), m("secundario", "#FCD34D"), [-0.48 + i * 0.24, -0.82, 0.12]])],
  hamburguesa: (m) => {
    const arriba = esf(1, 64); arriba.scale(1.15, 0.6, 1.15);
    const pts = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI / 2; pts.push([Math.cos(a) * 1.15, Math.sin(a) * 0.65]); }
    return [[new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(0.001, x), y)), 64), m("principal", "#D08A3C"), [0, 0.35, 0]],
      [cil(1.12, 1.12, 0.16, 64), m("secundario", "#22C55E"), [0, 0.28, 0]], [cil(1.15, 1.15, 0.12, 64), m("acento"), [0, 0.16, 0]],
      [cil(1.1, 1.1, 0.32, 64), m("secundario", "#5B2E12"), [0, -0.08, 0]], [cil(1.15, 1.05, 0.3, 64), m("principal", "#D08A3C"), [0, -0.4, 0]]];
  },
  papas: (m) => {
    const p = [[cil(0.75, 0.55, 1.3, 4), m("principal", "#DC2626"), [0, -0.4, 0], [0, Math.PI / 4, 0]]];
    for (let i = 0; i < 9; i++) p.push([caja(0.13, 1.2, 0.13, 0.03), m("secundario", "#FACC15"), [-0.42 + (i % 5) * 0.21, 0.5 + (i % 3) * 0.12, i < 5 ? 0.12 : -0.12], [0, 0, (i - 4) * 0.06]]);
    return p;
  },
  vaso: (m) => [[torno([[0.001, -1], [0.6, -1], [0.75, 0.75], [0.8, 0.8], [0.001, 0.8]]), m("principal", "#F8FAFC")], [cil(0.82, 0.82, 0.08, 48), m("secundario"), [0, 0.84, 0]], [cil(0.05, 0.05, 1.0, 16), m("acento"), [0.2, 1.25, 0], [0, 0, -0.25]], [cil(0.78, 0.7, 0.3, 48), m("acento"), [0, 0.1, 0]]],
  "perro-caliente": (m) => { const pan = esf(1, 48); pan.scale(1.5, 0.42, 0.55); const sal = cil(0.24, 0.24, 2.6, 32); sal.rotateZ(Math.PI / 2); return [[pan, m("principal", "#D49A55"), [0, -0.1, 0]], [sal, m("secundario", "#B4532A"), [0, 0.2, 0]], [tor(0.18, 0.05), m("acento"), [0, 0.42, 0], [Math.PI / 2, 0, 0], [5, 1, 1]]]; },
  copa: (m) => [[torno([[0.001, 0.2], [0.35, 0.3], [0.6, 0.7], [0.62, 1.2], [0.58, 1.2], [0.56, 0.72], [0.33, 0.35], [0.001, 0.26]]), m("principal", "#E0F2FE"), [0, -0.1, 0]], [cil(0.05, 0.05, 0.9, 16), m("principal", "#E0F2FE"), [0, -0.3, 0]], [cil(0.45, 0.5, 0.06, 48), m("principal", "#E0F2FE"), [0, -0.78, 0]], [torno([[0.001, 0.35], [0.33, 0.42], [0.5, 0.7], [0.001, 0.7]]), m("acento"), [0, -0.1, 0]]],
  plato: (m) => [[torno([[0.001, 0], [1.1, 0.0], [1.4, 0.18], [1.42, 0.22], [1.08, 0.08], [0.001, 0.08]]), m("principal", "#F8FAFC")], [esf(0.45, 32), m("acento"), [0, 0.15, 0], null, [1, 0.35, 1]]],
  cubiertos: (m) => {
    const ten = [[caja(0.16, 1.5, 0.06, 0.03), m("principal", "#CBD5E1"), [-0.35, -0.45, 0]], [caja(0.45, 0.35, 0.06, 0.05), m("principal", "#CBD5E1"), [-0.35, 0.42, 0]]];
    for (let i = 0; i < 4; i++) ten.push([caja(0.06, 0.55, 0.05, 0.02), m("principal", "#CBD5E1"), [-0.5 + i * 0.1, 0.85, 0]]);
    return [...ten, [caja(0.16, 1.5, 0.06, 0.03), m("principal", "#CBD5E1"), [0.35, -0.45, 0]], [extruir(forma([[-0.15, 0], [0.15, 0], [0.15, 1.05], [0.0, 1.25], [-0.15, 1.0]]), 0.05, 0.02), m("principal", "#CBD5E1"), [0.35, 0.65, 0]]];
  },
  olla: (m) => [[cil(1.05, 0.95, 1.1, 64), m("principal", "#94A3B8"), [0, -0.2, 0]], [cil(1.1, 1.1, 0.12, 64), m("secundario"), [0, 0.42, 0]], [esf(0.15, 24), m("oscuro"), [0, 0.55, 0]], [tor(0.25, 0.06, Math.PI), m("oscuro"), [-1.2, 0.15, 0], [0, 0, Math.PI / 2]], [tor(0.25, 0.06, Math.PI), m("oscuro"), [1.2, 0.15, 0], [0, 0, -Math.PI / 2]], [tor(0.18, 0.03), m("acento"), [0, 0.85, 0], [Math.PI / 2, 0, 0]]],
  taza: (m) => [[torno([[0.001, -0.8], [0.7, -0.8], [0.82, 0.7], [0.74, 0.7], [0.64, -0.68], [0.001, -0.68]]), m("principal", "#F8FAFC")], [tor(0.38, 0.09), m("principal", "#F8FAFC"), [0.92, 0, 0]], [cil(0.7, 0.7, 0.04, 48), m("acento"), [0, 0.5, 0]]],
  frasco: (m) => [[cil(0.75, 0.75, 1.5, 48), m("principal", "#F59E0B"), [0, -0.3, 0]], [cil(0.8, 0.8, 0.45, 48), m("secundario", "#F8FAFC"), [0, 0.7, 0]], [cil(0.76, 0.76, 0.8, 48, 1, true), m("acento"), [0, -0.3, 0], null, [1.01, 1, 1.01]]],
  capsula: (m) => { const a = new THREE.CapsuleGeometry(0.5, 1.2, 16, 32); return [[a, m("principal", "#F8FAFC"), [0, 0, 0], [0, 0, 0.6]], [cil(0.51, 0.51, 0.6, 32), m("acento"), [0.17, 0.25, 0], [0, 0, 0.6]]]; },
  botella: (m) => [[torno([[0.001, -1.0], [0.5, -1.0], [0.52, 0.2], [0.18, 0.6], [0.16, 1.0], [0.001, 1.0]]), m("principal", "#15803D")], [cil(0.18, 0.18, 0.18, 24), m("secundario", "#FCD34D"), [0, 1.05, 0]], [cil(0.53, 0.53, 0.55, 48, 1, true), m("acento"), [0, -0.35, 0]]],
  hueso: (m) => [[cil(0.22, 0.22, 1.8, 32), m("principal", "#FEF3C7"), [0, 0, 0], [0, 0, Math.PI / 2]], ...[[-1, 0.22], [-1, -0.22], [1, 0.22], [1, -0.22]].map(([x, y]) => [esf(0.3, 32), m("principal", "#FEF3C7"), [x * 0.95, y, 0]])],
  bulto: (m) => { const g = esf(1, 48); g.scale(0.9, 1.15, 0.55); return [[g, m("principal", "#D6B98C")], [tor(0.3, 0.08), m("secundario"), [0, 1.0, 0], [Math.PI / 2, 0, 0]], [caja(1.0, 0.7, 0.04, 0.05), m("acento"), [0, -0.1, 0.52]]]; },
  flor: (m) => {
    const p = [[cil(0.05, 0.06, 1.8, 16), m("secundario", "#16A34A"), [0, -0.6, 0]], [esf(0.28, 32), m("acento"), [0, 0.45, 0]]];
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const g = esf(0.38, 32); g.scale(1, 0.5, 0.25); p.push([g, m("principal", "#E11D48"), [Math.cos(a) * 0.42, 0.45 + Math.sin(a) * 0.42, -0.05], [0, 0, a]]); }
    const hoja = esf(0.3, 24); hoja.scale(1.2, 0.4, 0.15); p.push([hoja, m("secundario", "#16A34A"), [0.3, -0.7, 0], [0, 0, 0.5]]);
    return p;
  },
  anillo: (m) => [[tor(0.85, 0.16), m("principal", "#FACC15"), [0, -0.3, 0]], [new THREE.OctahedronGeometry(0.42, 0), m("acento"), [0, 0.75, 0], null, [1, 1.2, 1]], [cil(0.2, 0.28, 0.25, 6), m("principal", "#FACC15"), [0, 0.5, 0]]],
  sofa: (m) => [[caja(2.4, 0.45, 1.0, 0.15), m("principal", "#64748B"), [0, -0.3, 0]], [caja(2.4, 0.9, 0.3, 0.15), m("principal", "#64748B"), [0, 0.2, -0.38]], [caja(0.3, 0.7, 1.0, 0.13), m("principal", "#64748B"), [-1.2, 0, 0]], [caja(0.3, 0.7, 1.0, 0.13), m("principal", "#64748B"), [1.2, 0, 0]], [caja(0.6, 0.45, 0.15, 0.12), m("acento"), [0.5, 0.1, -0.12], [0, 0, 0.15]], ...[-1.1, 1.1].map((x) => [cil(0.06, 0.04, 0.25, 12), m("oscuro"), [x, -0.65, 0.3]])],
  tijeras: (m) => [[tor(0.3, 0.08), m("acento"), [-0.38, -0.8, 0]], [tor(0.3, 0.08), m("acento"), [0.38, -0.8, 0]], [extruir(forma([[-0.06, 0], [0.06, 0], [0.02, 1.6], [-0.04, 1.6]]), 0.05, 0.02), m("principal", "#CBD5E1"), [-0.2, 0.25, 0.04], [0, 0, -0.28]], [extruir(forma([[-0.06, 0], [0.06, 0], [0.04, 1.6], [-0.02, 1.6]]), 0.05, 0.02), m("principal", "#CBD5E1"), [0.2, 0.25, -0.04], [0, 0, 0.28]], [cil(0.07, 0.07, 0.15, 16), m("secundario"), [0, -0.25, 0], [Math.PI / 2, 0, 0]]],
  peine: (m) => { const p = [[caja(2.2, 0.4, 0.1, 0.06), m("principal", "#1F2937"), [0, 0.5, 0]]]; for (let i = 0; i < 16; i++) p.push([caja(0.07, i < 8 ? 0.9 : 0.7, 0.08, 0.02), m("principal", "#1F2937"), [-1.0 + i * 0.133, i < 8 ? -0.1 : 0, 0]]); p.push([caja(0.6, 0.08, 0.02, 0.02), m("acento"), [0.6, 0.5, 0.06]]); return p; },
  esmalte: (m) => [[caja(0.9, 0.9, 0.9, 0.2), m("principal", "#BE185D"), [0, -0.5, 0]], [cil(0.25, 0.3, 1.0, 32), m("oscuro"), [0, 0.45, 0]], [caja(0.92, 0.25, 0.92, 0.1), m("acento"), [0, -0.5, 0]]],
  diente: (m) => {
    const g = esf(0.9, 64); g.scale(1, 0.75, 0.85);
    const raiz = (x) => [new THREE.ConeGeometry(0.28, 1.0, 32), m("principal", "#F8FAFC"), [x, -0.85, 0], [Math.PI, 0, x * -0.3]];
    return [[g, m("principal", "#F8FAFC"), [0, 0.25, 0]], raiz(-0.38), raiz(0.38), [tor(0.5, 0.04), m("acento"), [0, 0.65, 0], [Math.PI / 2, 0, 0]]];
  },
  "cepillo-dental": (m) => { const p = [[caja(0.28, 2.3, 0.18, 0.09), m("principal", "#38BDF8"), [0, -0.2, 0]]]; for (let i = 0; i < 6; i++) p.push([caja(0.22, 0.08, 0.35, 0.02), m("acento"), [0, 0.6 + i * 0.1, 0.2]]); return p; },
  gafas: (m) => [[tor(0.5, 0.07), m("principal", "#1F2937"), [-0.65, 0, 0]], [tor(0.5, 0.07), m("principal", "#1F2937"), [0.65, 0, 0]], [cil(0.47, 0.47, 0.03, 48), m("acento"), [-0.65, 0, 0], [Math.PI / 2, 0, 0]], [cil(0.47, 0.47, 0.03, 48), m("acento"), [0.65, 0, 0], [Math.PI / 2, 0, 0]], [tor(0.15, 0.05, Math.PI), m("principal", "#1F2937"), [0, 0.12, 0]], [caja(0.08, 0.08, 1.1, 0.03), m("secundario"), [-1.15, 0.1, -0.55]], [caja(0.08, 0.08, 1.1, 0.03), m("secundario"), [1.15, 0.1, -0.55]]],
  mancuerna: (m) => [[cil(0.12, 0.12, 1.6, 24), m("secundario", "#D1D5DB"), [0, 0, 0], [0, 0, Math.PI / 2]], ...[-0.95, -0.7, 0.7, 0.95].map((x) => [cil(Math.abs(x) > 0.8 ? 0.55 : 0.7, Math.abs(x) > 0.8 ? 0.55 : 0.7, 0.22, 6), m("principal", "#1F2937"), [x, 0, 0], [0, 0, Math.PI / 2]]), [tor(0.13, 0.04), m("acento"), [0, 0, 0], [0, Math.PI / 2, 0]]],
  libro: (m) => [[caja(1.5, 2, 0.35, 0.05), m("principal", "#1D4ED8"), [0, 0, 0]], [caja(1.38, 1.9, 0.3, 0.02), m("secundario", "#F8FAFC"), [0.07, 0, 0]], [caja(0.8, 0.12, 0.02, 0.02), m("acento"), [0.05, 0.4, 0.18]], [caja(0.6, 0.08, 0.02, 0.02), m("acento"), [0.05, 0.15, 0.18]]],
  lapiz: (m) => [[cil(0.16, 0.16, 1.9, 6), m("principal", "#FACC15"), [0, -0.15, 0]], [new THREE.ConeGeometry(0.16, 0.4, 6), m("secundario", "#F5D0A9"), [0, 1.0, 0]], [new THREE.ConeGeometry(0.06, 0.13, 12), m("oscuro"), [0, 1.14, 0]], [cil(0.17, 0.17, 0.18, 24), m("acento"), [0, -1.15, 0]], [cil(0.16, 0.16, 0.12, 24), m("secundario", "#F472B6"), [0, -1.3, 0]]],
  casco: (m) => { const g = esf(1, 64, 48); g.scale(1, 0.95, 1.1); return [[g, m("principal", "#DC2626"), [0, 0.1, 0]], [caja(1.6, 0.55, 0.3, 0.2), m("pantalla"), [0, 0.05, 0.95], [-0.15, 0, 0]], [caja(1.9, 0.12, 1.9, 0.06), m("oscuro"), [0, -0.75, 0]], [caja(0.12, 0.6, 0.05, 0.03), m("acento"), [0, 0.7, 0.55], [-0.5, 0, 0]]]; },
  llanta: (m) => { const p = [[tor(0.75, 0.32), m("oscuro")], [cil(0.48, 0.48, 0.3, 48), m("principal", "#CBD5E1"), [0, 0, 0], [Math.PI / 2, 0, 0]], [cil(0.12, 0.12, 0.42, 24), m("acento"), [0, 0, 0], [Math.PI / 2, 0, 0]]]; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; p.push([caja(0.12, 0.42, 0.12, 0.03), m("secundario"), [Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.12], [0, 0, a + Math.PI / 2]]); } return p; },
  gota: (m) => [[torno(Array.from({ length: 25 }, (_, i) => { const t = i / 24; const y = -0.8 + t * 2.2; const r = t < 0.55 ? Math.sin((t / 0.55) * Math.PI / 2 + Math.PI / 2 * 0) * 0.8 * Math.sqrt(1 - Math.pow(1 - t / 0.55, 2)) : 0.8 * (1 - (t - 0.55) / 0.45) ** 1.3; return [Math.max(0.001, r), y]; })), m("principal", "#38BDF8")], [esf(0.15, 24), m("acento"), [-0.25, 0.0, 0.55]]],
  llave: (m) => [[tor(0.45, 0.13), m("principal", "#FACC15"), [-0.75, 0, 0]], [caja(1.5, 0.2, 0.12, 0.05), m("principal", "#FACC15"), [0.35, 0, 0]], [caja(0.15, 0.35, 0.12, 0.03), m("principal", "#FACC15"), [0.75, -0.2, 0]], [caja(0.15, 0.25, 0.12, 0.03), m("principal", "#FACC15"), [1.0, -0.15, 0]], [cil(0.2, 0.2, 0.15, 24), m("acento"), [-0.75, 0, 0], [Math.PI / 2, 0, 0]]],
  casa: (m) => { const techo = new THREE.ConeGeometry(1.35, 0.9, 4); techo.rotateY(Math.PI / 4); return [[caja(1.7, 1.2, 1.4, 0.05), m("principal", "#F8FAFC"), [0, -0.4, 0]], [techo, m("secundario", "#B45309"), [0, 0.6, 0], null, [1, 1, 0.85]], [caja(0.4, 0.65, 0.05, 0.03), m("oscuro"), [0, -0.65, 0.71]], [caja(0.35, 0.35, 0.05, 0.03), m("acento"), [-0.5, -0.25, 0.71]], [caja(0.35, 0.35, 0.05, 0.03), m("acento"), [0.5, -0.25, 0.71]]]; },
  regalo: (m) => [[caja(1.5, 1.2, 1.5, 0.06), m("principal", "#7C3AED"), [0, -0.35, 0]], [caja(1.6, 0.3, 1.6, 0.06), m("principal", "#7C3AED"), [0, 0.35, 0]], [caja(0.22, 1.52, 1.62, 0.03), m("acento"), [0, -0.05, 0]], [caja(1.62, 1.52, 0.22, 0.03), m("acento"), [0, -0.05, 0]], [tor(0.28, 0.07), m("acento"), [-0.25, 0.68, 0], [0, 0.5, 0.6]], [tor(0.28, 0.07), m("acento"), [0.25, 0.68, 0], [0, -0.5, -0.6]]],
  globo: (m) => { const g = esf(0.85, 64); g.scale(1, 1.2, 1); return [[g, m("principal", "#EF4444"), [0, 0.35, 0]], [new THREE.ConeGeometry(0.12, 0.2, 16), m("principal", "#EF4444"), [0, -0.72, 0], [Math.PI, 0, 0]], [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.8, 0), new THREE.Vector3(0.15, -1.2, 0.05), new THREE.Vector3(-0.1, -1.6, 0)]), 24, 0.015, 8), m("secundario")], [esf(0.18, 24), m("acento"), [-0.3, 0.75, 0.6]]]; },
  camara: (m) => [[caja(2.0, 1.25, 0.8, 0.15), m("principal", "#1F2937"), [0, -0.1, 0]], [cil(0.48, 0.52, 0.55, 48), m("secundario", "#94A3B8"), [0, -0.1, 0.6], [Math.PI / 2, 0, 0]], [cil(0.36, 0.36, 0.05, 48), m("acento"), [0, -0.1, 0.88], [Math.PI / 2, 0, 0]], [caja(0.6, 0.3, 0.5, 0.06), m("principal", "#1F2937"), [-0.45, 0.6, 0]], [cil(0.14, 0.14, 0.1, 24), m("acento"), [0.7, 0.58, 0]]],
  vela: (m) => [[cil(0.6, 0.6, 1.5, 48), m("principal", "#FDF4E3"), [0, -0.4, 0]], [cil(0.02, 0.02, 0.2, 8), m("oscuro"), [0, 0.45, 0]], [(() => { const g = esf(0.18, 24); g.scale(1, 2, 1); return g; })(), m("acento"), [0, 0.8, 0]], [tor(0.6, 0.05), m("secundario", "#D4A373"), [0, -0.1, 0], [Math.PI / 2, 0, 0]]],
  cama: (m) => [[caja(2.2, 0.35, 1.5, 0.06), m("secundario", "#78350F"), [0, -0.4, 0]], [caja(2.1, 0.35, 1.45, 0.15), m("principal", "#F8FAFC"), [0, -0.08, 0]], [caja(0.12, 1.1, 1.5, 0.05), m("secundario", "#78350F"), [-1.1, 0.1, 0]], [caja(0.5, 0.22, 0.9, 0.1), m("acento"), [-0.65, 0.2, 0]], [caja(1.4, 0.12, 1.5, 0.05), m("principal", "#3B82F6"), [0.35, 0.12, 0]]],
  tienda: (m) => [[caja(2, 1.2, 1.2, 0.06), m("principal", "#F8FAFC"), [0, -0.4, 0]], ...[0, 1, 2, 3, 4].map((i) => [caja(0.4, 0.15, 1.35, 0.04), m(i % 2 ? "secundario" : "acento", "#F8FAFC"), [-0.8 + i * 0.4, 0.38, 0.1], [0.35, 0, 0]]), [caja(0.5, 0.75, 0.05, 0.03), m("oscuro"), [0.45, -0.6, 0.61]], [caja(0.6, 0.4, 0.05, 0.03), m("pantalla"), [-0.4, -0.35, 0.61]]],
  sobre: (m) => [[caja(2, 1.3, 0.08, 0.04), m("principal", "#F8FAFC")], [extruir(forma([[-1, 0.65], [1, 0.65], [0, -0.15]]), 0.02, 0.01), m("secundario", "#E2E8F0"), [0, 0.38, 0.05]], [cil(0.16, 0.16, 0.05, 24), m("acento"), [0, -0.05, 0.08], [Math.PI / 2, 0, 0]]],
  "ficha-chat": (m) => fichaIcono(m, "chat"), "ficha-calendario": (m) => fichaIcono(m, "calendario"), "ficha-campana": (m) => fichaIcono(m, "campana"),
};

function fichaIcono(m, cual) {
  const base = [[extruir(redondeada(1.8, 1.8, 0.42), 0.3, 0.12), m("principal", "#93C5FD")]];
  if (cual === "chat") { const s = redondeada(1.1, 0.75, 0.3); return [...base, [extruir(s, 0.08, 0.03), m("acento"), [0, 0.08, 0.26]], [extruir(forma([[-0.35, -0.3], [-0.1, -0.3], [-0.45, -0.6]]), 0.08, 0.02), m("acento"), [-0.18, -0.36, 0.26]]]; }
  if (cual === "calendario") return [...base, [caja(1.0, 0.85, 0.08, 0.1), m("acento"), [0, -0.08, 0.27]], [caja(1.0, 0.22, 0.09, 0.06), m("secundario"), [0, 0.3, 0.28]]];
  const c = torno([[0.001, -0.35], [0.5, -0.35], [0.42, -0.2], [0.36, 0.25], [0.2, 0.42], [0.001, 0.45]]);
  return [...base, [c, m("acento"), [0, 0.05, 0.3], [Math.PI / 2 * 0, 0, 0], [1, 1, 0.25]], [esf(0.1, 16), m("acento"), [0, -0.45, 0.3]]];
}

export const OBJETOS_MODELADOS = Object.keys(B);

/** Crea el objeto como THREE.Group centrado y normalizado (lado mayor = 2). */
export function crearObjeto(id, estilo = "ceramica", paleta = null) {
  const constructor = B[id];
  if (!constructor) throw new Error(`Objeto sin modelo: ${id}`);
  const cache = new Map();
  const m = (rol, natural) => {
    const k = rol + (natural || "");
    if (!cache.has(k)) { const mat = crearMaterial(estilo, rol, natural, paleta); mat.userData.rol = rol; cache.set(k, mat); }
    return cache.get(k);
  };
  const g = new THREE.Group();
  for (const [geo, mat, pos, rot, esc] of constructor(m)) {
    const malla = new THREE.Mesh(geo, mat);
    if (pos) malla.position.set(...pos);
    if (rot) malla.rotation.set(...rot);
    if (esc) malla.scale.set(...esc);
    g.add(malla);
  }
  const caja3 = new THREE.Box3().setFromObject(g);
  const centro = caja3.getCenter(new THREE.Vector3());
  const tam = caja3.getSize(new THREE.Vector3());
  const k = 2 / Math.max(tam.x, tam.y, tam.z);
  const raiz = new THREE.Group();
  g.position.copy(centro.multiplyScalar(-1));
  raiz.add(g);
  raiz.scale.setScalar(k);
  raiz.userData = { id, mitad: [(tam.x * k) / 2, (tam.y * k) / 2, (tam.z * k) / 2] };
  return raiz;
}

const _medidas = new Map();
/** Medio tamaño [x, y, z] del objeto normalizado (para el encuadre). */
export function medidas(id) {
  if (!_medidas.has(id)) {
    const o = crearObjeto(id);
    _medidas.set(id, o.userData.mitad);
    o.traverse((x) => { if (x.geometry) x.geometry.dispose(); });
  }
  return _medidas.get(id);
}
