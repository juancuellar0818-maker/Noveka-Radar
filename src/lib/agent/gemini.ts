import { buildSystemPrompt } from "./knowledge";
import {
  classifyInput, filterOutput, sanitizeInput,
  ERROR_FALLBACK, HUMAN_HANDOFF, MAX_BOOKING_FIELD, REFUSE_SENSITIVE, SAFE_FALLBACK,
} from "./guard";

export interface ChatTurn { role: "customer" | "assistant"; text: string }
export interface Booking {
  ready: boolean; name: string; phone: string; business: string; email: string; date: string; time: string;
}
export interface AgentResult {
  reply: string;
  booking?: Booking;
  escalate: boolean;
  reason: string;
  source: "rule" | "llm" | "fallback";
}
export interface AgentContext {
  nowLabel?: string;
  slotsText?: string;
}

const MODEL = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function callGemini(history: ChatTurn[], userText: string, ctx: AgentContext): Promise<{ reply: string; escalate: boolean; reason: string; booking: Booking }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY no configurada");

  const contents = [
    ...history.slice(-8).map((t) => ({
      role: t.role === "customer" ? "user" : "model",
      parts: [{ text: t.role === "customer" ? `[Mensaje del cliente] ${sanitizeInput(t.text)}` : t.text }],
    })),
    { role: "user", parts: [{ text: `[Mensaje del cliente] ${userText}` }] },
  ];
  const body = {
    systemInstruction: { parts: [{ text: buildSystemPrompt(ctx.nowLabel || "", ctx.slotsText || "(sin horarios cargados)") }] },
    contents,
    generationConfig: {
      temperature: 0.5,
      maxOutputTokens: 700,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          reply: { type: "STRING" },
          escalate: { type: "BOOLEAN" },
          reason: { type: "STRING" },
          booking: {
            type: "OBJECT",
            properties: {
              ready: { type: "BOOLEAN" }, name: { type: "STRING" }, phone: { type: "STRING" },
              business: { type: "STRING" }, email: { type: "STRING" }, date: { type: "STRING" }, time: { type: "STRING" },
            },
          },
        },
        required: ["reply", "escalate", "reason"],
      },
      thinkingConfig: { thinkingBudget: 0 },
    },
    safetySettings: [],
  };

  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL()}:generateContent`,
      { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) },
    );
    if (res.ok) {
      const data = await res.json();
      const txt: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
      const parsed = JSON.parse(txt);
      return {
        reply: String(parsed.reply ?? ""),
        escalate: Boolean(parsed.escalate),
        reason: String(parsed.reason ?? "").slice(0, 200),
        booking: cleanBooking(parsed.booking),
      };
    }
    lastErr = new Error(`Gemini HTTP ${res.status}`);
    if (![429, 500, 503].includes(res.status)) break;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw lastErr;
}

function cleanBooking(b: Record<string, unknown> | undefined): Booking {
  const f = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, MAX_BOOKING_FIELD);
  const o = b || {};
  return { ready: o.ready === true, name: f(o.name), phone: f(o.phone), business: f(o.business), email: f(o.email), date: f(o.date), time: f(o.time) };
}

/** Punto único de entrada: reglas → IA → filtro de salida. Nunca lanza. */
export async function respond(history: ChatTurn[], rawText: string, ctx: AgentContext = {}): Promise<AgentResult> {
  const text = sanitizeInput(rawText);
  if (!text) return { reply: "", escalate: false, reason: "mensaje vacío", source: "rule" };

  const v = classifyInput(text);
  if (v.kind === "injection" || v.kind === "secrets")
    return { reply: REFUSE_SENSITIVE, escalate: false, reason: `bloqueado: ${v.kind}`, source: "rule" };
  if (v.kind === "human")
    return { reply: HUMAN_HANDOFF, escalate: true, reason: "pide persona o queja", source: "rule" };

  try {
    const out = await callGemini(history, text, ctx);
    const f = filterOutput(out.reply);
    if (!f.ok) return { reply: SAFE_FALLBACK, escalate: true, reason: `filtro de salida: ${f.why}`, source: "fallback" };
    return { reply: f.text, escalate: out.escalate, reason: out.reason, booking: out.booking, source: "llm" };
  } catch (e) {
    return { reply: ERROR_FALLBACK, escalate: true, reason: `error IA: ${(e as Error).message}`, source: "fallback" };
  }
}
