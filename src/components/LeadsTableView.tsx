"use client";

import React from "react";
import { MapPin, Star, ChevronRight, Sparkles } from "lucide-react";
import { Lead, LeadStage, PIPELINE_STAGES } from "@/types/database";
import {
  ContactedByBadge,
  MultiBranchBadge,
  PackageBadge,
  PhoneTypeBadge,
  ScoreBar,
} from "./LeadBadges";

interface LeadsTableViewProps {
  leads: Lead[];
  selectedLeadId: string | null;
  onSelectLead: (lead: Lead) => void;
  onQuickStageChange: (lead: Lead, newStage: LeadStage) => void;
}

export function LeadsTableView({
  leads,
  selectedLeadId,
  onSelectLead,
  onQuickStageChange,
}: LeadsTableViewProps) {
  if (leads.length === 0) {
    return (
      <div className="liquid-glass rounded-3xl p-12 text-center space-y-3 animate-fade-in">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/30 text-[#60A5FA]">
          <Sparkles className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-[#F8FAFC]">
          No se encontraron prospectos con estos filtros
        </h3>
        <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
          Prueba ajustando los criterios de búsqueda o ejecuta el Radar B2B n8n para capturar nuevos negocios calificados sin sitio web.
        </p>
      </div>
    );
  }

  return (
    <div className="liquid-glass rounded-3xl overflow-hidden animate-fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#05070B]/55 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <th className="py-3.5 pl-5 pr-3">Negocio & Colaboración</th>
              <th className="py-3.5 px-3">Ciudad & Categoría</th>
              <th className="py-3.5 px-3">Reputación</th>
              <th className="py-3.5 px-3">Score B2B</th>
              <th className="py-3.5 px-3">Paquete Sugerido</th>
              <th className="py-3.5 px-3">Teléfono</th>
              <th className="py-3.5 px-3">Etapa Embudo</th>
              <th className="py-3.5 pl-2 pr-5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-sm">
            {leads.map((lead) => {
              const isSelected = lead.id === selectedLeadId;
              return (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className={`group cursor-pointer transition-colors duration-200 ${
                    isSelected
                      ? "bg-blue-600/15"
                      : "hover:bg-white/[0.035]"
                  }`}
                >
                  {/* Negocio + Multi-sede + Contactado por */}
                  <td className="py-3.5 pl-5 pr-3 max-w-[290px]">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#F8FAFC] group-hover:text-[#60A5FA] transition-colors truncate">
                          {lead.business_name}
                        </span>
                        <MultiBranchBadge count={lead.branch_count} />
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {lead.contacted_by_name ? (
                          <ContactedByBadge name={lead.contacted_by_name} />
                        ) : (
                          <span className="text-[11px] text-emerald-400/90 font-medium">
                            ● Disponible para contactar
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Ciudad & Categoría */}
                  <td className="py-3.5 px-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F8FAFC]">
                        <MapPin className="h-3 w-3 text-[#60A5FA] shrink-0" />
                        {lead.city}
                      </span>
                      <span className="text-xs text-[#94A3B8] truncate max-w-[190px]">
                        {lead.category}
                      </span>
                    </div>
                  </td>

                  {/* Reseñas & Rating */}
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F8FAFC]">
                        <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                        {lead.rating ? Number(lead.rating).toFixed(1) : "N/A"}
                      </span>
                      <span className="text-[11px] text-[#94A3B8]">
                        {(lead.reviews_count ?? 0).toLocaleString("es-CO")} reseñas
                      </span>
                    </div>
                  </td>

                  {/* Score Total */}
                  <td className="py-3.5 px-3">
                    <ScoreBar score={lead.score_total} />
                  </td>

                  {/* Paquete Recomendado + COP */}
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <PackageBadge
                      pkg={lead.recommended_package}
                      dealValue={lead.estimated_deal_value}
                    />
                  </td>

                  {/* Tipo de Teléfono */}
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <PhoneTypeBadge
                      phoneType={lead.phone_type}
                      phoneDisplay={lead.phone_clean || lead.phone_raw}
                    />
                  </td>

                  {/* Selector Rápido de Etapa */}
                  <td
                    className="py-3.5 px-3 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      value={lead.stage}
                      onChange={(e) =>
                        onQuickStageChange(lead, e.target.value as LeadStage)
                      }
                      aria-label={`Cambiar etapa de ${lead.business_name}`}
                      className="liquid-input rounded-xl px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      {PIPELINE_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Abrir Drawer */}
                  <td className="py-3.5 pl-2 pr-5 text-right">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.04] group-hover:bg-blue-600/25 border border-white/10 group-hover:border-blue-400/40 text-[#94A3B8] group-hover:text-white transition-all">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
