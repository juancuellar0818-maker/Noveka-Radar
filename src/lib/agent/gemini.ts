import { SYSTEM_PROMPT } from "./knowledge";
import {
  classifyInput, filterOutput, sanitizeInput,
  HUMAN_HANDOFF, REFUSE_SENSITIVE, SAFE_FALLBACK,
} from "./guard";

export interface ChatTurn { role: "customer" | "assistant"; text: string }
export interface AgentResult {
  reply: string;
  escalate: boolean;
  reason: string;
  source: "rule" | "llm" | "fallback";
}

const MODEL = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function callGemini(history: ChatTurn[], userText: string): Promise<{ reply: string; escalate: boolean; reason: string }> {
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
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 700,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          reply: { type: "STRING" },
          escalate: { type: "BOOLEAN" },
          reason: { type: "STRING" },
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
      };
    }
    lastErr = new Error(`Gemini HTTP ${res.status}`);
    if (![429, 500, 503].includes(res.status)) break;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw lastErr;
}

/** Punto único de entrada: reglas → IA → filtro de salida. Nunca lanza. */
export async function respond(history: ChatTurn[], rawText: string): Promise<AgentResult> {
  const text = sanitizeInput(rawText);
  if (!text) return { reply: "", escalate: false, reason: "mensaje vacío", source: "rule" };

  const v = classifyInput(text);
  if (v.kind === "injection" || v.kind === "secrets")
    return { reply: REFUSE_SENSITIVE, escalate: false, reason: `bloqueado: ${v.kind}`, source: "rule" };
  if (v.kind === "human")
    return { reply: HUMAN_HANDOFF, escalate: true, reason: "pide persona o queja", source: "rule" };

  try {
    const out = await callGemini(history, text);
    const f = filterOutput(out.reply);
    if (!f.ok) return { reply: SAFE_FALLBACK, escalate: true, reason: `filtro de salida: ${f.why}`, source: "fallback" };
    return { reply: f.text, escalate: out.escalate, reason: out.reason, source: "llm" };
  } catch (e) {
    return { reply: SAFE_FALLBACK, escalate: true, reason: `error IA: ${(e as Error).message}`, source: "fallback" };
  }
}
