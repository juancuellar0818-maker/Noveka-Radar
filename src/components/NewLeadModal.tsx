"use client";

import React, { useState } from "react";
import { X, Building2, Loader2, Sparkles } from "lucide-react";
import {
  COLOMBIAN_CITIES,
  LeadInsert,
  PACKAGE_VALUES,
  RecommendedPackage,
} from "@/types/database";
import {
  computeLeadScoring,
  normalizeColombianPhone,
} from "@/lib/formatters";

interface NewLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateLead: (lead: LeadInsert) => Promise<void>;
}

export function NewLeadModal({
  isOpen,
  onClose,
  onCreateLead,
}: NewLeadModalProps) {
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("Cali");
  const [address, setAddress] = useState("");
  const [branchCount, setBranchCount] = useState(1);
  const [phoneRaw, setPhoneRaw] = useState("");
  const [reviewsCount, setReviewsCount] = useState(45);
  const [rating, setRating] = useState(4.7);
  const [recommendedPackage, setRecommendedPackage] =
    useState<RecommendedPackage>("Avanzado");
  const [scoreVolume, setScoreVolume] = useState(35);
  const [scoreDigitalPain, setScoreDigitalPain] = useState(30);
  const [scoreNicheAffinity, setScoreNicheAffinity] = useState(14);
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [aiHook, setAiHook] = useState("");
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const previewScore = computeLeadScoring(
    scoreVolume,
    scoreDigitalPain,
    scoreNicheAffinity
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !category.trim()) return;

    setSaving(true);
    try {
      const { phone_clean, phone_type } = normalizeColombianPhone(phoneRaw);

      const payload: LeadInsert = {
        business_name: businessName.trim(),
        category: category.trim(),
        city,
        address: address.trim() || null,
        branch_count: Math.max(1, Number(branchCount) || 1),
        is_high_flow_niche: scoreNicheAffinity >= 12,
        has_website: false,
        phone_raw: phoneRaw.trim() || null,
        phone_clean,
        phone_type,
        reviews_count: Math.max(0, Number(reviewsCount) || 0),
        rating: Number(rating) || null,
        score_volume: scoreVolume,
        score_digital_pain: scoreDigitalPain,
        score_niche_affinity: scoreNicheAffinity,
        recommended_package: recommendedPackage,
        estimated_deal_value: PACKAGE_VALUES[recommendedPackage],
        google_maps_url: googleMapsUrl.trim() || null,
        instagram_url: instagramUrl.trim() || null,
        ai_hook:
          aiHook.trim() ||
          `Prospecto manual calificado en ${city} (${category.trim()}) sin sitio web oficial activo.`,
        stage: "Nuevo",
        source_api: "manual_crm",
      };

      await onCreateLead(payload);
      // Reset fields
      setBusinessName("");
      setCategory("");
      setAddress("");
      setBranchCount(1);
      setPhoneRaw("");
      setGoogleMapsUrl("");
      setInstagramUrl("");
      setAiHook("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto">
      <div className="liquid-glass-elevated w-full max-w-2xl rounded-3xl p-6 sm:p-7 animate-modal-pop my-8">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-400/35 text-[#60A5FA]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#F8FAFC] tracking-tight">
                Nuevo Lead Manual B2B
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Registra un prospecto directamente en el pipeline de Noveka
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Nombre del Negocio *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Ej. Clínica Dental Avanza"
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Categoría / Nicho *
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ej. Odontología Estética"
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Ciudad
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              >
                {COLOMBIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Teléfono (Celular o Fijo)
              </label>
              <input
                type="text"
                value={phoneRaw}
                onChange={(e) => setPhoneRaw(e.target.value)}
                placeholder="Ej. 315 800 1234 o (602) 555 1234"
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Número de Sedes
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={branchCount}
                onChange={(e) => setBranchCount(Number(e.target.value))}
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Paquete Sugerido Noveka
              </label>
              <select
                value={recommendedPackage}
                onChange={(e) =>
                  setRecommendedPackage(e.target.value as RecommendedPackage)
                }
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              >
                <option value="Básico">Básico ($1.500.000 COP)</option>
                <option value="Avanzado">Avanzado ($3.000.000 COP)</option>
                <option value="Premium">Premium ($5.000.000 COP)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Cantidad de Reseñas Google
              </label>
              <input
                type="number"
                min={0}
                value={reviewsCount}
                onChange={(e) => setReviewsCount(Number(e.target.value))}
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                Rating (1.0 - 5.0)
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Score Sliders */}
          <div className="rounded-2xl bg-[#05070B]/70 border border-white/[0.07] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" />
                Calificación Inteligente del Prospecto
              </span>
              <span className="text-xs font-semibold text-[#60A5FA]">
                Score Total: {previewScore.score_total}/100 ({previewScore.priority_tier})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="flex justify-between text-[#94A3B8] mb-1">
                  <span>Volumen</span>
                  <span className="text-white">{scoreVolume}/50</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={scoreVolume}
                  onChange={(e) => setScoreVolume(Number(e.target.value))}
                  className="w-full accent-[#3B82F6]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[#94A3B8] mb-1">
                  <span>Dolor Digital</span>
                  <span className="text-white">{scoreDigitalPain}/35</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={35}
                  value={scoreDigitalPain}
                  onChange={(e) => setScoreDigitalPain(Number(e.target.value))}
                  className="w-full accent-[#3B82F6]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[#94A3B8] mb-1">
                  <span>Afinidad Nicho</span>
                  <span className="text-white">{scoreNicheAffinity}/15</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={scoreNicheAffinity}
                  onChange={(e) => setScoreNicheAffinity(Number(e.target.value))}
                  className="w-full accent-[#3B82F6]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                URL Google Maps (opcional)
              </label>
              <input
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                URL Instagram (opcional)
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1">
              Gancho Comercial / Diagnóstico (AI Hook)
            </label>
            <textarea
              rows={2}
              value={aiHook}
              onChange={(e) => setAiHook(e.target.value)}
              placeholder="Ej. Negocio con alto volumen de reseñas pero redirige tráfico a WhatsApp manual sin embudo..."
              className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancelar
            </button>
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
                "Crear Prospecto"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
