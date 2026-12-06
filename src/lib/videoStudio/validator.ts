import type {
  VideoCampaignBrief,
  VideoScriptScene,
  VideoScriptV2,
} from "@/types/videoStudio";

export const VIDEO_FPS = 30;
export const RECOMMENDED_MAX_WPS = 2.6;
export const WARNING_WPS_THRESHOLD = 2.8;

export interface SceneValidationMetric {
  scene_number: number;
  start_sec: number;
  end_sec: number;
  start_frame: number;
  end_frame: number;
  duration_sec: number;
  duration_frames: number;
  voiceover_words: number;
  words_per_sec: number;
  has_gap_before: boolean;
  has_overlap_before: boolean;
  has_voiceover_warning: boolean;
}

export interface ScriptValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  totalFrames: number;
  expectedFrames: number;
  sceneMetrics: SceneValidationMetric[];
}

export function secondsToFrames(seconds: number): number {
  if (!Number.isFinite(seconds)) return 0;
  return Math.round(seconds * VIDEO_FPS);
}

export function countWords(text: unknown): number {
  if (typeof text !== "string") return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function cleanStr(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

/**
 * Parses a JSON string (stripping optional markdown ```json fences) or returns
 * an already-parsed object. Throws a readable Error on invalid JSON.
 */
export function parseJsonSafely(input: unknown): Record<string, unknown> {
  if (typeof input === "string") {
    const cleaned = input
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    if (!cleaned) {
      throw new Error("El JSON está vacío.");
    }
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("El guion debe ser un objeto JSON.");
    }
    return parsed as Record<string, unknown>;
  }

  if (input && typeof input === "object" && !Array.isArray(input)) {
    return input as Record<string, unknown>;
  }

  throw new Error("El guion debe ser un objeto JSON válido.");
}

/**
 * Deep-clones any script object preserving all original and extra properties.
 */
export function clonePreservingAllFields<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Synchronizes brief identity fields onto a script without dropping any
 * existing creative properties.
 */
export function syncScriptBriefMetadata(
  script: VideoScriptV2,
  brief: Pick<
    VideoCampaignBrief,
    "niche" | "format_type" | "duration_seconds"
  >
): VideoScriptV2 {
  const copy = clonePreservingAllFields(script);
  copy.niche = brief.niche.trim();
  copy.format_type = brief.format_type;
  copy.estimated_duration_sec = brief.duration_seconds;
  return copy;
}

/**
 * Safely normalizes an incoming script object from n8n/ChatGPT while keeping
 * every original key intact.
 */
export function normalizeIncomingScript(raw: unknown): VideoScriptV2 {
  const base = clonePreservingAllFields(parseJsonSafely(raw));

  const rawHook =
    base.hook_3s && typeof base.hook_3s === "object" && !Array.isArray(base.hook_3s)
      ? (base.hook_3s as Record<string, unknown>)
      : {};

  const rawCaption =
    base.caption_and_hashtags &&
    typeof base.caption_and_hashtags === "object" &&
    !Array.isArray(base.caption_and_hashtags)
      ? (base.caption_and_hashtags as Record<string, unknown>)
      : {};

  const rawScenes = Array.isArray(base.scenes) ? base.scenes : [];

  const scenes: VideoScriptScene[] = rawScenes.map((item, idx) => {
    const s =
      item && typeof item === "object" && !Array.isArray(item)
        ? (item as Record<string, unknown>)
        : {};

    return {
      ...s,
      scene_number:
        typeof s.scene_number === "number" ? s.scene_number : idx + 1,
      start_sec: typeof s.start_sec === "number" ? s.start_sec : Number(s.start_sec ?? 0),
      end_sec: typeof s.end_sec === "number" ? s.end_sec : Number(s.end_sec ?? 0),
      role: typeof s.role === "string" ? s.role : "",
      voiceover: typeof s.voiceover === "string" ? s.voiceover : "",
      on_screen_headline:
        typeof s.on_screen_headline === "string" ? s.on_screen_headline : "",
      highlight_keyword:
        typeof s.highlight_keyword === "string" ? s.highlight_keyword : "",
      visual_direction:
        typeof s.visual_direction === "string" ? s.visual_direction : "",
      sound_fx_cue: typeof s.sound_fx_cue === "string" ? s.sound_fx_cue : "",
      ui_or_media_elements: Array.isArray(s.ui_or_media_elements)
        ? s.ui_or_media_elements.map((el) =>
            typeof el === "string" ? el : JSON.stringify(el)
          )
        : [],
    };
  });

  return {
    ...base,
    title: typeof base.title === "string" ? base.title : "",
    niche: typeof base.niche === "string" ? base.niche : "",
    format_type: typeof base.format_type === "string" ? base.format_type : "",
    angle_type: typeof base.angle_type === "string" ? base.angle_type : "PAS",
    estimated_duration_sec:
      typeof base.estimated_duration_sec === "number"
        ? base.estimated_duration_sec
        : Number(base.estimated_duration_sec ?? 0),
    hook_3s: {
      ...rawHook,
      spoken: typeof rawHook.spoken === "string" ? rawHook.spoken : "",
      on_screen_text:
        typeof rawHook.on_screen_text === "string" ? rawHook.on_screen_text : "",
      visual_concept:
        typeof rawHook.visual_concept === "string" ? rawHook.visual_concept : "",
    },
    ab_test_hooks: Array.isArray(base.ab_test_hooks)
      ? base.ab_test_hooks.map((h) => (typeof h === "string" ? h : String(h ?? "")))
      : ["", "", ""],
    scenes,
    caption_and_hashtags: {
      ...rawCaption,
      post_copy:
        typeof rawCaption.post_copy === "string" ? rawCaption.post_copy : "",
      cta_keyword:
        typeof rawCaption.cta_keyword === "string"
          ? rawCaption.cta_keyword
          : "NOVEKA",
      hashtags: Array.isArray(rawCaption.hashtags)
        ? rawCaption.hashtags.map((h) => String(h))
        : [],
    },
  };
}

/**
 * Mirrors and extends the n8n V2 workflow validation contract on the client
 * at 30 FPS before sending to the backend for definitive validation.
 */
export function validateScriptClient(
  script: VideoScriptV2 | null | undefined,
  brief: Pick<
    VideoCampaignBrief,
    "niche" | "format_type" | "duration_seconds"
  >
): ScriptValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const expectedFrames = secondsToFrames(brief.duration_seconds);
  const sceneMetrics: SceneValidationMetric[] = [];

  if (!script || typeof script !== "object" || Array.isArray(script)) {
    return {
      valid: false,
      errors: ["El guion debe ser un objeto válido."],
      warnings,
      totalFrames: 0,
      expectedFrames,
      sceneMetrics,
    };
  }

  if (!cleanStr(script.title)) {
    errors.push("El título del guion (`title`) es obligatorio.");
  }

  for (const key of ["spoken", "on_screen_text", "visual_concept"] as const) {
    if (!cleanStr(script.hook_3s?.[key])) {
      errors.push(`El campo \`hook_3s.${key}\` es obligatorio.`);
    }
  }

  const hookWords = countWords(script.hook_3s?.spoken);
  if (hookWords > 10) {
    errors.push(
      `El hook hablado (\`hook_3s.spoken\`) tiene ${hookWords} palabras; máximo permitido: 10.`
    );
  }

  if (cleanStr(script.niche) !== cleanStr(brief.niche)) {
    errors.push(
      `El nicho del guion ("${cleanStr(script.niche)}") no coincide con el brief ("${cleanStr(brief.niche)}").`
    );
  }

  if (cleanStr(script.format_type) !== cleanStr(brief.format_type)) {
    errors.push(
      `El formato del guion ("${cleanStr(script.format_type)}") no coincide con el brief ("${cleanStr(brief.format_type)}").`
    );
  }

  if (!Array.isArray(script.scenes) || script.scenes.length === 0) {
    errors.push("Debe haber al menos una escena en `scenes`.");
    return {
      valid: false,
      errors,
      warnings,
      totalFrames: 0,
      expectedFrames,
      sceneMetrics,
    };
  }

  let cursor = 0;

  script.scenes.forEach((scene, index) => {
    const num = index + 1;
    const start = Number(scene.start_sec);
    const end = Number(scene.end_sec);
    const startFrame = Math.round(start * VIDEO_FPS);
    const endFrame = Math.round(end * VIDEO_FPS);

    const startAligned =
      Number.isFinite(start) && Math.abs(start * VIDEO_FPS - startFrame) <= 0.001;
    const endAligned =
      Number.isFinite(end) && Math.abs(end * VIDEO_FPS - endFrame) <= 0.001;

    const hasGapBefore = Number.isFinite(start) && startFrame > cursor;
    const hasOverlapBefore = Number.isFinite(start) && startFrame < cursor;

    if (index === 0 && startFrame !== 0) {
      errors.push("La primera escena debe comenzar exactamente en 0s (frame 0).");
    } else if (hasGapBefore) {
      errors.push(
        `Hueco temporal antes de la escena ${num}: termina en ${cursor}f pero inicia en ${startFrame}f.`
      );
    } else if (hasOverlapBefore) {
      errors.push(
        `Solapamiento temporal en escena ${num}: inicia en ${startFrame}f antes de que termine la anterior (${cursor}f).`
      );
    }

    if (!startAligned || !endAligned) {
      errors.push(
        `Escena ${num}: los tiempos (${start}s – ${end}s) deben caer en fotogramas enteros a 30 FPS.`
      );
    }

    if (!Number.isFinite(start) || !Number.isFinite(end) || endFrame <= startFrame) {
      errors.push(
        `Escena ${num}: el tiempo final debe ser mayor al tiempo inicial.`
      );
    }

    if (scene.scene_number !== num) {
      errors.push(
        `Escena ${num}: \`scene_number\` debe ser ${num} (actual: ${scene.scene_number}).`
      );
    }

    for (const reqKey of [
      "role",
      "voiceover",
      "on_screen_headline",
      "highlight_keyword",
      "visual_direction",
      "sound_fx_cue",
    ] as const) {
      if (!cleanStr(scene[reqKey])) {
        errors.push(`Escena ${num}: \`${reqKey}\` es obligatorio.`);
      }
    }

    const headline = cleanStr(scene.on_screen_headline);
    const keyword = cleanStr(scene.highlight_keyword);
    if (
      headline &&
      keyword &&
      !headline.toLowerCase().includes(keyword.toLowerCase())
    ) {
      errors.push(
        `Escena ${num}: la palabra resaltada "${keyword}" no está presente literalmente en el titular.`
      );
    }

    if (!Array.isArray(scene.ui_or_media_elements)) {
      errors.push(`Escena ${num}: \`ui_or_media_elements\` debe ser un arreglo.`);
    }

    const durationSec = Math.max(0, end - start);
    const durationFrames = Math.max(0, endFrame - startFrame);
    const words = countWords(scene.voiceover);
    const wps = durationSec > 0 ? words / durationSec : 0;
    const hasVoiceoverWarning = durationSec > 0 && wps > WARNING_WPS_THRESHOLD;

    if (hasVoiceoverWarning) {
      warnings.push(
        `Escena ${num}: locución extensa (${words} palabras en ${durationSec.toFixed(1)}s = ${wps.toFixed(1)} pal/s; recomendado 2.0–${RECOMMENDED_MAX_WPS} pal/s).`
      );
    }

    sceneMetrics.push({
      scene_number: num,
      start_sec: start,
      end_sec: end,
      start_frame: startFrame,
      end_frame: endFrame,
      duration_sec: durationSec,
      duration_frames: durationFrames,
      voiceover_words: words,
      words_per_sec: wps,
      has_gap_before: hasGapBefore,
      has_overlap_before: hasOverlapBefore,
      has_voiceover_warning: hasVoiceoverWarning,
    });

    if (Number.isFinite(endFrame) && endFrame > cursor) {
      cursor = endFrame;
    } else if (Number.isFinite(endFrame)) {
      cursor = endFrame;
    }
  });

  if (cursor !== expectedFrames) {
    errors.push(
      `La última escena debe terminar exactamente en ${brief.duration_seconds}s (${expectedFrames} frames); actual: ${cursor} frames.`
    );
  }

  const firstEndFrames = Math.round(Number(script.scenes[0]?.end_sec) * VIDEO_FPS);
  if (firstEndFrames < 90) {
    errors.push(
      `El primer plano debe cubrir los primeros 3 segundos del hook (mínimo 90 frames; actual: ${firstEndFrames}f).`
    );
  }

  if (Math.round(Number(script.estimated_duration_sec) * VIDEO_FPS) !== expectedFrames) {
    errors.push(
      `\`estimated_duration_sec\` (${script.estimated_duration_sec}s) no coincide con la duración del brief (${brief.duration_seconds}s).`
    );
  }

  if (
    !Array.isArray(script.ab_test_hooks) ||
    script.ab_test_hooks.length !== 3 ||
    script.ab_test_hooks.some((h) => !cleanStr(h))
  ) {
    errors.push("Se requieren exactamente 3 hooks alternativos no vacíos en `ab_test_hooks`.");
  }

  if (
    !cleanStr(script.caption_and_hashtags?.post_copy) ||
    !Array.isArray(script.caption_and_hashtags?.hashtags)
  ) {
    errors.push("`caption_and_hashtags.post_copy` y `hashtags` son obligatorios.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    totalFrames: cursor,
    expectedFrames,
    sceneMetrics,
  };
}

export function formatBeatDisplay(beat: unknown): string {
  if (typeof beat === "string") return beat;
  if (beat && typeof beat === "object") {
    return JSON.stringify(beat);
  }
  return String(beat ?? "");
}
