"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clapperboard,
  Copy,
  ExternalLink,
  FileJson2,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  callFlow1GenerateScript,
  callFlow1ValidateScript,
  callFlow2GeneratePrompt,
  DEFAULT_CHATGPT_PROJECT_URL,
} from "@/lib/videoStudio/api";
import {
  normalizeIncomingScript,
  parseJsonSafely,
  secondsToFrames,
  syncScriptBriefMetadata,
  validateScriptClient,
  VIDEO_FPS,
} from "@/lib/videoStudio/validator";
import {
  Flow2PromptReadyResponse,
  RENDER_STACK_OPTIONS,
  RenderStackOption,
  VIDEO_FORMAT_TYPES,
  VideoCampaignBrief,
  VideoFormatType,
  VideoScriptV2,
  VideoStudioStatus,
} from "@/types/videoStudio";
import { NovekaLogo } from "./NovekaLogo";
import { useToast } from "./ToastProvider";
import { ScriptTimeline } from "./video-studio/ScriptTimeline";
import { ScriptEditor } from "./video-studio/ScriptEditor";
import { ProductionOutputPanel } from "./video-studio/ProductionOutputPanel";

const STATUS_BADGE_MAP: Record<
  VideoStudioStatus,
  { label: string; className: string }
> = {
  idle: {
    label: "Listo para Brief",
    className: "bg-white/[0.05] border-white/10 text-[#94A3B8]",
  },
  generating: {
    label: "Generando Guion...",
    className: "bg-blue-500/15 border-blue-400/35 text-[#60A5FA]",
  },
  awaiting_manual_script: {
    label: "Esperando JSON Manual",
    className: "bg-amber-500/15 border-amber-400/40 text-amber-200",
  },
  draft: {
    label: "Borrador Editable",
    className: "bg-blue-500/15 border-blue-400/35 text-[#60A5FA]",
  },
  validating: {
    label: "Validando en n8n...",
    className: "bg-blue-500/20 border-blue-400/45 text-[#93C5FD]",
  },
  approved: {
    label: "Guion Aprobado",
    className: "bg-emerald-500/15 border-emerald-400/40 text-emerald-300",
  },
  generating_prompt: {
    label: "Generando Prompt...",
    className: "bg-blue-500/20 border-blue-400/45 text-[#93C5FD]",
  },
  prompt_ready: {
    label: "Prompt Listo",
    className: "bg-emerald-500/20 border-emerald-400/45 text-emerald-300",
  },
  error: {
    label: "Error de Validación / Red",
    className: "bg-rose-500/15 border-rose-400/40 text-rose-300",
  },
};

