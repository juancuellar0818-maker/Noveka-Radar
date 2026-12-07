// Muestra el plan y los caracteres usados de ElevenLabs. No imprime la clave.
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
process.loadEnvFile(new URL("../../../.env", import.meta.url));
const c = new ElevenLabsClient();
const u = await c.user.subscription.get();
console.log(JSON.stringify({ tier: u.tier, usados: u.characterCount, limite: u.characterLimit, reinicia: u.nextCharacterCountResetUnix }));
if (process.argv[2] === "voces") {
  const v = await c.voices.search({ pageSize: 100 });
  for (const x of v.voices) console.log(x.category, x.voiceId, x.name, JSON.stringify(x.labels ?? {}));
}
