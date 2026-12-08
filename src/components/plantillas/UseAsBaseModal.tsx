"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import type { TemplateStyle } from "@/plantillas/registry";

/** Botón + diálogo "Usar como base": pasos para clonar la plantilla con un cliente nuevo. */
export function UseAsBaseModal({
  style,
  open,
  onClose,
}: {
  style: TemplateStyle;
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const steps = [
    `Copia src/plantillas/negocios/${style.defaultBusiness}.ts a src/plantillas/negocios/<cliente>.ts.`,
    "Cambia slug, name, category, city, colores de marca (brand), textos, servicios, FAQ, WhatsApp, dirección y redes. Pon isDemo: false solo cuando todo sea real.",
    "Reemplaza los testimonios por reales con permiso del cliente, o quita la sección. Marca isExample: false solo si son reales.",
    "Si hay logo o fotos, guárdalos optimizados en public/plantillas/<cliente>/ y referencia la ruta en logo.src y hero.image.",
    `Registra el negocio en src/plantillas/negocios/index.ts (lista BUSINESSES). El estilo "${style.slug}" no se toca.`,
    `Revisa en /aliados/plantillas/${style.slug}?negocio=<cliente>, en móvil y escritorio. Verifica contraste de los colores de marca (mínimo 4.5:1).`,
    "Para entregar una web independiente: copia src/plantillas/ (types.ts, comun/, fonts.ts, el archivo del estilo en estilos/ y negocios/<cliente>.ts) a un proyecto Next.js nuevo y renderiza el componente en app/page.tsx.",
  ];
  const text = `Usar "${style.name}" como base para un cliente nuevo\n\n` + steps.map((s, i) => `${i + 1}. ${s}`).join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin permiso de portapapeles: el texto sigue visible para copiarlo a mano */
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="base-title">
      <button type="button" aria-label="Cerrar" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/70" />
      <div className="relative liquid-glass-elevated w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/15 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#60A5FA]">Usar como base</p>
            <h2 id="base-title" className="mt-1 text-xl font-semibold text-[#F8FAFC]">{style.name}: clonar para un cliente</h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar" className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#F8FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ol className="mt-5 space-y-3 text-sm text-[#CBD5E1] list-decimal pl-5">
          {steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="mt-4 text-xs text-[#94A3B8]">Guía completa en docs/PLANTILLAS.md. El contenido vive en negocios/*.ts y el diseño en estilos/*.tsx: nunca se mezclan.</p>
        <button type="button" onClick={copy} className="btn-sapphire mt-5 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-semibold w-full sm:w-auto">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Pasos copiados" : "Copiar pasos"}
        </button>
      </div>
    </div>
  );
}
