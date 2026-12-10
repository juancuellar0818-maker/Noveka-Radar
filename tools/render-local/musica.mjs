// Música propia para los anuncios (sin descargas ni licencias de terceros): 3 pistas de 60 s,
// sintetizadas con fórmulas y semilla fija. Salen en public/musica/{pulso,ambiente,tension}.wav
// (estéreo, 44,1 kHz). Uso: node musica.mjs
// pulso: 100 bpm, bajo + bombo suave + acordes; ambiente: pad lento sin percusión; tension: 90 bpm, menor, pulso de corcheas.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "public", "musica");
const SR = 44100, DUR = 60;

function azar(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const nota = (m) => 440 * Math.pow(2, (m - 69) / 12);

function wav(archivo, L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  let pico = 1e-6; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  const k = 0.89 / pico;
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4); b.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4); }
  fs.writeFileSync(archivo, b);
}

function pista({ bpm, acordes, percusion, corcheas, semilla }) {
  const n = SR * DUR, L = new Float32Array(n), R = new Float32Array(n);
  const r = azar(semilla);
  const beat = 60 / bpm, compas = beat * 4;
  // Pad: 3 voces por acorde, ligeramente desafinadas a izquierda y derecha, con envolvente lenta.
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const c = acordes[Math.floor(t / (compas * 2)) % acordes.length];
    const fase = (t % (compas * 2)) / (compas * 2);
    const env = Math.min(1, fase * 6) * (1 - Math.max(0, fase - 0.85) / 0.15 * 0.6);
    let l = 0, rr = 0;
    c.forEach((m, j) => {
      const f = nota(m);
      l += Math.sin(2 * Math.PI * f * 0.998 * t + j) * (0.16 + 0.04 * Math.sin(t * 0.7 + j));
      rr += Math.sin(2 * Math.PI * f * 1.002 * t + j * 2) * (0.16 + 0.04 * Math.cos(t * 0.6 + j));
      // armónico suave para que no suene a seno puro
      l += Math.sin(4 * Math.PI * f * t) * 0.03; rr += Math.sin(4 * Math.PI * f * t + 1) * 0.03;
    });
    L[i] += l * env * 0.6; R[i] += rr * env * 0.6;
    // Bajo: fundamental del acorde, una octava abajo, en negras.
    const enBeat = t % beat;
    const fb = nota(c[0] - 12);
    const eb = Math.exp(-enBeat * 3.5) * (percusion || corcheas ? 1 : 0.35);
    const bajo = Math.sin(2 * Math.PI * fb * t) * eb * 0.32;
    L[i] += bajo; R[i] += bajo;
    if (percusion) {
      // Bombo suave en 1 y 3; aro (ruido corto) en 2 y 4.
      const nb = Math.floor(t / beat) % 4;
      if (nb === 0 || nb === 2) { const k = Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-enBeat * 30)) * enBeat) * Math.exp(-enBeat * 9) * 0.55; L[i] += k; R[i] += k; }
      if (nb === 1 || nb === 3) { const s = (r() * 2 - 1) * Math.exp(-enBeat * 28) * 0.12; L[i] += s * 0.9; R[i] += s; }
    }
    if (corcheas) {
      const ec = t % (beat / 2);
      const p = Math.sin(2 * Math.PI * nota(c[2] + 12) * t) * Math.exp(-ec * 14) * 0.09;
      L[i] += p * (Math.floor(t / (beat / 2)) % 2 ? 0.6 : 1); R[i] += p * (Math.floor(t / (beat / 2)) % 2 ? 1 : 0.6);
    }
  }
  // Entrada y salida suaves (el video corta donde quiera; la mezcla hace el fundido final).
  for (let i = 0; i < SR * 0.4; i++) { const g = i / (SR * 0.4); L[i] *= g; R[i] *= g; }
  return [L, R];
}

fs.mkdirSync(SALIDA, { recursive: true });
const PISTAS = {
  pulso: { bpm: 100, acordes: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], percusion: true, corcheas: false, semilla: 11 },
  ambiente: { bpm: 70, acordes: [[50, 57, 62], [55, 59, 62], [52, 55, 59], [48, 55, 60]], percusion: false, corcheas: false, semilla: 22 },
  tension: { bpm: 90, acordes: [[57, 60, 64], [57, 60, 65], [55, 58, 62], [52, 56, 59]], percusion: false, corcheas: true, semilla: 33 },
};
for (const [nombre, cfg] of Object.entries(PISTAS)) {
  const [L, R] = pista(cfg);
  wav(path.join(SALIDA, `${nombre}.wav`), L, R);
  console.log("ok", nombre);
}
