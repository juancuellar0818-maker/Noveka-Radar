"use client";

import React, { useState } from "react";
import {
  Radar,
  X,
  Shuffle,
  MapPin,
  Briefcase,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Gauge,
} from "lucide-react";
import { ApiBudgetControl, COLOMBIAN_CITIES } from "@/types/database";
import { N8N_WEBHOOK_URL, getSupabaseClient } from "@/lib/supabase";
import { formatCOP } from "@/lib/formatters";
import { useToast } from "./ToastProvider";

interface RadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  budget: ApiBudgetControl | null;
  onRadarSuccess: () => void;
}

const HIGH_FLOW_NICHES = [
  "Clínicas Odontológicas",
  "Medicina Estética y Dermatología",
  "Restaurantes Alta Cocina",
  "Clínicas Veterinarias 24H",
  "Inmobiliarias y Constructoras",
  "Centros Automotrices / Detailing",
  "Gimnasios Boutique y Wellness",
  "Hoteles Boutique y Glamping",
  "Abogados Corporativos y Contadores",
  "Suministros Industriales B2B",
];

export function RadarModal({
  isOpen,
  onClose,
  userId,
  budget,
  onRadarSuccess,
}: RadarModalProps) {
  const { toast } = useToast();
  const [city, setCity] = useState("Cali");
  const [niche, setNiche] = useState("Clínicas Odontológicas");
  const [customNiche, setCustomNiche] = useState("");
  const [isRandomMode, setIsRandomMode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error";
    message: string;
  }>({ status: "idle", message: "" });

  if (!isOpen) return null;

  const pickRandomSelection = () => {
    const randomCity =
      COLOMBIAN_CITIES[Math.floor(Math.random() * COLOMBIAN_CITIES.length)];
    const randomNiche =
      HIGH_FLOW_NICHES[Math.floor(Math.random() * HIGH_FLOW_NICHES.length)];
    setCity(randomCity);
    setNiche(randomNiche);
    setCustomNiche("");
    setIsRandomMode(true);
  };

  const handleTriggerRadar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ status: "idle", message: "" });

    const finalCity = isRandomMode ? city : city;
    const finalNiche = customNiche.trim() ? customNiche.trim() : niche;

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_manual: true,
          city: finalCity,
          niche: finalNiche,
          user_id: userId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(
          errorText || `El webhook respondió con estado HTTP ${response.status}`
        );
      }

      // Optionally update last_manual_trigger_at in api_budget_control if connected
      const supabase = getSupabaseClient();
      if (supabase && budget?.month_year) {
        await supabase
          .from("api_budget_control")
          .update({ last_manual_trigger_at: new Date().toISOString() })
          .eq("month_year", budget.month_year);
      }

      setFeedback({
        status: "success",
        message: `Radar n8n activado para "${finalNiche}" en ${finalCity}. Los nuevos negocios sin web aparecerán automáticamente en vivo vía Supabase Realtime.`,
      });
      toast(
        "Radar B2B en ejecución",
        `Escaneando ${finalNiche} en ${finalCity}...`,
        "realtime"
      );
      onRadarSuccess();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo conectar con el servidor n8n.";
      setFeedback({
        status: "error",
        message: `Error al disparar el Radar: ${message}`,
      });
      toast("Error en Webhook n8n", message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const budgetPercentage =
    budget && budget.monthly_limit_cop > 0
      ? Math.min(100, Math.round((budget.spent_cop / budget.monthly_limit_cop) * 100))
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="liquid-glass-elevated w-full max-w-lg rounded-3xl p-6 sm:p-7 animate-modal-pop relative">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600/25 border border-blue-400/40 text-[#60A5FA] shadow-[0_0_24px_rgba(59,130,246,0.35)]">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
                Ejecutar Radar B2B n8n
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Captura inteligente de negocios sin sitio web en Colombia
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Budget Control Telemetry (api_budget_control) */}
        {budget && (
          <div className="mb-5 rounded-2xl bg-[#05070B]/70 border border-white/[0.07] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                <Gauge className="h-3.5 w-3.5 text-[#60A5FA]" />
                Presupuesto API ({budget.month_year})
              </span>
              <span className="font-medium text-[#F8FAFC]">
                {formatCOP(budget.spent_cop, false)} /{" "}
                {formatCOP(budget.monthly_limit_cop)}
              </span>
            </div>
            {budgetPercentage !== null && (
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA] transition-all duration-500"
                  style={{ width: `${budgetPercentage}%` }}
                />
              </div>
            )}
            <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>Leads capturados este mes: {budget.leads_captured_count}</span>
              <span>Cooldown: {budget.cooldown_minutes} min</span>
            </div>
          </div>
        )}

        <form onSubmit={handleTriggerRadar} className="space-y-4">
          {/* Random Smart Mode Button */}
          <div className="flex items-center justify-between rounded-2xl bg-blue-500/10 border border-blue-400/25 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" />
                Exploración Aleatoria Inteligente
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                Selecciona automáticamente una ciudad y nicho de alta conversión
              </p>
            </div>
            <button
              type="button"
              onClick={pickRandomSelection}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 px-3 py-1.5 text-xs font-medium text-white transition-all"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Aleatorio
            </button>
          </div>

          {/* City Selector */}
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Ciudad Objetivo en Colombia
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-[#60A5FA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setIsRandomMode(false);
                }}
                className="w-full liquid-input rounded-xl pl-10 pr-4 py-2.5 text-sm cursor-pointer"
              >
                {COLOMBIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Aleatorio">Aleatorio Nacional</option>
              </select>
            </div>
          </div>

          {/* Niche Selector */}
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Nicho Comercial Sugerido
            </label>
            <div className="relative">
              <Briefcase className="h-4 w-4 text-[#60A5FA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={niche}
                onChange={(e) => {
                  setNiche(e.target.value);
                  setCustomNiche("");
                  setIsRandomMode(false);
                }}
                className="w-full liquid-input rounded-xl pl-10 pr-4 py-2.5 text-sm cursor-pointer"
              >
                {HIGH_FLOW_NICHES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
                <option value="Aleatorio">Nicho Aleatorio Rentable</option>
              </select>
            </div>
          </div>

          {/* Optional Custom Niche Override */}
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              O escribe un nicho específico personalizado (opcional)
            </label>
            <input
              type="text"
              value={customNiche}
              onChange={(e) => setCustomNiche(e.target.value)}
              placeholder="Ej. Centros de Ortodoncia, Energía Solar, Spas..."
              className="w-full liquid-input rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Feedback Banner */}
          {feedback.status !== "idle" && (
            <div
              className={`rounded-2xl p-3.5 text-xs flex items-start gap-2.5 border ${
                feedback.status === "success"
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
                  : "bg-rose-500/10 border-rose-400/30 text-rose-200"
              }`}
            >
              {feedback.status === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{feedback.message}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-sapphire rounded-xl px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Disparando Radar n8n...
                </>
              ) : (
                <>
                  <Radar className="h-4 w-4" />
                  Iniciar Escaneo B2B
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
