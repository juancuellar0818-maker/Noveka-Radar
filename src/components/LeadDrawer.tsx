"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Copy,
  ExternalLink,
  MapPin,
  Globe,
  Instagram,
  Facebook,
  MessageCircle,
  PhoneCall,
  Search,
  Sparkles,
  Calendar,
  Tag,
  Send,
  UserCheck,
  Clock,
  Star,
  CheckCircle2,
  Building,
} from "lucide-react";
import {
  ActivityType,
  COMMON_OBJECTIONS,
  Lead,
  LeadActivity,
  LeadStage,
  MessageTemplate,
  PACKAGE_VALUES,
  PIPELINE_STAGES,
  RecommendedPackage,
} from "@/types/database";
import {
  buildWhatsAppUrl,
  formatCOP,
  formatDateTimeCO,
  formatRelativeTime,
  interpolateTemplate,
} from "@/lib/formatters";
import { useToast } from "./ToastProvider";
import { StageBadge } from "./LeadBadges";

const AI_DEFAULT_TEMPLATE_ID = "__ai_hook_default__";

/**
 * Returns the AI-tailored `lead.ai_hook` saved in Supabase or a clean
 * multi-paragraph default pitch (without emojis) when missing or too short.
 */
function buildDefaultAiWhatsAppMessage(lead: Lead): string {
  const hook = lead.ai_hook ? lead.ai_hook.replace(/\r\n/g, "\n").trim() : "";
  if (hook.length >= 40) {
    return hook;
  }

  const business = lead.business_name?.trim() || "su negocio";
  const category = lead.category?.trim() || "su sector";

  return [
    `Buenos días, equipo de ${business}. Mi nombre es Juan José, fundador de Noveka.`,
    "En Noveka ayudamos a empresas en Colombia a integrar tecnología mediante páginas web de alta conversión, asistentes automatizados para atención a clientes y sistemas CRM para centralizar toda su operación en un solo lugar.",
    `Estuvimos revisando el perfil de su negocio (${category}) y vimos una gran oportunidad para optimizar la atención de clientes, automatizar sus procesos comerciales y aumentar su captación sin perder consultas por demoras al responder.`,
    "¿Con quién podría coordinar una reunión breve de 10 minutos para mostrarles una demo funcional?",
  ].join("\n\n");
}

interface LeadDrawerProps {
  lead: Lead | null;
  activities: LeadActivity[];
  templates: MessageTemplate[];
  advisorName: string;
  advisorId: string;
  onClose: () => void;
  onUpdateLead: (
    leadId: string,
    patch: Partial<Lead>,
    activityLog?: { type: ActivityType; description: string }
  ) => Promise<void>;
  onAddActivity: (
    leadId: string,
    type: ActivityType,
    description: string
  ) => Promise<void>;
  onOpenTemplatesManager: () => void;
}

