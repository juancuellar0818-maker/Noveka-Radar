#!/usr/bin/env node
// Revisión automática de un guion de Noveka (fase 3).
// Uso: node .claude/skills/guion-noveka/scripts/revisar-guion.mjs <guion.json> [--tipo historia|anuncio|tecnico]
//   <guion.json> es la salida del Guionista ({script_json, voice_text, revision}) o un VideoScriptV2 suelto.
// Rechaza (sale con código 1) si encuentra:
//   1. Tono de folleto ("soluciones integrales", "lleva tu negocio al siguiente nivel"...).
//   2. Promesas sin respaldo (porcentajes, "duplica tus ventas", "garantizado", "nunca más"...).
//   3. Más de 2 frases que nombran a Noveka (o al asistente vendido como producto) en una historia.
//   4. Sin conflicto: la primera frase no tiene tensión (pérdida, espera, choque, "pero", "nadie"...).
// Avisa (no rechaza) si una historia/serie no trae la línea de cuarta pared o si el arco no tiene giro.
import fs from "node:fs";

const [, , archivo, ...resto] = process.argv;
if (!archivo) {
  console.error("Uso: node revisar-guion.mjs <guion.json> [--tipo historia|anuncio|tecnico]");
  process.exit(2);
}
const flag = resto.indexOf("--tipo");
const entrada = JSON.parse(fs.readFileSync(archivo, "utf8"));
const guion = entrada.script_json ?? entrada;
const escenas = Array.isArray(guion.scenes) ? guion.scenes : [];
const textoVoz = escenas.map((e) => e.voiceover ?? "").join(" ");
const piezas = [textoVoz, ...escenas.map((e) => e.on_screen_headline ?? ""), guion.caption_and_hashtags?.post_copy ?? ""];
const textoTodo = piezas.join(" / ");

const fmt = `${guion.format_type ?? ""} ${entrada.revision?.estructura ?? ""} ${entrada.revision?.tono ?? ""}`.toLowerCase();
const tipo = flag >= 0 ? resto[flag + 1] : /historia|serie|conmovedor/.test(fmt) ? "historia" : /tecnic/.test(fmt) ? "tecnico" : "anuncio";

const sinTildes = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const frases = (s) => s.split(/(?<=[.!?…])\s+|\s*\/\s*/).map((x) => x.trim()).filter(Boolean);

const FOLLETO = [
  "soluciones integrales", "solucion integral", "siguiente nivel", "lleva tu negocio", "potencia tu negocio", "potenciamos",
  "transforma tu negocio", "transformacion digital", "a otro nivel", "de vanguardia", "innovador", "innovadora", "revolucion",
  "lider en", "lideres en", "la mejor solucion", "calidad garantizada", "somos expertos", "somos la agencia", "nuestros servicios",
  "no esperes mas", "que esperas", "contactanos ya", "aprovecha ya", "impulsa tus ventas", "maximiza", "optimiza tus procesos",
  "experiencia unica", "sin igual", "inigualable", "todo en uno",
];
const PROMESAS = [
  /\d+\s*(%|por ciento)/, /\b(duplica|triplica|multiplica)\w*/, /garantiza\w*/, /\bnunca (mas|vas a perder)/, /\b100\s*%/,
  /\bmas (ventas|clientes)\b/, /\baumenta\w* (tus|las) ventas/, /\bvende\w* el doble/, /\bsin (perder|fallar) (ni )?un(a)? (solo )?(cliente|venta)/,
  /\b(cero|0) (clientes|ventas) perdid/, /\bresultados (garantizados|inmediatos)/, /\bse paga solo/,
];
const CONFLICTO = [
  /\bpero\b/, /\bnadie\b/, /\bno\b/, /\bnunca\b/, /\bsin\b/, /\bse fue\b/, /\bse le fue/, /\bperdi/, /\btarde\b/, /\bespera/, /\bmismo/,
  /\bdos\b.*\bmisma\b/, /\bya no\b/, /\bvacia?\b/, /\bse queda/, /\bsonando\b/, /\bvibra/, /\bmedianoche\b/, /\bdiez veces\b/, /\bcuarenta\b/,
  /\bcincuenta\b/, /\bonce\b/, /\bfila\b/, /\bolvid/, /\bcancel/, /\brot[ao]\b/, /\bequivocad/, /\botro lado\b/, /\bcon una mano\b/,
];
const MARCA = /\bnoveka\b|\bcon (un|el) asistente\b|\bnuestro asistente\b|\bnuestro bot\b/;
const CUARTA = /asi lo armaron|link en la bio|enlace en la bio/;

const rechazos = [];
const avisos = [];

const sT = sinTildes(textoTodo);
const folleto = FOLLETO.filter((f) => sT.includes(f));
if (folleto.length) rechazos.push(`Tono de folleto: ${folleto.map((f) => `"${f}"`).join(", ")}. Cuéntalo como escena, no como eslogan.`);

const promesas = [];
for (const fr of piezas.flatMap(frases)) {
  const f = sinTildes(fr);
  if (PROMESAS.some((r) => r.test(f)) && !/ejemplo|supuesto/.test(f)) promesas.push(fr);
}
if (promesas.length) rechazos.push(`Promesa sin respaldo: ${promesas.map((p) => `"${p}"`).join(" | ")}. Di lo que hace el asistente, no el resultado.`);

const frasesVoz = frases(textoVoz);
const conMarca = frasesVoz.filter((f) => MARCA.test(sinTildes(f)));
if (tipo === "historia" && conMarca.length > 2) rechazos.push(`Noveka o "el asistente" aparece en ${conMarca.length} frases (máximo 2 en historias): ${conMarca.map((p) => `"${p}"`).join(" | ")}`);
if (tipo !== "historia" && conMarca.length > 3) avisos.push(`La marca aparece en ${conMarca.length} frases; en anuncios conviene 1–3.`);

const primera = sinTildes(frasesVoz[0] ?? guion.hook_3s?.spoken ?? "");
if (!primera) rechazos.push("No hay voz en la escena 1.");
else if (!CONFLICTO.some((r) => r.test(primera))) rechazos.push(`Sin conflicto en la primera frase: "${frasesVoz[0]}". Abre con la pérdida, la espera o el choque.`);
if (primera && MARCA.test(primera)) rechazos.push("La marca aparece en el gancho; va después de la mitad.");

if (tipo === "historia") {
  if (!CUARTA.test(sinTildes(textoVoz + " " + JSON.stringify(entrada.revision ?? {})))) avisos.push('Historia sin cuarta pared: agrega "Sí, así lo armaron. Link en la bio." antes del CTA (solo series F13).');
  const mitad = frasesVoz.slice(Math.floor(frasesVoz.length / 3), Math.ceil((frasesVoz.length * 2) / 3)).map(sinTildes).join(" ");
  if (!/\b(pero|y lo peor|hasta que|entonces|ahi fue|por eso|esa noche)\b/.test(mitad)) avisos.push("No se ve un giro a mitad del video (pero / hasta que / y lo peor).");
}

const r = { archivo, tipo, frases: frasesVoz.length, frases_con_marca: conMarca.length, aprobado: rechazos.length === 0, rechazos, avisos };
console.log(JSON.stringify(r, null, 2));
process.exit(rechazos.length ? 1 : 0);
