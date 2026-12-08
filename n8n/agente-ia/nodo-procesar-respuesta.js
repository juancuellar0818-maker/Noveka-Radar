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
const base = { conversationId: prev.conversationId, accountId: prev.accountId, conversationUuid: prev.conversationUuid, eventId: prev.eventId, bookingReady: false };
const out = (o) => [{ json: Object.assign({}, base, o) }];
const fail = (fb, reason) => out({ reply: fb, escalate: true, reason, source: 'fallback' });
if (prev.mode === 'rule') return out({ reply: prev.reply, escalate: prev.escalate, reason: prev.reason, source: 'rule' });

function readModel(g) {
  if (!g || g.error) return null;
  let o = null;
  if (typeof g.reply === 'string') o = g;
  else {
    let t = '';
    const parts = (g.content && g.content.parts) || (g.candidates && g.candidates[0] && g.candidates[0].content && g.candidates[0].content.parts);
    if (parts) t = parts.map((p) => p.text || '').join('');
    else if (typeof g.content === 'string') t = g.content;
    else if (typeof g.text === 'string') t = g.text;
    else if (typeof g.output === 'string') t = g.output;
    else if (g.output && typeof g.output === 'object') o = g.output;
    if (!o) {
      t = String(t).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      o = JSON.parse(t);
    }
  }
  return o;
}
try {
  const parsed = readModel($input.first().json);
  if (!parsed) return fail(ERROR_FALLBACK, 'error IA');
  const cl = (v) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, MAX_BOOKING_FIELD);
  const b = parsed.booking || {};
  const booking = { name: cl(b.name), phone: cl(b.phone), business: cl(b.business), email: cl(b.email), date: cl(b.date), time: cl(b.time) };
  const reason = String(parsed.reason || '').slice(0, 200);
  const digits = booking.phone.replace(/\D/g, '');
  if (b.ready === true) {
    const missing = booking.name.length < 2 || digits.length < 7;
    const badSlot = !/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !/^\d{2}:00$/.test(booking.time);
    if (missing) return out({ reply: 'Para dejarte la llamada agendada me falta tu nombre y un número de contacto. ¿Me los compartes?', escalate: false, reason: 'cita: faltan datos', source: 'llm' });
    if (badSlot) return out({ reply: 'Cuéntame qué día y a qué hora te queda mejor para la llamada de 15 minutos y la dejo agendada.', escalate: false, reason: 'cita: horario inválido', source: 'llm' });
    return out({ reply: '', escalate: true, reason: 'cita solicitada', source: 'llm', bookingReady: true, booking });
  }
  const f = filterOutput(String(parsed.reply || ''));
  if (!f.ok) return fail(SAFE_FALLBACK, 'filtro de salida: ' + f.why);
  return out({ reply: f.text, escalate: Boolean(parsed.escalate), reason, source: 'llm' });
} catch (e) {
  return fail(ERROR_FALLBACK, 'error al leer la IA');
}
