"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clapperboard,
  Code2,
  Copy,
  FileJson2,
  Film,
  Hash,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  LogOut,
  MessageSquareCode,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  getSupabaseClient,
  isSupabaseConfigured,
  N8N_VIDEO_CODE_WEBHOOK_URL,
  N8N_VIDEO_SCRIPT_WEBHOOK_URL,
} from "@/lib/supabase";
import {
  RENDER_STACK_OPTIONS,
  RenderStackOption,
  SceneBlueprintItem,
  VIDEO_FORMAT_TYPES,
  VideoCodeResult,
  VideoFormatType,
  VideoScriptData,
  VideoScriptScene,
} from "@/types/videoStudio";
import { NovekaLogo } from "./NovekaLogo";
import { useToast } from "./ToastProvider";

type ResultTab = "code" | "json" | "blueprint" | "checklist" | "prompt";

function createSceneId(): string {
  return `sc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildStarterScriptFallback(
  niche: string,
  angle: string,
  formatType: VideoFormatType,
  durationSeconds: number,
  cta: string
): VideoScriptData {
  const safeNiche = niche.trim() || "Clínicas Odontológicas en Colombia";
  const safeAngle =
    angle.trim() ||
    "Pacientes escriben por WhatsApp pero nadie responde en menos de 2 minutos y se van a la competencia.";
  const safeCta = cta.trim() || "Agenda tu demo en noveka.co";

  return {
    hook_3s: `Si tienes un negocio de ${safeNiche}, estás perdiendo ventas cada hora por responder tarde en WhatsApp.`,
    scenes: [
      {
        id: createSceneId(),
        time_range: "00:00 - 00:04",
        voiceover: `Si diriges ${safeNiche}, mira lo que pasa cuando un cliente pregunta precios a las 9 de la noche.`,
        on_screen_text: "CADA MINUTO SIN RESPUESTA = VENTA PERDIDA",
        highlighted_keyword: "VENTA PERDIDA",
        visual_direction: `Formato ${formatType}. Fondo negro obsidiana #05070B con contador en rojo descendiendo y burbujas de WhatsApp sin leer.`,
      },
      {
        id: createSceneId(),
        time_range: "00:04 - 00:18",
        voiceover: `${safeAngle} Con la arquitectura de Noveka, nuestro Agente IA responde en menos de 3 segundos, califica al cliente y agenda la cita en vivo.`,
        on_screen_text: "RESPUESTA IA EN < 3 SEG + CRM REALTIME",
        highlighted_keyword: "< 3 SEG",
        visual_direction:
          "Transición Liquid Glass hacia tarjeta azul zafiro #1D4ED8 mostrando chat automático + registro instantáneo en pipeline.",
      },
      {
        id: createSceneId(),
        time_range: `00:18 - 00:${String(Math.max(25, durationSeconds)).padStart(2, "0")}`,
        voiceover: `Todo centralizado en un solo sistema web y CRM para tu equipo en Colombia. ${safeCta}.`,
        on_screen_text: safeCta.toUpperCase(),
        highlighted_keyword: "NOVEKA",
        visual_direction:
          "Cierre ejecutivo con logotipo Noveka, destello azul eléctrico #3B82F6 y badge con enlace directo.",
      },
    ],
    caption_copy: `Así automatizamos la captación y atención comercial para ${safeNiche} en Colombia con Web de Alta Conversión + Agente IA WhatsApp + CRM en vivo.\n\n${safeCta}`,
    hashtags: [
      "#Noveka",
      "#AutomatizacionIA",
      "#CRMB2B",
      "#MarketingColombia",
      "#VentasWhatsApp",
    ],
  };
}

