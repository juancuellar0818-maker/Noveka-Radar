#!/usr/bin/env node
// Chequeo automático de veracidad y coherencia para el formato 4, "Datos curiosos".
// Uso: node .claude/skills/guion-noveka/scripts/revisar-dato.mjs <guion.json> [--usados <remates-usados.json>]
//   <guion.json> es la salida del Guionista: { script_json, voice_text, revision }.
//   Por defecto lee los remates usados de ../references/remates-usados.json.
// Sale con código 1 (rechazado) si encuentra cualquiera de estos problemas:
//   VERACIDAD
//   1. Un dato sin 2 fuentes completas (url, editor, fecha de consulta AAAA-MM-DD, cita textual) o con
//      las dos fuentes del mismo dominio o del mismo editor (no son independientes).
//   2. Confianza "baja" o ausente.
//   3. Un número dicho (en letras o cifras) o escrito en pantalla que no aparece en ninguna cita de las fuentes.
//   4. Absolutos sin respaldo ("siempre", "nunca", "todos", "nadie", "el único", "el más … del mundo"…),
//      salvo que la palabra esté en una cita o vaya entre comillas como la frase del mito que se juzga.
//   5. Temas prohibidos: salud, política, religión, tragedias (lista revisable más abajo).
//   6. El video no cita la fuente ("Fuente: …" en pantalla o en la descripción).
//   7. Un mito presentado sin decir que es mito; un dato que depende de la fecha sin el año en pantalla.
//   COHERENCIA Y FORMATO
//   8. Una escena sin ficha de coherencia (ancla dentro de la voz, qué se ve, por qué lo ilustra).
//   9. Gancho sin duda concreta (pregunta visible), "¿Sabías que…?" o frases de clickbait.
//  10. Texto de pantalla largo (más de 6 palabras), duración fuera de 15–30 s, voz fuera de 45–80 palabras.
//  11. Sin revelación después de la mitad, sin bucle, más de un CTA, CTA con trampa, puente a Noveka en carril amplio,
//      remate que no está en la caja o que se usó en los últimos 10 guiones.
// Avisos (no rechazan): posibles nombres de personas, mitología en civilizaciones, números marcados como contexto.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const [, , archivo, ...resto] = process.argv;
if (!archivo) {
  console.error("Uso: node revisar-dato.mjs <guion.json> [--usados <remates-usados.json>]");
  process.exit(2);
}
const iU = resto.indexOf("--usados");
const archivoUsados = iU >= 0 ? resto[iU + 1] : path.join(aqui, "..", "references", "remates-usados.json");
const archivoCaja = path.join(aqui, "..", "references", "caja-remates.md");

const leerJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));
const entrada = leerJson(archivo);
const guion = entrada.script_json ?? {};
const rev = entrada.revision ?? {};
const escenas = Array.isArray(guion.scenes) ? guion.scenes : [];

const sinTildes = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palabras = (s) => String(s ?? "").trim().split(/\s+/).filter(Boolean);
const frases = (s) => String(s ?? "").split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);

const rechazos = [];
const avisos = [];

// ---------- números: cifras y números en letras (español) ----------
const UNIDADES = { cero: 0, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11,
  doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20,
  veintiuno: 21, veintiuna: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
  veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70,
  ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300,
  cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600,
  setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900 };
const UNO = new Set(["un", "uno", "una"]);

