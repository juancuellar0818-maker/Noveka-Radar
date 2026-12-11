"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { getStyle } from "@/plantillas/registry";
import { getDemo } from "@/plantillas/demos";
import { whatsappLink } from "@/lib/site";
import { usePersonalizacion } from "./usePersonalizacion";
import { PersonalizarButton, PersonalizarSheet, PlantillaTematizada } from "./Personalizar";

/** Demo personalizada: la plantilla con los datos reales del negocio y una barra discreta de Noveka. */
export function DemoView({ style, slug }: { style: string; slug: string }) {
  const tpl = getStyle(style);
  const demo = getDemo(slug);
  const p = usePersonalizacion(style);
  const [open, setOpen] = useState(false);
  if (!tpl || !demo) return null;
  const { Component } = tpl;
  const wa = whatsappLink(`Hola Noveka, vi la propuesta de web para ${demo.data.name} y quiero hablar.`);

  return (
    <div className="bg-white">
      <PlantillaTematizada Component={Component} data={demo.data} p={p} />
      <div
        role="region"
        aria-label="Propuesta de Noveka"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl flex items-center justify-between gap-2 rounded-2xl liquid-glass-elevated border border-white/15 px-3 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8)]"
      >
        <p className="text-[11px] leading-tight text-[#94A3B8]">
          <span className="block font-semibold text-[#F8FAFC]">Propuesta de Noveka</span>
          Así podría verse tu web
        </p>
        <PersonalizarButton p={p} onClick={() => setOpen(true)} />
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sapphire inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4" /> Hablar con Noveka
        </a>
      </div>
      <PersonalizarSheet open={open} onClose={() => setOpen(false)} p={p} data={demo.data} styleSlug={style} />
    </div>
  );
}
