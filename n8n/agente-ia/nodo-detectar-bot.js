// Detecta si el "cliente" es en realidad un bot (respuesta automática, menú, lista de espera) y decide:
//  - responder una sola vez con un mensaje corto, o
//  - no responder y silenciar la IA en esa conversación (evita bucle bot contra bot).
const BOT_REPLY = "¡Hola! Veo que te respondió un asistente automático. Justo por eso nos contratan en Noveka: para mejorar la atención y que los bots deficientes no dejen a la gente en una lista de espera. Si le interesa a quien maneja este negocio, con gusto lo conversamos en una llamada de 15 minutos, sin compromiso.";
const MARK = BOT_REPLY.slice(0, 60);
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const STRONG = [
  /\b(soy|somos|este es|habla|le atiende|te atiende)\s+(un\s+|una\s+|el\s+|la\s+)?(bot|chatbot|asistente virtual|asistente automatizado|asistente automatico|agente virtual)\b/,
  /\b(mensaje|respuesta)\s+(automatic[oa]|automatizad[oa])\b/,
  /(este|esto es un)\s+(mensaje|chat)\s+(fue\s+)?(generado\s+)?automaticamente/,
  /(^|\n)\s*(1|1⃣)\s*[.)\-:⃣]*\s*\S[\s\S]*\n\s*(2|2⃣)\s*[.)\-:⃣]*\s*\S/,
  /\b(escribe|digita|marca|responde|selecciona|elige|envia)\s+(el\s+)?(numero|opcion)?\s*\d\b/,
  /\bopcion\s+\d\b/,
  /\bun\s+(asesor|agente|ejecutivo|representante|operador)(\s+de\s+\w+)?\s+(te|le|lo|la)\s+(atendera|contactara|respondera|escribira|ayudara)\b/,
  /\b(en breve|en unos minutos|en un momento)\s+(un\s+)?(asesor|agente|ejecutivo|representante)\b/,
];
const WEAK = [
  /\blista de espera\b|\b(estas|eres)\s+(en\s+)?(la\s+)?(cola|fila)\b|\bturno\s+\d+/,
  /\bfuera\s+de\s+(nuestro\s+)?horario\b|\bhorario\s+de\s+atencion\b|\bno\s+estamos\s+disponibles\b/,
  /\bgracias\s+por\s+(comunicarte|escribirnos|contactarnos|tu\s+mensaje|escribir)\b.*\b(en breve|pronto|brevemente|a la brevedad|lo antes posible)\b/,
  /\bpara\s+(continuar|mejor atencion)\b.*\b(selecciona|escribe|elige|indica)\b/,
];

const ev = $('Verificar firma y filtrar').first().json;
const ing = $('Registrar mensaje y aplicar topes').first().json;
const item = $input.first().json;
const t = norm(ev.text);
let score = 0;
for (const re of STRONG) if (re.test(t)) score += 2;
for (const re of WEAK) if (re.test(t)) score += 1;
if (score < 2) return [{ json: Object.assign({}, item, { botAction: '' }) }];

const history = Array.isArray(ing.history) ? ing.history : [];
const already = history.some((h) => h.role === 'assistant' && String(h.text || '').indexOf(MARK) === 0);
const base = { conversationId: item.conversationId, accountId: item.accountId, conversationUuid: item.conversationUuid, eventId: item.eventId };
if (already) return [{ json: Object.assign({}, base, { botAction: 'skip', reason: 'bot repetido: IA silenciada' }) }];
return [{ json: Object.assign({}, base, { botAction: 'reply', reply: BOT_REPLY, escalate: false, reason: 'bot detectado: respuesta única', source: 'bot' }) }];
