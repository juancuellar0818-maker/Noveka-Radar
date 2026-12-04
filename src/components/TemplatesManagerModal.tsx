"use client";

import React, { useRef, useState } from "react";
import {
  X,
  MessageSquareText,
  Plus,
  Pencil,
  Trash2,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import { MessageTemplate, RecommendedPackage } from "@/types/database";

interface TemplatesManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: MessageTemplate[];
  onSaveTemplate: (
    template: Omit<MessageTemplate, "id">,
    existingId?: string
  ) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
}

const TEMPLATE_VARIABLES = [
  { token: "{negocio}", label: "Nombre Negocio" },
  { token: "{ciudad}", label: "Ciudad" },
  { token: "{nicho}", label: "Categoría / Nicho" },
  { token: "{resenas}", label: "N° Reseñas" },
  { token: "{paquete_sugerido}", label: "Paquete Sugerido" },
  { token: "{asesor_noveka}", label: "Tu Nombre" },
];

export function TemplatesManagerModal({
  isOpen,
  onClose,
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}: TemplatesManagerModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Apertura en Frío");
  const [targetPackage, setTargetPackage] = useState<
    RecommendedPackage | "Todos"
  >("Avanzado");
  const [content, setContent] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Apertura en Frío");
    setTargetPackage("Avanzado");
    setContent("");
    setIsActive(true);
  };

  const startEdit = (tpl: MessageTemplate) => {
    setEditingId(tpl.id);
    setTitle(tpl.title);
    setCategory(tpl.category);
    setTargetPackage(tpl.target_package);
    setContent(tpl.content);
    setIsActive(tpl.is_active);
  };

  const insertVariableAtCursor = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${token}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const updated = content.slice(0, start) + token + content.slice(end);
    setContent(updated);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await onSaveTemplate(
        {
          title: title.trim(),
          category: category.trim() || "General",
          target_package: targetPackage,
          content: content.trim(),
          is_active: isActive,
        },
        editingId || undefined
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="liquid-glass-elevated w-full max-w-5xl rounded-3xl p-6 sm:p-7 animate-modal-pop my-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
                Gestor de Plantillas Comerciales de WhatsApp
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Scripts compartidos en Supabase (`message_templates`) con variables inteligentes para el equipo Noveka
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
          {/* Left List: Existing Templates */}
          <div className="lg:col-span-5 space-y-3 max-h-[500px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Scripts del Equipo ({templates.length})
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Nueva plantilla
                </button>
              )}
            </div>

            {templates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-[#94A3B8]">
                No hay plantillas creadas aún. Crea tu primer script a la derecha.
              </div>
            ) : (
              templates.map((tpl) => {
                const isSelected = editingId === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    className={`rounded-2xl p-4 border transition-all ${
                      isSelected
                        ? "bg-blue-600/15 border-blue-400/45"
                        : "bg-[#05070B]/65 border-white/[0.08] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-[#F8FAFC]">
                            {tpl.title}
                          </h4>
                          {!tpl.is_active && (
                            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-[#94A3B8]">
                              Inactiva
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#60A5FA] mt-0.5">
                          {tpl.category} · Plan {tpl.target_package}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(tpl)}
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
                          title="Editar plantilla"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTemplate(tpl.id)}
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Eliminar plantilla"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-[#94A3B8] line-clamp-3 leading-relaxed">
                      {tpl.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Form: Create / Edit Template */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl bg-[#05070B]/65 border border-white/[0.08] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#60A5FA]" />
                {editingId ? "Editar Script Comercial" : "Crear Nuevo Script"}
              </h4>
              <label className="inline-flex items-center gap-2 text-xs text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#3B82F6] rounded"
                />
                <span>Activa para asesores</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Primer Contacto Clínicas"
                  className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                  Categoría
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Apertura / Seguimiento"
                  className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                  Paquete Objetivo
                </label>
                <select
                  value={targetPackage}
                  onChange={(e) =>
                    setTargetPackage(
                      e.target.value as RecommendedPackage | "Todos"
                    )
                  }
                  className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
                >
                  <option value="Básico">Básico</option>
                  <option value="Avanzado">Avanzado</option>
                  <option value="Premium">Premium</option>
                  <option value="Todos">Todos</option>
                </select>
              </div>
            </div>

            {/* Quick Variable Insertion Pills */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#94A3B8]">
                Inserción rápida de variables dinámicas (clic para insertar):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_VARIABLES.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onClick={() => insertVariableAtCursor(v.token)}
                    className="rounded-lg bg-blue-500/15 hover:bg-blue-500/30 border border-blue-400/30 px-2.5 py-1 text-[11px] font-mono text-[#60A5FA] hover:text-white transition-all"
                  >
                    {v.token}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Contenido del Mensaje de WhatsApp *
              </label>
              <textarea
                ref={textareaRef}
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hola equipo de *{negocio}*, les saluda {asesor_noveka} de Noveka en {ciudad}..."
                className="w-full liquid-input rounded-2xl p-3.5 text-xs leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancelar edición
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="btn-sapphire rounded-xl px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-2 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    {editingId ? "Actualizar Plantilla" : "Guardar Plantilla"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
