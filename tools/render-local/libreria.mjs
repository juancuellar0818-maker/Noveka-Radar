// Fase 1B: genera la librería de piezas 3D reutilizables (WebM VP9 con alfa) y su índice.
// Corre en el PC (RTX 4060). Una sola vez por versión de la librería.
// Uso:  npm run libreria                      (todas las piezas que falten)
//       npm run libreria -- --solo=ficha-chat  (solo las que empiezan así)
//       npm run libreria -- --forzar           (vuelve a renderizar todo)
// Salida: render/remotion/public/lib3d/<version>/  (los .webm NO van a git; el índice sí)
//
// Por qué WebM VP9 con alfa y no secuencia PNG: un archivo por pieza (50-100 veces más liviano que
// los PNG), Remotion lo lee con <OffthreadVideo transparent>, que saca cada cuadro con ffmpeg
// (no con el reproductor de Chrome), así que no parpadea ni se desincroniza en Modal.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { AQUI, renderizar } from "./lib/motor.mjs";
import { CAMARA_TELEFONO, pose, TELEFONO } from "./src/lib3d/poses.js";

export const VERSION = "v1";
const DEST = path.resolve(AQUI, "../../render/remotion/public/lib3d", VERSION);
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, "").split("="); return [k, v.length ? v.join("=") : true]; }));

const ICONOS = ["chat", "calendario", "campana", "carrito", "engranaje"];
const MOVS = { giro: 90, acercamiento: 90, flotar: 120 };
const ROT = { giro: "de -110° a +10° en Y con rebote", acercamiento: "de 150° a -10° en Y mientras viaja del fondo al frente", flotar: "±23° en Y, ±5° en X (bucle)" };

export function catalogo() {
  const c = [];
  for (const icono of ICONOS)
    for (const [mov, cuadros] of Object.entries(MOVS))
      for (const [luz, material] of [["lateral", "vidrio"], ["contraluz", "metal"]])
        c.push({ id: `ficha-${icono}-${mov}-${luz}`, props: { tipo: "ficha", icono, material, mov, luz, ancho: 768, alto: 768, cuadros }, bucle: mov === "flotar", rotaciones: ROT[mov], variantes: [`luz ${luz}`, material] });
  for (const [mov, cuadros] of [["tel-entra", 90], ["tel-orbita", 90], ["tel-flotar", 120]])
    c.push({ id: `telefono-${mov.replace("tel-", "")}`, props: { tipo: "telefono", mov, luz: "lateral", ancho: 900, alto: 1600, cuadros }, bucle: mov === "tel-flotar", rotaciones: mov, variantes: ["pantalla con seguimiento"], seguimiento: true });
  for (const v of ["s", "espiral"]) c.push({ id: `cinta-${v}`, props: { tipo: "cinta", variante: v, luz: "contraluz", ancho: 1080, alto: 1920, cuadros: 90 }, bucle: false, rotaciones: "barrido de 108° en Y", variantes: [v] });
  for (const v of ["crece", "orbita"]) c.push({ id: `barras-${v}`, props: { tipo: "barras", variante: v, luz: "lateral", ancho: 1080, alto: 1080, cuadros: 90 }, bucle: false, rotaciones: v === "orbita" ? "de -52° a 0° en Y" : "fija a -32° en Y, 24° en X", variantes: [v] });
  for (const v of ["polvo", "bokeh"]) c.push({ id: `particulas-${v}`, props: { tipo: "particulas", variante: v, ancho: 1080, alto: 1920, cuadros: 120 }, bucle: true, rotaciones: "deriva suave", variantes: [v] });
  for (const v of ["diagonal", "horizontal"]) c.push({ id: `barrido-${v}`, props: { tipo: "barrido", variante: v, ancho: 1080, alto: 1920, cuadros: 45 }, bucle: false, rotaciones: "-", variantes: [v] });
  return c;
}

