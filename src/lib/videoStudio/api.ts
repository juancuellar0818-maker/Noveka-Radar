import {
  N8N_VIDEO_CODE_WEBHOOK_URL,
  N8N_VIDEO_SCRIPT_WEBHOOK_URL,
} from "@/lib/supabase";
import type {
  Flow1Response,
  Flow2PromptRequest,
  Flow2Response,
  VideoCampaignBrief,
  VideoScriptV2,
} from "@/types/videoStudio";

export const DEFAULT_CHATGPT_PROJECT_URL =
  process.env.NEXT_PUBLIC_CHATGPT_PROJECT_URL &&
  process.env.NEXT_PUBLIC_CHATGPT_PROJECT_URL.trim() !== ""
    ? process.env.NEXT_PUBLIC_CHATGPT_PROJECT_URL.trim()
    : "https://chatgpt.com";

function unwrapN8nPayload<T>(raw: unknown): T {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw[0] as T;
  }
  return raw as T;
}

async function postJsonWebhook<T>(
  url: string,
  payload: unknown,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(text || `Error HTTP ${response.status}`);
      }
      throw new Error("El servidor n8n devolvió una respuesta que no es JSON válido.");
    }
  }

  const unwrapped = unwrapN8nPayload<T>(parsed);

  if (!response.ok && (!unwrapped || typeof unwrapped !== "object")) {
    throw new Error(`El webhook respondió HTTP ${response.status}`);
  }

  return unwrapped;
}

/**
 * Flow 1 — Generate script via Gemini (or receive awaiting_manual_script + prompt if Gemini fails)
 */
export async function callFlow1GenerateScript(
  brief: VideoCampaignBrief,
  signal?: AbortSignal
): Promise<Flow1Response> {
  return postJsonWebhook<Flow1Response>(
    N8N_VIDEO_SCRIPT_WEBHOOK_URL,
    {
      niche: brief.niche.trim(),
      angle: brief.angle.trim(),
      format_type: brief.format_type,
      duration_seconds: Math.round(Number(brief.duration_seconds)),
      cta: brief.cta.trim(),
      notes: brief.notes.trim(),
    },
    signal
  );
}

/**
 * Flow 1 — Definitive backend validation of manual JSON or edited script before approval
 */
export async function callFlow1ValidateScript(
  brief: VideoCampaignBrief,
  scriptJson: VideoScriptV2 | string,
  signal?: AbortSignal
): Promise<Flow1Response> {
  return postJsonWebhook<Flow1Response>(
    N8N_VIDEO_SCRIPT_WEBHOOK_URL,
    {
      niche: brief.niche.trim(),
      angle: brief.angle.trim(),
      format_type: brief.format_type,
      duration_seconds: Math.round(Number(brief.duration_seconds)),
      cta: brief.cta.trim(),
      notes: brief.notes.trim(),
      action: "validate_script",
      script_json: scriptJson,
    },
    signal
  );
}

/**
 * Flow 2 — Build deterministic production prompt, video_spec, scene_blueprint, props_json & QA checklist
 */
export async function callFlow2GeneratePrompt(
  request: Flow2PromptRequest,
  signal?: AbortSignal
): Promise<Flow2Response> {
  return postJsonWebhook<Flow2Response>(
    N8N_VIDEO_CODE_WEBHOOK_URL,
    {
      approved: request.approved,
      approved_script: request.approved_script,
      duration_seconds: Math.round(Number(request.duration_seconds)),
      niche: request.niche.trim(),
      format_type: request.format_type,
      render_stack: request.render_stack,
      cta: request.cta.trim(),
      notes: request.notes.trim(),
    },
    signal
  );
}
