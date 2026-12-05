export const VIDEO_FORMAT_TYPES = [
  "UI Código Problema-Solución",
  "UI Código Comparativa Antes/Después",
  "Desmontaje Técnico de Flujo",
  "Híbrido Clip Real + Interfaz Noveka",
] as const;

export type VideoFormatType = (typeof VIDEO_FORMAT_TYPES)[number];

export const RENDER_STACK_OPTIONS = [
  "Remotion (React + TypeScript)",
  "Motion Canvas (TypeScript)",
  "Next.js + Canvas / FFmpeg",
] as const;

export type RenderStackOption = (typeof RENDER_STACK_OPTIONS)[number];

export interface VideoScriptScene {
  id: string;
  time_range: string;
  voiceover: string;
  on_screen_text: string;
  highlighted_keyword: string;
  visual_direction: string;
}

export interface VideoScriptData {
  hook_3s: string;
  scenes: VideoScriptScene[];
  caption_copy: string;
  hashtags: string[];
}

export interface VideoScriptRequest {
  niche: string;
  angle: string;
  format_type: VideoFormatType;
  duration_seconds: number;
  cta: string;
  notes: string;
  user_id?: string;
  user_email?: string;
}

export interface VideoSpec {
  title?: string;
  resolution?: string;
  fps?: number;
  duration_seconds?: number;
  aspect_ratio?: string;
  theme_palette?: string[];
  typography?: string;
  [key: string]: unknown;
}

export interface SceneBlueprintItem {
  scene_number?: number;
  time_range?: string;
  component_name?: string;
  animation_cue?: string;
  ui_elements?: string[];
  on_screen_text?: string;
  highlighted_keyword?: string;
  [key: string]: unknown;
}

export interface VideoCodeResult {
  video_spec: VideoSpec | Record<string, unknown>;
  scene_blueprint: SceneBlueprintItem[] | Record<string, unknown>[];
  props_json: Record<string, unknown>;
  starter_code: string;
  render_and_qa_checklist: string[];
  manual_prompt?: string;
}
