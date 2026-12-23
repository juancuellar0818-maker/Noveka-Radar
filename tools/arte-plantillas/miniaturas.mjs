// Actualiza las capturas de la landing (public/ejemplos/<estilo>-desktop.webp y -movil.webp).
// Uso, con el sitio corriendo: node tools/arte-plantillas/miniaturas.mjs http://localhost:3000
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://localhost:3000";
const out = path.join(path.dirname(new URL(import.meta.url).pathname), "../../public/ejemplos");
const estilos = ["minimalista", "editorial", "oscuro-premium", "juvenil", "organico", "liquid-glass"];
const css = "[role=region],nextjs-portal{display:none!important}[data-reveal]{opacity:1!important;transition:none!important}";
const b = await chromium.launch();
await Promise.all(estilos.map(async (s) => {
  for (const [t, width, height, dsf, w] of [["desktop", 1440, 900, 1, 1440], ["movil", 390, 844, 2, 520]]) {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dsf, reducedMotion: "reduce" });
    await p.goto(`${base}/ejemplos/${s}`, { timeout: 90000 });
    await p.addStyleTag({ content: css });
    await p.waitForTimeout(1200);
    const png = `/tmp/mini-${s}-${t}.png`;
    await p.screenshot({ path: png });
    execFileSync("convert", [png, "-resize", `${w}x`, "-quality", "82", path.join(out, `${s}-${t}.webp`)]);
    await p.close();
  }
}));
await b.close();
