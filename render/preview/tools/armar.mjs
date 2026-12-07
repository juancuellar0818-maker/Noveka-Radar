// Arma un video: plantilla v2 + voz real (public/voz.json) + configuración (JSON) -> videos/<salida>.tsx
// Uso: node tools/armar.mjs tools/config-ferreteria.json videos/11.tsx
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const [cfgPath, outPath] = process.argv.slice(2);
if (!cfgPath || !outPath) {
  console.error("Uso: node tools/armar.mjs <config.json> <salida.tsx>");
  process.exit(1);
}
const tpl = fs.readFileSync(path.resolve(root, "../../.claude/skills/diseno-noveka/templates/NovekaVideo.v2.template.tsx"), "utf8");
const voz = JSON.parse(fs.readFileSync(path.resolve(root, "public/voz.json"), "utf8"));
const cfg = JSON.parse(fs.readFileSync(path.resolve(root, cfgPath), "utf8"));

const vozData = { durationSec: voz.durationSec, words: voz.words.map((w) => ({ w: w.w, start: w.start, end: w.end, scene: w.scene })) };
const j = (v) => JSON.stringify(v, null, 2);
const block = `// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = ${JSON.stringify(vozData)};

const KEYWORDS: string[] = ${JSON.stringify(cfg.keywords)};

const BRAND = ${j(cfg.brand)};

const CHAT: Msg[] = ${j(cfg.chat)};

const ESCENAS: Scene[] = ${j(cfg.escenas)};
// ▲▲▲ Fin de lo que cambia por video ▲▲▲`;

const a = tpl.indexOf("// ▼▼▼");
const bMark = "// ▲▲▲ Fin de lo que cambia por video ▲▲▲";
const b = tpl.indexOf(bMark);
if (a < 0 || b < 0) throw new Error("No encuentro las marcas ▼▼▼ / ▲▲▲ en la plantilla");
const out = tpl.slice(0, a) + block + tpl.slice(b + bMark.length);
fs.writeFileSync(path.resolve(root, outPath), out);
console.log("OK", outPath, out.length, "bytes");
