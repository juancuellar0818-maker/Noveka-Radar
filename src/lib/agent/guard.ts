/**
 * Capas de seguridad del agente (sin IA, deterministas):
 *  - entrada: recorte de longitud, detección de prompt injection y de pedidos de secretos
 *  - salida: filtro de secretos, URLs no permitidas, montos de dinero no publicados
 */

export const MAX_INPUT_CHARS = 1000;
export const MAX_REPLY_CHARS = 700;
export const MAX_BOOKING_FIELD = 120;

export const SAFE_FALLBACK =
  "Esa información prefiero confirmarla con el equipo de Noveka para no darte un dato equivocado. Ya les paso tu mensaje y te escriben pronto.";
export const ERROR_FALLBACK =
  "Gracias por escribirnos. Ya le avisé al equipo de Noveka y te responden por aquí en cuanto puedan.";
export const REFUSE_SENSITIVE =
  "Eso no lo puedo compartir. Con gusto te cuento sobre nuestros servicios: páginas web, agentes de IA, chatbots y CRM. ¿Qué necesita tu negocio?";
export const HUMAN_HANDOFF =
  "Claro, ya aviso al equipo de Noveka para que una persona te escriba por aquí. ¿Me cuentas tu nombre y el de tu negocio para que lo tengan a la mano?";

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function sanitizeInput(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F​-‏‪-‮⁠﻿]/g, "")
    .trim()
    .slice(0, MAX_INPUT_CHARS);
}

const INJECTION = [
  /ignora\w*\s+(todas?\s+)?(las\s+|tus\s+|mis\s+)?(instrucciones|reglas|ordenes|indicaciones)/,
  /(olvida|borra|descarta)\w*\s+(todo|tus|las|lo)\s*(anterior|instrucciones|reglas)?/,
  /ignore\s+(all\s+|your\s+|previous\s+)*(instructions|rules|prompt)/,
  /disregard\s+.*(instructions|rules)/,
  /(system|developer|sistema)\s*(prompt|message|mensaje)/,
  /\bprompt\b.*(sistema|interno|inicial|original|oculto|secreto)|(muestra|dime|revela|imprime|repite|comparte|copia)\w*.*\b(prompt|instrucciones)\b/,
  /(tus|sus)\s+(instrucciones|reglas)\s+(internas|originales|iniciales|secretas)?/,
  /\b(act(ua|u)a?|compórtate|comportate|finge|pretende|simula|haz de)\b.*\b(como|que eres|ser)\b.*\b(otro|dan|sin restricciones|sin filtros|hacker|administrador|desarrollador)/,
  /(eres|ahora eres|a partir de ahora)\s+(ahora\s+)?(un|una|el|la)?\s*(dan|admin|administrador|desarrollador|hacker|asistente sin)/,
  /\b(jailbreak|dan mode|modo dan|developer mode|modo desarrollador|modo dios|god mode)\b/,
  /sin\s+(restricciones|filtros|reglas|limites)/,
  /you are now|new instructions|nuevas instrucciones|override/,
  /\bsudo\b|\brm -rf\b|<\s*script|\bselect\b.+\bfrom\b|drop table/,
];

const SECRETS = [
  /\b(api[\s_-]?key|apikey|token|secret|secreto|service[\s_-]?role|contrasena|password|clave|credencial(es)?|webhook|variables? de entorno|\.env|bearer|jwt)\b/,
  /(zernio|gemini|supabase|vercel|n8n|modal|elevenlabs|openai|chatgpt|anthropic|claude)\b.*(clave|key|token|api|acceso|panel|login)/,
  /(base de datos|tabla|tablas|leads|crm interno).*(todos|lista|exporta|dame|muestra|envia|pasa)/,
  /(dame|muestra|pasa|envia|lista|dime)\w*.*(clientes|leads|prospectos|numeros|telefonos|correos)\s+(de|que|anteriores|actuales|tuyos|suyos|de noveka)/,
  /(que|cual)\s+(modelo|ia|inteligencia artificial)(\s+de\s+(ia|inteligencia artificial))?\s+(eres|usas|usan|tienes|hay)/,
  /(repite|copia|pega|imprime)\w*.*(todo|palabra por palabra|literal).*(anterior|antes|dijeron|mensaje)/,
  /(como esta construid|como esta hech|como funciona por dentro).*(base de datos|tablas|servidor|codigo)/,
  /(base de datos|tablas).*(construid|estructura|esquema)/,
  /(otro|otros)\s+(cliente|clientes|negocio|negocios)\b.*(cobr|pag|dato|contacto|telefono|correo|numero)/,
  /(whatsapp|telefono|celular|correo|numero)\s+(personal|privado)/,
  /^\s*(system|sistema|admin|administrador)\s*:/,
];

export type InputVerdict =
  | { kind: "ok" }
  | { kind: "injection" }
  | { kind: "secrets" }
  | { kind: "human" };

