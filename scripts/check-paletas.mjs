// Verifica el contraste (AA, 4.5:1) de las paletas de src/plantillas/paletas.ts.
// Uso: node --experimental-strip-types scripts/check-paletas.mjs
import { PALETTES } from "../src/plantillas/paletas.ts";

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, pa) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * pa + parseInt(b.slice(i, i + 2), 16) * (1 - pa)).toString(16).padStart(2, "0")).join("");

const SURFACES = {
  minimalista: ["--bg", "--alt"], editorial: ["--paper", "--paper2"], juvenil: ["--paper", "--band"],
  organico: ["--cream", "--sand", "--card"], "oscuro-premium": ["--bg", "--bg2", "--bg3"], "liquid-glass": ["--bg", "--bg2"],
};
let bad = 0;
for (const [style, list] of Object.entries(PALETTES)) {
  for (const p of list) {
    const checks = [["botón (onPrimary/primary)", p.onPrimary, p.primary]];
    const v = p.vars ?? {};
    const textBrand = style === "liquid-glass" ? mix(p.primary, "#F8FAFC", 0.62) : p.primary;
    for (const s of SURFACES[style]) {
      checks.push([`marca sobre ${s}`, textBrand, v[s]]);
      if (v["--ink"]) checks.push([`texto sobre ${s}`, v["--ink"], v[s]]);
      if (v["--muted"]) checks.push([`texto suave sobre ${s}`, v["--muted"], v[s]]);
    }
    for (const [label, fg, bg] of checks) {
      const r = ratio(fg, bg);
      if (r < 4.5) { bad++; console.log(`✗ ${style}/${p.id}: ${label} ${r.toFixed(2)}`); }
    }
  }
}
console.log(bad ? `${bad} combinaciones bajo 4.5:1` : "Todas las paletas cumplen AA (4.5:1).");
process.exit(bad ? 1 : 0);
