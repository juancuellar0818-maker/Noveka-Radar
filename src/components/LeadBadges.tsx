"use client";

import React from "react";
import { Smartphone, Phone, PhoneOff, UserCheck, Building } from "lucide-react";
import { LeadStage, PhoneType, RecommendedPackage } from "@/types/database";
import { formatCOP } from "@/lib/formatters";

export function StageBadge({ stage }: { stage: LeadStage }) {
  const styles: Record<LeadStage, string> = {
    Nuevo: "bg-blue-500/15 text-[#60A5FA] border-blue-400/30",
    "Por Contactar": "bg-sky-500/15 text-sky-300 border-sky-400/30",
    Contactado: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
    "En Conversación": "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
    "Demo Agendada": "bg-amber-500/15 text-amber-300 border-amber-400/35",
    "Propuesta Enviada": "bg-purple-500/15 text-purple-300 border-purple-400/35",
    Ganado: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    Descartado: "bg-slate-500/15 text-slate-400 border-slate-500/30",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${
        styles[stage] || styles.Nuevo
      }`}
    >
      {stage}
    </span>
  );
}

export function PackageBadge({
  pkg,
  dealValue,
}: {
  pkg: RecommendedPackage;
  dealValue: number;
}) {
  const styles: Record<RecommendedPackage, string> = {
    Básico: "bg-slate-500/15 text-slate-200 border-white/15",
    Avanzado: "bg-blue-500/15 text-[#60A5FA] border-blue-400/30",
    Premium:
      "bg-gradient-to-r from-blue-600/30 to-indigo-600/30 text-blue-200 border-blue-300/40 shadow-[0_0_12px_rgba(59,130,246,0.25)]",
  };

  return (
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
          styles[pkg] || styles.Avanzado
        }`}
      >
        {pkg}
      </span>
      <span className="text-[11px] font-medium text-[#94A3B8]">
        {formatCOP(dealValue)}
      </span>
    </div>
  );
}

export function PhoneTypeBadge({
  phoneType,
  phoneDisplay,
}: {
  phoneType: PhoneType;
  phoneDisplay?: string | null;
}) {
  if (phoneType === "celular") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/12 border border-emerald-400/25 px-2 py-1 text-[11px] font-medium text-emerald-300">
        <Smartphone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        <span className="truncate max-w-[125px]">
          {phoneDisplay || "WhatsApp"}
        </span>
      </div>
    );
  }

  if (phoneType === "fijo") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/12 border border-amber-400/25 px-2 py-1 text-[11px] font-medium text-amber-200">
        <Phone className="h-3.5 w-3.5 text-amber-400 shrink-0" />
        <span className="truncate max-w-[125px]">
          {phoneDisplay || "Fijo"}
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/10 px-2 py-1 text-[11px] text-[#94A3B8]">
      <PhoneOff className="h-3.5 w-3.5 shrink-0" />
      <span>Sin teléfono</span>
    </div>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score || 0)));
  const isHigh = safeScore >= 75;
  const isMed = safeScore >= 45 && safeScore < 75;

  return (
    <div className="w-28 space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span
          className={`font-semibold ${
            isHigh
              ? "text-[#60A5FA]"
              : isMed
              ? "text-slate-200"
              : "text-[#94A3B8]"
          }`}
        >
          {safeScore}
          <span className="text-[10px] text-[#94A3B8] font-normal">/100</span>
        </span>
        <span className="text-[10px] text-[#94A3B8]">
          {isHigh ? "Alta" : isMed ? "Media" : "Arch."}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isHigh
              ? "bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#60A5FA] shadow-[0_0_10px_rgba(96,165,250,0.8)]"
              : isMed
              ? "bg-gradient-to-r from-blue-800 to-blue-400"
              : "bg-slate-600"
          }`}
          style={{ width: `${safeScore}%` }}
        />
      </div>
    </div>
  );
}

export function MultiBranchBadge({ count }: { count: number }) {
  if (!count || count <= 1) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/20 border border-blue-400/35 px-1.5 py-0.5 text-[10px] font-semibold text-[#60A5FA]">
      <Building className="h-2.5 w-2.5" />
      {count} sedes
    </span>
  );
}

export function ContactedByBadge({ name }: { name: string | null }) {
  if (!name) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-2 py-0.5 text-[10px] font-medium text-indigo-200">
      <UserCheck className="h-3 w-3 text-indigo-400 shrink-0" />
      <span className="truncate max-w-[140px]">Contactado por {name}</span>
    </span>
  );
}
