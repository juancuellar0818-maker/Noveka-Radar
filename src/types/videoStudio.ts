export const VIDEO_FORMAT_TYPES = [
  "UI Código Problema-Solución",
  "UI Código Comparativa Antes/Después",
  "Desmontaje Técnico de Flujo",
  "Caso Operativo / ROI Real",
  "Híbrido Clip Real + Interfaz Noveka",
] as const;

export type VideoFormatType = (typeof VIDEO_FORMAT_TYPES)[number];

export const RENDER_STACK_OPTIONS = [
  "Remotion (React + TypeScript)",
  "HTML5 / SVG Autocontenido (Noveka Motion Studio)",
  "Motion Canvas (TypeScript)",
] as const;

export type RenderStackOption = (typeof RENDER_STACK_OPTIONS)[number];

export type VideoStudioStatus =
  | "idle"
  | "generating"
  | "awaiting_manual_script"
  | "draft"
  | "validating"
  | "approved"
  | "generating_prompt"
  | "prompt_ready"
  | "error";

export interface VideoCampaignBrief {
  niche: string;
  angle: string;
  format_type: VideoFormatType | string;
  duration_seconds: number;
  cta: string;
  notes: string;
}

export interface Hook3s {
  spoken: string;
  on_screen_text: string;
  visual_concept: string;
  [key: string]: unknown;
}

export interface CreativeDetail {
  subject: string;
  action: string;
  composition: string;
  camera: string;
  lighting: string;
  beats: unknown[];
  transition: string;
  silent_message: string;
  [key: string]: unknown;
}

export interface VideoScriptScene {
  scene_number: number;
  start_sec: number;
  end_sec: number;
  role: string;
  voiceover: string;
  on_screen_headline: string;
  highlight_keyword: string;
  visual_direction: string;
  sound_fx_cue: string;
  ui_or_media_elements: string[];
  creative_detail?: CreativeDetail;
  [key: string]: unknown;
}

export interface CaptionAndHashtags {
  post_copy: string;
  cta_keyword: string;
  hashtags: string[];
  [key: string]: unknown;
}

export interface VideoScriptV2 {
  title: string;
  niche: string;
  format_type: string;
  angle_type: string;
  estimated_duration_sec: number;
  hook_3s: Hook3s;
  ab_test_hooks: string[];
  scenes: VideoScriptScene[];
  caption_and_hashtags: CaptionAndHashtags;
  [key: string]: unknown;
}

export interface Flow1ScriptReadyResponse {
  success: true;
  status: "script_ready";
  used_fallback?: boolean;
  niche: string;
  angle: string;
  format_type: string;
  duration_seconds: number;
  cta: string;
  notes?: string;
  generated_prompt: string;
  script: VideoScriptV2;
}

export interface Flow1AwaitingManualResponse {
  success: boolean;
  status: "awaiting_manual_script";
  used_fallback?: boolean;
  niche: string;
  angle: string;
  format_type: string;
  duration_seconds: number;
  cta: string;
  notes?: string;
  generated_prompt: string;
  script: null;
  message?: string;
  errors?: string[];
}

export interface FlowValidationErrorResponse {
  success: false;
  status: "validation_error";
  message: string;
  errors?: string[];
}

export type Flow1Response =
  | Flow1ScriptReadyResponse
  | Flow1AwaitingManualResponse
  | FlowValidationErrorResponse;

export interface Flow2PromptRequest {
  approved: true;
  approved_script: VideoScriptV2;
  duration_seconds: number;
  niche: string;
  format_type: string;
  render_stack: string;
  cta: string;
  notes: string;
}

export interface VideoSpecV2 {
  width: number;
  height: number;
  fps: number;
  total_duration_frames: number;
  render_stack: string;
  safe_zones: {
    top_px: number;
    bottom_px: number;
    [key: string]: unknown;
  };
  visual_style_notes: string;
  [key: string]: unknown;
}

export interface SceneBlueprintItemV2 {
  scene_number: number;
  from_frame: number;
  duration_frames: number;
  voiceover_script: string;
  on_screen_headline: string;
  highlight_keyword: string;
  motion_and_layout_instructions: string;
  sound_fx_cue: string;
  ui_or_media_elements: string[];
  creative_detail: CreativeDetail | null;
  [key: string]: unknown;
}

export interface StarterCodeMeta {
  filename: string;
  language: string;
  code: string;
}

export interface VideoPackageV2 {
  video_spec: VideoSpecV2;
  scene_blueprint: SceneBlueprintItemV2[];
  props_json: Record<string, unknown>;
  starter_code: StarterCodeMeta;
  render_and_qa_checklist: string[];
  [key: string]: unknown;
}

export interface Flow2PromptReadyResponse {
  success: true;
  status: "prompt_ready";
  used_fallback: boolean;
  niche: string;
  format_type: string;
  render_stack: string;
  chatgpt_project_prompt: string;
  generated_prompt: string;
  video_package: VideoPackageV2;
  code_generated: boolean;
}

export type Flow2Response =
  | Flow2PromptReadyResponse
  | FlowValidationErrorResponse;

/**
 * Extension hooks for upcoming local TTS, HTML import, Playwright/Chromium
 * rendering, SFX sync, and FFmpeg MP4 export modules.
 */
export interface AudioTrackSpec {
  id: string;
  scene_number: number;
  kind: "tts_voiceover" | "sfx";
  engine: "local_piper" | "local_coqui" | "custom_wav";
  start_frame: number;
  duration_frames: number;
  source_text?: string;
  asset_uri?: string;
}

export interface RenderPipelineHook {
  html_entry?: string;
  audio_tracks?: AudioTrackSpec[];
  chromium_viewport?: { width: number; height: number };
  ffmpeg_output_preset?: "mp4_h264_1080x1920";
}
