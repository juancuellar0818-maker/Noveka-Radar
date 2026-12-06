"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Hash,
  Layers,
  Mic,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  CreativeDetail,
  VideoScriptScene,
  VideoScriptV2,
} from "@/types/videoStudio";
import {
  clonePreservingAllFields,
  countWords,
  formatBeatDisplay,
  ScriptValidationResult,
  secondsToFrames,
} from "@/lib/videoStudio/validator";

interface ScriptEditorProps {
  script: VideoScriptV2;
  validation: ScriptValidationResult;
  onChangeScript: (updated: VideoScriptV2) => void;
}

const EMPTY_CREATIVE_DETAIL: CreativeDetail = {
  subject: "",
  action: "",
  composition: "",
  camera: "",
  lighting: "",
  beats: [],
  transition: "",
  silent_message: "",
};

export function ScriptEditor({
  script,
  validation,
  onChangeScript,
}: ScriptEditorProps) {
  const [expandedCreative, setExpandedCreative] = useState<
    Record<number, boolean>
  >({});

  const toggleCreative = (sceneNumber: number) => {
    setExpandedCreative((prev) => ({
      ...prev,
      [sceneNumber]: !prev[sceneNumber],
    }));
  };

  // Helper that clones full script object so no unknown/original fields are ever lost
  const mutateScript = (mutator: (draft: VideoScriptV2) => void) => {
    const draft = clonePreservingAllFields(script);
    mutator(draft);
    onChangeScript(draft);
  };

  const hookWordCount = countWords(script.hook_3s?.spoken);

  const handleAddScene = () => {
    mutateScript((draft) => {
      const last = draft.scenes[draft.scenes.length - 1];
      const nextStart = last ? Number(last.end_sec) : 0;
      const nextEnd = Number((nextStart + 4).toFixed(1));
      draft.scenes.push({
        scene_number: draft.scenes.length + 1,
        start_sec: nextStart,
        end_sec: nextEnd,
        role: "desarrollo",
        voiceover: "",
        on_screen_headline: "",
        highlight_keyword: "",
        visual_direction: "",
        sound_fx_cue: "Whoosh sutil de transición",
        ui_or_media_elements: [],
      });
    });
  };

  const handleRemoveScene = (indexToRemove: number) => {
    if (script.scenes.length <= 1) return;
    mutateScript((draft) => {
      draft.scenes.splice(indexToRemove, 1);
      draft.scenes.forEach((s, idx) => {
        s.scene_number = idx + 1;
      });
    });
  };

  return (
    <div className="space-y-5">
      {/* Metadatos del guion */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-2xl bg-[#05070B]/65 border border-white/[0.08] p-4">
        <div className="sm:col-span-6">
          <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
            Título del Guion (`title`)
          </label>
          <input
            type="text"
            value={script.title}
            onChange={(e) =>
              mutateScript((d) => {
                d.title = e.target.value;
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm font-medium"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
            Ángulo (`angle_type`)
          </label>
          <input
            type="text"
            value={script.angle_type}
            onChange={(e) =>
              mutateScript((d) => {
                d.angle_type = e.target.value;
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
            Duración Est. (`estimated_duration_sec`)
          </label>
          <input
            type="number"
            min={15}
            max={60}
            value={script.estimated_duration_sec}
            onChange={(e) =>
              mutateScript((d) => {
                d.estimated_duration_sec = Number(e.target.value);
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm tabular-nums"
          />
        </div>
      </div>

      {/* HOOK 3 SEGUNDOS (3 campos independientes, sin [object Object]) */}
      <div className="rounded-2xl bg-blue-950/25 border border-blue-400/25 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
            <Sparkles className="h-3.5 w-3.5" />
            Hook Inicial 0–3s (`hook_3s`)
          </span>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border tabular-nums ${
              hookWordCount > 10
                ? "bg-rose-500/20 border-rose-400/40 text-rose-300"
                : "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
            }`}
          >
            {hookWordCount} / 10 palabras habladas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">
              Locución del Hook (`hook_3s.spoken`)
            </label>
            <textarea
              rows={2}
              value={script.hook_3s?.spoken ?? ""}
              onChange={(e) =>
                mutateScript((d) => {
                  d.hook_3s = { ...d.hook_3s, spoken: e.target.value };
                })
              }
              className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">
              Texto en Pantalla (`hook_3s.on_screen_text`)
            </label>
            <textarea
              rows={2}
              value={script.hook_3s?.on_screen_text ?? ""}
              onChange={(e) =>
                mutateScript((d) => {
                  d.hook_3s = { ...d.hook_3s, on_screen_text: e.target.value };
                })
              }
              className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-[#94A3B8] mb-1">
            Concepto Visual del Hook (`hook_3s.visual_concept`)
          </label>
          <textarea
            rows={2}
            value={script.hook_3s?.visual_concept ?? ""}
            onChange={(e) =>
              mutateScript((d) => {
                d.hook_3s = { ...d.hook_3s, visual_concept: e.target.value };
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
          />
        </div>
      </div>

      {/* HOOKS A/B ALTERNATIVOS */}
      <div className="rounded-2xl bg-[#05070B]/65 border border-white/[0.08] p-4 space-y-2.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          3 Hooks Alternativos A/B (`ab_test_hooks`)
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {[0, 1, 2].map((idx) => (
            <input
              key={idx}
              type="text"
              value={script.ab_test_hooks?.[idx] ?? ""}
              onChange={(e) =>
                mutateScript((d) => {
                  const arr = Array.isArray(d.ab_test_hooks)
                    ? [...d.ab_test_hooks]
                    : ["", "", ""];
                  while (arr.length < 3) arr.push("");
                  arr[idx] = e.target.value;
                  d.ab_test_hooks = arr;
                })
              }
              placeholder={`Hook alternativo ${idx + 1}`}
              className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
            />
          ))}
        </div>
      </div>

      {/* ESCENAS */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Escenas del Guion ({script.scenes.length})
          </span>
          <button
            type="button"
            onClick={handleAddScene}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 px-3 py-1.5 text-xs font-medium text-[#60A5FA] hover:text-white transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Añadir Escena</span>
          </button>
        </div>

        <div className="space-y-4">
          {script.scenes.map((scene: VideoScriptScene, index: number) => {
            const metric = validation.sceneMetrics[index];
            const startFrame = secondsToFrames(Number(scene.start_sec));
            const endFrame = secondsToFrames(Number(scene.end_sec));
            const durationFrames = Math.max(0, endFrame - startFrame);
            const isHighlightPresent =
              scene.highlight_keyword.trim() !== "" &&
              scene.on_screen_headline
                .toLowerCase()
                .includes(scene.highlight_keyword.trim().toLowerCase());
            const hasCreative = Boolean(scene.creative_detail);
            const creativeOpen = Boolean(expandedCreative[scene.scene_number]);

            return (
              <div
                key={`scene-${index}`}
                id={`video-scene-${scene.scene_number}`}
                className="scroll-mt-24 rounded-2xl bg-[#05070B]/75 border border-white/[0.09] p-4 sm:p-5 space-y-3.5"
              >
                {/* Scene Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 px-2 items-center justify-center rounded-lg bg-blue-600/30 border border-blue-400/40 text-xs font-bold text-[#60A5FA]">
                      Escena #{scene.scene_number}
                    </span>
                    <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
                      Frames {startFrame} → {endFrame} ({durationFrames}f)
                    </span>
                    {metric?.has_voiceover_warning && (
                      <span className="rounded-md bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        Locución rápida ({metric.words_per_sec.toFixed(1)} pal/s)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <label className="text-[11px] text-[#94A3B8]">N°</label>
                      <input
                        type="number"
                        min={1}
                        value={scene.scene_number}
                        onChange={(e) =>
                          mutateScript((d) => {
                            d.scenes[index].scene_number = Number(
                              e.target.value
                            );
                          })
                        }
                        className="liquid-input rounded-lg px-2 py-1 text-xs w-14 text-center tabular-nums"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <label className="text-[11px] text-[#94A3B8]">Ini (s)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        value={scene.start_sec}
                        onChange={(e) =>
                          mutateScript((d) => {
                            d.scenes[index].start_sec = Number(e.target.value);
                          })
                        }
                        className="liquid-input rounded-lg px-2 py-1 text-xs w-16 text-center tabular-nums"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <label className="text-[11px] text-[#94A3B8]">Fin (s)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        value={scene.end_sec}
                        onChange={(e) =>
                          mutateScript((d) => {
                            d.scenes[index].end_sec = Number(e.target.value);
                          })
                        }
                        className="liquid-input rounded-lg px-2 py-1 text-xs w-16 text-center tabular-nums"
                      />
                    </div>

                    {script.scenes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveScene(index)}
                        title="Eliminar escena"
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Role + Headline + Highlight */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Rol Narrativo (`role`)
                    </label>
                    <input
                      type="text"
                      value={scene.role}
                      onChange={(e) =>
                        mutateScript((d) => {
                          d.scenes[index].role = e.target.value;
                        })
                      }
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Titular en Pantalla (`on_screen_headline`)
                    </label>
                    <input
                      type="text"
                      value={scene.on_screen_headline}
                      onChange={(e) =>
                        mutateScript((d) => {
                          d.scenes[index].on_screen_headline = e.target.value;
                        })
                      }
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs font-medium"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] text-[#60A5FA] mb-1 flex items-center justify-between">
                      <span>Palabra Resaltada</span>
                      {scene.highlight_keyword && (
                        <span
                          className={
                            isHighlightPresent
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }
                        >
                          {isHighlightPresent ? "OK" : "Falta en titular"}
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={scene.highlight_keyword}
                      onChange={(e) =>
                        mutateScript((d) => {
                          d.scenes[index].highlight_keyword = e.target.value;
                        })
                      }
                      className={`w-full liquid-input rounded-xl px-3 py-2 text-xs ${
                        scene.highlight_keyword && !isHighlightPresent
                          ? "border-rose-400/50"
                          : "border-blue-400/25"
                      }`}
                    />
                  </div>
                </div>

                {/* Locución */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Mic className="h-3 w-3 text-[#60A5FA]" />
                      Locución (`voiceover`)
                    </span>
                    <span className="tabular-nums">
                      {metric?.voiceover_words ?? countWords(scene.voiceover)}{" "}
                      palabras ·{" "}
                      {(metric?.words_per_sec ?? 0).toFixed(1)} pal/s
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={scene.voiceover}
                    onChange={(e) =>
                      mutateScript((d) => {
                        d.scenes[index].voiceover = e.target.value;
                      })
                    }
                    className="w-full liquid-input rounded-xl px-3 py-2 text-xs sm:text-sm leading-relaxed"
                  />
                </div>

                {/* Dirección Visual + SFX */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-8">
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Dirección Visual (`visual_direction`)
                    </label>
                    <textarea
                      rows={2}
                      value={scene.visual_direction}
                      onChange={(e) =>
                        mutateScript((d) => {
                          d.scenes[index].visual_direction = e.target.value;
                        })
                      }
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-[11px] text-[#94A3B8] mb-1 flex items-center gap-1">
                      <Volume2 className="h-3 w-3 text-[#60A5FA]" />
                      Efectos de Sonido (`sound_fx_cue`)
                    </label>
                    <textarea
                      rows={2}
                      value={scene.sound_fx_cue}
                      onChange={(e) =>
                        mutateScript((d) => {
                          d.scenes[index].sound_fx_cue = e.target.value;
                        })
                      }
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>
                </div>

                {/* Elementos gráficos */}
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1 flex items-center gap-1">
                    <Layers className="h-3 w-3 text-[#60A5FA]" />
                    Elementos Gráficos (`ui_or_media_elements`, separados por coma)
                  </label>
                  <input
                    type="text"
                    value={(scene.ui_or_media_elements || []).join(", ")}
                    onChange={(e) =>
                      mutateScript((d) => {
                        d.scenes[index].ui_or_media_elements = e.target.value
                          .split(",")
                          .map((x) => x.trim())
                          .filter(Boolean);
                      })
                    }
                    placeholder="Ej. Card WhatsApp sin leer, Badge contador 24/7, Dashboard CRM"
                    className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                {/* Dirección Creativa Detallada (Expandible `creative_detail`) */}
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02]">
                  <button
                    type="button"
                    onClick={() => toggleCreative(scene.scene_number)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>
                      Dirección Creativa Detallada (`creative_detail`)
                      {!hasCreative && " · (Opcional — clic para añadir)"}
                    </span>
                    {creativeOpen ? (
                      <ChevronUp className="h-4 w-4 text-[#60A5FA]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#60A5FA]" />
                    )}
                  </button>

                  {creativeOpen && (
                    <div className="p-3.5 pt-1 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(
                        [
                          ["subject", "Sujeto (`subject`)"],
                          ["action", "Acción (`action`)"],
                          ["composition", "Composición (`composition`)"],
                          ["camera", "Cámara (`camera`)"],
                          ["lighting", "Iluminación (`lighting`)"],
                          ["transition", "Transición (`transition`)"],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-[11px] text-[#94A3B8] mb-1">
                            {label}
                          </label>
                          <input
                            type="text"
                            value={String(
                              scene.creative_detail?.[field] ?? ""
                            )}
                            onChange={(e) =>
                              mutateScript((d) => {
                                const current =
                                  d.scenes[index].creative_detail || {
                                    ...EMPTY_CREATIVE_DETAIL,
                                  };
                                d.scenes[index].creative_detail = {
                                  ...current,
                                  [field]: e.target.value,
                                };
                              })
                            }
                            className="w-full liquid-input rounded-xl px-3 py-1.5 text-xs"
                          />
                        </div>
                      ))}

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-[#94A3B8] mb-1">
                          Mensaje Silencioso (`silent_message`)
                        </label>
                        <input
                          type="text"
                          value={scene.creative_detail?.silent_message ?? ""}
                          onChange={(e) =>
                            mutateScript((d) => {
                              const current =
                                d.scenes[index].creative_detail || {
                                  ...EMPTY_CREATIVE_DETAIL,
                                };
                              d.scenes[index].creative_detail = {
                                ...current,
                                silent_message: e.target.value,
                              };
                            })
                          }
                          className="w-full liquid-input rounded-xl px-3 py-1.5 text-xs"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-[#94A3B8] mb-1">
                          Beats / Momentos (`beats`, uno por línea — conserva objetos JSON si existen)
                        </label>
                        <textarea
                          rows={3}
                          value={(scene.creative_detail?.beats || [])
                            .map((b) => formatBeatDisplay(b))
                            .join("\n")}
                          onChange={(e) =>
                            mutateScript((d) => {
                              const current =
                                d.scenes[index].creative_detail || {
                                  ...EMPTY_CREATIVE_DETAIL,
                                };
                              const lines = e.target.value
                                .split("\n")
                                .map((line) => line.trim())
                                .filter(Boolean);
                              d.scenes[index].creative_detail = {
                                ...current,
                                beats: lines.map((line) => {
                                  if (line.startsWith("{") && line.endsWith("}")) {
                                    try {
                                      return JSON.parse(line);
                                    } catch {
                                      return line;
                                    }
                                  }
                                  return line;
                                }),
                              };
                            })
                          }
                          className="w-full liquid-input rounded-xl px-3 py-2 text-xs font-mono leading-relaxed"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* COPY Y HASHTAGS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-2 border-t border-white/[0.08]">
        <div className="md:col-span-6">
          <label className="block text-xs font-medium text-[#94A3B8] mb-1">
            Copy de Publicación (`caption_and_hashtags.post_copy`)
          </label>
          <textarea
            rows={3}
            value={script.caption_and_hashtags?.post_copy ?? ""}
            onChange={(e) =>
              mutateScript((d) => {
                d.caption_and_hashtags = {
                  ...d.caption_and_hashtags,
                  post_copy: e.target.value,
                };
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[#94A3B8] mb-1">
            Keyword CTA
          </label>
          <input
            type="text"
            value={script.caption_and_hashtags?.cta_keyword ?? ""}
            onChange={(e) =>
              mutateScript((d) => {
                d.caption_and_hashtags = {
                  ...d.caption_and_hashtags,
                  cta_keyword: e.target.value,
                };
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-medium text-[#94A3B8] mb-1 flex items-center gap-1">
            <Hash className="h-3.5 w-3.5 text-[#60A5FA]" />
            Hashtags (separados por espacio o coma)
          </label>
          <textarea
            rows={3}
            value={(script.caption_and_hashtags?.hashtags || []).join(" ")}
            onChange={(e) =>
              mutateScript((d) => {
                d.caption_and_hashtags = {
                  ...d.caption_and_hashtags,
                  hashtags: e.target.value
                    .split(/[\s,]+/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                };
              })
            }
            className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
