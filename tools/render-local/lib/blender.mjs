// Producción mixta: Blender (Eevee) rueda el objeto de los planos "protagonista" como PNG con alfa.
// La cámara, la luz y la animación salen de src/anuncio/camara3d.js (las mismas de three.js).
// Si Blender falla, se pasa de tiempo o de VRAM, el plano queda sin `blender` y lo hace three.js.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import * as THREE from "three";
import { armadoDe, cajaPlano, camaraPlano, FOV, luzPlano, sueloDe, sujetoProtagonista, SUJETOS_BLENDER } from "../src/anuncio/camara3d.js";
import { exportarBlender, SUJETOS_DECLARATIVOS } from "../src/anuncio/piezas.js";
import { clamp, rng, W, H } from "../src/anuncio/diseno.js";
import { AQUI } from "./motor.mjs";

export const BLENDER = process.env.BLENDER_EXE ?? path.join(AQUI, "blender", "blender-5.3.1-windows-x64", "blender.exe");
const SCRIPT = path.join(AQUI, "blender-pro", "protagonista.py");

/** JSON del plano para Blender: cámara, pose del sujeto, luz y animación en cada cuadro. */
export function especPlano(plan, p, extra = {}) {
  const sig = plan.planos[p.i + 1];
  const n = Math.round(p.dur * plan.fps) + (sig?.transDur ?? 0) + 2; // también se ve durante la transición de salida
  const caja = cajaPlano(p);
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 80);
  const obj = new THREE.Object3D();
  const cuadros = [];
  for (let f = 0; f < n; f++) {
    const t = f / plan.fps, u = clamp(t / p.dur);
    const s = sujetoProtagonista(p, t, p.dur, u);
    const c = camaraPlano(p, u, caja, s.foco);
    cam.position.set(...c.pos); cam.lookAt(...c.mira); cam.updateMatrixWorld(true);
    obj.position.set(...s.pos); obj.rotation.set(...s.rot); obj.updateMatrix();
    cuadros.push({ cam: [...cam.matrixWorld.elements], obj: [...obj.matrix.elements], llave: luzPlano(p, u).llave, anim: s.anim });
  }
  const { luz, temp } = luzPlano(p, 0);
  return {
    W, H, fov: FOV, offset: camaraPlano(p, 0, caja, [0, 0, 0]).offset,
    sujeto: p.sujeto, modelo: p.modelo, semilla: p.semilla, suelo: sueloDe(p),
    luz, temp, acento: plan.paleta.acento, fondo: plan.paleta.fondo[0],
    extra: { giro: 2 + rng(p.semilla + 5)() * 3 }, cuadros, ...extra,
    // Recetas declarativas: la malla exacta de three.js (mismas piezas, grupos y materiales).
    piezas: SUJETOS_DECLARATIVOS.has(p.sujeto) ? exportarBlender(armadoDe(p)) : undefined,
  };
}

function vramUsada() {
  const r = spawnSync("nvidia-smi", ["--query-gpu=memory.used", "--format=csv,noheader,nounits"], { encoding: "utf8" });
  const v = parseInt(r.stdout ?? "", 10);
  return Number.isFinite(v) ? v : null;
}

