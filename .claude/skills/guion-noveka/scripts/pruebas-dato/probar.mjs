#!/usr/bin/env node
// Pruebas del revisor de datos curiosos: parte de bueno.json (debe aprobar) y le mete un error por caso (debe rechazar
// con el motivo esperado). Uso: node .claude/skills/guion-noveka/scripts/pruebas-dato/probar.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const revisor = path.join(aqui, "..", "revisar-dato.mjs");
const base = JSON.parse(fs.readFileSync(path.join(aqui, "bueno.json"), "utf8").replace(/^﻿/, ""));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "revisar-dato-"));
const vacio = path.join(tmp, "usados-vacio.json");
fs.writeFileSync(vacio, "[]");

const copia = () => structuredClone(base);
const escena = (g, rol) => g.script_json.scenes.find((e) => e.role === rol);
const casos = [
  ["bueno: aprueba", (g) => g, null],
  ["sin ficha visual", (g) => { delete g.revision.ficha_visual; }, "Falta la ficha visual"],
  ["estructura con una sola fuente", (g) => { g.revision.ficha_visual.estructuras[0].fuentes = [g.revision.ficha_visual.estructuras[0].fuentes[0]]; }, "necesita 2 fuentes"],
  ["infografía en vez del tema", (g) => { g.revision.coherencia[2].contenido = "grafica"; g.revision.coherencia[3].contenido = "grafica"; }, "Gráficas o iconos ocupan"],
  ["plano de solo texto", (g) => { g.revision.coherencia[1].contenido = "texto"; }, "es solo texto sobre fondo"],
  ["dibuja algo fuera de la ficha", (g) => { g.revision.coherencia[1].estructuras = ["reloj"]; }, "no está en la ficha visual"],
  ["la voz no nombra lo que se ve", (g) => { g.revision.coherencia[2].estructuras = ["animal"]; escena(g, "escalada").voiceover = "Piénsalo un segundo. Si durmiera tanto, ¿cuándo sale?"; }, "la voz no nombra nada"],
  ["cierre sin tema", (g) => { g.revision.coherencia[4].contenido = "texto"; }, "El cierre no muestra el tema"],
  ["anuncio disfrazado: a mano contra", (g) => { escena(g, "contexto").voiceover = "Responder a mano toma una hora, contra nada con un bot."; }, "Suena a anuncio"],
  ["anuncio disfrazado: ahorro", (g) => { escena(g, "escalada").voiceover = "Piénsalo. Con respuestas guardadas ahorras tiempo, ¿a qué hora come?"; }, "Suena a anuncio"],
  ["una sola fuente", (g) => { g.revision.verificacion[0].fuentes.pop(); }, "fuente(s) completa(s)"],
  ["fuente sin cita", (g) => { g.revision.verificacion[0].fuentes[1].cita = ""; }, "fuente(s) completa(s)"],
  ["fuente sin fecha", (g) => { g.revision.verificacion[0].fuentes[1].consultado = "ayer"; }, "fuente(s) completa(s)"],
  ["fuentes del mismo dominio", (g) => { g.revision.verificacion[0].fuentes[1].url = "https://example.org/otra"; }, "no son independientes"],
  ["confianza baja", (g) => { g.revision.verificacion[0].confianza = "baja"; }, "confianza"],
  ["número en letras sin fuente", (g) => { escena(g, "contexto").voiceover = "Lo dicen en treinta videos de animales porque casi nunca lo ves despierto."; }, "treinta".length ? "30 (voz)" : ""],
  ["número en pantalla sin fuente", (g) => { escena(g, "revelacion").on_screen_headline = "16 horas"; escena(g, "revelacion").highlight_keyword = "16"; }, "16 (pantalla)"],
  ["número grande en letras", (g) => { escena(g, "escalada").voiceover = "Piénsalo. Mil quinientas siestas al año, ¿a qué hora come?"; }, "1500 (voz)"],
  ["absoluto sin respaldo", (g) => { escena(g, "contexto").voiceover = "Todos lo dicen en los videos porque nunca lo ves despierto."; }, "Absolutos sin respaldo"],
  ["tema prohibido: salud", (g) => { escena(g, "escalada").voiceover = "Piénsalo un segundo. ¿Dormir tanto será una enfermedad? ¿A qué hora come?"; }, "Tema prohibido (salud)"],
  ["tema prohibido: religión", (g) => { g.script_json.caption_and_hashtags.post_copy += " Lo dice la Biblia."; }, "Tema prohibido (religion)"],
  ["tema prohibido: tragedia", (g) => { escena(g, "contexto").voiceover = "Lo dicen desde el terremoto porque casi nunca lo ves despierto."; }, "Tema prohibido (tragedias)"],
  ["sin fuente citada", (g) => { escena(g, "revelacion").visual_direction = "Sello MITO; el reloj se llena."; g.script_json.caption_and_hashtags.post_copy = "Mito o verdad #1: ¿duerme veinte horas?"; }, "no cita la fuente"],
  ["mito sin decir mito", (g) => { escena(g, "revelacion").voiceover = "Falso a medias. Según las fuentes, duerme unas quince horas al día, no veinte, y el resto busca comida."; escena(g, "hook").voiceover = "\"Este animal duerme veinte horas.\" ¿Será cierto?"; g.script_json.hook_3s.spoken = "\"Este animal duerme veinte horas.\" ¿Será cierto?"; }, "no dice que es un mito"],
  ["dato que depende de la fecha sin año", (g) => { g.revision.verificacion[0].depende_de_fecha = true; }, "no trae el año"],
  ["escena sin coherencia", (g) => { g.revision.coherencia.pop(); }, "ficha de coherencia"],
  ["ancla que no está en la voz", (g) => { g.revision.coherencia[3].ancla = "veinticuatro horas"; }, "no está dentro de la voz"],
  ["gancho sin pregunta", (g) => { g.script_json.hook_3s.spoken = "Este animal duerme mucho."; g.script_json.hook_3s.on_screen_text = "Duerme mucho"; escena(g, "hook").voiceover = "Este animal duerme mucho."; }, "duda concreta"],
  ["sabías que", (g) => { g.script_json.hook_3s.spoken = "¿Sabías que este animal duerme mucho?"; }, "Sabías que"],
  ["clickbait", (g) => { escena(g, "escalada").voiceover = "No vas a creer esto. Si durmiera tanto, ¿a qué hora come?"; }, "Clickbait"],
  ["texto de pantalla largo", (g) => { escena(g, "contexto").on_screen_headline = "Casi nunca lo ves despierto en los videos"; }, "texto de pantalla de 8"],
  ["duración fuera de rango", (g) => { g.script_json.estimated_duration_sec = 40; }, "Duración 40"],
  ["revelación antes de la mitad", (g) => { escena(g, "revelacion").start_sec = 6; }, "antes de la mitad"],
  ["sin bucle", (g) => { g.revision.bucle = ""; }, "bucle"],
  ["dos CTA", (g) => { escena(g, "remate").voiceover = "Ya tienes la respuesta. Sígueme y guárdalo para después."; g.revision.coherencia[4].ancla = "la respuesta"; }, "Más de un CTA"],
  ["CTA con palabra", (g) => { escena(g, "remate").voiceover = "Ya tienes la respuesta. Comenta DORMIR y te cuento más."; g.revision.cta_tipo = "pregunta"; }, "CTA con trampa"],
  ["CTA a la bio", (g) => { escena(g, "remate").voiceover = "Así que ya tienes la respuesta. Mira el enlace de mi bio para más."; }, "Lleva a Noveka"],
  ["menciona Noveka", (g) => { escena(g, "contexto").voiceover = "En Noveka lo vemos en los videos de animales porque casi nunca lo ves despierto."; }, "Lleva a Noveka"],
  ["cta_tipo viejo (puente)", (g) => { g.revision.cta_tipo = "puente"; }, "debe ser seguir, guardar, compartir o comentar"],
  ["CTA compartir pasa", (g) => { escena(g, "remate").voiceover = "Así que la próxima vez que veas este animal, ya tienes la respuesta. Compártelo con alguien que lo dude."; g.revision.cta_tipo = "compartir"; }, null],
  ["remate fuera de la caja", (g) => { g.revision.remate_id = "R99"; }, "no está en la caja"],
  ["remate repetido", (g, f) => { fs.writeFileSync(f, JSON.stringify([{ remate_id: "R08", fecha: "2026-12-17" }])); }, "se usó en los últimos 10"],
];

let fallos = 0;
for (const [nombre, mutar, espera] of casos) {
  const g = copia();
  const usados = path.join(tmp, `usados-${nombre.replace(/\W+/g, "-")}.json`);
  fs.copyFileSync(vacio, usados);
  mutar(g, usados);
  const f = path.join(tmp, `${nombre.replace(/\W+/g, "-")}.json`);
  fs.writeFileSync(f, JSON.stringify(g));
  const r = spawnSync(process.execPath, [revisor, f, "--usados", usados], { encoding: "utf8" });
  const out = JSON.parse(r.stdout);
  const ok = espera === null ? out.aprobado : !out.aprobado && out.rechazos.some((x) => x.includes(espera));
  if (!ok) fallos++;
  console.log(`${ok ? "OK  " : "FALLA"} ${nombre}${ok ? "" : `\n      esperaba: ${espera ?? "aprobado"}\n      salió: ${JSON.stringify(out.rechazos)}`}`);
}
console.log(`\n${casos.length - fallos}/${casos.length} casos correctos`);
process.exit(fallos ? 1 : 0);
