import { getSupabaseClient } from "@/lib/supabase";
import type {
  VideoBatch,
  VideoBrief,
  VideoBriefState,
  VideoCode,
  VideoJob,
  VideoJobInsert,
  VideoScript,
  VideoBatchFormat,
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

  // upsert: permite reemplazar el audio o reintentar una subida a medias
  // (requiere la política audio_update_team de la migración 20261207120100).
  const { error: uploadError } = await supabase.storage
    .from(VIDEO_AUDIO_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || undefined,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  // Solo avanza a audio_uploaded desde estados donde tiene sentido:
  // nunca devuelve atrás un video que se está renderizando o ya está listo.
  const { data: updatedJob, error: updateError } = await supabase
    .from("video_jobs")
    .update({
      audio_url: storagePath,
      status: "audio_uploaded",
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId)
    .in("status", ["code_ready", "audio_uploaded", "failed"])
    .select("*")
    .maybeSingle();

  if (updateError) {
    throw new Error(updateError.message);
  }
  if (!updatedJob) {
    throw new Error(
      "El audio se guardó, pero el video no está en un estado que acepte audio (debe tener código listo y no estar renderizando)."
    );
  }

  return updatedJob as VideoJob;
}

export const VIDEO_RENDERS_BUCKET = "video-renders";
export const MAX_FINISHED_VIDEO_BYTES = 500 * 1024 * 1024;

export function validateFinishedVideoFile(file: File): string | null {
  if (!/\.mp4$/i.test(file.name) || (file.type && file.type !== "video/mp4")) {
    return "Solo se aceptan videos MP4.";
  }
  if (file.size <= 0 || file.size > MAX_FINISHED_VIDEO_BYTES) {
    return "El video debe pesar entre 1 byte y 500 MB.";
  }
  return null;
}

/**
 * Sube un MP4 ya hecho. Con jobId lo asocia a esa petición; sin jobId crea una petición nueva.
 * Queda en estado done con output_url `<jobId>.mp4`. Requiere la política renders_upload_team.
 */
export async function uploadFinishedVideo(
  file: File,
  opts: { jobId?: string; niche?: string } = {}
): Promise<VideoJob> {
  const invalid = validateFinishedVideoFile(file);
  if (invalid) throw new Error(invalid);
  const supabase = requireSupabase();

  let jobId = opts.jobId;
  if (!jobId) {
    const { data: created, error: createError } = await supabase
      .from("video_jobs")
      .insert({
        niche: (opts.niche ?? "").trim() || file.name.replace(/\.mp4$/i, ""),
        publish_channels: [],
        angle: "Video subido a mano",
        format_type: "Video terminado",
        duration_seconds: 30,
        status: "pending_script",
      })
      .select("id")
      .single();
    if (createError) throw new Error(createError.message);
    jobId = (created as { id: string }).id;
  }

  const path = `${jobId}.mp4`;
  const { error: uploadError } = await supabase.storage
    .from(VIDEO_RENDERS_BUCKET)
    .upload(path, file, { contentType: "video/mp4", upsert: false });
  if (uploadError) throw new Error(uploadError.message);

  const { data: job, error: updateError } = await supabase
    .from("video_jobs")
    .update({
      status: "done",
      output_url: path,
      error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId)
    .select("*")
    .maybeSingle();
  if (updateError) throw new Error(updateError.message);
  if (!job) throw new Error("El video se subió, pero no se pudo actualizar la petición.");
  return job as VideoJob;
}

/** URL temporal (1 hora) para ver o descargar el MP4 renderizado. */
export async function getRenderedVideoUrl(outputPath: string): Promise<string> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.storage
    .from(VIDEO_RENDERS_BUCKET)
    .createSignedUrl(outputPath, 60 * 60);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message || "No se pudo generar el enlace del video.");
  }
  return data.signedUrl;
}

/**
 * Pasa a failed los renders que llevan demasiado tiempo en rendering
 * (Modal corta a los 20 min). Si la migración aún no está aplicada, no hace nada.
 */
