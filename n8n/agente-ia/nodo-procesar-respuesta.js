const MAX_REPLY_CHARS = 700;
const MAX_BOOKING_FIELD = 120;
const SAFE_FALLBACK = "Esa información prefiero confirmarla con el equipo de Noveka para no darte un dato equivocado. Ya les paso tu mensaje y te escriben pronto.";
const ERROR_FALLBACK = "Gracias por escribirnos. Ya le avisé al equipo de Noveka y te responden por aquí en cuanto puedan.";
// ───────────── Salida ─────────────
const ALLOWED_AMOUNTS = new Set([1500000, 2800000, 3500000, 5000000]);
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
function parseAmounts(text) {
    const out = [];
    const t = text.toLowerCase();
    // 1.500.000 | 1,500,000 | $2.8M | 1,5 millones | 1500000
    const re = /\$?\s?(\d{1,3}(?:[.,]\d{3}){1,3}|\d+(?:[.,]\d+)?)\s*(millones|millon|mm|m\b|mil\b|k\b)?/g;
    let m;
    while ((m = re.exec(t))) {
        const hasDollar = m[0].trim().startsWith("$");
        const unit = m[2];
        let raw = m[1];
        let n;
        if (unit) {
            n = parseFloat(raw.replace(",", "."));
            if (/^mil|^k/.test(unit))
                n *= 1000;
            else
                n *= 1000000;
        }
        else {
            if (!hasDollar && !/cop|pesos/.test(t.slice(m.index + m[0].length, m.index + m[0].length + 8))) {
                // número sin $ ni "pesos": solo se evalúa si es grande
                const digits = raw.replace(/[.,]/g, "");
                if (digits.length < 6)
                    continue;
            }
            n = parseFloat(raw.replace(/[.,](?=\d{3})/g, "").replace(",", "."));
        }
        if (Number.isFinite(n))
            out.push(Math.round(n));
    }
    return out;
}
function filterOutput(reply) {
    let text = reply.replace(/[*_`#>]+/g, "").replace(/\s+\n/g, "\n").trim();
    if (!text)
        return { ok: false, why: "vacía" };
    if (text.length > MAX_REPLY_CHARS) {
        const cut = text.slice(0, MAX_REPLY_CHARS);
        const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
        text = end > 200 ? cut.slice(0, end + 1) : cut.trimEnd() + "…";
    }
    for (const re of LEAK_PATTERNS)
        if (re.test(reply) || re.test(text))
            return { ok: false, why: `patrón sensible ${re}` };
    const urls = text.match(/(https?:\/\/[^\s)]+|www\.[^\s)]+|\b[a-z0-9-]+\.(com|co|net|org|app|io|dev)\b[^\s]*)/gi) || [];
    for (const u of urls) {
        const host = u.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].toLowerCase();
        if (!ALLOWED_HOSTS.includes(host))
            return { ok: false, why: `URL no permitida ${host}` };
    }
    const phones = text.replace(/[\s.-]/g, "").match(/\+?\d{9,}/g) || [];
    for (const p of phones) {
        if (!p.endsWith(NOVEKA_PHONE_DIGITS) && !ALLOWED_AMOUNTS.has(Number(p)))
            return { ok: false, why: "teléfono no permitido" };
    }
    for (const a of parseAmounts(text)) {
        if (a >= 100000 && !ALLOWED_AMOUNTS.has(a))
            return { ok: false, why: `monto no publicado ${a}` };
    }
    if (/\b\d{1,3}\s?%\s*(de\s+)?(descuento|dto|off)/i.test(text))
        return { ok: false, why: "descuento inventado" };
    return { ok: true, text };
}

const prev = $('Reglas de entrada').first().json;
const base = { conversationId: prev.conversationId, accountId: prev.accountId, conversationUuid: prev.conversationUuid, eventId: prev.eventId };
const out = (o) => [{ json: Object.assign({}, base, o) }];
const fail = (fb, reason) => out({ reply: fb, escalate: true, reason, source: 'fallback' });
if (prev.mode === 'rule') return out({ reply: prev.reply, escalate: prev.escalate, reason: prev.reason, source: 'rule' });

const g = $input.first().json || {};
if (g.error) return fail(ERROR_FALLBACK, 'error IA');
let parsed = null;
const rawOut = typeof g.output === 'string' ? g.output : JSON.stringify(g.output || '');
{
  let t = rawOut.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i >= 0 && j > i) { try { parsed = JSON.parse(t.slice(i, j + 1)); } catch (e) { parsed = null; } }
  if (!parsed || typeof parsed.reply !== 'string') {
    // JSON cortado o mal formado: se rescata solo el campo reply, completo y cerrado
    const m = t.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (m) {
      let r = m[1];
      try { r = JSON.parse('"' + m[1] + '"'); } catch (e) {}
      const e = t.match(/"escalate"\s*:\s*(true|false)/);
      parsed = { reply: r, escalate: e ? e[1] === 'true' : false, reason: 'JSON reparado' };
    } else if (/[{}"]|```|"reply"/.test(t) || !t) {
      return fail(ERROR_FALLBACK, 'salida de la IA sin formato válido');
    } else {
      parsed = { reply: t, escalate: false, reason: 'respuesta sin JSON' };
    }
  }
}
// ¿Se registró de verdad una cita en esta ejecución?
const steps = Array.isArray(g.intermediateSteps) ? g.intermediateSteps : [];
let booked = false;
for (const s of steps) {
  const name = s && s.action && (s.action.tool || s.action.toolName);
  const obs = JSON.stringify((s && s.observation) || '');
  if (name === 'agendar_llamada' && /ok\W{1,4}true/.test(obs)) booked = true;
}
const replyRaw = String(parsed.reply || '');
const claimsBooked = /(qued[oó]|est[aá]|ya (la )?(agend|registr)|agendad[ao]|reservad[ao])/i.test(replyRaw) && /llamada/i.test(replyRaw);
if (claimsBooked && !booked && /agendad|qued[oó] (agend|regist|list)|ya (la )?(agend|registr)/i.test(replyRaw))
  return fail('Gracias. Ya le pasé tus datos al equipo de Noveka para confirmarte la llamada de 15 minutos. Te escriben por aquí muy pronto.', 'la IA dijo que agendó sin confirmación de la herramienta');
const f = filterOutput(replyRaw);
if (!f.ok) return fail(SAFE_FALLBACK, 'filtro de salida: ' + f.why);
return out({ reply: f.text, escalate: booked ? true : Boolean(parsed.escalate), reason: booked ? 'cita agendada' : String(parsed.reason || '').slice(0, 200), source: booked ? 'booking' : 'llm' });
