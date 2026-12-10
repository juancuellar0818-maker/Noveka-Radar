// Arma el guion (VideoScriptV2 + voice_text + revision) de los 10 videos del lote "Nichos variados"
// a partir del texto de voz (un párrafo = una escena) y de los metadatos de cada escena.
// Uso: node guiones.mjs [voz-real]  → guiones/NN.json. Con voz real (voces/<id>/voz.json) usa sus tiempos.
import fs from "node:fs";
const briefs = JSON.parse(fs.readFileSync("briefs.json", "utf8"));
const D = JSON.parse(fs.readFileSync("guiones-meta.json", "utf8"));
fs.mkdirSync("guiones", { recursive: true });
const limpio = (s) => s.replace(/\[[^\]]+\]\s*/g, "").trim();
const mmss = (x) => { const m = Math.floor(x / 60), s = x - m * 60; return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`; };
const EMO = { hook: "intriga seria, tono bajo y cercano", tension: "tensión creciente, ritmo un poco más rápido", beat: "claridad y confianza, ritmo ágil", payoff: "alivio y energía, sonrisa en la voz", cta: "invitación directa, cálida y decidida" };
for (const v of D) {
  const b = briefs.find((x) => x.posicion === v.pos);
  const txt = fs.readFileSync(`voz/${v.voz}.txt`, "utf8").replace(/\r\n/g, "\n").trim();
  const parrafos = txt.split(/\n\n+/).map(limpio);
  let real = null; try { real = JSON.parse(fs.readFileSync(`../voces/lote-nichos-${v.voz}/voz.json`, "utf8")); } catch {}
  let t = 0;
  const escenas = parrafos.map((vo, i) => {
    const n = vo.split(/\s+/).length;
    let ini = t, fin;
    if (real) { const ws = real.words.filter((w) => w.scene === i); ini = i === 0 ? 0 : Math.round(ws[0].start * 10) / 10; fin = null; }
    else fin = Math.round((t + Math.max(3, n / 2.5)) * 2) / 2;
    const m = v.escenas[i];
    return { scene_number: i + 1, start_sec: ini, end_sec: fin, role: m.rol, voiceover: vo, on_screen_headline: m.titular, highlight_keyword: m.clave, visual_direction: m.visual, sound_fx_cue: m.sfx, ui_or_media_elements: m.ui, _n: n, _next: (t = fin ?? 0) };
  });
  const total = real ? Math.round((real.durationSec + 0.6) * 10) / 10 : escenas.at(-1).end_sec;
  escenas.forEach((e, i) => { if (real) e.end_sec = i < escenas.length - 1 ? escenas[i + 1].start_sec : total; delete e._next; });
  const palabras = escenas.reduce((s, e) => s + e._n, 0);
  escenas.forEach((e) => delete e._n);
  const script = {
    title: b.titulo, niche: b.nicho, format_type: b.formato, angle_type: b.angulo, estimated_duration_sec: total,
    hook_3s: { spoken: v.hook, on_screen_text: escenas[0].on_screen_headline, visual_concept: v.visualGancho },
    ab_test_hooks: v.ab, scenes: escenas,
    caption_and_hashtags: { post_copy: b.descripcion, cta_keyword: b.cta_keyword ?? "", hashtags: b.hashtags },
  };
  const ritmo = (palabras / total).toFixed(1).replace(".", ",");
  const bloques = escenas.map((e, i) => `[${mmss(e.start_sec)} – ${mmss(e.end_sec)}] ESCENA ${i + 1} · Emoción: ${EMO[e.role] ?? EMO.beat}. ${i === 0 || i === escenas.length - 1 ? "Pausa de 0.4 s entre oraciones" : "Pausa de 0.3 s entre oraciones"}. Enfatiza "${e.highlight_keyword}".${i === escenas.length - 1 ? ` Termina antes de ${mmss(total)}.` : ""}\n"${e.voiceover.replace(/(?<=[.?!:])\s+/g, " ... ")}"`);
  const voice_text = `NOVEKA · LOCUCIÓN · ${total} s\nVoz: español colombiano neutro, cercana y segura, ritmo medio (aprox. ${ritmo} palabras por segundo).\nInstrucción para el generador de audio: respeta las pausas indicadas y entrega un solo archivo de ${total} s. Cada bloque debe empezar en su marca de tiempo.\n\n${bloques.join("\n\n")}`;
  const out = { script_json: script, voice_text, revision: { ...v.revision, caracteres_voz: txt.length, palabras, tiempos: real ? "reales (voz.json)" : "estimados" } };
  fs.writeFileSync(`guiones/${v.voz}.json`, JSON.stringify(out, null, 2));
  console.log(v.voz, "escenas", escenas.length, "dur", total, "ritmo", ritmo, "chars", txt.length);
}
