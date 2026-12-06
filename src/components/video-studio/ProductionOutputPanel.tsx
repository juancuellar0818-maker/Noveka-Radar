"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileJson2,
  Layers,
  ListChecks,
  MessageSquareCode,
  Monitor,
  Settings2,
  Volume2,
} from "lucide-react";
import { DEFAULT_CHATGPT_PROJECT_URL } from "@/lib/videoStudio/api";
import { formatBeatDisplay, VIDEO_FPS } from "@/lib/videoStudio/validator";
import { Flow2PromptReadyResponse } from "@/types/videoStudio";
import { useToast } from "../ToastProvider";

interface ProductionOutputPanelProps {
  result: Flow2PromptReadyResponse;
}

const STUDIO_URL_STORAGE_KEY = "noveka_motion_studio_project_url";

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ProductionOutputPanel({ result }: ProductionOutputPanelProps) {
  const { toast } = useToast();

  const [promptDraft, setPromptDraft] = useState(
    result.chatgpt_project_prompt || result.generated_prompt || ""
  );
  const [studioUrl, setStudioUrl] = useState(DEFAULT_CHATGPT_PROJECT_URL);
  const [showUrlConfig, setShowUrlConfig] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedBlueprintCreative, setExpandedBlueprintCreative] = useState<
    Record<number, boolean>
  >({});

  useEffect(() => {
    setPromptDraft(
      result.chatgpt_project_prompt || result.generated_prompt || ""
    );
  }, [result.chatgpt_project_prompt, result.generated_prompt]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(STUDIO_URL_STORAGE_KEY);
      if (saved && saved.trim()) {
        setStudioUrl(saved.trim());
      }
    }
  }, []);

  const spec = result.video_package.video_spec;
  const blueprint = result.video_package.scene_blueprint || [];
  const checklist = result.video_package.render_and_qa_checklist || [];

  const fps = Number(spec.fps || VIDEO_FPS);
  const totalFrames = Number(spec.total_duration_frames || 0);
  const durationSec = fps > 0 ? totalFrames / fps : 0;

  const propsJsonString = useMemo(
    () => JSON.stringify(result.video_package.props_json ?? {}, null, 2),
    [result.video_package.props_json]
  );

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast(`${label} copiado`, "Listo para pegar en Noveka Motion Studio.", "success");
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      toast("No se pudo copiar", "Selecciona el contenido manualmente.", "error");
    }
  };

  const handleSaveStudioUrl = (nextUrl: string) => {
    const trimmed = nextUrl.trim() || DEFAULT_CHATGPT_PROJECT_URL;
    setStudioUrl(trimmed);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STUDIO_URL_STORAGE_KEY, trimmed);
    }
    toast("URL de Noveka Motion Studio guardada", trimmed, "info");
    setShowUrlConfig(false);
  };

  const safeSlug = (result.niche || "noveka-video")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Status Banner: explicit code_generated === false */}
      <div className="rounded-2xl bg-blue-950/30 border border-blue-400/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#F8FAFC]">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            <strong>Prompt de producción listo</strong> para{" "}
            <span className="text-[#60A5FA] font-semibold">
              Noveka Motion Studio
            </span>{" "}
            ({result.render_stack})
          </span>
        </div>
        <span className="rounded-full bg-white/[0.06] border border-white/15 px-3 py-1 text-[11px] font-medium text-[#94A3B8]">
          {result.code_generated
            ? "Código generado"
            : "Código pendiente de generar en ChatGPT (code_generated: false)"}
        </span>
      </div>

      {/* 1. PROMPT DE PRODUCCIÓN */}
      <div className="rounded-3xl bg-[#05070B]/80 border border-blue-400/25 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
              <MessageSquareCode className="h-4 w-4 text-[#60A5FA]" />
              <span>Prompt de producción</span>
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Revisa o ajusta si lo deseas y cópialo directamente a tu proyecto
              ChatGPT <strong className="text-slate-200">Noveka Motion Studio</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleCopy("prompt", promptDraft, "Prompt de producción")
              }
              className="btn-sapphire glass-sheen rounded-xl px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedKey === "prompt" ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Copiar prompt</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `noveka-prompt-${safeSlug}.txt`,
                  promptDraft,
                  "text/plain"
                )
              }
              className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Descargar prompt TXT</span>
            </button>

            <a
              href={studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 px-3.5 py-2 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 transition-all"
            >
              <span>Abrir ChatGPT</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setShowUrlConfig((v) => !v)}
              title="Configurar URL directa de Noveka Motion Studio"
              className="rounded-xl p-2 bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[#94A3B8] hover:text-white transition-all cursor-pointer"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showUrlConfig && (
          <div className="rounded-2xl bg-blue-950/30 border border-blue-400/30 p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="url"
              value={studioUrl}
              onChange={(e) => setStudioUrl(e.target.value)}
              placeholder="https://chatgpt.com/g/tu-proyecto-noveka-motion-studio"
              className="flex-1 liquid-input rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => handleSaveStudioUrl(studioUrl)}
              className="btn-sapphire rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Guardar URL Proyecto
            </button>
          </div>
        )}

        <textarea
          rows={11}
          value={promptDraft}
          onChange={(e) => setPromptDraft(e.target.value)}
          className="w-full liquid-input rounded-2xl p-4 text-xs font-mono leading-relaxed"
        />
      </div>

      {/* 2. ESPECIFICACIONES TÉCNICAS (`video_spec`) */}
      <div className="rounded-3xl bg-[#05070B]/75 border border-white/[0.08] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
            <Monitor className="h-4 w-4 text-[#60A5FA]" />
            <span>Especificaciones técnicas</span>
          </h3>
          <span className="text-xs text-[#94A3B8]">
            {spec.visual_style_notes}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">Resolución</p>
            <p className="mt-1 text-sm font-bold text-[#F8FAFC] tabular-nums">
              {spec.width} × {spec.height}
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">FPS</p>
            <p className="mt-1 text-sm font-bold text-[#F8FAFC] tabular-nums">
              {fps} fps
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">Duración</p>
            <p className="mt-1 text-sm font-bold text-[#F8FAFC] tabular-nums">
              {durationSec} seg
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">Fotogramas totales</p>
            <p className="mt-1 text-sm font-bold text-[#60A5FA] tabular-nums">
              {totalFrames} frames
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">Cantidad de escenas</p>
            <p className="mt-1 text-sm font-bold text-[#F8FAFC] tabular-nums">
              {blueprint.length} escenas
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3">
            <p className="text-[11px] text-[#94A3B8]">Zonas seguras</p>
            <p className="mt-1 text-xs font-bold text-[#F8FAFC] tabular-nums">
              Top {spec.safe_zones?.top_px ?? 220}px · Bot{" "}
              {spec.safe_zones?.bottom_px ?? 340}px
            </p>
          </div>
        </div>
      </div>

      {/* 3. BLUEPRINT DE ESCENAS */}
      <div className="rounded-3xl bg-[#05070B]/75 border border-white/[0.08] p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#60A5FA]" />
          <span>Blueprint de escenas ({blueprint.length})</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {blueprint.map((scene, idx) => {
            const toFrame = scene.from_frame + scene.duration_frames;
            const startSec = (scene.from_frame / fps).toFixed(1);
            const endSec = (toFrame / fps).toFixed(1);
            const hasDetail = Boolean(scene.creative_detail);
            const isExpanded = Boolean(
              expandedBlueprintCreative[scene.scene_number]
            );

            return (
              <div
                key={`${scene.scene_number}-${idx}`}
                className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#60A5FA]">
                    Escena {scene.scene_number}
                  </span>
                  <span className="rounded-lg bg-white/[0.05] border border-white/10 px-2.5 py-0.5 text-[11px] font-mono text-slate-300 tabular-nums">
                    {startSec}s–{endSec}s · Frames {scene.from_frame}–{toFrame} (
                    {scene.duration_frames}f)
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#F8FAFC]">
                    {scene.on_screen_headline}{" "}
                    {scene.highlight_keyword && (
                      <span className="ml-1 rounded bg-blue-500/20 border border-blue-400/35 px-1.5 py-0.5 text-[10px] text-[#60A5FA]">
                        {scene.highlight_keyword}
                      </span>
                    )}
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-[#94A3B8]">Locución:</strong>{" "}
                  {scene.voiceover_script}
                </p>

                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  <strong className="text-slate-300">Dirección visual:</strong>{" "}
                  {scene.motion_and_layout_instructions}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="h-3 w-3 text-[#60A5FA]" />
                    {scene.sound_fx_cue}
                  </span>
                </div>

                {Array.isArray(scene.ui_or_media_elements) &&
                  scene.ui_or_media_elements.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {scene.ui_or_media_elements.map((el, elIdx) => (
                        <span
                          key={elIdx}
                          className="rounded-md bg-white/[0.04] border border-white/10 px-2 py-0.5 text-[10px] text-slate-300"
                        >
                          {el}
                        </span>
                      ))}
                    </div>
                  )}

                {hasDetail && scene.creative_detail && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedBlueprintCreative((prev) => ({
                          ...prev,
                          [scene.scene_number]: !prev[scene.scene_number],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:text-blue-300 cursor-pointer"
                    >
                      <span>Ver detalle creativo</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 rounded-xl bg-[#05070B]/70 border border-white/[0.07] p-3 space-y-1 text-[11px] text-[#94A3B8]">
                        <p>
                          <strong className="text-slate-200">Sujeto:</strong>{" "}
                          {scene.creative_detail.subject}
                        </p>
                        <p>
                          <strong className="text-slate-200">Acción:</strong>{" "}
                          {scene.creative_detail.action}
                        </p>
                        <p>
                          <strong className="text-slate-200">Cámara:</strong>{" "}
                          {scene.creative_detail.camera} ·{" "}
                          <strong className="text-slate-200">Luz:</strong>{" "}
                          {scene.creative_detail.lighting}
                        </p>
                        <p>
                          <strong className="text-slate-200">Transición:</strong>{" "}
                          {scene.creative_detail.transition}
                        </p>
                        {Array.isArray(scene.creative_detail.beats) &&
                          scene.creative_detail.beats.length > 0 && (
                            <p>
                              <strong className="text-slate-200">Beats:</strong>{" "}
                              {scene.creative_detail.beats
                                .map((b) => formatBeatDisplay(b))
                                .join(" · ")}
                            </p>
                          )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. PROPS JSON & 5. CHECKLIST DE PRODUCCIÓN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Props JSON */}
        <div className="lg:col-span-7 rounded-3xl bg-[#05070B]/80 border border-white/[0.08] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
              <FileJson2 className="h-4 w-4 text-[#60A5FA]" />
              <span>Props JSON</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy("json", propsJsonString, "Props JSON")
                }
                className="rounded-xl bg-white/[0.06] hover:bg-blue-500/20 border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedKey === "json" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
                )}
                <span>Copiar JSON</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    `noveka-props-${safeSlug}.json`,
                    propsJsonString,
                    "application/json"
                  )
                }
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Descargar JSON</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-black/50 border border-white/[0.07] p-4 max-h-[380px] overflow-auto">
            <pre className="text-xs font-mono text-[#93C5FD] leading-relaxed whitespace-pre">
              {propsJsonString}
            </pre>
          </div>
        </div>

        {/* Checklist de producción */}
        <div className="lg:col-span-5 rounded-3xl bg-[#05070B]/80 border border-white/[0.08] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[#60A5FA]" />
            <span>Checklist de producción</span>
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Comprobaciones de calidad que ejecutará Noveka Motion Studio antes
            de entregar la pieza final:
          </p>
          <ul className="space-y-2.5 pt-1">
            {checklist.map((item, idx) => (
              <li
                key={idx}
                className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-200"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