export function LeadDrawer({
  lead,
  activities,
  templates,
  advisorName,
  advisorId,
  onClose,
  onUpdateLead,
  onAddActivity,
  onOpenTemplatesManager,
}: LeadDrawerProps) {
  const { toast } = useToast();

  const activeTemplates = useMemo(
    () => templates.filter((t) => t.is_active),
    [templates]
  );

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    AI_DEFAULT_TEMPLATE_ID
  );
  const [messageDraft, setMessageDraft] = useState<string>("");
  const [noteInput, setNoteInput] = useState<string>("");
  const [noteType, setNoteType] = useState<ActivityType>("nota");
  const [customObjection, setCustomObjection] = useState<string>("");
  const [submittingNote, setSubmittingNote] = useState(false);

  // Sync default AI WhatsApp draft (`lead.ai_hook` or fallback) whenever lead changes
  useEffect(() => {
    if (!lead) return;
    setSelectedTemplateId(AI_DEFAULT_TEMPLATE_ID);
    setMessageDraft(buildDefaultAiWhatsAppMessage(lead));
  }, [lead?.id, lead?.ai_hook]);

  if (!lead) return null;

  const leadActivities = activities
    .filter((a) => a.lead_id === lead.id)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  const handleTemplateSelect = (tplId: string) => {
    setSelectedTemplateId(tplId);
    if (tplId === AI_DEFAULT_TEMPLATE_ID) {
      setMessageDraft(buildDefaultAiWhatsAppMessage(lead));
      return;
    }
    const tpl = activeTemplates.find((t) => t.id === tplId);
    if (tpl) {
      setMessageDraft(interpolateTemplate(tpl.content, lead, advisorName));
    }
  };

  const registerWhatsAppInteraction = async (actionLabel: string) => {
    const nowIso = new Date().toISOString();
    const nextStage: LeadStage =
      lead.stage === "Nuevo" || lead.stage === "Por Contactar"
        ? "Contactado"
        : lead.stage;

    await onUpdateLead(
      lead.id,
      {
        contacted_by_name: advisorName,
        assigned_to: advisorId || lead.assigned_to,
        last_contacted_at: nowIso,
        stage: nextStage,
      },
      {
        type: "whatsapp_enviado",
        description: `${actionLabel} por ${advisorName}${
          nextStage !== lead.stage ? ` · Etapa movida a «${nextStage}»` : ""
        }`,
      }
    );
  };

  const handleCopyPhone = async () => {
    const numberToCopy = lead.phone_clean || lead.phone_raw;
    if (!numberToCopy) {
      toast("Sin teléfono registrado", "Este negocio no reporta número.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(numberToCopy);
      toast(
        "Teléfono copiado al portapapeles",
        `${numberToCopy} listo para pegar`,
        "success"
      );
    } catch {
      toast("No se pudo copiar", numberToCopy, "info");
    }
  };

  const handleCopyMessage = async () => {
    const normalizedMsg = messageDraft.replace(/\r\n/g, "\n");
    if (!normalizedMsg.trim()) {
      toast("Mensaje vacío", "Escribe un mensaje antes de copiar.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(normalizedMsg);
      await registerWhatsAppInteraction("Mensaje de WhatsApp copiado");
      toast(
        "Mensaje copiado y registrado",
        `Guardado en bitácora a nombre de ${advisorName}.`,
        "success"
      );
    } catch {
      toast("No se pudo copiar el mensaje", "Intenta seleccionarlo manualmente.", "error");
    }
  };

  const handleOpenWhatsApp = async () => {
    const targetPhone = lead.phone_clean || lead.phone_raw;
    if (!targetPhone) {
      toast("Sin celular válido", "Verifica el número antes de enviar.", "error");
      return;
    }

    const normalizedMsg = messageDraft.replace(/\r\n/g, "\n");
    const waUrl = buildWhatsAppUrl(targetPhone, normalizedMsg);
    window.open(waUrl, "_blank", "noopener,noreferrer");

    await registerWhatsAppInteraction("WhatsApp enviado");

    toast(
      "WhatsApp Web abierto y Lead reclamado",
      `Marcado como contactado por ${advisorName} en tiempo real.`,
      "success"
    );
  };

  const handleLandlineCall = async () => {
    const phone = lead.phone_clean || lead.phone_raw;
    if (!phone) return;
    window.open(`tel:${phone}`, "_self");

    await onUpdateLead(
      lead.id,
      {
        contacted_by_name: advisorName,
        assigned_to: advisorId || lead.assigned_to,
        last_contacted_at: new Date().toISOString(),
      },
      {
        type: "llamada",
        description: `Llamada a línea fija (${phone}) iniciada por ${advisorName}.`,
      }
    );
  };

  const handleStageChange = async (newStage: LeadStage) => {
    if (newStage === lead.stage) return;
    const actType: ActivityType =
      newStage === "Demo Agendada" ? "demo_agendada" : "cambio_etapa";
    await onUpdateLead(
      lead.id,
      { stage: newStage },
      {
        type: actType,
        description: `Etapa actualizada de «${lead.stage}» a «${newStage}» por ${advisorName}.`,
      }
    );
  };

  const handlePackageChange = async (newPkg: RecommendedPackage) => {
    if (newPkg === lead.recommended_package) return;
    await onUpdateLead(
      lead.id,
      {
        recommended_package: newPkg,
        estimated_deal_value: PACKAGE_VALUES[newPkg],
      },
      {
        type: "nota",
        description: `Paquete ajustado a ${newPkg} (${formatCOP(
          PACKAGE_VALUES[newPkg]
        )}) por ${advisorName}.`,
      }
    );
  };

  const handleFollowupChange = async (dateVal: string) => {
    const iso = dateVal ? new Date(dateVal).toISOString() : null;
    await onUpdateLead(lead.id, { next_followup_at: iso });
    toast("Seguimiento actualizado", dateVal ? formatDateTimeCO(iso) : "Sin fecha", "info");
  };

  const toggleObjection = async (obj: string) => {
    const current = Array.isArray(lead.objections) ? lead.objections : [];
    const exists = current.includes(obj);
    const updated = exists
      ? current.filter((item) => item !== obj)
      : [...current, obj];

    await onUpdateLead(lead.id, { objections: updated });
  };

  const handleAddCustomObjection = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customObjection.trim();
    if (!trimmed) return;
    const current = Array.isArray(lead.objections) ? lead.objections : [];
    if (!current.includes(trimmed)) {
      await onUpdateLead(lead.id, { objections: [...current, trimmed] });
    }
    setCustomObjection("");
  };

  const handleAddQuickNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setSubmittingNote(true);
    try {
      await onAddActivity(lead.id, noteType, noteInput.trim());
      setNoteInput("");
      toast("Actividad registrada", "Visible en vivo para todo el equipo.", "success");
    } finally {
      setSubmittingNote(false);
    }
  };

  const followupInputVal = lead.next_followup_at
    ? new Date(lead.next_followup_at).toISOString().slice(0, 16)
    : "";

  const searchQueryInstagram = encodeURIComponent(
    `${lead.business_name} ${lead.city} instagram whatsapp`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      {/* Clickable backdrop */}
      <div className="flex-1" onClick={onClose} />

      {/* Sliding Liquid Glass Drawer */}
      <aside className="liquid-glass-elevated w-full max-w-2xl h-full overflow-y-auto animate-drawer-slide border-l border-white/10 flex flex-col">
        {/* Sticky Top Header */}
        <div className="sticky top-0 z-20 bg-[#0B0F17]/90 backdrop-blur-xl border-b border-white/[0.08] px-6 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <StageBadge stage={lead.stage} />
              {lead.branch_count > 1 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 border border-blue-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#60A5FA]">
                  <Building className="h-3 w-3" />
                  {lead.branch_count} Sedes
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-medium">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {lead.rating ? Number(lead.rating).toFixed(1) : "—"} (
                {lead.reviews_count ?? 0} reseñas)
              </span>
            </div>
            <h2 className="text-xl font-semibold text-[#F8FAFC] tracking-tight leading-snug">
              {lead.business_name}
            </h2>
            <p className="text-xs text-[#94A3B8] flex items-center gap-1.5 flex-wrap">
              <MapPin className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>
                {lead.city}
                {lead.department ? `, ${lead.department}` : ""}
              </span>
              <span>·</span>
              <span className="text-slate-300">{lead.category}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Cerrar panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 space-y-6 flex-1">
          {/* Team Collaboration Banner */}
          <div className="rounded-2xl bg-[#05070B]/70 border border-white/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <UserCheck className="h-4 w-4 text-[#60A5FA]" />
              {lead.contacted_by_name ? (
                <span className="text-[#F8FAFC]">
                  Atendido por{" "}
                  <strong className="text-[#60A5FA]">
                    {lead.contacted_by_name}
                  </strong>{" "}
                  <span className="text-[#94A3B8]">
                    ({formatRelativeTime(lead.last_contacted_at)})
                  </span>
                </span>
              ) : (
                <span className="text-emerald-300 font-medium">
                  Prospecto libre — ningún asesor lo ha contactado aún
                </span>
              )}
            </div>
            {lead.address && (
              <span className="text-[11px] text-[#94A3B8] truncate max-w-xs">
                {lead.address}
              </span>
            )}
          </div>

          {/* 1. Score Visual Breakdown (/50, /35, /15) + AI Hook */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-950/35 via-[#0B0F17]/80 to-[#05070B]/90 border border-blue-400/25 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#60A5FA]" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
                  Diagnóstico & Score Noveka IA
                </h3>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-[#60A5FA]">
                  {lead.score_total}
                </span>
                <span className="text-xs text-[#94A3B8]">
                  / 100 pts ({lead.priority_tier})
                </span>
              </div>
            </div>

            {/* 3 Score Pillars */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#05070B]/70 border border-white/[0.07] p-3">
                <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-1.5">
                  <span>Volumen</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {lead.score_volume}/50
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#3B82F6]"
                    style={{
                      width: `${Math.min(100, ((lead.score_volume || 0) / 50) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#05070B]/70 border border-white/[0.07] p-3">
                <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-1.5">
                  <span>Dolor Digital</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {lead.score_digital_pain}/35
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#60A5FA]"
                    style={{
                      width: `${Math.min(
                        100,
                        ((lead.score_digital_pain || 0) / 35) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#05070B]/70 border border-white/[0.07] p-3">
                <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-1.5">
                  <span>Afinidad Nicho</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {lead.score_niche_affinity}/15
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-400"
                    style={{
                      width: `${Math.min(
                        100,
                        ((lead.score_niche_affinity || 0) / 15) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* AI Hook */}
            <div className="rounded-2xl bg-[#05070B]/80 border border-blue-400/20 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-1">
                Ángulo de Ataque Sugerido (AI Hook)
              </p>
              <p className="text-xs text-[#F8FAFC]/90 leading-relaxed whitespace-pre-line">
                {lead.ai_hook ||
                  "Negocio con tracción validada en Google Maps y sin sitio web propio. Oportunidad directa para implementar ecosistema de captación Noveka."}
              </p>
            </div>
          </div>

          {/* 2. Enlaces Directos Externos */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Presencia Digital & Mapas
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              {lead.google_maps_url ? (
                <a
                  href={lead.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-all"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Google Maps</span>
                  <ExternalLink className="h-3 w-3 text-[#94A3B8]" />
                </a>
              ) : (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${lead.business_name} ${lead.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-blue-600/20 border border-white/10 px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-all"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Buscar en Maps</span>
                  <ExternalLink className="h-3 w-3 text-[#94A3B8]" />
                </a>
              )}

              {lead.raw_website_url && (
                <a
                  href={lead.raw_website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-all"
                >
                  <Globe className="h-3.5 w-3.5 text-sky-400" />
                  <span>Enlace Actual</span>
                  <ExternalLink className="h-3 w-3 text-[#94A3B8]" />
                </a>
              )}

              {lead.instagram_url && (
                <a
                  href={lead.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 border border-pink-400/25 px-3 py-2 text-xs font-medium text-pink-200 transition-all"
                >
                  <Instagram className="h-3.5 w-3.5 text-pink-400" />
                  <span>Instagram</span>
                  <ExternalLink className="h-3 w-3 opacity-75" />
                </a>
              )}

              {lead.facebook_url && (
                <a
                  href={lead.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-400/25 px-3 py-2 text-xs font-medium text-blue-200 transition-all"
                >
                  <Facebook className="h-3.5 w-3.5 text-blue-400" />
                  <span>Facebook</span>
                  <ExternalLink className="h-3 w-3 opacity-75" />
                </a>
              )}
            </div>
          </div>

          {/* 3. Gestión Inteligente de Teléfono y Acción Comercial */}
          <div className="rounded-3xl liquid-glass p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Centro de Contacto Inteligente
                </h4>
                <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                  {lead.phone_clean || lead.phone_raw || "Sin teléfono registrado"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyPhone}
                disabled={!lead.phone_clean && !lead.phone_raw}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-all disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Copiar Teléfono</span>
              </button>
            </div>

            {lead.phone_type === "celular" && (
              <div className="space-y-3 pt-2 border-t border-white/[0.07]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#94A3B8]">
                    Plantilla Dinámica de WhatsApp
                  </label>
                  <button
                    type="button"
                    onClick={onOpenTemplatesManager}
                    className="text-[11px] font-medium text-[#60A5FA] hover:underline"
                  >
                    Gestionar plantillas
                  </button>
                </div>

                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  className="w-full liquid-input rounded-xl px-3 py-2 text-xs font-medium"
                >
                  <option value={AI_DEFAULT_TEMPLATE_ID}>
                    Mensaje Personalizado IA (Predeterminado)
                  </option>
                  {activeTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.title} ({tpl.target_package})
                    </option>
                  ))}
                </select>

                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">
                    Mensaje personalizado listo para enviar (editable):
                  </label>
                  <textarea
                    rows={8}
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    className="w-full liquid-input rounded-2xl p-3 text-xs leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenWhatsApp}
                    className="sm:col-span-2 rounded-2xl py-3 px-4 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold text-sm shadow-[0_8px_24px_-4px_rgba(16,185,129,0.5)] border border-emerald-300/30 flex items-center justify-center gap-2 transition-all duration-300 ease-apple cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Abrir WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="rounded-2xl py-3 px-4 bg-white/[0.06] hover:bg-blue-500/15 border border-white/15 hover:border-blue-400/45 text-[#F8FAFC] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all duration-300 ease-apple cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
                    <span>Copiar Mensaje</span>
                  </button>
                </div>
              </div>
            )}

            {lead.phone_type === "fijo" && (
              <div className="space-y-3 pt-2 border-t border-white/[0.07]">
                <div className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-1.5 text-xs font-medium text-amber-200">
                  <PhoneCall className="h-3.5 w-3.5 text-amber-400" />
                  <span>Teléfono Fijo Detectado — Sin WhatsApp Directo</span>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Puedes llamar directamente a recepción o localizar el WhatsApp corporativo en su perfil de Instagram/Google.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleLandlineCall}
                    className="btn-sapphire rounded-xl py-2.5 px-4 text-xs font-semibold text-white inline-flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>Llamar Línea Fija</span>
                  </button>
                  <a
                    href={`https://www.google.com/search?q=${searchQueryInstagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl py-2.5 px-4 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-[#F8FAFC] inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <Search className="h-4 w-4 text-[#60A5FA]" />
                    <span>Buscar IG / WhatsApp</span>
                  </a>
                </div>
              </div>
            )}

            {lead.phone_type === "sin_telefono" && (
              <div className="pt-2 border-t border-white/[0.07] space-y-2.5">
                <p className="text-xs text-[#94A3B8]">
                  Google Maps no reportó teléfono para este negocio. Encuéntralo en redes sociales:
                </p>
                <a
                  href={`https://www.google.com/search?q=${searchQueryInstagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-xl py-2.5 px-4 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-[#F8FAFC] inline-flex items-center justify-center gap-2 transition-all"
                >
                  <Search className="h-4 w-4 text-[#60A5FA]" />
                  <span>Investigar Negocio en Google / Instagram</span>
                </a>
              </div>
            )}
          </div>

          {/* 4. Controles de Pipeline: Etapa, Paquete Sugerido y Próximo Seguimiento */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Etapa del Embudo
              </label>
              <select
                value={lead.stage}
                onChange={(e) => handleStageChange(e.target.value as LeadStage)}
                className="w-full liquid-input rounded-xl px-3 py-2 text-xs font-medium"
              >
                {PIPELINE_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Paquete Sugerido
              </label>
              <select
                value={lead.recommended_package}
                onChange={(e) =>
                  handlePackageChange(e.target.value as RecommendedPackage)
                }
                className="w-full liquid-input rounded-xl px-3 py-2 text-xs font-medium"
              >
                <option value="Básico">Básico ($1.500.000)</option>
                <option value="Avanzado">Avanzado ($3.000.000)</option>
                <option value="Premium">Premium ($5.000.000)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
                Próximo Seguimiento
              </label>
              <input
                type="datetime-local"
                value={followupInputVal}
                onChange={(e) => handleFollowupChange(e.target.value)}
                className="w-full liquid-input rounded-xl px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          {/* 5. Etiquetas de Objeciones */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Tag className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Objeciones Identificadas</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMON_OBJECTIONS.map((obj) => {
                const active = (lead.objections || []).includes(obj);
                return (
                  <button
                    key={obj}
                    type="button"
                    onClick={() => toggleObjection(obj)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-all ${
                      active
                        ? "bg-blue-600/25 border-blue-400/50 text-[#F8FAFC] shadow-[0_0_12px_rgba(59,130,246,0.25)]"
                        : "bg-white/[0.03] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/20"
                    }`}
                  >
                    {active && "✓ "}
                    {obj}
                  </button>
                );
              })}

              {/* Custom extra objections saved on lead */}
              {(lead.objections || [])
                .filter((o) => !COMMON_OBJECTIONS.includes(o))
                .map((customObj) => (
                  <button
                    key={customObj}
                    type="button"
                    onClick={() => toggleObjection(customObj)}
                    className="rounded-full px-3 py-1 text-xs font-medium border bg-blue-600/25 border-blue-400/50 text-[#F8FAFC]"
                  >
                    ✓ {customObj} ×
                  </button>
                ))}
            </div>

            <form onSubmit={handleAddCustomObjection} className="flex gap-2">
              <input
                type="text"
                value={customObjection}
                onChange={(e) => setCustomObjection(e.target.value)}
                placeholder="Agregar otra objeción específica..."
                className="flex-1 liquid-input rounded-xl px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-all"
              >
                Añadir
              </button>
            </form>
          </div>

          {/* 6. Timeline de Actividades (lead_activities) + Nota Rápida */}
          <div className="space-y-4 pt-3 border-t border-white/[0.08]">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Historial & Bitácora en Vivo ({leadActivities.length})</span>
            </h4>

            {/* Quick Note Form */}
            <form
              onSubmit={handleAddQuickNote}
              className="rounded-2xl bg-[#05070B]/70 border border-white/[0.08] p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as ActivityType)}
                  className="liquid-input rounded-lg px-2.5 py-1 text-xs"
                >
                  <option value="nota">Nota Comercial</option>
                  <option value="llamada">Registro de Llamada</option>
                  <option value="whatsapp_enviado">Seguimiento WhatsApp</option>
                  <option value="demo_agendada">Nota de Demo</option>
                </select>
                <span className="text-[11px] text-[#94A3B8]">
                  Como <strong className="text-slate-200">{advisorName}</strong>
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Escribe un acuerdo, resumen de llamada o siguiente paso..."
                  className="flex-1 liquid-input rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingNote || !noteInput.trim()}
                  className="btn-sapphire rounded-xl px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Guardar</span>
                </button>
              </div>
            </form>

            {/* Activity Feed */}
            <div className="space-y-3">
              {leadActivities.length === 0 ? (
                <p className="text-xs text-[#94A3B8] text-center py-4">
                  Aún no hay actividades registradas para este prospecto.
                </p>
              ) : (
                leadActivities.map((act) => (
                  <div
                    key={act.id}
                    className="relative pl-5 before:content-[''] before:absolute before:left-1.5 before:top-2 before:bottom-0 before:w-[1px] before:bg-white/10 last:before:hidden"
                  >
                    <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500/30 border border-[#60A5FA]" />
                    <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8] mb-1">
                        <span className="font-semibold text-[#60A5FA] flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {act.user_name} ·{" "}
                          <span className="uppercase tracking-wide text-[10px] text-slate-300">
                            {act.activity_type.replace("_", " ")}
                          </span>
                        </span>
                        <span>{formatRelativeTime(act.created_at)}</span>
                      </div>
                      <p className="text-xs text-[#F8FAFC] leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
