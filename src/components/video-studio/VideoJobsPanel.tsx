"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  FileAudio,
  Download,
  FileText,
  Film,
  Loader2,
  Play,
  RefreshCw,
  Upload,
} from "lucide-react";
import {
  fetchLatestVideoCode,
  fetchLatestVideoScript,
  getRenderedVideoUrl,
  RENDERABLE_VIDEO_JOB_STATUSES,
  triggerVideoJobRender,
  uploadVideoJobAudio,
  validateAudioFile,
} from "@/lib/videoStudio/api";
import {
  normalizeIncomingScript,
  validateScriptClient,
} from "@/lib/videoStudio/validator";
import type {
  VideoCode,
  VideoJob,
  VideoJobStatus,
  VideoScript,
} from "@/types/database";
import { useToast } from "../ToastProvider";

interface VideoJobsPanelProps {
  jobs: VideoJob[];
  loading: boolean;
  error: string | null;
  selectedJobId: string | null;
  onSelectJob: (jobId: string) => void;
  onRefresh: () => void;
  onJobUpdated: (job: VideoJob) => void;
  realtimeStatus: "connecting" | "live" | "offline";
}

const JOB_STATUS_STYLES: Record<
  VideoJobStatus,
  { label: string; className: string }
> = {
  pending_script: {
    label: "pending_script",
    className: "bg-amber-500/15 border-amber-400/35 text-amber-200",
  },
  script_ready: {
    label: "script_ready",
    className: "bg-blue-500/15 border-blue-400/35 text-[#93C5FD]",
  },
  code_ready: {
    label: "code_ready",
    className: "bg-sky-500/15 border-sky-400/40 text-sky-200",
  },
  audio_uploaded: {
    label: "audio_uploaded",
    className: "bg-indigo-500/15 border-indigo-400/40 text-indigo-200",
  },
  rendering: {
    label: "rendering",
    className: "bg-blue-500/20 border-blue-400/45 text-[#60A5FA]",
  },
  done: {
    label: "done",
    className: "bg-emerald-500/15 border-emerald-400/40 text-emerald-300",
  },
  failed: {
    label: "failed",
    className: "bg-rose-500/15 border-rose-400/40 text-rose-300",
  },
};

const DELIVERABLE_READY_STATUSES = new Set<VideoJobStatus>([
  "code_ready",
  "audio_uploaded",
  "rendering",
  "done",
]);

function formatJobDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function VideoJobsPanel({
  jobs,
  loading,
  error,
  selectedJobId,
  onSelectJob,
  onRefresh,
  onJobUpdated,
  realtimeStatus,
}: VideoJobsPanelProps) {
  const { toast } = useToast();
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null,
    [jobs, selectedJobId]
  );

  const isDone = selectedJob?.status === "done" && !!selectedJob.output_url;
  const isDeliverableReady = selectedJob
    ? DELIVERABLE_READY_STATUSES.has(selectedJob.status) && !isDone
    : false;

  const [playerUrl, setPlayerUrl] = useState<string | null>(null);
  const [playerLoading, setPlayerLoading] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const outputPath = isDone ? selectedJob?.output_url ?? null : null;

  useEffect(() => {
    setPlayerUrl(null);
    setPlayerError(null);
    if (!outputPath) {
      setPlayerLoading(false);
      return;
    }
    let cancelled = false;
    setPlayerLoading(true);
    getRenderedVideoUrl(outputPath)
      .then((url) => {
        if (!cancelled) setPlayerUrl(url);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setPlayerError(
            err instanceof Error ? err.message : "No se pudo cargar el video."
          );
      })
      .finally(() => {
        if (!cancelled) setPlayerLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [outputPath]);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [scriptRecord, setScriptRecord] = useState<VideoScript | null>(null);
  const [codeRecord, setCodeRecord] = useState<VideoCode | null>(null);

  const [copiedTarget, setCopiedTarget] = useState<"voice" | "code" | null>(
    null
  );
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [triggeringRender, setTriggeringRender] = useState(false);
  const [openingVideo, setOpeningVideo] = useState(false);

  const handleOpenVideo = async () => {
    if (!selectedJob?.output_url) return;
    // Se abre la pestaña antes del await para que el navegador móvil no la bloquee.
    const win = window.open("", "_blank");
    setOpeningVideo(true);
    try {
      const url = await getRenderedVideoUrl(selectedJob.output_url);
      if (win) win.location.href = url;
      else window.location.href = url;
    } catch (err: unknown) {
      win?.close();
      toast(
        "No se pudo abrir el video",
        err instanceof Error ? err.message : "Error desconocido",
        "error"
      );
    } finally {
      setOpeningVideo(false);
    }
  };

  const canRender = selectedJob
    ? RENDERABLE_VIDEO_JOB_STATUSES.includes(
        selectedJob.status as (typeof RENDERABLE_VIDEO_JOB_STATUSES)[number]
      )
    : false;

  useEffect(() => {
    let cancelled = false;

    if (!selectedJob || !isDeliverableReady) {
      setScriptRecord(null);
      setCodeRecord(null);
      setDetailsError(null);
      setDetailsLoading(false);
      return;
    }

    setDetailsLoading(true);
    setDetailsError(null);

    Promise.all([
      fetchLatestVideoScript(selectedJob.id),
      fetchLatestVideoCode(selectedJob.id),
    ])
      .then(([script, code]) => {
        if (cancelled) return;
        setScriptRecord(script);
        setCodeRecord(code);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : "No se pudieron cargar el guion y el código desde Supabase.";
        setDetailsError(msg);
      })
      .finally(() => {
        if (!cancelled) {
          setDetailsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedJob?.id, selectedJob?.status, selectedJob?.updated_at, isDeliverableReady]);

  const scriptValidation = useMemo(() => {
    if (!scriptRecord?.script_json || !selectedJob) return null;
    try {
      const normalized = normalizeIncomingScript(scriptRecord.script_json);
      return validateScriptClient(normalized, {
        niche: selectedJob.niche,
        format_type: selectedJob.format_type,
        duration_seconds: selectedJob.duration_seconds,
      });
    } catch {
      return null;
    }
  }, [scriptRecord, selectedJob]);

  const handleCopyText = async (
    target: "voice" | "code",
    text: string,
    label: string
  ) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      toast(`${label} copiado`, "Listo en el portapapeles.", "success");
      setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2200);
    } catch {
      toast(
        "No se pudo copiar",
        "Selecciona y copia el texto manualmente.",
        "error"
      );
    }
  };

  const handleAudioFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedJob) return;

    const validationError = validateAudioFile(file);
    if (validationError) {
      toast("Archivo inválido", validationError, "error");
      return;
    }

    setUploadingAudio(true);
    try {
      const updatedJob = await uploadVideoJobAudio(selectedJob.id, file);
      onJobUpdated(updatedJob);
      toast(
        "Audio subido",
        `Guardado en ${updatedJob.audio_url ?? `${selectedJob.id}/audio`} (audio_uploaded).`,
        "success"
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Error subiendo el audio a Supabase Storage.";
      toast("Error al subir audio", msg, "error");
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleTriggerRender = async () => {
    if (!selectedJob || !canRender) return;
    setTriggeringRender(true);
    try {
      const updated = await triggerVideoJobRender(selectedJob.id, onJobUpdated);
      onJobUpdated(updated);
      toast(
        "Renderizado iniciado",
        `Petición #${selectedJob.id.slice(0, 8)} en estado rendering.`,
        "success"
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo iniciar el renderizado.";
      toast("Error al renderizar", msg, "error");
    } finally {
      setTriggeringRender(false);
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Peticiones de video - List Card */}
      <section className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
              Cola de Producción (últimas 20)
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
              Peticiones de video
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                realtimeStatus === "live"
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                  : realtimeStatus === "connecting"
                  ? "bg-blue-500/10 border-blue-400/30 text-[#60A5FA]"
                  : "bg-white/[0.04] border-white/10 text-[#94A3B8]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  realtimeStatus === "live"
                    ? "bg-emerald-400 animate-pulse"
                    : realtimeStatus === "connecting"
                    ? "bg-[#60A5FA]"
                    : "bg-[#94A3B8]"
                }`}
              />
              <span>
                {realtimeStatus === "live"
                  ? "Realtime activo"
                  : realtimeStatus === "connecting"
                  ? "Conectando..."
                  : "Realtime inactivo"}
              </span>
            </span>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#60A5FA] ${
                  loading ? "animate-spin" : ""
                }`}
              />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {loading && jobs.length === 0 ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#60A5FA]" />
            <span>Cargando peticiones desde Supabase...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] px-4 py-8 text-center space-y-1.5">
            <Film className="h-6 w-6 text-[#60A5FA] mx-auto opacity-80" />
            <p className="text-sm font-medium text-[#F8FAFC]">
              Aún no hay peticiones de video
            </p>
            <p className="text-xs text-[#94A3B8]">
              Crea tu primera petición en el formulario para iniciar el flujo.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {jobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              const badge =
                JOB_STATUS_STYLES[job.status] ??
                JOB_STATUS_STYLES.pending_script;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => onSelectJob(job.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#1D4ED8]/15 border-[#3B82F6]/60 shadow-[0_0_24px_rgba(29,78,216,0.22)]"
                      : "bg-white/[0.02] hover:bg-white/[0.05] border-white/[0.08]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
                        <span className="font-mono text-[#60A5FA]">
                          #{job.id.slice(0, 8)}
                        </span>
                        <span>·</span>
                        <span>{formatJobDate(job.created_at)}</span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {job.duration_seconds}s
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5 truncate">
                        {job.niche}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-medium shrink-0 ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {job.publish_channels && job.publish_channels.length > 0 ? (
                      job.publish_channels.map((ch) => (
                        <span
                          key={ch}
                          className="rounded-lg bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[10px] text-[#94A3B8]"
                        >
                          {ch}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#94A3B8]/70">
                        Sin medios especificados
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Selected Job Details & Deliverables */}
      {selectedJob && (
        <section className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="font-mono text-[#60A5FA]">
                  #{selectedJob.id.slice(0, 8)}
                </span>
                <span>·</span>
                <span>{selectedJob.format_type}</span>
                <span>·</span>
                <span className="tabular-nums">
                  {selectedJob.duration_seconds}s
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-[#F8FAFC] mt-0.5 break-words">
                {selectedJob.niche}
              </h3>
              <p className="text-xs text-[#94A3B8] mt-1 break-words">
                <strong className="text-[#F8FAFC]/80 font-medium">
                  Ángulo:
                </strong>{" "}
                {selectedJob.angle}
              </p>
              {selectedJob.cta && (
                <p className="text-xs text-[#94A3B8] mt-0.5 break-words">
                  <strong className="text-[#F8FAFC]/80 font-medium">CTA:</strong>{" "}
                  {selectedJob.cta}
                </p>
              )}
              {selectedJob.notes && (
                <p className="text-xs text-[#94A3B8] mt-0.5 break-words">
                  <strong className="text-[#F8FAFC]/80 font-medium">
                    Notas:
                  </strong>{" "}
                  {selectedJob.notes}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedJob.status === "done" && selectedJob.output_url && (
                <button
                  type="button"
                  disabled={openingVideo}
                  onClick={handleOpenVideo}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 px-3.5 min-h-[44px] text-xs font-semibold text-emerald-200 cursor-pointer disabled:opacity-60"
                >
                  {openingVideo ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Ver / descargar video</span>
                </button>
              )}
              {canRender && (
                <button
                  type="button"
                  disabled={triggeringRender}
                  onClick={handleTriggerRender}
                  className="btn-sapphire glass-sheen inline-flex items-center gap-1.5 rounded-xl px-3.5 min-h-[44px] text-xs font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {triggeringRender ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Enviando...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Renderizar</span>
                    </>
                  )}
                </button>
              )}

              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-mono font-semibold ${
                  (
                    JOB_STATUS_STYLES[selectedJob.status] ??
                    JOB_STATUS_STYLES.pending_script
                  ).className
                }`}
              >
                {selectedJob.status}
              </span>
            </div>
          </div>

          {selectedJob.error && (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="break-words">{selectedJob.error}</span>
            </div>
          )}

          {isDone ? (
            <div className="rounded-2xl bg-[#0B0F17]/80 border border-white/10 p-3 sm:p-4 flex flex-col items-center gap-3">
              {playerLoading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-xs text-[#94A3B8]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#60A5FA]" />
                  <span>Cargando video...</span>
                </div>
              ) : playerUrl ? (
                <video
                  key={playerUrl}
                  src={playerUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-w-[360px] aspect-[9/16] rounded-2xl bg-[#05070B] border border-white/10"
                />
              ) : (
                <p className="py-10 text-xs text-rose-200 text-center break-words">
                  {playerError ?? "No se pudo cargar el video."}
                </p>
              )}
            </div>
          ) : !isDeliverableReady ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 flex items-start gap-3 text-xs text-[#94A3B8]">
              <Clock className="h-4 w-4 text-[#60A5FA] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-[#F8FAFC]">
                  Esperando guion y código de producción
                </p>
                <p>
                  Cuando el estado pase a{" "}
                  <code className="text-[#60A5FA]">code_ready</code> (o
                  posterior), aquí aparecerán automáticamente el guion, el
                  código y la subida de audio.
                </p>
              </div>
            </div>
          ) : detailsLoading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#94A3B8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#60A5FA]" />
              <span>Cargando guion y código de Supabase...</span>
            </div>
          ) : (
            <div className="space-y-5">
              {detailsError && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{detailsError}</span>
                </div>
              )}

              {/* a) Guion */}
              <div className="rounded-2xl bg-[#0B0F17]/80 border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#60A5FA]" />
                    <h4 className="text-sm font-semibold text-[#F8FAFC]">
                      Guion
                    </h4>
                    {scriptRecord && (
                      <span className="rounded-full bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[10px] font-mono text-[#94A3B8]">
                        v{scriptRecord.version}
                      </span>
                    )}
                    {scriptValidation && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          scriptValidation.valid
                            ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                            : "bg-amber-500/10 border-amber-400/30 text-amber-200"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>
                          {scriptValidation.valid
                            ? `${scriptValidation.totalFrames} frames OK`
                            : "Revisar tiempos"}
                        </span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!scriptRecord?.voice_text}
                    onClick={() =>
                      handleCopyText(
                        "voice",
                        scriptRecord?.voice_text ?? "",
                        "Guion"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {copiedTarget === "voice" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                {scriptRecord ? (
                  <pre className="w-full max-h-72 overflow-auto rounded-xl bg-[#05070B] border border-white/[0.08] p-3.5 text-xs leading-relaxed font-mono text-[#F8FAFC] whitespace-pre-wrap break-words select-all">
                    {scriptRecord.voice_text}
                  </pre>
                ) : (
                  <p className="text-xs text-[#94A3B8]">
                    Aún no hay registro en{" "}
                    <code className="text-[#60A5FA]">video_scripts</code> para
                    esta petición.
                  </p>
                )}
              </div>

              {/* b) Código */}
              <div className="rounded-2xl bg-[#0B0F17]/80 border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex flex-wrap items-center gap-2">
                    <Code2 className="h-4 w-4 text-[#60A5FA] shrink-0" />
                    <h4 className="text-sm font-semibold text-[#F8FAFC]">
                      Código
                    </h4>
                    {codeRecord?.filename && (
                      <span className="rounded-lg bg-blue-500/15 border border-blue-400/30 px-2.5 py-0.5 text-[11px] font-mono text-[#93C5FD] break-all">
                        {codeRecord.filename}
                      </span>
                    )}
                    {codeRecord && (
                      <span className="rounded-full bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[10px] font-mono text-[#94A3B8]">
                        v{codeRecord.version} · {codeRecord.render_stack}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!codeRecord?.code}
                    onClick={() =>
                      handleCopyText(
                        "code",
                        codeRecord?.code ?? "",
                        "Código"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {copiedTarget === "code" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                {codeRecord ? (
                  <pre className="w-full max-h-80 overflow-auto rounded-xl bg-[#05070B] border border-white/[0.08] p-3.5 text-xs leading-relaxed font-mono text-[#E2E8F0] whitespace-pre select-all">
                    {codeRecord.code}
                  </pre>
                ) : (
                  <p className="text-xs text-[#94A3B8]">
                    Aún no hay registro en{" "}
                    <code className="text-[#60A5FA]">video_code</code> para esta
                    petición.
                  </p>
                )}
              </div>

              {/* c) Audio */}
              <div className="rounded-2xl bg-[#0B0F17]/80 border border-white/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileAudio className="h-4 w-4 text-[#60A5FA]" />
                    <h4 className="text-sm font-semibold text-[#F8FAFC]">
                      Audio
                    </h4>
                  </div>
                  <span className="text-[11px] text-[#94A3B8]">
                    MP3, WAV o M4A · Máx. 50 MB
                  </span>
                </div>

                {selectedJob.audio_url && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 flex items-center gap-2 text-xs text-emerald-200 break-all">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>
                      Audio actual:{" "}
                      <code className="font-mono">{selectedJob.audio_url}</code>
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      ref={audioInputRef}
                      type="file"
                      aria-label="Subir archivo de audio"
                      accept="audio/mpeg,audio/wav,audio/mp4,.mp3,.wav,.m4a"
                      disabled={uploadingAudio}
                      onChange={handleAudioFileSelected}
                      className="block w-full text-xs text-[#94A3B8] file:mr-3 file:rounded-xl file:border file:border-[#3B82F6]/40 file:bg-[#1D4ED8]/80 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#2563EB] file:cursor-pointer cursor-pointer disabled:opacity-60"
                    />
                    {uploadingAudio && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#60A5FA] shrink-0">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Subiendo...</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
                    <Upload className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
                    <span>
                      Se guarda en{" "}
                      <code className="text-[#60A5FA]">
                        video-audio/{selectedJob.id}/audio.&lt;ext&gt;
                      </code>{" "}
                      y actualiza el estado a{" "}
                      <code className="text-[#60A5FA]">audio_uploaded</code>.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
