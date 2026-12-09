"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import {
  approveVideoBatch,
  createVideoBatch,
  listBatchBriefs,
  listRecentVideoBatches,
  notifyBatchCreated,
  setBriefState,
} from "@/lib/videoStudio/api";
import type {
  VideoBatch,
  VideoBatchFormat,
  VideoBatchState,
  VideoBrief,
  VideoBriefState,
  VideoJob,
} from "@/types/database";
import { useToast } from "../ToastProvider";

interface BatchPanelProps {
  jobs: VideoJob[];
  onSelectJob: (jobId: string) => void;
}

const FORMAT_OPTIONS: { value: VideoBatchFormat; label: string; hint: string }[] = [
  { value: "publicidad", label: "Publicidad", hint: "Explicativos: celular, tarjetas y diagramas" },
  { value: "historia", label: "Historia", hint: "Emprendedores en cartoon 2.5D" },
  { value: "mixto", label: "Mixto", hint: "Unas historias y el resto publicidad" },
];
const FORMAT_LABEL: Record<VideoBatchFormat, string> = { publicidad: "Publicidad", historia: "Historia", mixto: "Mixto" };

/** Cuántas historias lleva un lote mixto (≈35 %, mínimo 1 si hay más de un video). */
const historiasEnMixto = (cantidad: number) => (cantidad <= 1 ? 0 : Math.max(1, Math.round(cantidad * 0.35)));

function formatoInstruccion(formato: VideoBatchFormat, cantidad: number): string {
  if (formato === "historia") {
    return `Formato historia: los ${cantidad} briefs son historias de emprendedores en cartoon 2.5D (F12, por_que.formato_video = "historia").`;
  }
  if (formato === "mixto") {
    const h = historiasEnMixto(cantidad);
    return `Formato mixto: ${h} ${h === 1 ? "brief es historia" : "briefs son historias"} de emprendedores en 2.5D (F12, por_que.formato_video = "historia") y el resto publicidad explicativa (F7–F11).`;
  }
  return `Formato publicidad: los ${cantidad} briefs son explicativos (F7–F11, por_que.formato_video = "explicativo").`;
}

const BATCH_STATE_LABEL: Record<VideoBatchState, string> = {
  pendiente_briefs: "Esperando briefs",
  briefs_listos: "Briefs listos para aprobar",
  en_produccion: "En producción",
  completado: "Completado",
  cancelado: "Cancelado",
};

const BRIEF_STATE_STYLE: Record<VideoBriefState, { label: string; className: string }> = {
  borrador: { label: "Por aprobar", className: "text-[#94A3B8] border-white/15 bg-white/[0.04]" },
  aprobado: { label: "Aprobado", className: "text-[#93C5FD] border-blue-400/35 bg-blue-500/10" },
  descartado: { label: "Descartado", className: "text-[#94A3B8] border-white/10 bg-transparent line-through" },
  en_produccion: { label: "En producción", className: "text-amber-200 border-amber-300/35 bg-amber-400/10" },
  listo: { label: "Video listo", className: "text-emerald-300 border-emerald-400/35 bg-emerald-500/10" },
  programado: { label: "Programado", className: "text-[#93C5FD] border-blue-400/35 bg-blue-500/10" },
  publicado: { label: "Publicado", className: "text-emerald-300 border-emerald-400/35 bg-emerald-500/10" },
};

const NETWORK_LABEL: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  linkedin: "LinkedIn",
};

function nextMondayISO(): string {
  const now = new Date();
  const day = now.getDay(); // 0 domingo
  const add = ((8 - day) % 7) || 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add);
  const mm = String(monday.getMonth() + 1).padStart(2, "0");
  const dd = String(monday.getDate()).padStart(2, "0");
  return `${monday.getFullYear()}-${mm}-${dd}`;
}

