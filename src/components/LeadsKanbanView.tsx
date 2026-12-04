"use client";

import React, { useState } from "react";
import { MapPin, Star, GripVertical } from "lucide-react";
import { Lead, LeadStage, PIPELINE_STAGES } from "@/types/database";
import { formatCOP } from "@/lib/formatters";
import {
  ContactedByBadge,
  MultiBranchBadge,
  PhoneTypeBadge,
  ScoreBar,
} from "./LeadBadges";

interface LeadsKanbanViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onMoveLeadStage: (lead: Lead, targetStage: LeadStage) => void;
}

const STAGE_ACCENTS: Record<LeadStage, string> = {
  Nuevo: "border-t-blue-500",
  "Por Contactar": "border-t-sky-400",
  Contactado: "border-t-indigo-400",
  "En Conversación": "border-t-cyan-400",
  "Demo Agendada": "border-t-amber-400",
  "Propuesta Enviada": "border-t-purple-400",
  Ganado: "border-t-emerald-400",
  Descartado: "border-t-slate-500",
};

export function LeadsKanbanView({
  leads,
  onSelectLead,
  onMoveLeadStage,
}: LeadsKanbanViewProps) {
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null);

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    setDraggedLeadId(leadId);
    e.dataTransfer.setData("text/plain", leadId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, stage: LeadStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData("text/plain") || draggedLeadId;
    setDraggedLeadId(null);
    setDragOverStage(null);

    if (!leadId) return;
    const found = leads.find((l) => l.id === leadId);
    if (found && found.stage !== targetStage) {
      onMoveLeadStage(found, targetStage);
    }
  };

  return (
    <div className="overflow-x-auto pb-4 animate-fade-in">
      <div className="flex items-start gap-4 min-w-max">
        {PIPELINE_STAGES.map((stage) => {
          const columnLeads = leads.filter((l) => l.stage === stage);
          const columnValue = columnLeads.reduce(
            (sum, l) => sum + Number(l.estimated_deal_value || 0),
            0
          );
          const isDropActive = dragOverStage === stage;

          return (
            <div
              key={stage}
              onDragOver={(e) => handleDragOver(e, stage)}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDrop(e, stage)}
              className={`w-[305px] shrink-0 rounded-3xl liquid-glass border-t-2 ${
                STAGE_ACCENTS[stage]
              } flex flex-col max-h-[calc(100vh-280px)] min-h-[460px] transition-all duration-300 ease-apple ${
                isDropActive
                  ? "ring-2 ring-[#3B82F6]/60 bg-blue-950/30 scale-[1.01]"
                  : ""
              }`}
            >
              {/* Column Header */}
              <div className="p-4 border-b border-white/[0.07] flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
                    {stage}
                  </h3>
                  <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold text-[#60A5FA]">
                    {columnLeads.length}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#94A3B8]">
                  {formatCOP(columnValue)}
                </p>
              </div>

              {/* Cards Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1">
                {columnLeads.length === 0 ? (
                  <div className="h-28 rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-[11px] text-[#94A3B8]/70 px-4 text-center">
                    Arrastra un prospecto a «{stage}»
                  </div>
                ) : (
                  columnLeads.map((lead) => {
                    const isDragging = draggedLeadId === lead.id;
                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => onSelectLead(lead)}
                        className={`rounded-2xl bg-[#05070B]/75 hover:bg-[#0B0F17]/95 border border-white/[0.08] hover:border-blue-400/40 p-3.5 cursor-grab active:cursor-grabbing transition-all duration-300 ease-apple space-y-2.5 shadow-md ${
                          isDragging ? "opacity-40 scale-95" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-[#F8FAFC] leading-snug line-clamp-2">
                              {lead.business_name}
                            </p>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <MultiBranchBadge count={lead.branch_count} />
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8]">
                                <MapPin className="h-3 w-3 text-[#60A5FA]" />
                                {lead.city}
                              </span>
                            </div>
                          </div>
                          <GripVertical className="h-4 w-4 text-white/25 shrink-0 mt-0.5" />
                        </div>

                        <p className="text-[11px] text-[#94A3B8] truncate">
                          {lead.category}
                        </p>

                        {/* Reviews + Score */}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="inline-flex items-center gap-1 text-xs text-[#F8FAFC]">
                            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                            <span className="font-medium">
                              {lead.rating ? Number(lead.rating).toFixed(1) : "—"}
                            </span>
                            <span className="text-[11px] text-[#94A3B8]">
                              ({lead.reviews_count ?? 0})
                            </span>
                          </div>
                          <ScoreBar score={lead.score_total} />
                        </div>

                        {/* Package + COP & Phone Type */}
                        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-[#60A5FA] font-semibold block">
                              Plan {lead.recommended_package}
                            </span>
                            <span className="text-xs font-semibold text-[#F8FAFC]">
                              {formatCOP(lead.estimated_deal_value, false)}
                            </span>
                          </div>
                          <PhoneTypeBadge phoneType={lead.phone_type} />
                        </div>

                        {/* Contacted By Collaborator Badge */}
                        {lead.contacted_by_name && (
                          <div className="pt-1">
                            <ContactedByBadge name={lead.contacted_by_name} />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