export async function failStaleVideoRenders(maxMinutes = 25): Promise<number> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc("fail_stale_video_renders", {
    p_max_minutes: maxMinutes,
  });
  if (error) return 0;
  return typeof data === "number" ? data : 0;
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

  // Paso atómico en la base: valida estado, guion, código e intentos (máx. 3).
  // Dos clics seguidos no disparan dos renders.
  const { data: startedJob, error: startError } = await supabase.rpc(
    "start_video_render",
    { p_job_id: jobId }
  );

  if (startError) {
    throw new Error(startError.message);
  }

  const renderingJob = startedJob as VideoJob;
  onStatusUpdated?.(renderingJob);

  const markFailed = async (message: string) => {
    const { data } = await supabase
      .from("video_jobs")
      .update({
        status: "failed",
        error: message,
        updated_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("status", "rendering")
      .select("*")
      .maybeSingle();
    if (data) onStatusUpdated?.(data as VideoJob);
  };

  let response: Response;
  try {
    response = await fetch(renderUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: jobId }),
    });
  } catch {
    const message = "No se pudo contactar el servicio de render. Revisa tu conexión y reintenta.";
    await markFailed(message);
    throw new Error(message);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    const message =
      errText || `Error al disparar el renderizado (HTTP ${response.status}).`;
    // Sin esto el job quedaba en rendering para siempre y no se podía reintentar.
    await markFailed(message.slice(0, 500));
    throw new Error(message);
  }

  return renderingJob;
}

// ───────────── Lotes de 10 videos ─────────────

const BATCH_SETUP_HINT =
  "Las tablas de lotes aún no existen en Supabase. Falta aplicar la migración 20261207120000_video_batches.";

function batchError(message: string): Error {
  if (/video_batches|video_briefs|approve_video_batch/.test(message) && /does not exist|schema cache|not find/i.test(message)) {
    return new Error(BATCH_SETUP_HINT);
  }
  return new Error(message);
}

export async function createVideoBatch(input: {
  objetivo: string;
  semana_inicio: string | null;
  cantidad: number;
  formato: VideoBatchFormat;
}): Promise<VideoBatch> {
  const supabase = requireSupabase();
  const row: Record<string, unknown> = {
    objetivo: input.objetivo.trim(),
    semana_inicio: input.semana_inicio,
    cantidad: input.cantidad,
    estado: "pendiente_briefs",
  };
  // 'publicidad' es el valor por defecto de la columna: no se envía, así el lote se puede
  // crear aunque la migración del formato todavía no esté aplicada.
  if (input.formato !== "publicidad") row.formato = input.formato;
  const { data, error } = await supabase.from("video_batches").insert(row).select("*").single();
  if (error) {
    if (/formato/.test(error.message) && /column|schema cache|does not exist/i.test(error.message)) {
      throw new Error(
        "Para elegir formato historia o mixto falta aplicar la migración 20261209120000_video_batches_formato en Supabase."
      );
    }
    throw batchError(error.message);
  }
  return data as VideoBatch;
}

export async function listRecentVideoBatches(limit = 10): Promise<VideoBatch[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("video_batches")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw batchError(error.message);
  return (data ?? []) as VideoBatch[];
}

export async function listBatchBriefs(batchId: string): Promise<VideoBrief[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("video_briefs")
    .select("*")
    .eq("batch_id", batchId)
    .order("posicion", { ascending: true });
  if (error) throw batchError(error.message);
  return (data ?? []) as VideoBrief[];
}

export async function setBriefState(
  briefId: string,
  estado: VideoBriefState
): Promise<VideoBrief> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("video_briefs")
    .update({ estado })
    .eq("id", briefId)
    .select("*")
    .single();
  if (error) throw batchError(error.message);
  return data as VideoBrief;
}

/** Crea un video_job por cada brief no descartado. Idempotente. */
export async function approveVideoBatch(batchId: string): Promise<number> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc("approve_video_batch", {
    p_batch_id: batchId,
  });
  if (error) throw batchError(error.message);
  return typeof data === "number" ? data : 0;
}

/**
 * Avisa a n8n que hay un lote nuevo esperando briefs (opcional).
 * Si NEXT_PUBLIC_N8N_BATCH_URL no está configurada, el lote queda esperando
 * a que el agente marketing-noveka lo complete desde Claude.
 */
export async function notifyBatchCreated(batch: VideoBatch): Promise<boolean> {
  const url = (process.env.NEXT_PUBLIC_N8N_BATCH_URL ?? "").trim();
  if (!url) return false;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "batch.created",
        batch_id: batch.id,
        objetivo: batch.objetivo,
        semana_inicio: batch.semana_inicio,
        cantidad: batch.cantidad ?? 10,
        formato: batch.formato ?? "publicidad",
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