/** Devuelve los valores numéricos de un texto: cifras ("1.500", "1,5", "2026") y números en letras ("mil quinientos"). */
function numeros(texto) {
  const t = sinTildes(texto)
    .replace(/#\s?\d+/g, " ") // "#3" = capítulo de la serie, no es dato
    .replace(/\b(capitulo|episodio)\s+\d+/g, " ");
  const vals = [];
  // Cifras
  for (const m of t.matchAll(/\d+(?:[.,]\d+)*/g)) {
    let s = m[0];
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    const v = Number(s);
    if (Number.isFinite(v)) vals.push(v);
  }
  // Letras
  const tok = t.replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter(Boolean);
  let total = 0, actual = 0, hay = false, soloUno = false;
  const cerrar = () => {
    if (hay && !soloUno) vals.push(total + actual);
    total = 0; actual = 0; hay = false; soloUno = false;
  };
  for (let i = 0; i < tok.length; i++) {
    const w = tok[i];
    if (w in UNIDADES) { actual += UNIDADES[w]; hay = true; soloUno = false; continue; }
    if (UNO.has(w)) {
      const sig = tok[i + 1];
      if (sig === "mil" || sig === "millon" || sig === "millones") { actual += 1; hay = true; soloUno = false; }
      else if (hay) { actual += 1; } // "treinta y uno"
      else cerrar();
      continue;
    }
    if (w === "y" && hay && tok[i + 1] && (tok[i + 1] in UNIDADES || UNO.has(tok[i + 1]))) continue;
    if (w === "mil") { total += (actual || 1) * 1000; actual = 0; hay = true; soloUno = false; continue; }
    if (w === "millon" || w === "millones") { total = (total + (actual || 1)) * 1_000_000; actual = 0; hay = true; continue; }
    cerrar();
  }
  cerrar();
  return vals;
}

// ---------- 1, 2. fichas de verificación ----------
const fichas = Array.isArray(rev.verificacion) ? rev.verificacion : [];
const fechaOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s ?? ""));
const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
if (!fichas.length) rechazos.push("No hay ficha de verificación (revision.verificacion). Sin fuentes no hay dato.");
const citas = [];
fichas.forEach((f, i) => {
  const n = `Dato ${i + 1}`;
  if (!f.dato) rechazos.push(`${n}: falta la frase del dato.`);
  const fu = Array.isArray(f.fuentes) ? f.fuentes : [];
  const completas = fu.filter((x) => /^https?:\/\//.test(x.url ?? "") && x.editor && fechaOk(x.consultado) && String(x.cita ?? "").trim().length >= 10);
  if (completas.length < 2) rechazos.push(`${n}: tiene ${completas.length} fuente(s) completa(s); hacen falta 2 con url, editor, fecha de consulta (AAAA-MM-DD) y cita textual.`);
  const doms = new Set(completas.map((x) => dominio(x.url)));
  const eds = new Set(completas.map((x) => sinTildes(x.editor).trim()));
  if (completas.length >= 2 && (doms.size < 2 || eds.size < 2)) rechazos.push(`${n}: las fuentes no son independientes (mismo dominio o mismo editor).`);
  if (!["alta", "media"].includes(f.confianza)) rechazos.push(`${n}: confianza "${f.confianza ?? "sin dato"}"; solo se publica con alta o media.`);
  if (f.depende_de_fecha && !/\b(19|20)\d{2}\b/.test(String(f.rotulo_en_pantalla ?? ""))) rechazos.push(`${n}: depende de la fecha y el rótulo en pantalla no trae el año.`);
  for (const x of fu) citas.push(String(x.cita ?? ""));
});

// Textos del video
const voz = escenas.map((e) => e.voiceover ?? "").join(" ");
const pantalla = [guion.hook_3s?.on_screen_text, guion.title, ...escenas.map((e) => e.on_screen_headline)].filter(Boolean).join(" / ");
const copy = guion.caption_and_hashtags?.post_copy ?? "";
const todo = `${voz} / ${pantalla} / ${copy}`;
const tTodo = sinTildes(todo);

// ---------- 3. números ----------
const valoresCitas = new Set(citas.flatMap(numeros));
const contexto = new Map((Array.isArray(rev.numeros_contexto) ? rev.numeros_contexto : [])
  .filter((x) => String(x.porque ?? "").length >= 15).map((x) => [Number(x.numero), x.porque]));
if (contexto.size > 2) rechazos.push("Más de 2 números marcados como contexto: un dato curioso no necesita tantos números sin fuente.");
const sinFuente = [];
const vistos = new Set();
for (const [donde, texto] of [["voz", voz], ["pantalla", pantalla], ["descripción", copy.replace(/#\S+/g, " ")]]) {
  for (const v of numeros(texto)) {
    const k = `${donde}:${v}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (valoresCitas.has(v)) continue;
    if (contexto.has(v)) { avisos.push(`El ${v} (${donde}) no está en las citas; marcado como contexto: ${contexto.get(v)}`); continue; }
    sinFuente.push(`${v} (${donde})`);
  }
}
if (sinFuente.length) rechazos.push(`Números que no aparecen en ninguna cita de las fuentes: ${sinFuente.join(", ")}. Agrega la cita textual o quita el número.`);

// ---------- 4. absolutos ----------
const ABSOLUTOS = [/\bsiempre\b/, /\bnunca\b/, /\bjamas\b/, /\btodos\b/, /\btodas\b/, /\btodo el mundo\b/, /\bnadie\b/,
  /\bninguno\b/, /\bninguna\b/, /\b(el|la|los|las) unic[oa]s?\b/, /\b(el|la) (mas|menos) \w+ del mundo\b/,
  /\b(el|la) (mayor|mejor|peor) del mundo\b/, /\bcualquiera lo sabe\b/];
const citasT = sinTildes(citas.join(" "));
const esMito = fichas.some((f) => f.es_mito);
const sinComillas = (s) => s.replace(/["“”«»][^"“”«»]*["“”«»]/g, " ");
const absolutos = [];
for (const fr of [...frases(voz), ...pantalla.split(" / "), ...frases(copy)]) {
  // "casi nunca", "casi todos"… ya están matizados: no cuentan como absolutos.
  const libre = sinTildes(esMito ? sinComillas(fr) : fr).replace(/\bcasi (nunca|siempre|todos|todas|nadie|ninguno|ninguna)\b/g, " ");
  for (const r of ABSOLUTOS) {
    const m = libre.match(r);
    if (m && !citasT.includes(m[0])) absolutos.push(`"${fr}" (${m[0]})`);
  }
}
if (absolutos.length) rechazos.push(`Absolutos sin respaldo en las citas: ${absolutos.join(" | ")}. Matiza ("casi", "la mayoría", "según…") o cita la fuente que lo dice así.`);

// ---------- 5. temas prohibidos ----------
const PROHIBIDOS = {
  salud: [/\benfermedad/, /\bcancer\b/, /\bdiabetes\b/, /\bvacuna/, /\bmedicament/, /\bsintoma/, /\bcovid/, /\bvirus\b/,
    /\bobesidad\b/, /\badelgaz/, /\bdieta\b/, /\btratamiento\b/, /\bcurar?\b/, /\bsalud\b/, /\bdepresion\b/, /\bansiedad\b/,
    /\bembaraz/, /\bpastilla/, /\bdroga/],
  politica: [/\bpresident[ea]/, /\belecciones?\b/, /\bcongreso\b/, /\bsenad/, /\bcandidat/, /\bpartido politico/, /\balcalde/,
    /\bgobernador/, /\bministr[oa]\b/, /\bpolitic/, /\bpetro\b/, /\buribe\b/],
  religion: [/\bdios\b/, /\bbiblia/, /\bjesus\b/, /\bcristo\b/, /\biglesia/, /\bmisa\b/, /\brez(ar|o|an)\b/, /\boracion/,
    /\bnovena/, /\bvirgen\b/, /\breligio/, /\bevangel/, /\bcatolic/, /\bcristian/, /\bmusulman/, /\bislam/, /\bjudi[oa]/,
    /\bbudis/, /\bsacerdote/, /\bpastor\b/],
  tragedias: [/\bterremoto/, /\bsismo/, /\btsunami/, /\bhuracan/, /\binundacion/, /\btragedia/, /\bmasacre/, /\batentado/,
    /\bguerra/, /\bbombard/, /\bmuert[oae]/, /\bmurier/, /\bsuicid/, /\basesin/, /\bsecuestr/, /\baccidente/, /\bvictima/,
    /\bdesastre/, /\bgenocid/, /\besclav/],
};
const tradicionCultural = rev.subtema === "tradiciones" && rev.tradicion_cultural === true;
for (const [tema, regs] of Object.entries(PROHIBIDOS)) {
  const hits = regs.map((r) => tTodo.match(r)?.[0]).filter(Boolean);
  if (!hits.length) continue;
  if (tema === "religion" && tradicionCultural) avisos.push(`Tradición con palabras religiosas (${hits.join(", ")}): revisa que solo cuente qué se hace y desde cuándo, sin opinar sobre la creencia.`);
  else rechazos.push(`Tema prohibido (${tema}): ${hits.join(", ")}.`);
}
if (/\bdioses\b|\bmitolog/.test(tTodo)) avisos.push("Habla de dioses o mitología: solo vale como historia antigua, sin opinar sobre creencias de hoy.");
const nombres = [...voz.matchAll(/(?<![.!?¿¡]\s)(?<!^)\b([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)\s([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)\b/g)].map((m) => m[0]);
if (nombres.length) avisos.push(`Posibles nombres propios: ${[...new Set(nombres)].join(", ")}. Si es una persona identificable, el dato no va.`);

// ---------- 6, 7. fuente citada y mito ----------
const conFuente = /\bfuente\s*:/.test(sinTildes(`${pantalla} ${escenas.map((e) => e.visual_direction).join(" ")} ${copy}`));
if (!conFuente) rechazos.push('El video no cita la fuente: pon "Fuente: …" en el plano de la revelación (visual_direction u on_screen_headline) y en la descripción.');
if (!/\bfuente/.test(sinTildes(copy))) avisos.push('La descripción del post no lista las fuentes ("Fuentes: …").');
if (esMito && !/\bmito\b/.test(sinTildes(voz))) rechazos.push('El dato es un mito y la voz no dice que es un mito.');
if (rev.serie === "mito_o_verdad" && !/\b(mito|verdad)\b/.test(sinTildes(escenas.find((e) => /revel/.test(e.role ?? ""))?.voiceover ?? voz))) rechazos.push("Mito o verdad sin veredicto claro en la revelación.");

// ---------- 8. coherencia voz-imagen ----------
const coh = Array.isArray(rev.coherencia) ? rev.coherencia : [];
escenas.forEach((e, i) => {
  const c = coh.find((x) => Number(x.escena) === Number(e.scene_number ?? i + 1));
  const n = `Escena ${e.scene_number ?? i + 1}`;
  if (!c) { rechazos.push(`${n}: falta su ficha de coherencia (ancla, se_ve, porque).`); return; }
  if (!c.ancla || !sinTildes(e.voiceover).includes(sinTildes(c.ancla))) rechazos.push(`${n}: el ancla "${c.ancla ?? ""}" no está dentro de la voz de la escena.`);
  if (!c.se_ve || String(c.se_ve).length < 8) rechazos.push(`${n}: falta decir qué se ve.`);
  if (String(c.porque ?? "").length < 20) rechazos.push(`${n}: falta explicar por qué la imagen ilustra la frase (20 caracteres o más).`);
});

// ---------- 8b. ficha visual: el tema real es el protagonista (Juan José, 2026-12-18) ----------
// Antes del guion: qué estructuras reales se dibujan, cómo funcionan, qué se mueve, colores y escala,
// y 2 fuentes independientes por estructura y por paso. Cada escena muestra el tema, no infografía.
const ficha = rev.ficha_visual;
const fuentesVis = (fs = []) => {
  const b = (Array.isArray(fs) ? fs : []).filter((f) => /^https?:\/\//.test(f?.url ?? "") && String(f?.cita ?? "").length >= 8 && fechaOk(f?.consultado));
  return b.length >= 2 && new Set(b.map((f) => dominio(f.url))).size >= 2;
};
if (!ficha) rechazos.push("Falta la ficha visual (revision.ficha_visual): estructuras reales, cómo funcionan, qué se mueve, colores y escala, con 2 fuentes por parte. Se hace antes del guion.");
else {
  if (ficha.mostrable === false) rechazos.push("La ficha dice que el tema no se puede mostrar con una imagen real: cambia el enfoque o el tema.");
  const est = Array.isArray(ficha.estructuras) ? ficha.estructuras : [];
  if (!est.length) rechazos.push("La ficha visual no tiene estructuras reales que dibujar.");
  for (const e of est) {
    const n = `Ficha visual, "${e.nombre ?? e.id ?? "?"}"`;
    if (!e.id || !e.nombre) rechazos.push(`${n}: falta id o nombre en español.`);
    if (String(e.como_funciona ?? "").length < 15) rechazos.push(`${n}: falta cómo funciona.`);
    if (String(e.dibujo ?? "").length < 10) rechazos.push(`${n}: falta cómo se dibuja (forma, color, proporción, escala).`);
    if (!fuentesVis(e.fuentes)) rechazos.push(`${n}: necesita 2 fuentes de dominios distintos con cita y fecha.`);
  }
  const mec = Array.isArray(ficha.mecanismo) ? ficha.mecanismo : [];
  if (!mec.length) rechazos.push("La ficha visual no explica el mecanismo paso a paso.");
  for (const m of mec) if (!fuentesVis(m.fuentes)) rechazos.push(`Ficha visual, paso "${m.id ?? "?"}": necesita 2 fuentes independientes.`);
  if (String(ficha.movimiento ?? "").length < 20) rechazos.push("La ficha visual no dice qué se mueve y qué cambia a lo largo del video.");
  const ids = new Set(est.map((e) => e.id));
  const nombresDe = (id) => { const e = est.find((x) => x.id === id); return e ? [e.nombre, ...(e.sinonimos ?? [])].map(sinTildes) : []; };
  const dur = { tema: 0, grafica: 0, texto: 0 };
  let total = 0;
  escenas.forEach((e, i) => {
    const c = coh.find((x) => Number(x.escena) === Number(e.scene_number ?? i + 1)) ?? {};
    const n = `Escena ${e.scene_number ?? i + 1}`;
    const d = Math.max(0, Number(e.end_sec ?? 0) - Number(e.start_sec ?? 0));
    total += d;
    const tipo = ["tema", "grafica", "texto"].includes(c.contenido) ? c.contenido : null;
    if (!tipo) { rechazos.push(`${n}: coherencia.contenido debe ser tema, grafica o texto.`); return; }
    dur[tipo] += d;
    if (tipo === "texto" && !(i === 0 && d < 1.5)) rechazos.push(`${n}: es solo texto sobre fondo; solo se permite en un gancho de menos de 1,5 s.`);
    if (tipo === "tema") {
      const es = Array.isArray(c.estructuras) ? c.estructuras : [];
      if (!es.length) rechazos.push(`${n}: no dice qué estructuras reales de la ficha se ven (coherencia.estructuras).`);
      for (const id of es) if (!ids.has(id)) rechazos.push(`${n}: muestra "${id}", que no está en la ficha visual con fuentes.`);
      if (es.length && !es.flatMap(nombresDe).some((x) => x && sinTildes(e.voiceover).includes(x))) rechazos.push(`${n}: la voz no nombra nada de lo que se ve (una frase por cosa que se mueve o cambia).`);
    }
    if (c.metafora && String(c.metafora_justificacion ?? "").length < 30) rechazos.push(`${n}: usa una metáfora sin justificar por qué no se puede mostrar lo real.`);
  });
  if (total > 0) {
    if (dur.tema / total < 0.7) rechazos.push(`El tema real se ve solo ${Math.round((dur.tema / total) * 100)} % del tiempo (mínimo 70 %).`);
    if (dur.grafica / total > 0.15) rechazos.push(`Gráficas o iconos ocupan ${Math.round((dur.grafica / total) * 100)} % del tiempo (máximo 15 %).`);
  }
  const ultima = coh.find((x) => Number(x.escena) === Number(escenas.at(-1)?.scene_number ?? escenas.length));
  if (ultima && ultima.contenido !== "tema") rechazos.push("El cierre no muestra el tema: el remate también es visual.");
}

// ---------- 9. gancho ----------
const gancho = `${guion.hook_3s?.spoken ?? ""} ${guion.hook_3s?.on_screen_text ?? ""}`;
const gT = sinTildes(gancho);
if (!/\?/.test(gancho) && !/\bmito o verdad\b/.test(gT)) rechazos.push("El gancho no abre una duda concreta: pon la pregunta en pantalla (hook_3s.on_screen_text con signo de pregunta).");
if (/sabias que/.test(gT) || /sabias que/.test(sinTildes(voz))) rechazos.push('"¿Sabías que…?" está prohibido como gancho y en la voz.');
const CLICKBAIT = [/no vas a creer/, /te va a volar/, /nadie te dice/, /no quieren que sepas/, /increible/, /impactante/, /100\s*% real/,
  /el secreto que/, /quedaras en shock/, /solo el \d+\s*%/, /mira hasta el final/];
const cb = CLICKBAIT.filter((r) => r.test(tTodo)).map((r) => tTodo.match(r)[0]);
if (cb.length) rechazos.push(`Clickbait: ${cb.join(", ")}.`);
const pg = palabras(guion.hook_3s?.spoken).length;
if (pg > 10) rechazos.push(`El gancho hablado tiene ${pg} palabras (máximo 10; la duda tiene que estar abierta antes de 2 s).`);

// ---------- 10. pantalla, duración, palabras ----------
for (const e of escenas) {
  const n = palabras(e.on_screen_headline).length;
  if (n > 6) rechazos.push(`Escena ${e.scene_number}: texto de pantalla de ${n} palabras ("${e.on_screen_headline}"); máximo 6, ideal una palabra clave o un número.`);
  else if (n > 4) avisos.push(`Escena ${e.scene_number}: texto de pantalla de ${n} palabras; mejor 1–4.`);
}
const dur = Number(guion.estimated_duration_sec);
if (!(dur >= 15 && dur <= 30)) rechazos.push(`Duración ${dur} s; el formato va de 15 a 30 s.`);
const pv = palabras(voz).length;
if (pv < 45 || pv > 80) rechazos.push(`La voz tiene ${pv} palabras; el formato pide 45–80 (55–80 para 20–30 s).`);

// ---------- 11. estructura, CTA, remate ----------
const roles = escenas.map((e) => sinTildes(e.role));
for (const r of ["hook", "contexto", "escalada", "revelacion", "remate"]) if (!roles.includes(r)) rechazos.push(`Falta el beat "${r}" (roles: hook, contexto, escalada, revelacion, remate).`);
const revel = escenas.find((e) => sinTildes(e.role) === "revelacion");
if (revel && Number(revel.start_sec) < dur / 2 - 0.5) rechazos.push(`La revelación empieza en ${revel.start_sec} s, antes de la mitad (${dur / 2} s).`);
if (String(rev.bucle ?? "").length < 15) rechazos.push("Falta revision.bucle: cómo el remate conecta con la imagen inicial.");
// CTA solo de crecimiento (ajuste del 2026-12-18): seguir, guardar, compartir o comentar.
const CTA = { seguir: /\bsigu?eme\b|\bseguirnos\b|\bsiguenos\b/, guardar: /\bguarda(lo|la)?\b/, compartir: /\bcomparte(lo|la)?\b|\bcompartelo\b|\bmandaselo\b/, comentar: /\bcomentarios\b|\bte leo\b|\bcuentame\b/ };
const ctas = Object.entries(CTA).filter(([, r]) => r.test(sinTildes(voz))).map(([k]) => k);
if (ctas.length > 1) rechazos.push(`Más de un CTA en la voz: ${ctas.join(", ")}.`);
if (!CTA[rev.cta_tipo]) rechazos.push(`revision.cta_tipo debe ser seguir, guardar, compartir o comentar (llegó "${rev.cta_tipo ?? ""}").`);
// Puro entretenimiento: nada que lleve a Noveka, a la bio, a la web o a escribir por DM.
const A_NOVEKA = [/\bnoveka\b/, /\b(enlace|link)\b/, /\bbio\b/, /\b(nuestra|la|mi) (web|pagina)\b/, /\b(escribenos|escribeme)\b/, /\bpor (dm|interno|privado)\b/];
const enPantalla = sinTildes(`${voz} ${escenas.map((e) => e.on_screen_headline ?? "").join(" ")}`);
const aNoveka = A_NOVEKA.filter((r) => r.test(enPantalla)).map((r) => enPantalla.match(r)[0]);
if (aNoveka.length) rechazos.push(`Lleva a Noveka, a la bio o a la web (${aNoveka.join(", ")}): los datos curiosos son puro entretenimiento, sin enlaces ni menciones comerciales.`);
const TRAMPA = [/\b[Cc]omenta\s+[A-ZÁÉÍÓÚÑ]{3,}\b/, /\betiqueta\b/, /\bcomparte\w* (para|y) que (llegue|lo vea)/, /\bcomenta \d\b/, /\bdale like\b/, /\bpara que el algoritmo\b/];
const trampa = TRAMPA.filter((r) => r.test(voz) || r.test(sinTildes(voz)));
if (trampa.length) rechazos.push("CTA con trampa (palabra en mayúsculas, etiquetar, 'comenta 1', like o 'para que llegue a más gente'). Este formato no pide palabra.");
if (/\bnoveka\b/.test(sinTildes(frases(voz)[0] ?? ""))) rechazos.push("Noveka aparece en el gancho.");
// Un dato curioso no es un anuncio disfrazado (Juan José, 2026-12-18): nada de problema → solución de servicio.
const VENTA = [
  /\ba mano\b[^.]*\b(contra|frente a|versus|vs)\b/, /\bcon (un |una |el |la |tu )?(bot|chatbot|asistente|ia|inteligencia artificial|respuestas \w+|automatizacion)\b[^.]*\b(minutos|segundos|horas)\b/,
  /\brespuestas (guardadas|automaticas|rapidas|programadas)\b/, /\b(ahorra|ahorras|ahorrar|ahorrarias)\b[^.]*\b(horas|minutos|tiempo|plata|dinero)\b/,
  /\bdeja de (perder|responder|contestar)\b/, /\btu negocio (necesita|deberia|merece)\b/, /\bautomatiza(r|lo|la|ndo)?\b/,
  /\b(te ayudamos|lo hacemos por ti|nosotros (lo|te)|contactanos|escribenos)\b/, /\b(antes|despues) de (usar|tener|implementar)\b/,
];
const venta = VENTA.filter((r) => r.test(sinTildes(voz)));
if (venta.length) rechazos.push("Suena a anuncio (problema → solución de servicio, ahorro de tiempo, 'a mano contra…'). Un dato curioso se sostiene solo: cuenta algo sorprendente y verificable, sin vender.");
const caja = fs.existsSync(archivoCaja) ? [...fs.readFileSync(archivoCaja, "utf8").matchAll(/\b(R\d{2})\b/g)].map((m) => m[1]) : [];
if (!rev.remate_id || !caja.includes(rev.remate_id)) rechazos.push(`revision.remate_id "${rev.remate_id ?? ""}" no está en la caja de remates.`);
const usados = fs.existsSync(archivoUsados) ? leerJson(archivoUsados) : [];
const ultimos = usados.slice(-10).map((u) => u.remate_id);
if (rev.remate_id && ultimos.includes(rev.remate_id)) rechazos.push(`El remate ${rev.remate_id} se usó en los últimos 10 guiones; elige otro.`);

const r = {
  archivo, serie: rev.serie ?? null, carril: rev.carril ?? null, palabras_voz: pv, duracion: dur,
  datos: fichas.length, numeros_revisados: [...vistos], aprobado: rechazos.length === 0, rechazos, avisos,
};
console.log(JSON.stringify(r, null, 2));
process.exit(rechazos.length ? 1 : 0);
