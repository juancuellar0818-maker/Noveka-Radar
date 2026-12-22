// Convierte un guion con lineas {s0,s1,voz,se_ve,texto,sonido} en pieza de ventanas de 3 s. La voz se reparte por tiempo dentro de cada línea.
// Uso: node desde-guion.mjs <guion.json> <pieza.json>
import fs from "node:fs"; const G = JSON.parse(fs.readFileSync(process.argv[2])), n = Math.ceil(G.dur / 3), V = [];
for (let i = 0; i < n; i++) { const a = i * 3, b = Math.min(a + 3, G.dur), d = G.lineas.filter((l) => l.s0 < b - .15 && l.s1 > a + .15), voz = d.map((l) => { const w = (l.voz || "").split(/\s+/).filter(Boolean); return w.filter((_, k) => { const t = l.s0 + (k + .5) / w.length * (l.s1 - l.s0); return t >= a && t < b; }).join(" "); }).filter(Boolean).join(" "), j = (k) => [...new Set(d.map((l) => l[k]).filter(Boolean))].join(" | "); V.push({ voz, ve: j("se_ve"), texto: j("texto"), audio: j("sonido") }); }
fs.writeFileSync(process.argv[3], JSON.stringify({ id: G.id, dur: G.dur, ventanas: V }, null, 1));
