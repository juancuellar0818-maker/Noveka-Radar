// Genera la locución con ElevenLabs y guarda audio + tiempos por palabra.
// Uso: node tools/generar-voz.mjs <voiceId> <archivo-texto> <carpeta-salida> [modelo]
// El texto trae un párrafo por escena (separados por línea en blanco) y puede llevar etiquetas [emoción].
// No imprime la clave. Muestra los caracteres gastados.
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
process.loadEnvFile(new URL("../../../.env", import.meta.url));
const [voiceId, textFile, outDir, modelId = "eleven_v4"] = process.argv.slice(2);
const text = readFileSync(textFile, "utf8").replace(/\r\n/g, "\n").trim();
const c = new ElevenLabsClient();
const before = (await c.user.subscription.get()).characterCount;
const r = await c.textToSpeech.convertWithTimestamps(voiceId, {
  text, modelId, languageCode: "es", outputFormat: "mp3_44100_128",
  voiceSettings: { stability: 0.5, similarityBoost: 0.75 },
});
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/voz.mp3`, Buffer.from(r.audioBase64, "base64"));
const al = r.alignment;
const ch = al.characters, st = al.characterStartTimesSeconds, en = al.characterEndTimesSeconds;
// índice de párrafo por carácter
const para = []; let p = 0;
for (let i = 0; i < text.length; i++) { para.push(p); if (text[i] === "\n" && text[i + 1] === "\n") p++; }
const words = []; let cur = null, inTag = false;
for (let i = 0; i < ch.length; i++) {
  const k = ch[i];
  if (k === "[") inTag = true;
  if (!inTag && !/\s/.test(k)) {
    if (!cur) cur = { w: "", start: st[i], end: en[i], scene: para[Math.min(i, para.length - 1)] };
    cur.w += k; cur.end = en[i];
  } else if (cur && !inTag) { words.push(cur); cur = null; }
  if (k === "]") inTag = false;
}
if (cur) words.push(cur);
const dur = Math.max(...en);
writeFileSync(`${outDir}/voz.json`, JSON.stringify({ voiceId, modelId, durationSec: dur, chars: text.length, words }, null, 1));
const after = (await c.user.subscription.get());
console.log(JSON.stringify({ duracionSeg: dur, palabras: words.length, caracteresEnviados: text.length, usadosAntes: before, usadosDespues: after.characterCount, limite: after.characterLimit }));