function normalizeScriptResponse(
  raw: unknown,
  fallbackArgs: {
    niche: string;
    angle: string;
    format_type: VideoFormatType;
    duration_seconds: number;
    cta: string;
  }
): VideoScriptData {
  const unwrapped = Array.isArray(raw) ? raw[0] : raw;
  const obj =
    unwrapped && typeof unwrapped === "object"
      ? ((unwrapped as Record<string, unknown>).data as Record<string, unknown>) ||
        ((unwrapped as Record<string, unknown>).script as Record<string, unknown>) ||
        (unwrapped as Record<string, unknown>)
      : {};

  const rawScenes = Array.isArray(obj.scenes)
    ? obj.scenes
    : Array.isArray(obj.escenas)
    ? obj.escenas
    : [];

  const scenes: VideoScriptScene[] = rawScenes.map((item, idx) => {
    const s = (item && typeof item === "object" ? item : {}) as Record<
      string,
      unknown
    >;
    return {
      id: createSceneId() + `-${idx}`,
      time_range: String(
        s.time_range || s.tiempo || `00:${String(idx * 10).padStart(2, "0")} - 00:${String((idx + 1) * 10).padStart(2, "0")}`
      ),
      voiceover: String(s.voiceover || s.voz_en_off || s.narration || ""),
      on_screen_text: String(s.on_screen_text || s.texto_pantalla || s.title || ""),
      highlighted_keyword: String(
        s.highlighted_keyword || s.palabra_clave || s.keyword || ""
      ),
      visual_direction: String(
        s.visual_direction || s.direccion_visual || s.visual || ""
      ),
    };
  });

  const fallback = buildStarterScriptFallback(
    fallbackArgs.niche,
    fallbackArgs.angle,
    fallbackArgs.format_type,
    fallbackArgs.duration_seconds,
    fallbackArgs.cta
  );

  const rawTags = obj.hashtags;
  const hashtags = Array.isArray(rawTags)
    ? rawTags.map((t) => String(t).trim()).filter(Boolean)
    : typeof rawTags === "string"
    ? rawTags
        .split(/[\s,]+/)
        .map((t) => t.trim())
        .filter(Boolean)
    : fallback.hashtags;

  return {
    hook_3s: String(obj.hook_3s || obj.hook || fallback.hook_3s),
    scenes: scenes.length > 0 ? scenes : fallback.scenes,
    caption_copy: String(obj.caption_copy || obj.copy || fallback.caption_copy),
    hashtags,
  };
}

function normalizeCodeResponse(raw: unknown): VideoCodeResult {
  const unwrapped = Array.isArray(raw) ? raw[0] : raw;
  const obj =
    unwrapped && typeof unwrapped === "object"
      ? ((unwrapped as Record<string, unknown>).data as Record<string, unknown>) ||
        (unwrapped as Record<string, unknown>)
      : {};

  const checklistRaw = obj.render_and_qa_checklist;
  const checklist = Array.isArray(checklistRaw)
    ? checklistRaw.map((item) => String(item))
    : [];

  const blueprintRaw = obj.scene_blueprint;
  const scene_blueprint = Array.isArray(blueprintRaw)
    ? (blueprintRaw as SceneBlueprintItem[])
    : [];

  const propsRaw = obj.props_json;
  const props_json =
    propsRaw && typeof propsRaw === "object" && !Array.isArray(propsRaw)
      ? (propsRaw as Record<string, unknown>)
      : {};

  const specRaw = obj.video_spec;
  const video_spec =
    specRaw && typeof specRaw === "object" && !Array.isArray(specRaw)
      ? (specRaw as Record<string, unknown>)
      : {};

  return {
    video_spec,
    scene_blueprint,
    props_json,
    starter_code:
      typeof obj.starter_code === "string"
        ? obj.starter_code
        : typeof obj.code === "string"
        ? obj.code
        : "",
    render_and_qa_checklist: checklist,
    manual_prompt:
      typeof obj.manual_prompt === "string"
        ? obj.manual_prompt
        : typeof obj.prompt === "string"
        ? obj.prompt
        : undefined,
  };
}

