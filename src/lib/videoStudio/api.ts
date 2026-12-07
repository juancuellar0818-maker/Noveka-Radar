import { getSupabaseClient } from "@/lib/supabase";
import type {
  VideoCode,
  VideoJob,
  VideoJobInsert,
  VideoScript,
} from "@/types/database";

/**
 * Legacy export kept only so inactive V2 output components continue typechecking
 * without calling external hardcoded URLs or webhooks.
 */
export const DEFAULT_CHATGPT_PROJECT_URL = (
  process.env.NEXT_PUBLIC_CHATGPT_PROJECT_URL ?? ""
).trim();

export const VIDEO_AUDIO_BUCKET = "video-audio";
export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/mp4",
] as const;

const ACCEPTED_AUDIO_MIME_ALIASES = new Set<string>([
  ...ALLOWED_AUDIO_MIME_TYPES,
  "audio/mp3",
  "audio/x-wav",
  "audio/wave",
  "audio/x-m4a",
]);

const ACCEPTED_AUDIO_EXTENSIONS = [".mp3", ".wav", ".m4a"] as const;
type AcceptedAudioExtension = (typeof ACCEPTED_AUDIO_EXTENSIONS)[number];
const ACCEPTED_AUDIO_EXTENSION_SET = new Set<string>(ACCEPTED_AUDIO_EXTENSIONS);

export const MAX_AUDIO_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

function requireSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error(
      "Supabase no está configurado. Verifica las variables de entorno."
    );
  }
  return supabase;
}

export function getValidatedAudioExtension(
  fileName: string
): AcceptedAudioExtension | null {
  const dotIdx = fileName.lastIndexOf(".");
  if (dotIdx < 0) return null;
  const ext = fileName.slice(dotIdx).toLowerCase();
  return ACCEPTED_AUDIO_EXTENSION_SET.has(ext)
    ? (ext as AcceptedAudioExtension)
    : null;
}

export function validateAudioFile(file: File): string | null {
  const extension = getValidatedAudioExtension(file.name);
  if (!extension) {
    return "Extensión no permitida. Usa un archivo .mp3, .wav o .m4a.";
  }

  const normalizedType = (file.type || "").toLowerCase().trim();
  if (normalizedType !== "" && !ACCEPTED_AUDIO_MIME_ALIASES.has(normalizedType)) {
    return "Tipo de archivo no permitido. Usa audio MP3 (.mp3), WAV (.wav) o M4A (.m4a).";
  }

  if (file.size <= 0) {
    return "El archivo de audio está vacío.";
  }

  if (file.size > MAX_AUDIO_FILE_BYTES) {
    return "El archivo supera el límite máximo permitido de 50 MB.";
  }

  return null;
}

export async function createVideoJob(
  input: VideoJobInsert
): Promise<VideoJob> {
  const supabase = requireSupabase();

  const { data, error } = await supabase
    .from("video_jobs")
    .insert({
      niche: input.niche.trim(),
      publish_channels: input.publish_channels,
      angle: input.angle.trim(),
      format_type: input.format_type,
      duration_seconds: Math.round(Number(input.duration_seconds)),
      cta: input.cta?.trim() ? input.cta.trim() : null,
      notes: input.notes?.trim() ? input.notes.trim() : null,
      status: "pending_script",
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as VideoJob;
}

export async function listRecentVideoJobs(limit = 20): Promise<VideoJob[]> {
  const supabase = requireSupabase();

  const { data, error } = await supabase
    .from("video_jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as VideoJob[];
}

export async function fetchLatestVideoScript(
  jobId: string
): Promise<VideoScript | null> {
  const supabase = requireSupabase();

  const { data, error } = await supabase
    .from("video_scripts")
    .select("*")
    .eq("job_id", jobId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as VideoScript | null) ?? null;
}

export async function fetchLatestVideoCode(
  jobId: string
): Promise<VideoCode | null> {
  const supabase = requireSupabase();

  const { data, error } = await supabase
    .from("video_code")
    .select("*")
    .eq("job_id", jobId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as VideoCode | null) ?? null;
}

export async function uploadVideoJobAudio(
  jobId: string,
  file: File
): Promise<VideoJob> {
  const validationError = validateAudioFile(file);
  const extension = getValidatedAudioExtension(file.name);
  if (validationError || !extension) {
    throw new Error(
      validationError ||
        "Extensión no permitida. Usa un archivo .mp3, .wav o .m4a."
    );
  }

  const supabase = requireSupabase();
  const storagePath = `${jobId}/audio${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(VIDEO_AUDIO_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: updatedJob, error: updateError } = await supabase
    .from("video_jobs")
    .update({
      audio_url: storagePath,
      status: "audio_uploaded",
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId)
    .select("*")
    .single();

  if (updateError) {
    throw new Error(updateError.message);
  }

  return updatedJob as VideoJob;
}

export const RENDERABLE_VIDEO_JOB_STATUSES = [
  "code_ready",
  "audio_uploaded",
  "failed",
] as const;

export async function triggerVideoJobRender(
  jobId: string,
  onStatusUpdated?: (job: VideoJob) => void
): Promise<VideoJob> {
  const renderUrl = (process.env.NEXT_PUBLIC_N8N_RENDER_URL ?? "").trim();
  if (!renderUrl) {
    throw new Error(
      "Falta configurar NEXT_PUBLIC_N8N_RENDER_URL en las variables de entorno."
    );
  }

  const supabase = requireSupabase();

  const { data: updatedJob, error: updateError } = await supabase
    .from("video_jobs")
    .update({
      status: "rendering",
      error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId)
    .in("status", [...RENDERABLE_VIDEO_JOB_STATUSES])
    .select("*")
    .single();

  if (updateError) {
    throw new Error(updateError.message);
  }

  const renderingJob = updatedJob as VideoJob;
  onStatusUpdated?.(renderingJob);

  const response = await fetch(renderUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_id: jobId }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      errText || `Error al disparar el renderizado (HTTP ${response.status}).`
    );
  }

  return renderingJob;
}