// Esquinas de la pantalla del teléfono en píxeles, cuadro a cuadro (para poner la UI encima con matrix3d).
function seguimientoTelefono(p) {
  const cam = new THREE.PerspectiveCamera(CAMARA_TELEFONO.fov, p.ancho / p.alto, 0.1, 80);
  cam.position.set(...CAMARA_TELEFONO.pos);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const { ancho: w, alto: h } = TELEFONO.pantalla;
  const z = TELEFONO.grosor / 2 + 0.001;
  const esquinas = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]]; // sup-izq, sup-der, inf-der, inf-izq
  const cuadros = [];
  for (let f = 0; f < p.cuadros; f++) {
    const q = pose(p.mov, f, p.cuadros);
    const o = new THREE.Object3D();
    o.position.set(...q.pos);
    o.rotation.set(...q.rot);
    o.updateMatrixWorld();
    cuadros.push(esquinas.map(([x, y]) => {
      const v = new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld).project(cam);
      return [+(((v.x + 1) / 2) * p.ancho).toFixed(1), +(((1 - v.y) / 2) * p.alto).toFixed(1)];
    }));
  }
  return { ancho: p.ancho, alto: p.alto, pantalla_px_sin_inclinar: [Math.round((w / TELEFONO.alto) * 1000), 1000], cuadros };
}

async function main() {
  fs.mkdirSync(DEST, { recursive: true });
  const indPath = path.join(DEST, "indice.json");
  const previo = fs.existsSync(indPath) ? JSON.parse(fs.readFileSync(indPath, "utf8")) : { piezas: [] };
  const porId = new Map(previo.piezas.map((p) => [p.id, p]));
  const lista = catalogo().filter((c) => !args.solo || c.id.startsWith(args.solo));
  let tTotal = 0, hechas = 0;
  for (const [i, c] of lista.entries()) {
    const archivo = `${c.id}.webm`;
    const salida = path.join(DEST, archivo);
    if (!args.forzar && fs.existsSync(salida) && porId.get(c.id)?.bytes === fs.statSync(salida).size) continue;
    process.stderr.write(`[${i + 1}/${lista.length}] ${c.id}... `);
    const seg = await renderizar({ id: "Pieza", props: c.props, salida, alfa: true });
    tTotal += seg;
    hechas++;
    const buf = fs.readFileSync(salida);
    const entrada = {
      id: c.id, archivo, tipo: c.props.tipo, icono: c.props.icono ?? null, material: c.props.material ?? null, movimiento: c.props.mov ?? c.props.variante ?? null, luz: c.props.luz ?? null,
      ancho: c.props.ancho, alto: c.props.alto, cuadros: c.props.cuadros, segundos: +(c.props.cuadros / 30).toFixed(2), bucle: c.bucle,
      rotaciones: c.rotaciones, variantes: c.variantes, bytes: buf.length, sha1: crypto.createHash("sha1").update(buf).digest("hex").slice(0, 16),
      segundos_render: +seg.toFixed(1),
    };
    if (c.seguimiento) {
      const seg = seguimientoTelefono(c.props);
      fs.writeFileSync(path.join(DEST, `${c.id}.seguimiento.json`), JSON.stringify(seg));
      entrada.seguimiento = `${c.id}.seguimiento.json`;
    }
    porId.set(c.id, entrada);
    console.error(`${seg.toFixed(1)} s, ${(buf.length / 1024).toFixed(0)} KB`);
  }
  const piezas = catalogo().map((c) => porId.get(c.id)).filter(Boolean);
  const indice = {
    version: VERSION,
    generado: new Date().toISOString(),
    formato: "WebM VP9 con alfa (yuva420p), 30 fps. Leer con <OffthreadVideo transparent>.",
    color: "Neutro (gris/blanco). Se recolorea al componer con filtros CSS (ver tinte() en la plantilla).",
    total_piezas: piezas.length,
    total_mb: +(piezas.reduce((a, p) => a + p.bytes, 0) / 2 ** 20).toFixed(1),
    piezas,
  };
  fs.writeFileSync(indPath, JSON.stringify(indice, null, 2));
  console.log(JSON.stringify({ version: VERSION, piezas_renderizadas_ahora: hechas, segundos_render_ahora: +tTotal.toFixed(1), total_piezas: indice.total_piezas, total_mb: indice.total_mb, carpeta: DEST }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(AQUI, "libreria.mjs")) await main();
