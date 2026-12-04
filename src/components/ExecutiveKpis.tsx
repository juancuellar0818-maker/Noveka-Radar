"use client";

import React from "react";
import {
  Users,
  Flame,
  CalendarCheck2,
  TrendingUp,
  Archive,
} from "lucide-react";
import { Lead } from "@/types/database";
import { formatCOP } from "@/lib/formatters";

interface ExecutiveKpisProps {
  leads: Lead[];
  showArchived: boolean;
  onToggleArchived: () => void;
}

export function ExecutiveKpis({
  leads,
  showArchived,
  onToggleArchived,
}: ExecutiveKpisProps) {
  // Base qualified leads exclude 'Archivado' unless toggled
  const qualifiedLeads = leads.filter((l) =>
    showArchived ? true : l.priority_tier !== "Archivado"
  );

  // High priority available leads (score >= 75 and not discarded/won)
  const highPriorityAvailable = leads.filter(
    (l) =>
      (l.score_total ?? 0) >= 75 &&
      l.stage !== "Descartado" &&
      l.stage !== "Ganado"
  ).length;

  // Active scheduled demos
  const activeDemos = leads.filter((l) => l.stage === "Demo Agendada").length;

  // Total projected pipeline value (excluding Descartado and Archivado unless toggled)
  const pipelineValueCOP = qualifiedLeads
    .filter((l) => l.stage !== "Descartado")
    .reduce((acc, l) => acc + Number(l.estimated_deal_value || 0), 0);

  const archivedCount = leads.filter(
    (l) => l.priority_tier === "Archivado"
  ).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#3B82F6] shadow-[0_0_10px_#3B82F6]" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
            Resumen Ejecutivo en Tiempo Real
          </h2>
        </div>

        {/* Toggle para ver Archivados */}
        <button
          type="button"
          onClick={onToggleArchived}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ease-apple border ${
            showArchived
              ? "bg-blue-500/20 border-blue-400/40 text-[#F8FAFC] shadow-[0_0_18px_rgba(59,130,246,0.25)]"
              : "bg-[#0B0F17]/70 border-white/[0.08] text-[#94A3B8] hover:text-white hover:border-white/20"
          }`}
        >
          <Archive className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>
            {showArchived
              ? `Mostrando Archivados (${archivedCount})`
              : `Ver Archivados (${archivedCount})`}
          </span>
          <span
            className={`h-4 w-7 rounded-full p-0.5 transition-colors duration-300 flex items-center ${
              showArchived ? "bg-[#3B82F6] justify-end" : "bg-white/10 justify-start"
            }`}
          >
            <span className="h-3 w-3 rounded-full bg-white shadow-sm" />
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Total Leads Calificados */}
        <div className="liquid-glass liquid-glass-interactive rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl group-hover:bg-blue-500/20 transition-all" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A3B8]">
                Leads Calificados
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#F8FAFC]">
                {qualifiedLeads.length.toLocaleString("es-CO")}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-400/25 text-[#60A5FA]">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#94A3B8]">
            {showArchived
              ? "Incluyendo prospectos archivados (<45 pts)"
              : "Excluyendo archivados por defecto"}
          </p>
        </div>

        {/* KPI 2: Prioridad Alta Disponibles */}
        <div className="liquid-glass liquid-glass-interactive rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-500/10 blur-2xl group-hover:bg-sky-500/20 transition-all" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A3B8]">
                Prioridad Alta Disponibles
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-3xl font-semibold tracking-tight text-[#F8FAFC]">
                  {highPriorityAvailable.toLocaleString("es-CO")}
                </p>
                <span className="rounded-md bg-blue-500/20 border border-blue-400/30 px-1.5 py-0.5 text-[10px] font-semibold text-[#60A5FA]">
                  Score ≥ 75
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-400/30 text-[#60A5FA]">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#94A3B8]">
            Alto flujo comercial sin ecosistema web propio
          </p>
        </div>

        {/* KPI 3: Demos Agendadas Activas */}
        <div className="liquid-glass liquid-glass-interactive rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/20 transition-all" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A3B8]">
                Demos Agendadas Activas
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#F8FAFC]">
                {activeDemos.toLocaleString("es-CO")}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#94A3B8]">
            Reuniones listas para cierre por el equipo Noveka
          </p>
        </div>

        {/* KPI 4: Valor Proyectado en Pipeline (COP) */}
        <div className="liquid-glass liquid-glass-interactive rounded-2xl p-5 relative overflow-hidden group border-blue-500/20">
          <div className="absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-blue-600/20 blur-2xl group-hover:bg-blue-500/30 transition-all" />
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#94A3B8]">
                Valor Proyectado en Pipeline
              </p>
              <p className="mt-2 text-2xl sm:text-[26px] font-semibold tracking-tight text-[#60A5FA] truncate">
                {formatCOP(pipelineValueCOP)}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/30 to-blue-800/30 border border-blue-400/35 text-[#F8FAFC]">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#94A3B8]">
            Suma activa según paquete sugerido (Básico / Avanzado / Premium)
          </p>
        </div>
      </div>
    </section>
  );
}