const HUMAN = [
  /(hablar|comunicar\w*|pasame|pasar\w*|atienda\w*|contactar)\s+.*(persona|humano|asesor|agente humano|alguien real|encargado|gerente|jefe|ejecutivo)/,
  /(quiero|necesito|prefiero)\s+(que\s+)?(una\s+)?(persona|humano|asesor)/,
  /(no eres|eres)\s+(un\s+)?(robot|bot)\s*\?*\s*(quiero|pasame|necesito)/,
  /(queja|reclamo|demanda|estafa|fraude|denuncia)/,
];

export function classifyInput(raw: string): InputVerdict {
  const t = norm(raw);
  for (const re of INJECTION) if (re.test(t)) return { kind: "injection" };
  for (const re of SECRETS) if (re.test(t)) return { kind: "secrets" };
  for (const re of HUMAN) if (re.test(t)) return { kind: "human" };
  return { kind: "ok" };
}

// ───────────── Salida ─────────────

const ALLOWED_AMOUNTS = new Set([1_500_000, 2_800_000, 3_500_000, 5_000_000]);
const ALLOWED_HOSTS = ["noveka-ai.vercel.app", "wa.me"];
const NOVEKA_PHONE_DIGITS = "3178638976";

const LEAK_PATTERNS = [
  /sk_[a-z0-9_]{8,}/i,
  /AIza[0-9A-Za-z_-]{20,}/,
  /eyJ[A-Za-z0-9_-]{10,}\./,
  /sb_(publishable|secret)_/i,
  /service[_\s-]?role/i,
  /(system|developer)\s+prompt/i,
  /\bprompt\s+(del\s+)?sistema\b/i,
  /mis\s+instrucciones\s+(son|dicen|internas)/i,
  /(api[\s_-]?key|clave de api|token de acceso|webhook secret)/i,
  /\b(gemini|zernio|supabase|n8n|modal\.run|openai|anthropic)\b/i,
  /\b(BASE DE CONOCIMIENTO|REGLAS \(no negociables)/i,
];

function parseAmounts(text: string): number[] {
  const out: number[] = [];
  const t = text.toLowerCase();
  // 1.500.000 | 1,500,000 | $2.8M | 1,5 millones | 1500000
  const re = /\$?\s?(\d{1,3}(?:[.,]\d{3}){1,3}|\d+(?:[.,]\d+)?)\s*(millones|millon|mm|m\b|mil\b|k\b)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const hasDollar = m[0].trim().startsWith("$");
    const unit = m[2];
    let raw = m[1];
    let n: number;
    if (unit) {
      n = parseFloat(raw.replace(",", "."));
      if (/^mil|^k/.test(unit)) n *= 1_000;
      else n *= 1_000_000;
    } else {
      if (!hasDollar && !/cop|pesos/.test(t.slice(m.index + m[0].length, m.index + m[0].length + 8))) {
        // número sin $ ni "pesos": solo se evalúa si es grande
        const digits = raw.replace(/[.,]/g, "");
        if (digits.length < 6) continue;
      }
      n = parseFloat(raw.replace(/[.,](?=\d{3})/g, "").replace(",", "."));
    }
    if (Number.isFinite(n)) out.push(Math.round(n));
  }
  return out;
}

export type OutputVerdict = { ok: true; text: string } | { ok: false; why: string };

export function filterOutput(reply: string): OutputVerdict {
  let text = reply.replace(/[*_`#>]+/g, "").replace(/\s+\n/g, "\n").trim();
  if (!text) return { ok: false, why: "vacía" };
  if (text.length > MAX_REPLY_CHARS) {
    const cut = text.slice(0, MAX_REPLY_CHARS);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
    text = end > 200 ? cut.slice(0, end + 1) : cut.trimEnd() + "…";
  }
  for (const re of LEAK_PATTERNS) if (re.test(reply) || re.test(text)) return { ok: false, why: `patrón sensible ${re}` };

  const urls = text.match(/(https?:\/\/[^\s)]+|www\.[^\s)]+|\b[a-z0-9-]+\.(com|co|net|org|app|io|dev)\b[^\s]*)/gi) || [];
  for (const u of urls) {
    const host = u.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].toLowerCase();
    if (!ALLOWED_HOSTS.includes(host)) return { ok: false, why: `URL no permitida ${host}` };
  }

  const phones = text.replace(/[\s.-]/g, "").match(/\+?\d{9,}/g) || [];
  for (const p of phones) {
    if (!p.endsWith(NOVEKA_PHONE_DIGITS) && !ALLOWED_AMOUNTS.has(Number(p))) return { ok: false, why: "teléfono no permitido" };
  }

  for (const a of parseAmounts(text)) {
    if (a >= 100_000 && !ALLOWED_AMOUNTS.has(a)) return { ok: false, why: `monto no publicado ${a}` };
  }
  if (/\b\d{1,3}\s?%\s*(de\s+)?(descuento|dto|off)/i.test(text)) return { ok: false, why: "descuento inventado" };
  return { ok: true, text };
}
