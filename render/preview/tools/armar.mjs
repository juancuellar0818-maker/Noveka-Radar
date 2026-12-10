// Arma un video: plantilla v2 + voz real (public/voz.json) + configuración (JSON) -> videos/<salida>.tsx
// Uso: node tools/armar.mjs tools/config-ferreteria.json videos/11.tsx [voces/<carpeta>/voz.json]
// Con "plantilla": "historia" en la config usa NovekaHistoria.template.tsx (formato 2, historias de emprendedores y serie).
// Con "plantilla": "anuncio" usa NovekaAnuncio.template.tsx (F14, anuncio en motion graphics).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const [cfgPath, outPath, vozPath = "public/voz.json"] = process.argv.slice(2);
if (!cfgPath || !outPath) {
  console.error("Uso: node tools/armar.mjs <config.json> <salida.tsx>");
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.resolve(root, cfgPath), "utf8"));
const historia = cfg.plantilla === "historia";
const anuncio = cfg.plantilla === "anuncio"; // F14: motion graphics (golpe, chat 3D, comparar, flujo, dato, cta)
const tplName = historia ? "NovekaHistoria.template.tsx" : anuncio ? "NovekaAnuncio.template.tsx" : "NovekaVideo.v2.template.tsx";
const tpl = fs.readFileSync(path.resolve(root, "../../.claude/skills/diseno-noveka/templates", tplName), "utf8").split("\r\n").join("\n");
const voz = JSON.parse(fs.readFileSync(path.resolve(root, vozPath), "utf8"));

const vozData = { durationSec: voz.durationSec, words: voz.words.map((w) => ({ w: w.w, start: w.start, end: w.end, scene: w.scene })) };
const DEFAULT_BRAND = {
  chatTitle: "Cliente",
  product: { icon: "drill", name: "Producto de ejemplo", ref: "REF-001 · ref. de ejemplo", stock: "Hay disponible" },
  slots: ["Entiende", "Catálogo", "Agenda", "Seguimiento", "Te la pasa", "Tablero"],
  ctaWord: "PIEZA",
  ctaResource: "Checklist gratis: las 6 piezas de un WhatsApp que vende",
  footer: "Datos de ejemplo",
  reloj: { titulo: "Tiempo sin respuesta", valor: "1 h", sub: "sin leer", pie: "Se fue a otro negocio" },
  aviso: { titulo: "Aviso al mostrador", nombre: "Cliente", inicial: "C", mensaje: "Pide algo que no está en el catálogo.", pie: "Resumen listo para una persona" },
  toon: { piel: "#F3B27A", pelo: "#4A2E22", camisa: "#2F5FA8", acc: "chaleco", accColor: "#EA7A1F", pared: ["#1A2547", "#0E1630"], mostrador: ["#D9AE78", "#8A5A32"], estante: true, prop: "caja", mirarEn: "mensaje", sudarEn: "cobrando", mensajeCel: "¿Tienen…?" },
};
const merge = (a, b) => Object.fromEntries(Object.keys({ ...a, ...b }).map((k) => [k, a[k] && b?.[k] && typeof a[k] === "object" && !Array.isArray(a[k]) ? merge(a[k], b[k]) : b?.[k] ?? a[k]]));
const DEFAULT_BRAND_HISTORIA = { ctaWord: "PIEZA", ctaResource: "", etiqueta: "Historia de ejemplo · personajes ficticios", ctaSub: "y te decimos cómo", ctaModo: "comenta", serie: "", capitulo: "" };
const DEFAULT_BRAND_ANUNCIO = { ctaWord: "PIEZA", ctaSub: "y te decimos cómo", marca: "noveka", pie: "Datos de ejemplo" };
cfg.brand = historia ? merge(DEFAULT_BRAND_HISTORIA, cfg.brand) : anuncio ? merge(DEFAULT_BRAND_ANUNCIO, cfg.brand) : merge(DEFAULT_BRAND, cfg.brand);
const j = (v) => JSON.stringify(v, null, 2);
const block = `// ▼▼▼ El Diseñador cambia esto por video ▼▼▼
const VOZ: VozData = ${JSON.stringify(vozData)};

const KEYWORDS: string[] = ${JSON.stringify(cfg.keywords)};

const BRAND = ${j(cfg.brand)};

${historia || anuncio ? "" : `const CHAT: Msg[] = ${j(cfg.chat)};\n\n`}const ESCENAS: Scene[] = ${j(cfg.escenas)};
// ▲▲▲ Fin de lo que cambia por video ▲▲▲`;

const a = tpl.indexOf("// ▼▼▼");
const bMark = "// ▲▲▲ Fin de lo que cambia por video ▲▲▲";
const b = tpl.indexOf(bMark);
if (a < 0 || b < 0) throw new Error("No encuentro las marcas ▼▼▼ / ▲▲▲ en la plantilla");
const out = tpl.slice(0, a) + block + tpl.slice(b + bMark.length);
fs.writeFileSync(path.resolve(root, outPath), out);
console.log("OK", outPath, out.length, "bytes");
