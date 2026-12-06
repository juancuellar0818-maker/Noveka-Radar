"use client";

import React, { useState } from "react";
import { Check, Loader2, Send, Sparkles } from "lucide-react";
import { createVideoJob } from "@/lib/videoStudio/api";
import { secondsToFrames, VIDEO_FPS } from "@/lib/videoStudio/validator";
import { VIDEO_PUBLISH_CHANNELS, type VideoJob } from "@/types/database";
import { VIDEO_FORMAT_TYPES, type VideoFormatType } from "@/types/videoStudio";
import { useToast } from "../ToastProvider";

interface VideoRequestFormProps {
  onJobCreated?: (job: VideoJob) => void;
}

const DEFAULT_DURATION_SECONDS = 38;

export function VideoRequestForm({ onJobCreated }: VideoRequestFormProps) {
  const { toast } = useToast();

  const [niche, setNiche] = useState("");
  const [publishChannels, setPublishChannels] = useState<string[]>([]);
  const [angle, setAngle] = useState("");
  const [formatType, setFormatType] = useState<VideoFormatType>(
    VIDEO_FORMAT_TYPES[0]
  );
  const [durationSeconds, setDurationSeconds] = useState<string>(
    String(DEFAULT_DURATION_SECONDS)
  );
  const [cta, setCta] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toggleChannel = (channel: string) => {
    setPublishChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((item) => item !== channel)
        : [...prev, channel]
    );
  };

  const resetForm = () => {
    setNiche("");
    setPublishChannels([]);
    setAngle("");
    setFormatType(VIDEO_FORMAT_TYPES[0]);
    setDurationSeconds(String(DEFAULT_DURATION_SECONDS));
    setCta("");
    setNotes("");
  };

  const parsedDuration = Number(durationSeconds);
  const isValidDuration =
    Number.isInteger(parsedDuration) &&
    parsedDuration >= 15 &&
    parsedDuration <= 60;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!niche.trim()) {
      toast(
        "Falta el nicho",
        "Ingresa el nicho objetivo antes de generar la petición.",
        "error"
      );
      return;
    }

    if (!angle.trim()) {
      toast(
        "Falta el ángulo",
        "Describe el ángulo o dolor principal del video.",
        "error"
      );
      return;
    }

    if (!isValidDuration) {
      toast(
        "Duración inválida",
        "La duración debe ser un número entero entre 15 y 60 segundos.",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const createdJob = await createVideoJob({
        niche: niche.trim(),
        publish_channels: publishChannels,
        angle: angle.trim(),
        format_type: formatType,
        duration_seconds: parsedDuration,
        cta: cta.trim() || null,
        notes: notes.trim() || null,
        status: "pending_script",
      });

      toast(
        "Petición generada",
        `ID #${createdJob.id.slice(0, 8)} registrada en cola (pending_script).`,
        "success"
      );
      resetForm();
      onJobCreated?.(createdJob);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo guardar la petición en Supabase.";
      toast("Error al crear petición", message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-4 min-w-0"
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pipeline Supabase</span>
          </span>
          <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC] mt-0.5">
            Nueva petición de video
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Registra el brief en Supabase para generar guion y código de
            producción.
          </p>
        </div>
      </div>

      {/* Nicho */}
      <div>
        <label
          htmlFor="video-req-niche"
          className="block text-xs font-medium text-[#94A3B8] mb-1.5"
        >
          Nicho <span className="text-rose-400">*</span>
        </label>
        <input
          id="video-req-niche"
          type="text"
          required
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Clínicas odontológicas"
          className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
        />
      </div>

      {/* Medios de publicación */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-[#94A3B8]">
            Medios de publicación
          </span>
          <span className="text-[11px] text-[#60A5FA]">
            {publishChannels.length} seleccionados
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {VIDEO_PUBLISH_CHANNELS.map((channel) => {
            const active = publishChannels.includes(channel);
            return (
              <button
                key={channel}
                type="button"
                onClick={() => toggleChannel(channel)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer select-none ${
                  active
                    ? "bg-[#1D4ED8]/25 border-[#3B82F6]/60 text-[#F8FAFC] shadow-[0_0_16px_rgba(59,130,246,0.2)]"
                    : "bg-white/[0.03] border-white/10 text-[#94A3B8] hover:bg-white/[0.07] hover:text-[#F8FAFC]"
                }`}
              >
                {active && <Check className="h-3.5 w-3.5 text-[#60A5FA]" />}
                <span>{channel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ángulo */}
      <div>
        <label
          htmlFor="video-req-angle"
          className="block text-xs font-medium text-[#94A3B8] mb-1.5"
        >
          Ángulo <span className="text-rose-400">*</span>
        </label>
        <textarea
          id="video-req-angle"
          rows={3}
          required
          value={angle}
          onChange={(e) => setAngle(e.target.value)}
          placeholder="Pérdida de clientes por falta de respuesta"
          className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm resize-y"
        />
      </div>

      {/* Formato + Duración */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="video-req-format"
            className="block text-xs font-medium text-[#94A3B8] mb-1.5"
          >
            Formato
          </label>
          <select
            id="video-req-format"
            value={formatType}
            onChange={(e) => setFormatType(e.target.value as VideoFormatType)}
            className="w-full liquid-input rounded-xl px-3 py-2.5 text-xs sm:text-sm cursor-pointer"
          >
            {VIDEO_FORMAT_TYPES.map((fmt) => (
              <option key={fmt} value={fmt} className="bg-[#0B0F17]">
                {fmt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="video-req-duration"
            className="block text-xs font-medium text-[#94A3B8] mb-1.5"
          >
            Duración (seg)
          </label>
          <input
            id="video-req-duration"
            type="number"
            min={15}
            max={60}
            step={1}
            required
            value={durationSeconds}
            onChange={(e) => setDurationSeconds(e.target.value)}
            className="w-full liquid-input rounded-xl px-3 py-2.5 text-sm tabular-nums"
          />
          <p className="text-[11px] text-[#94A3B8] mt-1 tabular-nums">
            15–60s ·{" "}
            {isValidDuration
              ? `${secondsToFrames(parsedDuration)} frames (${VIDEO_FPS} FPS)`
              : "Rango inválido"}
          </p>
        </div>
      </div>

      {/* CTA */}
      <div>
        <label
          htmlFor="video-req-cta"
          className="block text-xs font-medium text-[#94A3B8] mb-1.5"
        >
          CTA (opcional)
        </label>
        <input
          id="video-req-cta"
          type="text"
          value={cta}
          onChange={(e) => setCta(e.target.value)}
          placeholder="Agenda tu demo en noveka.co"
          className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
        />
      </div>

      {/* Notas */}
      <div>
        <label
          htmlFor="video-req-notes"
          className="block text-xs font-medium text-[#94A3B8] mb-1.5"
        >
          Notas (opcional)
        </label>
        <textarea
          id="video-req-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Referencias visuales, tono o detalles adicionales..."
          className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-sapphire glass-sheen rounded-2xl px-4 py-3 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Enviando petición...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Generar petición</span>
          </>
        )}
      </button>
    </form>
  );
}
