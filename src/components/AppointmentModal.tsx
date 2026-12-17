"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Sparkles,
  ArrowRight,
  Check,
  Calendar,
  Clock,
  Loader2,
  AlertCircle,
  CalendarCheck2,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { AppointmentInsert } from "@/types/database";
import { getUtm } from "@/lib/utm";
import { useToast } from "./ToastProvider";

interface AppointmentModalProps {
  isOpen: boolean;
  initialPlan: string;
  onClose: () => void;
}

const PLAN_OPTIONS = [
  "Plan Noveka Básico ($1.500.000 COP)",
  "Plan Noveka Avanzado ($2.8M - $3.5M COP)",
  "Plan Noveka Premium ($5.000.000+ COP)",
  "Diagnóstico ROI / Asesoría a Medida",
];

const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextBusinessDayISO(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  if (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function AppointmentModal({
  isOpen,
  initialPlan,
  onClose,
}: AppointmentModalProps) {
  const { toast } = useToast();

  const [businessName, setBusinessName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [city, setCity] = useState("");
  const [planSelected, setPlanSelected] = useState(PLAN_OPTIONS[1]);
  const [preferredDate, setPreferredDate] = useState(getNextBusinessDayISO);
  const [preferredTime, setPreferredTime] = useState("10:00 AM");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    clientName: string;
    businessName: string;
    city: string;
    planSelected: string;
    preferredDate: string;
    preferredTime: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSubmittedRecord(null);

    if (initialPlan) {
      const matched = PLAN_OPTIONS.find(
        (opt) =>
          opt.toLowerCase().includes(initialPlan.toLowerCase()) ||
          initialPlan.toLowerCase().includes(opt.toLowerCase())
      );
      setPlanSelected(matched || PLAN_OPTIONS[1]);
    }
  }, [isOpen, initialPlan]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedBiz = businessName.trim();
    const trimmedName = clientName.trim();
    const trimmedEmail = clientEmail.trim();
    const trimmedPhone = clientPhone.trim();
    const trimmedCity = city.trim();

    if (trimmedBiz.length < 2 || trimmedName.length < 2) {
      setErrorMsg("Por favor ingresa tu nombre y el nombre de tu negocio.");
      return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMsg("Ingresa un correo electrónico válido para enviarte la invitación.");
      return;
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, "");
    if (phoneDigits.length < 7) {
      setErrorMsg("Ingresa un número de WhatsApp válido (mínimo 7 dígitos).");
      return;
    }

    if (!preferredDate || !preferredTime) {
      setErrorMsg("Selecciona la fecha y hora preferida para tu cita.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMsg(
        "El servicio de agendamiento no está configurado en este entorno."
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload: AppointmentInsert = {
        business_name: trimmedBiz,
        client_name: trimmedName,
        client_email: trimmedEmail,
        client_phone: trimmedPhone,
        city: trimmedCity || null,
        plan_selected: planSelected,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        duration_minutes: 30,
        notes: notes.trim() || null,
        internal_notes: null,
        source: "web_publica",
        utm: getUtm(),
        status: "pendiente",
      };

      // Insert only (anon has INSERT-only RLS policy, never SELECT)
      const { error } = await supabase.from("appointments").insert(payload);

      if (error) {
        throw error;
      }

      setSubmittedRecord({
        clientName: trimmedName,
        businessName: trimmedBiz,
        city: trimmedCity || "Colombia",
        planSelected,
        preferredDate,
        preferredTime,
      });

      toast(
        "Cita agendada en Noveka",
        `${trimmedDateLabel(preferredDate)} · ${preferredTime}`,
        "success"
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No pudimos registrar la cita en este momento.";
      const friendly = msg.includes("appointments")
        ? "La tabla de citas aún está siendo habilitada en Supabase. Intenta nuevamente en unos minutos."
        : msg;
      setErrorMsg(friendly);
      toast("Error al agendar cita", friendly, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="liquid-glass-elevated rounded-3xl max-w-lg w-full p-6 sm:p-7 relative border border-blue-500/30 shadow-2xl animate-modal-pop my-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!submittedRecord ? (
          <>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-[#60A5FA]">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Implementación Noveka
              </span>
            </div>

            <h3 className="text-2xl font-bold text-[#F8FAFC] mb-1">
              Agenda tu Demo Personalizada
            </h3>
            <p className="text-xs text-[#94A3B8] mb-5 leading-relaxed">
              Reserva tu espacio de diagnóstico. Tu cita queda registrada al
              instante en la agenda de Noveka para confirmarte por WhatsApp.
            </p>

            {errorMsg && (
              <div className="mb-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 p-3 flex items-start gap-2.5 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nombre de tu Negocio *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Ej. Clínica Dental Sonrisa"
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tu Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. Andrés Gómez"
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="tu@empresa.com"
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    WhatsApp de Contacto *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Ej. 315 000 0000"
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ej. Cali, Bogotá, Medellín..."
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Plan de Interés
                  </label>
                  <select
                    value={planSelected}
                    onChange={(e) => setPlanSelected(e.target.value)}
                    className="w-full liquid-input px-3 py-2.5 rounded-xl text-sm cursor-pointer"
                  >
                    {PLAN_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0B0F17]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>Fecha Preferida *</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={getTodayISO()}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>Hora (Colombia COT) *</span>
                  </label>
                  <select
                    required
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full liquid-input px-3.5 py-2.5 rounded-xl text-sm cursor-pointer"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} className="bg-[#0B0F17]">
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Notas o qué te gustaría automatizar (opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Queremos web nueva + agente IA para agendar citas por WhatsApp..."
                  className="w-full liquid-input px-3.5 py-2 rounded-xl text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-sapphire py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registrando Cita en Noveka...</span>
                  </>
                ) : (
                  <>
                    <span>Confirmar Cita y Solicitar Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(16,185,129,0.25)]">
              <Check className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h4 className="text-xl font-bold text-[#F8FAFC]">
                ¡Cita Agendada en Noveka!
              </h4>
              <p className="text-xs text-[#94A3B8] leading-relaxed max-w-sm mx-auto">
                Gracias{" "}
                <strong className="text-white">
                  {submittedRecord.clientName}
                </strong>
                . Registramos la sesión estratégica para{" "}
                <strong className="text-white">
                  {submittedRecord.businessName}
                </strong>{" "}
                ({submittedRecord.city}).
              </p>
            </div>

            <div className="rounded-2xl bg-[#05070B]/70 border border-white/10 p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Plan consultado:</span>
                <span className="font-semibold text-[#60A5FA] text-right">
                  {submittedRecord.planSelected}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Fecha y hora:</span>
                <span className="font-semibold text-white">
                  {trimmedDateLabel(submittedRecord.preferredDate)} ·{" "}
                  {submittedRecord.preferredTime}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
                <span className="text-[#94A3B8]">Estado de agenda:</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  Registrada en agenda Noveka
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#94A3B8]">
              Un especialista de Noveka confirmará tu sesión vía WhatsApp en
              breve.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer transition-all"
            >
              Volver a Noveka
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function trimmedDateLabel(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
