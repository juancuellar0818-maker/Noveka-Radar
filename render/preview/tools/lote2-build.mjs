// Arma script_json (VideoScriptV2) y la hoja de locución de cada video del lote 2 desde los tiempos REALES de la voz.
// Uso: node tools/lote2-build.mjs   -> escribe out/lote2/NN.json
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { VIDEOS } from "./lote2-meta.mjs";

const require = createRequire(import.meta.url);
const VALIDATOR = process.env.VALIDATOR_PATH; // validator.js compilado (opcional)
const v = VALIDATOR ? require(VALIDATOR) : null;
const root = path.resolve(import.meta.dirname, "..");
fs.mkdirSync(path.join(root, "out/lote2"), { recursive: true });

const r1 = (x) => Math.round(x * 10) / 10;
const mmss = (x) => `${String(Math.floor(x / 60)).padStart(2, "0")}:${(x % 60).toFixed(1).padStart(4, "0")}`;
const EMO = { serious: "intriga seria, tono bajo y cercano", tired: "cansancio y tensión, ritmo un poco más lento", relieved: "alivio y claridad, tono más brillante", warm: "invitación directa, cálida y decidida" };

for (const x of VIDEOS) {
  const voz = JSON.parse(fs.readFileSync(path.join(root, "voces", x.carpeta, "voz.json"), "utf8"));
  const texto = fs.readFileSync(path.join(root, "tools/voz", x.carpeta + ".txt"), "utf8").replace(/\r\n/g, "\n").trim();
  const parrafos = texto.split(/\n\n+/);
  const dur = Math.ceil(voz.durationSec);
  const starts = parrafos.map((_, i) => (i === 0 ? 0 : r1(voz.words.find((w) => w.scene === i).start - 0.1)));
  const scenes = parrafos.map((p, i) => {
    const tag = (p.match(/^\[(\w+)\]/) || [])[1];
    const voiceover = p.replace(/^\[\w+\]\s*/, "");
    return {
      scene_number: i + 1, start_sec: starts[i], end_sec: i === parrafos.length - 1 ? dur : starts[i + 1], role: x.roles[i],
      voiceover, on_screen_headline: x.headlines[i][0], highlight_keyword: x.headlines[i][1],
      visual_direction: x.visual[i], sound_fx_cue: x.sfx[i], ui_or_media_elements: ["celular persistente", "subtítulos con palabra clave", "contador de piezas"],
      _tag: tag,
    };
  });
  const hookWords = voz.words.filter((w) => w.start < 3.0).slice(0, 10).map((w) => w.w).join(" ").replace(/[,:;]$/, "");
  const script_json = {
    title: x.titulo, niche: x.nicho, format_type: x.formato, angle_type: x.angulo, estimated_duration_sec: dur,
    hook_3s: { spoken: hookWords, on_screen_text: x.headlines[0][0], visual_concept: x.visual[0] },
    ab_test_hooks: x.ab,
    scenes: scenes.map(({ _tag, ...s }) => s),
    caption_and_hashtags: { post_copy: x.post, cta_keyword: x.cta_keyword, hashtags: x.hashtags },
  };
  const totalWords = scenes.reduce((a, s) => a + s.voiceover.split(/\s+/).length, 0);
  const wps = (totalWords / dur).toFixed(1).replace(".", ",");
  const bloques = scenes.map((s) => {
    const emo = EMO[s._tag] ?? "claridad y confianza, ritmo ágil";
    const ult = s.scene_number === scenes.length ? ` Termina antes de ${mmss(dur)}.` : "";
    return `[${mmss(s.start_sec)} – ${mmss(s.end_sec)}] ESCENA ${s.scene_number} · Emoción: ${emo}. Enfatiza "${s.highlight_keyword}".${ult}\n"${s.voiceover}"`;
  });
  const voice_text = [
    `NOVEKA · LOCUCIÓN · ${dur} s`,
    `Voz: ElevenLabs, voz Liam (modelo eleven_v4), español, cercana y segura, ritmo medio (aprox. ${wps} palabras por segundo).`,
    `Audio YA GENERADO: este es el audio real del que salen los tiempos del video (public ${x.carpeta}/voz.mp3). No volver a generar sin necesidad: gasta cuota.`,
    "",
    ...bloques,
  ].join("\n\n").replace("\n\n\n\n", "\n\n");

  const brief = { niche: x.nicho, angle: x.angulo, format_type: x.formato, duration_seconds: dur, cta: `Comenta ${x.cta_keyword} y te mando la lista`, notes: "" };
  let res = null;
  if (v) {
    const r = v.validateScriptClient(v.normalizeIncomingScript(script_json), brief);
    res = { valid: r.valid, errors: r.errors, warnings: r.warnings };
  }
  const wpsEsc = scenes.map((s) => (s.voiceover.split(/\s+/).length / (s.end_sec - s.start_sec)).toFixed(2)).join(",");
  console.log(`#${x.n} dur=${dur} hook=${hookWords.split(/\s+/).length}p wps=${wpsEsc}`, res ? JSON.stringify(res) : "");
  const extra = scenes.filter((s) => !s.on_screen_headline.includes(s.highlight_keyword)).map((s) => s.scene_number);
  if (extra.length) console.log("  keyword no literal en escenas", extra);
  fs.writeFileSync(path.join(root, "out/lote2", `${x.n}.json`), JSON.stringify({ script_json, voice_text, dur, brief }, null, 1));
}