/** Corre Blender sobre un JSON con límite de tiempo y de VRAM. */
export function correrBlender(specPath, dir, { limiteS, vramMaxMb = 7000, log }) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    let vramMax = vramUsada() ?? 0, motivo = null, salida = "";
    const hijo = spawn(BLENDER, ["-b", "--factory-startup", "--python", SCRIPT, "--", specPath, dir], { windowsHide: true });
    const leer = (d) => { salida += d; const l = String(d).match(/CUADRO \d+\/\d+ [\d.]+s/g); if (l && log) log(l.at(-1)); };
    hijo.stdout.on("data", leer); hijo.stderr.on("data", (d) => { salida += d; });
    const vigia = setInterval(() => {
      const v = vramUsada(); if (v != null) vramMax = Math.max(vramMax, v);
      if (v != null && v > vramMaxMb) { motivo = `VRAM ${v} MB > ${vramMaxMb} MB`; hijo.kill(); }
      if ((Date.now() - t0) / 1000 > limiteS) { motivo = `se pasó de ${limiteS} s`; hijo.kill(); }
    }, 1000);
    hijo.on("close", (codigo) => {
      clearInterval(vigia);
      const segundos = (Date.now() - t0) / 1000;
      if (!motivo && codigo !== 0) motivo = `Blender salió con código ${codigo}`;
      if (!motivo && !/LISTO/.test(salida)) motivo = "Blender no terminó el plano";
      fs.writeFileSync(path.join(dir, "blender.log"), salida);
      resolve({ ok: !motivo, motivo, segundos: +segundos.toFixed(1), vramMaxMb: vramMax });
    });
  });
}

/**
 * Rueda en Blender los planos protagonistas del plan y marca `p.blender` en los que salieron bien.
 * Devuelve el informe por plano (motor final, tiempo, VRAM, motivo de respaldo).
 */
export async function planosBlender(plan, { nombre, pub, trabajo, segPorSegundo = 30, vramMaxMb = 7000, solo } = {}) {
  const informe = [];
  for (const p of plan.planos) {
    if (p.capa !== "protagonista") continue;
    const fila = { plano: p.i + 1, visual: p.visual, sujeto: p.sujeto, dur_s: +p.dur.toFixed(2) };
    if (!SUJETOS_BLENDER.has(p.sujeto)) { informe.push({ ...fila, motor: "three.js", motivo: "sin modelo Blender para este sujeto" }); continue; }
    if (!fs.existsSync(BLENDER)) { informe.push({ ...fila, motor: "three.js", motivo: "Blender no está instalado" }); continue; }
    const dir = path.join(trabajo, `plano-${p.i + 1}`);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const spec = especPlano(plan, p, solo ? { solo } : {});
    const specPath = path.join(dir, "plano.json");
    fs.writeFileSync(specPath, JSON.stringify(spec));
    const limiteS = Math.max(90, Math.round(p.dur * segPorSegundo + 40)); // + arranque de Blender y compilación de sombreadores
    process.stdout.write(`Blender plano ${p.i + 1} (${p.sujeto}, ${spec.cuadros.length} cuadros, límite ${limiteS} s): `);
    const r = await correrBlender(specPath, dir, { limiteS, vramMaxMb, log: (l) => process.stdout.write(`${l} · `) });
    const pngs = fs.readdirSync(dir).filter((f) => /^f_\d{4}\.png$/.test(f));
    const completos = pngs.length === (solo ? solo.filter((i) => i < spec.cuadros.length).length : spec.cuadros.length);
    if (r.ok && completos) {
      const carpeta = `blender/${nombre}/plano-${p.i + 1}`;
      const destino = path.join(pub, carpeta);
      fs.rmSync(destino, { recursive: true, force: true }); fs.mkdirSync(destino, { recursive: true });
      for (const f of pngs) fs.copyFileSync(path.join(dir, f), path.join(destino, f));
      p.blender = { carpeta, cuadros: spec.cuadros.length };
      informe.push({ ...fila, motor: "blender-eevee", cuadros: spec.cuadros.length, render_s: r.segundos, s_por_segundo_video: +(r.segundos / p.dur).toFixed(1), vram_max_mb: r.vramMaxMb });
      console.log(`listo en ${r.segundos} s (VRAM máx. ${r.vramMaxMb} MB)`);
    } else {
      delete p.blender;
      const motivo = r.motivo ?? `faltan cuadros (${pngs.length}/${spec.cuadros.length})`;
      informe.push({ ...fila, motor: "three.js", motivo, render_s: r.segundos, vram_max_mb: r.vramMaxMb });
      console.log(`FALLÓ (${motivo}): el plano vuelve a three.js`);
    }
  }
  return informe;
}
