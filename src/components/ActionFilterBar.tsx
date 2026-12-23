"use client";

import React, { useRef } from "react";
import {
  Search,
  Radar,
  Plus,
  Download,
  Upload,
  LayoutGrid,
  Table2,
  SlidersHorizontal,
  RotateCcw,
  MessageSquareText,
} from "lucide-react";
import {
  LeadFilters,
  PIPELINE_STAGES,
  RecommendedPackage,
  PhoneType,
  LeadStage,
  SortField,
} from "@/types/database";

interface ActionFilterBarProps {
  filters: LeadFilters;
  onUpdateFilters: (patch: Partial<LeadFilters>) => void;
  onResetFilters: () => void;
  availableCities: string[];
  viewMode: "table" | "kanban";
  onChangeViewMode: (mode: "table" | "kanban") => void;
  onOpenRadarModal: () => void;
  onOpenNewLeadModal: () => void;
  onOpenTemplatesModal: () => void;
  onExportCsv: () => void;
  onImportCsvFile: (file: File) => void;
  filteredCount: number;
}

export function ActionFilterBar({
  filters,
  onUpdateFilters,
  onResetFilters,
  availableCities,
  viewMode,
  onChangeViewMode,
  onOpenRadarModal,
  onOpenNewLeadModal,
  onOpenTemplatesModal,
  onExportCsv,
  onImportCsvFile,
  filteredCount,
}: ActionFilterBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const cityOptions = Array.from(
    new Set(["Cali", "Medellín", "Bogotá", "Barranquilla", ...availableCities])
  ).filter(Boolean);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.city !== "Todas" ||
    filters.priority !== "Todos" ||
    filters.packageType !== "Todos" ||
    filters.phoneType !== "Todos" ||
    filters.stage !== "Todos";

  return (
    <section className="liquid-glass rounded-3xl p-4 sm:p-5 space-y-4">
      {/* Top Row: Instant Search + View Switch + Executive Action Buttons */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Instant Search */}
        <div className="relative flex-1 max-w-xl">
          <Search className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onUpdateFilters({ search: e.target.value })}
            placeholder="Buscar negocio, categoría o teléfono (+57...)"
            className="w-full liquid-input rounded-2xl pl-10 pr-24 py-2.5 text-sm"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-[#94A3B8]">
            {filteredCount} {filteredCount === 1 ? "lead" : "leads"}
          </span>
        </div>

        {/* Right Actions Cluster */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Apple-style Dual View Switch (Tabla / Kanban) */}
          <div className="inline-flex items-center rounded-2xl bg-[#05070B]/85 border border-white/[0.08] p-1">
            <button
              type="button"
              onClick={() => onChangeViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-300 ease-apple ${
                viewMode === "table"
                  ? "bg-blue-600/90 text-white shadow-[0_2px_12px_rgba(37,99,235,0.5)]"
                  : "text-[#94A3B8] hover:text-white"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Tabla</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-300 ease-apple ${
                viewMode === "kanban"
                  ? "bg-blue-600/90 text-white shadow-[0_2px_12px_rgba(37,99,235,0.5)]"
                  : "text-[#94A3B8] hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
          </div>

          {/* Plantillas WhatsApp */}
          <button
            type="button"
            onClick={onOpenTemplatesModal}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-blue-400/35 px-3.5 py-2.5 text-xs font-medium text-[#F8FAFC] transition-all duration-300 ease-apple"
          >
            <MessageSquareText className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline">Plantillas WA</span>
          </button>

          {/* Import / Export CSV */}
          <div className="inline-flex items-center rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={onExportCsv}
              title="Exportar leads filtrados a CSV/Excel"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Download className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Exportar CSV</span>
            </button>
            <div className="h-4 w-[1px] bg-white/10" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importar CSV masivo a Supabase"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Upload className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Importar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportCsvFile(file);
                  e.target.value = "";
                }
              }}
            />
          </div>

          {/* Nuevo Lead Manual */}
          <button
            type="button"
            onClick={onOpenNewLeadModal}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-blue-400/40 px-3.5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition-all duration-300 ease-apple"
          >
            <Plus className="h-4 w-4 text-[#60A5FA]" />
            <span>Nuevo Lead</span>
          </button>

          {/* Ejecutar Radar n8n */}
          <button
            type="button"
            onClick={onOpenRadarModal}
            className="btn-sapphire inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-white"
          >
            <Radar className="h-4 w-4 animate-pulse" />
            <span>Ejecutar Radar n8n</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Smart Multi-Dimensional Filters & Sorting */}
      <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8] mr-1">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>Filtros:</span>
        </div>

        {/* Ciudad */}
        <select
          value={filters.city}
          onChange={(e) => onUpdateFilters({ city: e.target.value })}
          className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer"
          aria-label="Filtrar por ciudad"
        >
          <option value="Todas">Ciudad: Todas</option>
          {cityOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Nivel de Prioridad */}
        <select
          value={filters.priority}
          onChange={(e) =>
            onUpdateFilters({
              priority: e.target.value as LeadFilters["priority"],
            })
          }
          className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer"
          aria-label="Filtrar por prioridad"
        >
          <option value="Todos">Prioridad: Todas</option>
          <option value="Alta">Alta (≥ 75 pts)</option>
          <option value="Media">Media (45 - 74 pts)</option>
        </select>

        {/* Paquete Sugerido */}
        <select
          value={filters.packageType}
          onChange={(e) =>
            onUpdateFilters({
              packageType: e.target.value as "Todos" | RecommendedPackage,
            })
          }
          className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer"
          aria-label="Filtrar por paquete sugerido"
        >
          <option value="Todos">Paquete: Todos</option>
          <option value="Básico">Básico ($990.000)</option>
          <option value="Avanzado">Avanzado ($2.490.000)</option>
          <option value="Premium">Premium ($4.990.000)</option>
        </select>

        {/* Tipo de Teléfono */}
        <select
          value={filters.phoneType}
          onChange={(e) =>
            onUpdateFilters({
              phoneType: e.target.value as "Todos" | PhoneType,
            })
          }
          className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer"
          aria-label="Filtrar por tipo de teléfono"
        >
          <option value="Todos">Teléfono: Todos</option>
          <option value="celular">Solo Celular WhatsApp</option>
          <option value="fijo">Teléfono Fijo</option>
          <option value="sin_telefono">Sin Teléfono</option>
        </select>

        {/* Etapa del Embudo */}
        <select
          value={filters.stage}
          onChange={(e) =>
            onUpdateFilters({
              stage: e.target.value as "Todos" | LeadStage,
            })
          }
          className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer"
          aria-label="Filtrar por etapa"
        >
          <option value="Todos">Etapa: Todas</option>
          {PIPELINE_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>

        {/* Ordenamiento */}
        <div className="ml-auto flex items-center gap-2">
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onUpdateFilters({ sortBy: e.target.value as SortField })
            }
            className="liquid-input rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer border-blue-400/25"
            aria-label="Ordenar por"
          >
            <option value="score_total">Ordenar: Score Total (Mayor a menor)</option>
            <option value="reviews_count">Ordenar: Cantidad de Reseñas</option>
            <option value="created_at">Ordenar: Fecha de Captura</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#60A5FA] hover:text-white bg-blue-500/10 hover:bg-blue-500/20 border border-blue-400/25 transition-all"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