function formatBogota(iso: string | null): string {
  if (!iso) return "Sin hora";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BatchPanel({ jobs, onSelectJob }: BatchPanelProps) {
  const { toast } = useToast();

  const [objetivo, setObjetivo] = useState("");
  const [semanaInicio, setSemanaInicio] = useState(nextMondayISO);
  const [cantidad, setCantidad] = useState(10);
  const [formato, setFormato] = useState<VideoBatchFormat>("publicidad");
  const [creating, setCreating] = useState(false);

  const [batches, setBatches] = useState<VideoBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [briefs, setBriefs] = useState<VideoBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approving, setApproving] = useState(false);
  const [busyBriefId, setBusyBriefId] = useState<string | null>(null);
  const [openBriefId, setOpenBriefId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedBatch = useMemo(
    () => batches.find((b) => b.id === selectedBatchId) ?? null,
    [batches, selectedBatchId]
  );

  const jobStatusById = useMemo(() => {
    const map = new Map<string, VideoJob["status"]>();
    jobs.forEach((j) => map.set(j.id, j.status));
    return map;
  }, [jobs]);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listRecentVideoBatches(10);
      setBatches(rows);
      setSelectedBatchId((prev) =>
        prev && rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? null
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los lotes.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBriefs = useCallback(async (batchId: string) => {
    try {
      setBriefs(await listBatchBriefs(batchId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los briefs.");
    }
  }, []);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    if (selectedBatchId) loadBriefs(selectedBatchId);
    else setBriefs([]);
  }, [selectedBatchId, loadBriefs]);

  // Tiempo real: cuando el agente inserta briefs o cambian estados, la vista se actualiza sola.
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const channel = supabase
      .channel("video-batches-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "video_batches" }, () => {
        loadBatches();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "video_briefs" }, (payload) => {
        const row = (payload.new ?? payload.old) as { batch_id?: string } | null;
        if (row?.batch_id && row.batch_id === selectedBatchId) loadBriefs(row.batch_id);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadBatches, loadBriefs, selectedBatchId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (objetivo.trim().length < 3) {
      toast("Falta el objetivo", "Escribe en una frase qué buscas con este lote.", "error");
      return;
    }
    setCreating(true);
    try {
      const batch = await createVideoBatch({ objetivo, semana_inicio: semanaInicio || null, cantidad, formato });
      setBatches((prev) => [batch, ...prev.filter((b) => b.id !== batch.id)]);
      setSelectedBatchId(batch.id);
      setObjetivo("");
      const notified = await notifyBatchCreated(batch);
      toast(
        "Lote creado",
        notified
          ? `Se avisó a n8n. Los ${cantidad} briefs aparecerán aquí cuando estén listos.`
          : `Pídele a Claude que genere los ${cantidad} briefs (copia la instrucción del lote).`,
        "success"
      );
    } catch (err: unknown) {
      toast("No se pudo crear el lote", err instanceof Error ? err.message : "Error desconocido", "error");
    } finally {
      setCreating(false);
    }
  };

  const toggleDiscard = async (brief: VideoBrief) => {
    const next: VideoBriefState = brief.estado === "descartado" ? "borrador" : "descartado";
    setBusyBriefId(brief.id);
    try {
      const updated = await setBriefState(brief.id, next);
      setBriefs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    } catch (err: unknown) {
      toast("No se pudo actualizar", err instanceof Error ? err.message : "Error desconocido", "error");
    } finally {
      setBusyBriefId(null);
    }
  };

  const markScheduled = async (brief: VideoBrief) => {
    setBusyBriefId(brief.id);
    try {
      const updated = await setBriefState(brief.id, "programado");
      setBriefs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      toast("Marcado como programado", formatBogota(updated.scheduled_at), "success");
    } catch (err: unknown) {
      toast("No se pudo programar", err instanceof Error ? err.message : "Error desconocido", "error");
    } finally {
      setBusyBriefId(null);
    }
  };

  const activeBriefs = briefs.filter((b) => b.estado !== "descartado");

  const handleApprove = async () => {
    if (!selectedBatch) return;
    setApproving(true);
    try {
      const created = await approveVideoBatch(selectedBatch.id);
      toast("Lote aprobado", `${created} videos pasaron a producción.`, "success");
      await Promise.all([loadBatches(), loadBriefs(selectedBatch.id)]);
    } catch (err: unknown) {
      toast("No se pudo aprobar", err instanceof Error ? err.message : "Error desconocido", "error");
    } finally {
      setApproving(false);
    }
  };

  const agentInstruction = selectedBatch
    ? `Usa la skill marketing-noveka para el lote ${selectedBatch.id} (objetivo: "${selectedBatch.objetivo}", semana ${selectedBatch.semana_inicio ?? "sin fecha"}). ${formatoInstruccion(selectedBatch.formato ?? "publicidad", selectedBatch.cantidad ?? 10)} Inserta los ${selectedBatch.cantidad ?? 10} briefs en video_briefs y pasa el lote a briefs_listos.`
    : "";

  const copyInstruction = async () => {
    try {
      await navigator.clipboard.writeText(agentInstruction);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("No se pudo copiar", "Selecciona el texto y cópialo a mano.", "error");
    }
  };

  return (
    <div className="space-y-5 min-w-0">
      {/* Crear lote */}
      <form onSubmit={handleCreate} className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
          <Layers className="h-4 w-4" />
          <span>Lote de {cantidad} {cantidad === 1 ? "video" : "videos"}</span>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="batch-objetivo" className="text-sm font-medium text-[#F8FAFC]">
            ¿Qué buscas con este lote?
          </label>
          <textarea
            id="batch-objetivo"
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Ej.: que dueños de veterinarias y ferreterías comenten para pedir la checklist"
            className="liquid-input w-full rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/70"
          />
          <p className="text-xs text-[#94A3B8]">
            El agente de Marketing elige nichos, ángulos, estilos y horas. Tú apruebas todos de una vez.
          </p>
        </div>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-[#F8FAFC] mb-1.5">Tipo de videos</legend>
          <div role="radiogroup" aria-label="Tipo de videos" className="grid grid-cols-3 gap-2">
            {FORMAT_OPTIONS.map((o) => {
              const active = formato === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFormato(o.value)}
                  className={`rounded-2xl border px-2.5 py-2.5 min-h-[56px] text-left cursor-pointer transition-colors ${
                    active ? "border-blue-400/60 bg-blue-500/15" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                  }`}
                >
                  <span className={`block text-sm font-semibold ${active ? "text-[#F8FAFC]" : "text-[#CBD5E1]"}`}>{o.label}</span>
                  <span className="block text-[11px] leading-tight text-[#94A3B8] mt-0.5">{o.hint}</span>
                </button>
              );
            })}
          </div>
          {formato === "mixto" && cantidad > 1 && (
            <p className="text-xs text-[#94A3B8]">
              {historiasEnMixto(cantidad)} de {cantidad} serán historias.
            </p>
          )}
        </fieldset>
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="space-y-1.5 sm:w-48">
            <label htmlFor="batch-semana" className="text-sm font-medium text-[#F8FAFC]">
              Semana (lunes)
            </label>
            <input
              id="batch-semana"
              type="date"
              value={semanaInicio}
              onChange={(e) => setSemanaInicio(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-3 min-h-[48px] text-sm text-[#F8FAFC]"
            />
          </div>
          <div className="space-y-1.5 sm:w-40">
            <label htmlFor="batch-cantidad" className="text-sm font-medium text-[#F8FAFC]">
              Cantidad de videos
            </label>
            <select
              id="batch-cantidad"
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
              className="liquid-input w-full rounded-2xl px-4 py-3 min-h-[48px] text-sm text-[#F8FAFC]"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n} className="bg-[#0B0F17]">
                  {n}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="btn-sapphire glass-sheen flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-5 min-h-[48px] text-sm font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{creating ? "Creando lote..." : `Generar lote de ${cantidad}`}</span>
          </button>
        </div>
      </form>

      {/* Lote seleccionado */}
      <section className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#F8FAFC]">Lotes recientes</h2>
          <button
            type="button"
            onClick={loadBatches}
            aria-label="Recargar lotes"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-2xl bg-rose-500/10 border border-rose-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {!loading && !error && batches.length === 0 && (
          <p className="text-sm text-[#94A3B8]">Todavía no hay lotes. Crea el primero arriba.</p>
        )}

        {batches.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
            {batches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBatchId(b.id)}
                className={`shrink-0 max-w-[240px] text-left rounded-2xl border px-3.5 py-2.5 min-h-[48px] cursor-pointer transition-colors ${
                  b.id === selectedBatchId
                    ? "border-blue-400/50 bg-blue-500/10"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                }`}
              >
                <span className="block text-xs text-[#94A3B8]">
                  {BATCH_STATE_LABEL[b.estado]} · {FORMAT_LABEL[b.formato ?? "publicidad"]}
                </span>
                <span className="block text-sm text-[#F8FAFC] truncate">{b.objetivo}</span>
              </button>
            ))}
          </div>
        )}

        {selectedBatch?.estado === "pendiente_briefs" && (
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
            <p className="text-sm text-[#F8FAFC] font-medium">Esperando los {selectedBatch.cantidad ?? 10} briefs del agente de Marketing</p>
            <p className="text-xs text-[#94A3B8]">
              Aparecerán aquí solos. Si no hay automatización en n8n, pega esta instrucción en Claude:
            </p>
            <p className="text-xs font-mono text-[#93C5FD] bg-black/30 rounded-xl p-3 break-words">{agentInstruction}</p>
            <button
              type="button"
              onClick={copyInstruction}
              className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/10 px-4 min-h-[44px] text-xs font-semibold text-[#F8FAFC] cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copiada" : "Copiar instrucción"}</span>
            </button>
          </div>
        )}

        {briefs.length > 0 && (
          <ol className="space-y-2.5">
            {briefs.map((brief) => {
              const style = BRIEF_STATE_STYLE[brief.estado];
              const open = openBriefId === brief.id;
              const jobStatus = brief.job_id ? jobStatusById.get(brief.job_id) : undefined;
              const canToggle = selectedBatch?.estado === "briefs_listos" && (brief.estado === "borrador" || brief.estado === "descartado");
              return (
                <li key={brief.id} className={`rounded-2xl border border-white/[0.08] bg-white/[0.03] ${brief.estado === "descartado" ? "opacity-60" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setOpenBriefId(open ? null : brief.id)}
                    aria-expanded={open}
                    className="w-full text-left p-4 flex items-start gap-3 min-h-[56px] cursor-pointer"
                  >
                    <span className="shrink-0 h-8 w-8 rounded-xl bg-blue-500/15 border border-blue-400/30 text-[#93C5FD] text-xs font-bold tabular-nums flex items-center justify-center">
                      {brief.posicion}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold text-[#F8FAFC] break-words">{brief.titulo}</span>
                      <span className="block text-xs text-[#94A3B8] mt-0.5">
                        {brief.nicho} · {brief.estilo_animacion} · {NETWORK_LABEL[brief.red] ?? brief.red} · {formatBogota(brief.scheduled_at)}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${style.className}`}>
                      {style.label}
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#94A3B8] mt-1 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>

                  {open && (
                    <div className="px-4 pb-4 space-y-3 text-xs text-[#94A3B8]">
                      <p><strong className="text-[#F8FAFC]/85">Ángulo:</strong> {brief.angulo}</p>
                      <p><strong className="text-[#F8FAFC]/85">Formato:</strong> {brief.formato} · {brief.duration_seconds} s</p>
                      {brief.cta && <p><strong className="text-[#F8FAFC]/85">CTA:</strong> {brief.cta}</p>}
                      {brief.notas_retencion && <p><strong className="text-[#F8FAFC]/85">Retención:</strong> {brief.notas_retencion}</p>}
                      {Object.keys(brief.por_que ?? {}).length > 0 && (
                        <div className="rounded-xl bg-black/25 p-3 space-y-1">
                          <p className="font-semibold text-[#F8FAFC]/85">Por qué</p>
                          {Object.entries(brief.por_que).map(([k, v]) => (
                            <p key={k}><span className="capitalize text-[#93C5FD]">{k}:</span> {String(v)}</p>
                          ))}
                        </div>
                      )}
                      {brief.hashtags.length > 0 && <p className="text-[#93C5FD] break-words">{brief.hashtags.join(" ")}</p>}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {canToggle && (
                          <button
                            type="button"
                            disabled={busyBriefId === brief.id}
                            onClick={() => toggleDiscard(brief)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3.5 min-h-[44px] font-semibold text-[#F8FAFC] cursor-pointer disabled:opacity-60"
                          >
                            {brief.estado === "descartado" ? <Undo2 className="h-4 w-4" /> : <X className="h-4 w-4" />}
                            <span>{brief.estado === "descartado" ? "Volver a incluir" : "Descartar"}</span>
                          </button>
                        )}
                        {brief.job_id && (
                          <button
                            type="button"
                            onClick={() => onSelectJob(brief.job_id as string)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3.5 min-h-[44px] font-semibold text-[#F8FAFC] cursor-pointer"
                          >
                            <span>Ver video{jobStatus ? ` (${jobStatus})` : ""}</span>
                          </button>
                        )}
                        {brief.estado === "listo" && (
                          <button
                            type="button"
                            disabled={busyBriefId === brief.id}
                            onClick={() => markScheduled(brief)}
                            className="inline-flex items-center gap-1.5 rounded-xl btn-sapphire px-3.5 min-h-[44px] font-semibold text-white cursor-pointer disabled:opacity-60"
                          >
                            <CalendarClock className="h-4 w-4" />
                            <span>Marcar programado</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {selectedBatch?.estado === "briefs_listos" && (
          <button
            type="button"
            disabled={approving || activeBriefs.length === 0}
            onClick={handleApprove}
            className="btn-sapphire glass-sheen w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 min-h-[52px] text-sm font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {approving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            <span>{approving ? "Aprobando..." : `Aprobar lote (${activeBriefs.length} videos)`}</span>
          </button>
        )}
      </section>
    </div>
  );
}
