"use client";

import React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Film } from "lucide-react";
import {
  ScriptValidationResult,
  VIDEO_FPS,
} from "@/lib/videoStudio/validator";
import { VideoScriptScene } from "@/types/videoStudio";

interface ScriptTimelineProps {
  scenes: VideoScriptScene[];
  durationSeconds: number;
  validation: ScriptValidationResult;
  onSelectScene?: (sceneNumber: number) => void;
}

export function ScriptTimeline({
  scenes,
  durationSeconds,
  validation,
  onSelectScene,
}: ScriptTimelineProps) {
  const safeDuration = Math.max(1, durationSeconds);
  const expectedFrames = validation.expectedFrames;
  const hookMarkerPct = Math.min(100, (3 / safeDuration) * 100);

  return (
    <div className="rounded-2xl bg-[#05070B]/75 border border-white/[0.08] p-4 space-y-3.5">
      {/* Header Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Film className="h-4 w-4 text-[#60A5FA]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
            Timeline de Escenas ({VIDEO_FPS} FPS)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
          <span className="rounded-lg bg-white/[0.05] border border-white/10 px-2.5 py-1 text-[#F8FAFC] font-semibold">
            {validation.totalFrames} / {expectedFrames} frames ({durationSeconds}s)
          </span>
          {validation.valid ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-emerald-300 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Timeline válido
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 border border-rose-400/35 px-2.5 py-1 text-rose-300 font-semibold">
              <AlertCircle className="h-3.5 w-3.5" />
              {validation.errors.length}{" "}
              {validation.errors.length === 1 ? "error" : "errores"}
            </span>
          )}
        </div>
      </div>

      {/* Horizontal Proportional Timeline Track */}
      <div className="relative pt-5 pb-1">
        {/* Hook 3s Reference Marker */}
        <div
          className="absolute top-0 bottom-0 border-l border-dashed border-[#60A5FA]/60 pointer-events-none z-10"
          style={{ left: `${hookMarkerPct}%` }}
        >
          <span className="absolute -top-0.5 left-1 text-[10px] font-semibold text-[#60A5FA] whitespace-nowrap">
            3s (90f)
          </span>
        </div>

        <div className="flex items-stretch gap-1 min-h-[54px] rounded-xl bg-black/50 border border-white/[0.08] p-1 overflow-x-auto no-scrollbar">
          {scenes.map((scene, idx) => {
            const metric = validation.sceneMetrics[idx];
            const dur = metric ? Math.max(0.5, metric.duration_sec) : 1;
            const widthPct = Math.max(7, (dur / safeDuration) * 100);
            const hasTimingIssue =
              metric?.has_gap_before ||
              metric?.has_overlap_before ||
              dur <= 0 ||
              (idx === 0 && metric && metric.end_frame < 90);
            const hasPaceWarn = metric?.has_voiceover_warning;

            return (
              <button
                key={`${scene.scene_number}-${idx}`}
                type="button"
                onClick={() => onSelectScene?.(scene.scene_number)}
                style={{ width: `${widthPct}%`, minWidth: "68px" }}
                title={`Escena ${scene.scene_number} (${scene.start_sec}s–${scene.end_sec}s · ${metric?.duration_frames ?? 0} frames)`}
                className={`rounded-lg px-2 py-1.5 text-left transition-all duration-300 ease-apple flex flex-col justify-between border cursor-pointer shrink-0 ${
                  hasTimingIssue
                    ? "bg-rose-500/20 border-rose-400/60 text-rose-200 hover:bg-rose-500/30"
                    : hasPaceWarn
                    ? "bg-amber-500/15 border-amber-400/50 text-amber-100 hover:bg-amber-500/25"
                    : idx === 0
                    ? "bg-gradient-to-br from-[#1D4ED8]/45 to-[#3B82F6]/35 border-blue-400/50 text-white hover:border-blue-300"
                    : "bg-blue-500/15 border-blue-400/30 text-slate-100 hover:bg-blue-500/25 hover:border-blue-400/60"
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                  <span>P{scene.scene_number}</span>
                  <span className="opacity-80 tabular-nums">
                    {metric?.duration_frames ?? 0}f
                  </span>
                </div>
                <span className="text-[10px] truncate opacity-90">
                  {scene.role || "escena"}
                </span>
                <span className="text-[9px] opacity-70 tabular-nums">
                  {scene.start_sec}s–{scene.end_sec}s
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blocking Errors */}
      {validation.errors.length > 0 && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 space-y-1">
          <p className="text-[11px] font-semibold text-rose-300 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Validaciones pendientes para aprobar:</span>
          </p>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-rose-200/90">
            {validation.errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Voiceover Pace Warnings */}
      {validation.warnings.length > 0 && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 space-y-1">
          <p className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Advertencias de ritmo de locución:</span>
          </p>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-amber-100/90">
            {validation.warnings.map((warn, i) => (
              <li key={i}>{warn}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