export function VideoStudioApp() {
  const router = useRouter();
  const { toast } = useToast();

  // Session state
  const [booting, setBooting] = useState(true);
  const [userId, setUserId] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userName, setUserName] = useState<string>("Equipo Noveka");

  // Step 1 Form Inputs
  const [niche, setNiche] = useState("Clínicas Odontológicas y Estéticas");
  const [angle, setAngle] = useState(
    "Negocios con alto flujo en Google Maps que pierden citas por responder tarde en WhatsApp"
  );
  const [formatType, setFormatType] = useState<VideoFormatType>(
    VIDEO_FORMAT_TYPES[0]
  );
  const [durationSeconds, setDurationSeconds] = useState<number>(38);
  const [cta, setCta] = useState("Agenda tu demo en noveka.co");
  const [notes, setNotes] = useState(
    "Estética Noveka Liquid Glass (#05070B, #1D4ED8, #3B82F6), subtítulos dinámicos de alto impacto y ritmo ágil para Reels/TikTok."
  );

  // Step 1 Script State
  const [generatingScript, setGeneratingScript] = useState(false);
  const [scriptData, setScriptData] = useState<VideoScriptData | null>(null);
  const [scriptApproved, setScriptApproved] = useState(false);
  const [hashtagsText, setHashtagsText] = useState("");
  const [scriptError, setScriptError] = useState<string | null>(null);

  // Step 2 Video Code & Spec State
  const [renderStack, setRenderStack] = useState<RenderStackOption>(
    RENDER_STACK_OPTIONS[0]
  );
  const [generatingCode, setGeneratingCode] = useState(false);
  const [codeResult, setCodeResult] = useState<VideoCodeResult | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("code");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

      setUserId(session.user.id);
      setUserEmail(session.user.email || "");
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

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/aliados/login");
  };

  // Helper to mark script unapproved when user edits after approving
  const updateScriptField = (updater: (prev: VideoScriptData) => VideoScriptData) => {
    setScriptData((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    if (scriptApproved) {
      setScriptApproved(false);
    }
  };

  const handleLoadManualBase = () => {
    const base = buildStarterScriptFallback(
      niche,
      angle,
      formatType,
      durationSeconds,
      cta
    );
    setScriptData(base);
    setHashtagsText(base.hashtags.join(" "));
    setScriptApproved(false);
    setScriptError(null);
    toast(
      "Plantilla base cargada",
      "Edita las escenas a tu gusto y pulsa «Aprobar Guion».",
      "info"
    );
  };

  // STEP 1: Trigger n8n Flow 1 (Script Generation)
  const handleGenerateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim() || !angle.trim()) {
      toast(
        "Campos requeridos",
        "Completa el nicho objetivo y el ángulo de campaña.",
        "error"
      );
      return;
    }

    setGeneratingScript(true);
    setScriptError(null);
    setScriptApproved(false);

    try {
      const response = await fetch(N8N_VIDEO_SCRIPT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche: niche.trim(),
          angle: angle.trim(),
          format_type: formatType,
          duration_seconds: Number(durationSeconds) || 38,
          cta: cta.trim(),
          notes: notes.trim(),
          user_id: userId,
          user_email: userEmail,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw new Error(
          errBody || `El webhook de guion respondió HTTP ${response.status}`
        );
      }

      const json = await response.json();
      const normalized = normalizeScriptResponse(json, {
        niche,
        angle,
        format_type: formatType,
        duration_seconds: durationSeconds,
        cta,
      });

      setScriptData(normalized);
      setHashtagsText(normalized.hashtags.join(" "));
      toast(
        "Guion generado con IA",
        `${normalized.scenes.length} escenas listas para revisar y aprobar.`,
        "success"
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo conectar con el Flujo 1 de n8n.";
      setScriptError(
        `${msg}. Verifica que el webhook Flujo 1 esté activo o usa «Cargar Plantilla Base» para editar manualmente.`
      );
      toast("Error en Flujo 1 (Guion)", msg, "error");
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleApproveScript = () => {
    if (!scriptData) return;
    const parsedTags = hashtagsText
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    setScriptData({
      ...scriptData,
      hashtags: parsedTags,
    });
    setScriptApproved(true);
    toast(
      "Guion aprobado",
      "Paso 2 desbloqueado: ya puedes generar el código e instrucciones de video.",
      "success"
    );
  };

  // STEP 2: Trigger n8n Flow 2 (Video Code & Spec Generation)
  const handleGenerateVideoCode = async () => {
    if (!scriptData || !scriptApproved) return;

    setGeneratingCode(true);
    setCodeError(null);

    try {
      const response = await fetch(N8N_VIDEO_CODE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approved_script: scriptData,
          format_type: formatType,
          niche: niche.trim(),
          render_stack: renderStack,
          duration_seconds: Number(durationSeconds) || 38,
          cta: cta.trim(),
          user_id: userId,
          user_email: userEmail,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw new Error(
          errBody || `El webhook de código respondió HTTP ${response.status}`
        );
      }

      const json = await response.json();
      const parsed = normalizeCodeResponse(json);
      setCodeResult(parsed);
      setActiveTab(parsed.starter_code ? "code" : "json");
      toast(
        "Código e instrucciones generados",
        `Blueprint listo para ${renderStack}.`,
        "success"
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo conectar con el Flujo 2 de n8n.";
      setCodeError(
        `${msg}. Puedes copiar el «Prompt Manual» generado abajo para usarlo directamente en ChatGPT o en tu editor.`
      );
      toast("Error en Flujo 2 (Código)", msg, "error");
    } finally {
      setGeneratingCode(false);
    }
  };

  // Manual Prompt Builder (available anytime once script exists)
  const generatedManualPrompt = useMemo(() => {
    if (codeResult?.manual_prompt) return codeResult.manual_prompt;
    if (!scriptData) return "";

    const scenesText = scriptData.scenes
      .map(
        (sc, idx) =>
          `Escena ${idx + 1} (${sc.time_range}):\n- Voz en off: "${sc.voiceover}"\n- Texto en pantalla: "${sc.on_screen_text}" (Resaltar: "${sc.highlighted_keyword}")\n- Dirección visual: ${sc.visual_direction}`
      )
      .join("\n\n");

    return `Actúa como Motion Designer Senior y Desarrollador especialista en ${renderStack}.
Crea el código fuente completo de un video vertical 9:16 (1080x1920, 30fps, ${durationSeconds}s) con estética Noveka Liquid Glass (#05070B negro obsidiana, #0B0F17 grafito, acentos #1D4ED8 / #3B82F6 / #60A5FA, tipografía Inter #F8FAFC / #94A3B8, curvas cubic-bezier(0.16, 1, 0.3, 1)).

Nicho: ${niche}
Formato visual: ${formatType}
CTA final: ${cta}

HOOK 3s:
"${scriptData.hook_3s}"

ESCENAS APROBADAS:
${scenesText}

Entrega:
1. \`props_json\` tipado con los textos, tiempos y palabras clave resaltadas.
2. Componente \`starter_code\` listo para renderizar en ${renderStack}.
3. Checklist rápido de renderizado y QA.`;
  }, [codeResult?.manual_prompt, scriptData, renderStack, durationSeconds, niche, formatType, cta]);

  const propsJsonFormatted = useMemo(() => {
    if (!codeResult) return "{}";
    return JSON.stringify(codeResult.props_json, null, 2);
  }, [codeResult]);

  const copyWithFeedback = async (
    key: string,
    text: string,
    successTitle: string
  ) => {
    if (!text.trim()) {
      toast("Nada para copiar", "Genera primero el contenido.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast(successTitle, "Copiado al portapapeles.", "success");
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      toast("No se pudo copiar", "Selecciona el texto manualmente.", "error");
    }
  };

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
                  Estudio de Video IA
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
        {/* Studio Banner */}
        <section className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
              <Clapperboard className="h-4 w-4" />
              <span>Producción B2B Automatizada · 2 Flujos n8n</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight">
              Estudio de Video Noveka
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-2xl">
              Genera y aprueba primero el guion publicitario con IA (Paso 1), y
              luego compila la especificación, JSON de props y código starter
              listo para renderizar (Paso 2).
            </p>
          </div>

          {/* Progress Stepper Pills */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                scriptApproved
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                  : "bg-blue-500/15 border-blue-400/35 text-[#60A5FA]"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              1. Guion {scriptApproved ? "Aprobado" : "Borrador"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                codeResult
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                  : scriptApproved
                  ? "bg-blue-500/15 border-blue-400/35 text-[#60A5FA]"
                  : "bg-white/[0.04] border-white/10 text-[#94A3B8]"
              }`}
            >
              {scriptApproved ? (
                <Code2 className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              2. Código &amp; Spec
            </span>
          </div>
        </section>

        {/* ============================================================
            PASO 1: GENERACIÓN Y APROBACIÓN DE GUION (FLUJO 1 N8N)
        ============================================================ */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Brief Form (5 cols) */}
          <form
            onSubmit={handleGenerateScript}
            className="xl:col-span-5 liquid-glass rounded-3xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  Paso 1 · Flujo 1 n8n
                </span>
                <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                  Brief de Campaña &amp; Guion IA
                </h2>
              </div>
              <button
                type="button"
                onClick={handleLoadManualBase}
                className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-[11px] font-medium text-[#94A3B8] hover:text-white transition-all"
              >
                Plantilla Base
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
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Ej. Clínicas Odontológicas en Cali / Medellín"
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
                onChange={(e) => setAngle(e.target.value)}
                placeholder="Ej. Pierden pacientes por no responder WhatsApp fuera de horario..."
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
                    setFormatType(e.target.value as VideoFormatType)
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
                  max={120}
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(Number(e.target.value))}
                  className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Llamado a la Acción (`cta`)
              </label>
              <input
                type="text"
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                placeholder="Ej. Agenda tu demo en noveka.co"
                className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Notas de Dirección / Restricciones (`notes`)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalles de marca, tono colombiano profesional, sin emojis excesivos..."
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-xs resize-none"
              />
            </div>

            {scriptError && (
              <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-3 text-xs text-rose-200 leading-relaxed">
                {scriptError}
              </div>
            )}

            <button
              type="submit"
              disabled={generatingScript}
              className="w-full btn-sapphire glass-sheen rounded-2xl py-3.5 px-5 min-h-[46px] text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {generatingScript ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generando Guion en n8n...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  <span>Generar Guion con IA</span>
                </>
              )}
            </button>
          </form>

          {/* Script Editor & Approval Workspace (7 cols) */}
          <div className="xl:col-span-7 liquid-glass rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                  Editor Interactivo
                </span>
                <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                  Guion Generado (Editable antes de aprobar)
                </h2>
              </div>

              {scriptData && (
                <button
                  type="button"
                  onClick={handleApproveScript}
                  className={`rounded-xl px-4 py-2.5 min-h-[40px] text-xs font-semibold inline-flex items-center gap-2 transition-all duration-300 ease-apple cursor-pointer ${
                    scriptApproved
                      ? "bg-emerald-500/20 border border-emerald-400/45 text-emerald-300"
                      : "btn-sapphire glass-sheen text-white"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {scriptApproved ? "Guion Aprobado" : "Aprobar Guion"}
                  </span>
                </button>
              )}
            </div>

            {!scriptData ? (
              <div className="py-14 px-4 text-center space-y-3 border border-dashed border-white/10 rounded-2xl bg-[#05070B]/40">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/30 text-[#60A5FA]">
                  <Film className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Aún no hay un guion generado
                </h3>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                  Completa el brief de campaña y haz clic en{" "}
                  <strong className="text-white">
                    &quot;Generar Guion con IA&quot;
                  </strong>{" "}
                  para recibir el hook de 3 segundos, escenas cronometradas y
                  copy.
                </p>
              </div>
            ) : (
              <div className="space-y-5 animate-fade-in">
                {/* Hook 3s */}
                <div className="rounded-2xl bg-blue-950/25 border border-blue-400/25 p-4 space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                    Hook Inicial (Primeros 3 Segundos)
                  </label>
                  <textarea
                    rows={2}
                    value={scriptData.hook_3s}
                    onChange={(e) =>
                      updateScriptField((prev) => ({
                        ...prev,
                        hook_3s: e.target.value,
                      }))
                    }
                    className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                {/* Escenas / Bloques */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Escenas del Video ({scriptData.scenes.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateScriptField((prev) => ({
                          ...prev,
                          scenes: [
                            ...prev.scenes,
                            {
                              id: createSceneId(),
                              time_range: "00:25 - 00:35",
                              voiceover: "",
                              on_screen_text: "",
                              highlighted_keyword: "",
                              visual_direction: "",
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-white/[0.05] hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 px-3 py-1.5 text-xs font-medium text-[#60A5FA] hover:text-white transition-all"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Añadir Escena</span>
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                    {scriptData.scenes.map((scene, index) => (
                      <div
                        key={scene.id}
                        className="rounded-2xl bg-[#05070B]/70 border border-white/[0.08] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-blue-600/30 border border-blue-400/40 text-[11px] text-[#60A5FA]">
                              {index + 1}
                            </span>
                            Escena {index + 1}
                          </span>

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={scene.time_range}
                              onChange={(e) =>
                                updateScriptField((prev) => ({
                                  ...prev,
                                  scenes: prev.scenes.map((s) =>
                                    s.id === scene.id
                                      ? { ...s, time_range: e.target.value }
                                      : s
                                  ),
                                }))
                              }
                              placeholder="00:00 - 00:06"
                              className="liquid-input rounded-lg px-2.5 py-1 text-[11px] w-28 text-center"
                            />
                            {scriptData.scenes.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateScriptField((prev) => ({
                                    ...prev,
                                    scenes: prev.scenes.filter(
                                      (s) => s.id !== scene.id
                                    ),
                                  }))
                                }
                                title="Eliminar escena"
                                className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#94A3B8] mb-1">
                            Voz en Off
                          </label>
                          <textarea
                            rows={2}
                            value={scene.voiceover}
                            onChange={(e) =>
                              updateScriptField((prev) => ({
                                ...prev,
                                scenes: prev.scenes.map((s) =>
                                  s.id === scene.id
                                    ? { ...s, voiceover: e.target.value }
                                    : s
                                ),
                              }))
                            }
                            className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] text-[#94A3B8] mb-1">
                              Texto en Pantalla
                            </label>
                            <input
                              type="text"
                              value={scene.on_screen_text}
                              onChange={(e) =>
                                updateScriptField((prev) => ({
                                  ...prev,
                                  scenes: prev.scenes.map((s) =>
                                    s.id === scene.id
                                      ? {
                                          ...s,
                                          on_screen_text: e.target.value,
                                        }
                                      : s
                                  ),
                                }))
                              }
                              className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#60A5FA] mb-1">
                              Palabra Clave Resaltada
                            </label>
                            <input
                              type="text"
                              value={scene.highlighted_keyword}
                              onChange={(e) =>
                                updateScriptField((prev) => ({
                                  ...prev,
                                  scenes: prev.scenes.map((s) =>
                                    s.id === scene.id
                                      ? {
                                          ...s,
                                          highlighted_keyword: e.target.value,
                                        }
                                      : s
                                  ),
                                }))
                              }
                              className="w-full liquid-input rounded-xl px-3 py-2 text-xs border-blue-400/25"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#94A3B8] mb-1">
                            Dirección Visual / UI Motion
                          </label>
                          <textarea
                            rows={2}
                            value={scene.visual_direction}
                            onChange={(e) =>
                              updateScriptField((prev) => ({
                                ...prev,
                                scenes: prev.scenes.map((s) =>
                                  s.id === scene.id
                                    ? {
                                        ...s,
                                        visual_direction: e.target.value,
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Copy & Hashtags */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-white/[0.07]">
                  <div>
                    <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                      Copy de Publicación
                    </label>
                    <textarea
                      rows={3}
                      value={scriptData.caption_copy}
                      onChange={(e) =>
                        updateScriptField((prev) => ({
                          ...prev,
                          caption_copy: e.target.value,
                        }))
                      }
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#94A3B8] mb-1 flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5 text-[#60A5FA]" />
                      Hashtags
                    </label>
                    <textarea
                      rows={3}
                      value={hashtagsText}
                      onChange={(e) => {
                        setHashtagsText(e.target.value);
                        if (scriptApproved) setScriptApproved(false);
                      }}
                      className="w-full liquid-input rounded-xl px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            PASO 2: GENERACIÓN DE INSTRUCCIONES, JSON Y CÓDIGO (FLUJO 2 N8N)
        ============================================================ */}
        <section
          className={`liquid-glass rounded-3xl p-5 sm:p-6 space-y-5 transition-opacity duration-300 ${
            scriptApproved ? "opacity-100" : "opacity-80"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                Paso 2 · Flujo 2 n8n
              </span>
              <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                Especificación Técnica, Props JSON y Código de Video
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {scriptApproved
                  ? "Guion aprobado. Selecciona el stack de renderizado y genera el paquete técnico completo."
                  : "Aprueba el guion en el Paso 1 para habilitar la generación de código e instrucciones."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={renderStack}
                onChange={(e) =>
                  setRenderStack(e.target.value as RenderStackOption)
                }
                disabled={!scriptApproved}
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
                onClick={handleGenerateVideoCode}
                disabled={!scriptApproved || generatingCode}
                className="btn-sapphire glass-sheen rounded-xl px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {generatingCode ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Generando Código e Instrucciones...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generar Código e Instrucciones de Video</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {codeError && (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-3.5 text-xs text-rose-200 leading-relaxed">
              {codeError}
            </div>
          )}

          {/* Output Tabs + Quick Copy Actions */}
          {(codeResult || scriptApproved) && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl bg-[#05070B]/85 border border-white/[0.08] p-1 max-w-full">
                  {(
                    [
                      { id: "code", label: "Código Starter", Icon: Code2 },
                      { id: "json", label: "Props JSON", Icon: FileJson2 },
                      {
                        id: "blueprint",
                        label: "Spec & Blueprint",
                        Icon: Layers,
                      },
                      {
                        id: "checklist",
                        label: "Checklist QA",
                        Icon: ListChecks,
                      },
                      {
                        id: "prompt",
                        label: "Prompt Manual",
                        Icon: MessageSquareCode,
                      },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-300 ease-apple shrink-0 cursor-pointer ${
                        activeTab === id
                          ? "bg-blue-600/90 text-white shadow-[0_2px_12px_rgba(37,99,235,0.5)]"
                          : "text-[#94A3B8] hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {/* 1-Click Copy Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!codeResult}
                    onClick={() =>
                      copyWithFeedback(
                        "json",
                        propsJsonFormatted,
                        "Props JSON copiado"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-blue-500/20 border border-white/15 hover:border-blue-400/45 px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition-all disabled:opacity-40 cursor-pointer"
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
                    disabled={!codeResult?.starter_code}
                    onClick={() =>
                      copyWithFeedback(
                        "code",
                        codeResult?.starter_code || "",
                        "Código starter copiado"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-blue-500/20 border border-white/15 hover:border-blue-400/45 px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition-all disabled:opacity-40 cursor-pointer"
                  >
                    {copiedKey === "code" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
                    )}
                    <span>Copiar Código</span>
                  </button>

                  <button
                    type="button"
                    disabled={!generatedManualPrompt}
                    onClick={() =>
                      copyWithFeedback(
                        "prompt",
                        generatedManualPrompt,
                        "Prompt manual copiado"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/35 px-3 py-2 text-xs font-semibold text-[#60A5FA] hover:text-white transition-all disabled:opacity-40 cursor-pointer"
                  >
                    {copiedKey === "prompt" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>Copiar Prompt</span>
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              {activeTab === "code" && (
                <div className="rounded-2xl bg-[#05070B]/85 border border-white/10 p-4 overflow-x-auto max-w-full">
                  {codeResult?.starter_code ? (
                    <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre">
                      {codeResult.starter_code}
                    </pre>
                  ) : (
                    <p className="text-xs text-[#94A3B8] py-6 text-center">
                      Pulsa{" "}
                      <strong className="text-white">
                        &quot;Generar Código e Instrucciones de Video&quot;
                      </strong>{" "}
                      para obtener el componente en {renderStack}, o cambia a la
                      pestaña <strong className="text-[#60A5FA]">Prompt Manual</strong>.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "json" && (
                <div className="rounded-2xl bg-[#05070B]/85 border border-white/10 p-4 overflow-x-auto max-w-full">
                  {codeResult ? (
                    <pre className="text-xs font-mono text-[#93C5FD] leading-relaxed whitespace-pre">
                      {propsJsonFormatted}
                    </pre>
                  ) : (
                    <p className="text-xs text-[#94A3B8] py-6 text-center">
                      El JSON estructurado de props aparecerá aquí tras ejecutar
                      el Flujo 2 de n8n.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "blueprint" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 rounded-2xl bg-[#05070B]/80 border border-white/10 p-4 space-y-2 overflow-x-auto">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                      Video Spec
                    </h3>
                    {codeResult &&
                    Object.keys(codeResult.video_spec).length > 0 ? (
                      <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre">
                        {JSON.stringify(codeResult.video_spec, null, 2)}
                      </pre>
                    ) : (
                      <p className="text-xs text-[#94A3B8]">
                        Sin `video_spec` generado aún.
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-7 rounded-2xl bg-[#05070B]/80 border border-white/10 p-4 space-y-3 overflow-x-auto">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                      Scene Blueprint
                    </h3>
                    {codeResult && codeResult.scene_blueprint.length > 0 ? (
                      <div className="space-y-2.5">
                        {codeResult.scene_blueprint.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 text-xs font-mono text-slate-200 overflow-x-auto"
                          >
                            <pre className="whitespace-pre-wrap break-words">
                              {JSON.stringify(item, null, 2)}
                            </pre>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#94A3B8]">
                        Sin `scene_blueprint` generado aún.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "checklist" && (
                <div className="rounded-2xl bg-[#05070B]/80 border border-white/10 p-5 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                    Checklist de Render y QA
                  </h3>
                  {codeResult &&
                  codeResult.render_and_qa_checklist.length > 0 ? (
                    <ul className="space-y-2">
                      {codeResult.render_and_qa_checklist.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-slate-200"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#94A3B8]">
                      Ejecuta el Flujo 2 para obtener el checklist técnico de
                      renderizado y QA.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "prompt" && (
                <div className="rounded-2xl bg-[#05070B]/85 border border-blue-400/25 p-4 space-y-2">
                  <p className="text-[11px] font-medium text-[#60A5FA]">
                    Prompt consolidado listo para pegar en tu proyecto de
                    ChatGPT, Claude o editor de código:
                  </p>
                  <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                    {generatedManualPrompt}
                  </pre>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