export function VideoStudioApp() {
  const router = useRouter();
  const { toast } = useToast();

  // Auth Session State
  const [booting, setBooting] = useState(true);
  const [userName, setUserName] = useState<string>("Equipo Noveka");

  // 9-state internal lifecycle + concurrency guards
  const [status, setStatus] = useState<VideoStudioStatus>("idle");
  const requestVersionRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  // Brief State (Step 1)
  const [niche, setNiche] = useState("Clínicas Odontológicas y Estéticas");
  const [angle, setAngle] = useState(
    "Pacientes escriben por WhatsApp fuera de horario y se pierden citas por demoras al responder."
  );
  const [formatType, setFormatType] = useState<VideoFormatType>(
    VIDEO_FORMAT_TYPES[0]
  );
  const [durationSeconds, setDurationSeconds] = useState<number>(38);
  const [cta, setCta] = useState("Agenda tu demo en noveka.co");
  const [notes, setNotes] = useState(
    "Estética Noveka Liquid Glass (#05070B, #1D4ED8, #3B82F6), lenguaje colombiano profesional."
  );

  // Script & Manual Fallback State
  const [scriptData, setScriptData] = useState<VideoScriptV2 | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>("");
  const [manualJsonInput, setManualJsonInput] = useState<string>("");
  const [showManualPanel, setShowManualPanel] = useState<boolean>(false);
  const [invalidationNotice, setInvalidationNotice] = useState<string | null>(
    null
  );
  const [backendMessage, setBackendMessage] = useState<string | null>(null);
  const [backendErrors, setBackendErrors] = useState<string[]>([]);
  const [copiedManualPrompt, setCopiedManualPrompt] = useState(false);

  // Step 2 State
  const [renderStack, setRenderStack] = useState<RenderStackOption>(
    RENDER_STACK_OPTIONS[0]
  );
  const [productionResult, setProductionResult] =
    useState<Flow2PromptReadyResponse | null>(null);

  const brief: VideoCampaignBrief = useMemo(
    () => ({
      niche,
      angle,
      format_type: formatType,
      duration_seconds: Number(durationSeconds) || 38,
      cta,
      notes,
    }),
    [niche, angle, formatType, durationSeconds, cta, notes]
  );

  // Client validation at 30 FPS
  const clientValidation = useMemo(
    () => validateScriptClient(scriptData, brief),
    [scriptData, brief]
  );

  // Strict Supabase Auth Guard
  const checkSession = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setBooting(false);
      router.replace("/aliados/login");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setBooting(false);
      router.replace("/aliados/login");
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setBooting(false);
        router.replace("/aliados/login");
        return;
      }

      setUserName(
        (session.user.user_metadata?.full_name as string) ||
          session.user.email?.split("@")[0] ||
          "Equipo Noveka"
      );
    } finally {
      setBooting(false);
    }
  }, [router]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) {
        router.replace("/aliados/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/aliados/login");
  };

  // Race-condition safe async request starter
  const startRequestVersion = (): { version: number; signal: AbortSignal } => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    requestVersionRef.current += 1;
    return { version: requestVersionRef.current, signal: controller.signal };
  };

  // Invalidate approval & Step 2 prompt whenever approved script or core brief fields change
  const invalidateApprovalIfNeeded = (reason: string) => {
    if (
      status === "approved" ||
      status === "generating_prompt" ||
      status === "prompt_ready"
    ) {
      if (status === "generating_prompt") {
        abortRef.current?.abort();
        requestVersionRef.current += 1;
      }
      setProductionResult(null);
      setStatus("draft");
      setInvalidationNotice(reason);
    }
  };

  const handleBriefChange = (
    patch: Partial<VideoCampaignBrief>,
    affectsApprovedContract: boolean
  ) => {
    if (patch.niche !== undefined) setNiche(patch.niche);
    if (patch.angle !== undefined) setAngle(patch.angle);
    if (patch.format_type !== undefined)
      setFormatType(patch.format_type as VideoFormatType);
    if (patch.duration_seconds !== undefined)
      setDurationSeconds(patch.duration_seconds);
    if (patch.cta !== undefined) setCta(patch.cta);
    if (patch.notes !== undefined) setNotes(patch.notes);

    if (affectsApprovedContract && scriptData) {
      const nextBrief = { ...brief, ...patch };
      setScriptData((prev) =>
        prev ? syncScriptBriefMetadata(prev, nextBrief) : prev
      );
      invalidateApprovalIfNeeded(
        "Modificaste parámetros del brief. Revisa el guion y vuelve a aprobarlo para regenerar el prompt de producción."
      );
    }
  };

  const handleScriptEdit = (updatedScript: VideoScriptV2) => {
    // Bump version so any older in-flight async response cannot overwrite this edit
    requestVersionRef.current += 1;
    setScriptData(updatedScript);
    setBackendErrors([]);
    setBackendMessage(null);
    if (
      status === "approved" ||
      status === "generating_prompt" ||
      status === "prompt_ready"
    ) {
      if (status === "generating_prompt") {
        abortRef.current?.abort();
      }
      setProductionResult(null);
      setStatus("draft");
      setInvalidationNotice(
        "Editaste el guion aprobado. Se invalidó la aprobación y el prompt anterior; vuelve a aprobar el guion para habilitar el Paso 2."
      );
    } else if (status === "error" || status === "awaiting_manual_script") {
      setStatus("draft");
    }
  };

  // STEP 1A: Automatic Script Generation via n8n Flow 1 (Gemini)
  const handleGenerateScript = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!niche.trim() || !angle.trim() || !cta.trim()) {
      toast(
        "Brief incompleto",
        "Completa nicho, ángulo y CTA antes de generar el guion.",
        "error"
      );
      return;
    }

    const dur = Math.round(Number(durationSeconds));
    if (!Number.isInteger(dur) || dur < 15 || dur > 60) {
      toast(
        "Duración inválida",
        "La duración debe ser un número entero entre 15 y 60 segundos.",
        "error"
      );
      return;
    }

    const { version, signal } = startRequestVersion();
    setStatus("generating");
    setBackendMessage(null);
    setBackendErrors([]);
    setInvalidationNotice(null);
    setProductionResult(null);

    try {
      const res = await callFlow1GenerateScript(brief, signal);
      if (requestVersionRef.current !== version) return;

      if (res.status === "script_ready" && res.script) {
        const normalized = normalizeIncomingScript(res.script);
        setScriptData(normalized);
        setGeneratedPrompt(res.generated_prompt || "");
        setShowManualPanel(false);
        setStatus("draft");
        toast(
          "Guion generado con Gemini",
          `${normalized.scenes.length} escenas (${secondsToFrames(dur)} frames @ ${VIDEO_FPS} FPS). Revísalo y apruébalo.`,
          "success"
        );
      } else if (res.status === "awaiting_manual_script") {
        setGeneratedPrompt(res.generated_prompt || "");
        setShowManualPanel(true);
        setStatus("awaiting_manual_script");
        setBackendMessage(
          res.message ||
            "Gemini no entregó un guion válido. Copia el prompt generado, ejecútalo en ChatGPT y pega el JSON manualmente."
        );
        setBackendErrors(res.errors || []);
        toast(
          "Generación manual requerida",
          "Copia el prompt y pega el JSON generado en ChatGPT.",
          "info"
        );
      } else {
        setStatus("error");
        setBackendMessage(res.message || "Error de validación en el brief.");
        setBackendErrors(res.errors || []);
        toast("Error en Flujo 1", res.message || "Revisa el brief.", "error");
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (requestVersionRef.current !== version) return;
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo conectar con /webhook/noveka-video-script.";
      setStatus("error");
      setBackendMessage(msg);
      setBackendErrors([]);
      toast("Error de conexión con n8n", msg, "error");
    }
  };

  // STEP 1B: Manual JSON Validation via Flow 1 (`action: "validate_script"`)
  const handleValidateManualJson = async () => {
    let parsedObj: VideoScriptV2;
    try {
      parsedObj = normalizeIncomingScript(parseJsonSafely(manualJsonInput));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "El texto pegado no es JSON válido.";
      setStatus("error");
      setBackendMessage("JSON inválido");
      setBackendErrors([msg]);
      toast("JSON inválido", msg, "error");
      return;
    }

    const { version, signal } = startRequestVersion();
    setStatus("validating");
    setBackendMessage(null);
    setBackendErrors([]);

    try {
      const res = await callFlow1ValidateScript(brief, parsedObj, signal);
      if (requestVersionRef.current !== version) return;

      if (res.status === "script_ready" && res.script) {
        const normalized = normalizeIncomingScript(res.script);
        setScriptData(normalized);
        setGeneratedPrompt(res.generated_prompt || generatedPrompt);
        setShowManualPanel(false);
        setInvalidationNotice(null);
        setStatus("draft");
        toast(
          "JSON manual validado por n8n",
          "El guion se cargó en el editor. Revísalo y pulsa «Aprobar Guion».",
          "success"
        );
      } else if (res.status === "validation_error") {
        // Load into editor too so user can fix fields directly if they prefer
        setScriptData(parsedObj);
        setStatus("awaiting_manual_script");
        setBackendMessage(res.message || "Corrige el guion");
        setBackendErrors(res.errors || []);
        toast(
          "El JSON manual tiene errores",
          res.errors?.[0] || res.message,
          "error"
        );
      } else {
        setStatus("awaiting_manual_script");
        setBackendMessage(res.message || "No se pudo validar el JSON manual.");
        setBackendErrors(res.errors || []);
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (requestVersionRef.current !== version) return;
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo validar el JSON con n8n.";
      setStatus("error");
      setBackendMessage(msg);
      toast("Error validando JSON", msg, "error");
    }
  };

  // STEP 1C: Approve Script (Client check + Definitive Backend Check)
  const handleApproveScript = async () => {
    if (!scriptData) return;

    if (!clientValidation.valid) {
      setBackendMessage("Corrige los errores del guion antes de aprobar.");
      setBackendErrors(clientValidation.errors);
      toast(
        "Guion con errores locales",
        clientValidation.errors[0] || "Revisa el timeline y campos obligatorios.",
        "error"
      );
      return;
    }

    const { version, signal } = startRequestVersion();
    setStatus("validating");
    setBackendMessage(null);
    setBackendErrors([]);

    try {
      const res = await callFlow1ValidateScript(brief, scriptData, signal);
      if (requestVersionRef.current !== version) return;

      if (res.status === "script_ready" && res.script) {
        setScriptData(normalizeIncomingScript(res.script));
        setInvalidationNotice(null);
        setStatus("approved");
        toast(
          "Guion validado y aprobado",
          "Paso 2 desbloqueado: genera ahora el Prompt de Producción Audiovisual.",
          "success"
        );
      } else {
        setStatus("draft");
        setBackendMessage(res.message || "El backend rechazó la aprobación.");
        setBackendErrors(res.errors || []);
        toast(
          "Validación backend fallida",
          res.errors?.[0] || res.message || "Corrige el guion.",
          "error"
        );
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (requestVersionRef.current !== version) return;
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo confirmar la validación definitiva en n8n.";
      setStatus("draft");
      setBackendMessage(msg);
      toast("Error validando en n8n", msg, "error");
    }
  };

  // STEP 2: Generate Production Prompt (`POST /webhook/noveka-video-code`)
  const handleGenerateProductionPrompt = async () => {
    if (status !== "approved" || !scriptData || !clientValidation.valid) {
      toast(
        "Se requiere guion aprobado",
        "Aprueba un guion válido en el Paso 1 antes de continuar.",
        "error"
      );
      return;
    }

    const { version, signal } = startRequestVersion();
    setStatus("generating_prompt");
    setBackendMessage(null);
    setBackendErrors([]);

    try {
      const res = await callFlow2GeneratePrompt(
        {
          approved: true,
          approved_script: scriptData,
          duration_seconds: brief.duration_seconds,
          niche: brief.niche,
          format_type: brief.format_type,
          render_stack: renderStack,
          cta: brief.cta,
          notes: brief.notes,
        },
        signal
      );

      if (requestVersionRef.current !== version) return;

      if (res.status === "prompt_ready" && res.success) {
        setProductionResult(res);
        setStatus("prompt_ready");
        toast(
          "Prompt de Producción listo",
          "Cópialo y ábrelo en Noveka Motion Studio (ChatGPT).",
          "success"
        );
      } else {
        setStatus("approved");
        setBackendMessage(
          res.message || "No se pudo generar el prompt de producción."
        );
        setBackendErrors(res.errors || []);
        toast(
          "Error en Flujo 2",
          res.errors?.[0] || res.message || "Verifica el guion aprobado.",
          "error"
        );
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (requestVersionRef.current !== version) return;
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo conectar con /webhook/noveka-video-code.";
      setStatus("approved");
      setBackendMessage(msg);
      toast("Error en Flujo 2", msg, "error");
    }
  };

  const handleCopyFallbackPrompt = async () => {
    if (!generatedPrompt.trim()) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedManualPrompt(true);
      toast("Prompt copiado", "Pégalo en ChatGPT para obtener el JSON.", "success");
      setTimeout(() => setCopiedManualPrompt(false), 2200);
    } catch {
      toast("No se pudo copiar", "Selecciona el texto manualmente.", "error");
    }
  };

  const scrollToScene = (sceneNumber: number) => {
    const el = document.getElementById(`video-scene-${sceneNumber}`);
    if (el) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  const isStep2Enabled =
    (status === "approved" ||
      status === "generating_prompt" ||
      status === "prompt_ready") &&
    Boolean(scriptData) &&
    clientValidation.valid;

  const badge = STATUS_BADGE_MAP[status];

  if (booting) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
        <NovekaLogo />
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
          <span>Cargando Estudio de Video Noveka...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full overflow-x-clip flex flex-col">
      {/* Header Liquid Glass */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#05070B]/70 backdrop-blur-2xl">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <NovekaLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-all"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span className="hidden sm:inline">Web Noveka</span>
            </Link>

            <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] border border-white/10 pl-3 pr-2 py-1.5">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#F8FAFC] leading-none">
                  {userName}
                </p>
                <p className="text-[10px] text-[#60A5FA] mt-0.5">
                  Estudio Audiovisual V2
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#3B82F6] text-xs font-bold text-white">
                {userName.slice(0, 2).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar sesión"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* Studio Header Banner */}
        <section className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
              <Clapperboard className="h-4 w-4" />
              <span>Producción Audiovisual Noveka · Workflows V2</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight">
              Estudio de Video Noveka
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-2xl">
              Paso 1: Genera o valida el guion cuadro a cuadro ({VIDEO_FPS} FPS).
              Paso 2: Compila el Prompt de Producción para Noveka Motion Studio
              en ChatGPT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${badge.className}`}
            >
              <span>Estado: {badge.label}</span>
            </span>
            <span className="rounded-full bg-white/[0.04] border border-white/10 px-3 py-1.5 text-xs font-mono text-[#94A3B8] tabular-nums">
              {brief.duration_seconds}s · {secondsToFrames(brief.duration_seconds)}{" "}
              frames
            </span>
          </div>
        </section>

        {/* Global Error / Invalidation Banner */}
        {invalidationNotice && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200 animate-fade-in">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <span>{invalidationNotice}</span>
          </div>
        )}

        {(backendMessage || backendErrors.length > 0) && (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 p-4 space-y-1.5 text-xs text-rose-200 animate-fade-in">
            {backendMessage && (
              <p className="font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                <span>{backendMessage}</span>
              </p>
            )}
            {backendErrors.length > 0 && (
              <ul className="list-disc pl-6 space-y-0.5 text-rose-200/90">
                {backendErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ============================================================
            PASO 1: BRIEF DE CAMPAÑA, FALLBACK MANUAL Y EDITOR V2
        ============================================================ */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Brief Form (4 cols) */}
          <form
            onSubmit={handleGenerateScript}
            className="xl:col-span-4 liquid-glass rounded-3xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  Paso 1 · Flujo 1 n8n
                </span>
                <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                  Brief de Campaña
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowManualPanel((v) => !v)}
                className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-[11px] font-medium text-[#94A3B8] hover:text-white transition-all cursor-pointer"
              >
                {showManualPanel ? "Ocultar JSON Manual" : "Pegar JSON Manual"}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Nicho Objetivo (`niche`) *
              </label>
              <input
                type="text"
                required
                value={niche}
                onChange={(e) =>
                  handleBriefChange({ niche: e.target.value }, true)
                }
                placeholder="Ej. Clínicas Odontológicas y Estéticas"
                className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Ángulo o Dolor de Campaña (`angle`) *
              </label>
              <textarea
                rows={3}
                required
                value={angle}
                onChange={(e) =>
                  handleBriefChange({ angle: e.target.value }, false)
                }
                placeholder="Ej. Pacientes escriben por WhatsApp pero nadie responde rápido..."
                className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Formato Visual (`format_type`)
                </label>
                <select
                  value={formatType}
                  onChange={(e) =>
                    handleBriefChange(
                      { format_type: e.target.value as VideoFormatType },
                      true
                    )
                  }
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
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Duración (seg)
                </label>
                <input
                  type="number"
                  min={15}
                  max={60}
                  step={1}
                  required
                  value={durationSeconds}
                  onChange={(e) =>
                    handleBriefChange(
                      { duration_seconds: Number(e.target.value) },
                      true
                    )
                  }
                  className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Llamado a la Acción (`cta`) *
              </label>
              <input
                type="text"
                required
                value={cta}
                onChange={(e) =>
                  handleBriefChange({ cta: e.target.value }, false)
                }
                placeholder="Ej. Agenda tu demo en noveka.co"
                className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Notas (`notes`)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) =>
                  handleBriefChange({ notes: e.target.value }, false)
                }
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-xs resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={status === "generating" || status === "validating"}
              className="w-full btn-sapphire glass-sheen rounded-2xl py-3.5 px-5 min-h-[46px] text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {status === "generating" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generando Guion con Gemini...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  <span>Generar Guion con IA</span>
                </>
              )}
            </button>

            {/* Manual Fallback Panel (when Gemini fails / awaiting_manual_script or toggled) */}
            {(showManualPanel || status === "awaiting_manual_script") && (
              <div className="rounded-2xl bg-amber-950/20 border border-amber-400/30 p-4 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                    <FileJson2 className="h-4 w-4 text-amber-400" />
                    Flujo Manual Alternativo (ChatGPT)
                  </span>
                  <a
                    href={DEFAULT_CHATGPT_PROJECT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:underline"
                  >
                    <span>Abrir ChatGPT</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {generatedPrompt && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#94A3B8]">
                        Prompt generado para el guion (`generated_prompt`):
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyFallbackPrompt}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white cursor-pointer"
                      >
                        {copiedManualPrompt ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#60A5FA]" />
                        )}
                        <span>Copiar Prompt</span>
                      </button>
                    </div>
                    <textarea
                      readOnly
                      rows={4}
                      value={generatedPrompt}
                      className="w-full liquid-input rounded-xl p-2.5 text-[11px] font-mono"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[11px] text-[#94A3B8]">
                    Pega aquí el JSON devuelto por ChatGPT:
                  </label>
                  <textarea
                    rows={5}
                    value={manualJsonInput}
                    onChange={(e) => setManualJsonInput(e.target.value)}
                    placeholder='{"title":"...","niche":"...","hook_3s":{...},"scenes":[...]}'
                    className="w-full liquid-input rounded-xl p-2.5 text-[11px] font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleValidateManualJson}
                  disabled={status === "validating" || !manualJsonInput.trim()}
                  className="w-full rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 py-2.5 px-4 text-xs font-semibold text-amber-100 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {status === "validating" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Validando JSON en n8n...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Validar JSON Manual (`validate_script`)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Script Editor & Timeline Workspace (8 cols) */}
          <div className="xl:col-span-8 liquid-glass rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  Editor Interactivo del Guion V2
                </span>
                <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                  Hook, Timeline y Escenas ({VIDEO_FPS} FPS)
                </h2>
              </div>

              {scriptData && (
                <button
                  type="button"
                  onClick={handleApproveScript}
                  disabled={status === "validating"}
                  className={`rounded-xl px-4 py-2.5 min-h-[40px] text-xs font-semibold inline-flex items-center gap-2 transition-all duration-300 ease-apple cursor-pointer disabled:opacity-60 ${
                    status === "approved" || status === "prompt_ready"
                      ? "bg-emerald-500/20 border border-emerald-400/45 text-emerald-300"
                      : "btn-sapphire glass-sheen text-white"
                  }`}
                >
                  {status === "validating" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Validando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {status === "approved" || status === "prompt_ready"
                          ? "Guion Aprobado"
                          : "Aprobar Guion"}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            {!scriptData ? (
              <div className="py-16 px-4 text-center space-y-3 border border-dashed border-white/10 rounded-2xl bg-[#05070B]/40">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/30 text-[#60A5FA]">
                  <Clapperboard className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Esperando generación o carga del guion
                </h3>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                  Envía el brief al Flujo 1 de n8n con{" "}
                  <strong className="text-white">
                    &quot;Generar Guion con IA&quot;
                  </strong>{" "}
                  o pega manualmente el JSON validado desde ChatGPT.
                </p>
              </div>
            ) : (
              <div className="space-y-5 animate-fade-in">
                <ScriptTimeline
                  scenes={scriptData.scenes}
                  durationSeconds={brief.duration_seconds}
                  validation={clientValidation}
                  onSelectScene={scrollToScene}
                />

                <ScriptEditor
                  script={scriptData}
                  validation={clientValidation}
                  onChangeScript={handleScriptEdit}
                />
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            PASO 2: PROMPT DE PRODUCCIÓN AUDIOVISUAL (FLUJO 2 N8N)
        ============================================================ */}
        <section
          className={`liquid-glass rounded-3xl p-5 sm:p-6 space-y-5 transition-opacity duration-300 ${
            isStep2Enabled ? "opacity-100" : "opacity-75"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                Paso 2 · Flujo 2 n8n
              </span>
              <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                Prompt de Producción Audiovisual
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {isStep2Enabled
                  ? "Guion validado y aprobado. Genera el paquete estructurado y el prompt para Noveka Motion Studio."
                  : "Aprueba un guion válido en el Paso 1 para desbloquear la generación del prompt."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={renderStack}
                onChange={(e) => {
                  setRenderStack(e.target.value as RenderStackOption);
                  if (status === "prompt_ready") {
                    setProductionResult(null);
                    setStatus("approved");
                  }
                }}
                disabled={!isStep2Enabled}
                aria-label="Stack de renderizado"
                className="liquid-input rounded-xl px-3 py-2.5 text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {RENDER_STACK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0B0F17]">
                    {opt}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleGenerateProductionPrompt}
                disabled={!isStep2Enabled || status === "generating_prompt"}
                className="btn-sapphire glass-sheen rounded-xl px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {status === "generating_prompt" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Generando Prompt...</span>
                  </>
                ) : (
                  <>
                    {isStep2Enabled ? (
                      <Sparkles className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    <span>Generar Prompt de Producción</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {productionResult ? (
            <ProductionOutputPanel result={productionResult} />
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#05070B]/40 py-10 px-4 text-center text-xs text-[#94A3B8]">
              {isStep2Enabled
                ? "Pulsa «Generar Prompt de Producción» para construir el prompt de Noveka Motion Studio, especificaciones técnicas, blueprint, props JSON y checklist."
                : "Paso 2 bloqueado hasta aprobar un guion válido."}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
