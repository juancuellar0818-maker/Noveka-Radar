"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { getStyle } from "@/plantillas/registry";
import { BUSINESSES, getBusiness } from "@/plantillas/negocios";
import { whatsappLink } from "@/lib/site";
import { usePersonalizacion } from "./usePersonalizacion";
import { PersonalizarButton, PersonalizarSheet, PlantillaTematizada } from "./Personalizar";

/** Vista pública de un ejemplo de web: la plantilla con datos ficticios y una barra para volver o pedir la tuya. */
export function PublicExample({ slug, negocio }: { slug: string; negocio?: string }) {
  const style = getStyle(slug);
  const p = usePersonalizacion(slug);
  const [open, setOpen] = useState(false);
  if (!style) return null;
  const business = getBusiness(negocio) ?? getBusiness(style.defaultBusiness) ?? BUSINESSES[0];
  const { Component } = style;
  const wa = whatsappLink(`Hola Noveka, vi el ejemplo de web "${style.name}" y quiero una para mi negocio.`);

  return (
    <div className="bg-white">
      <PlantillaTematizada Component={Component} data={business} p={p} />
      <div
        role="region"
        aria-label="Ejemplo de Noveka"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl flex items-center justify-between gap-2 rounded-2xl liquid-glass-elevated border border-white/15 px-2 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8)]"
      >
        <Link
          href="/#ejemplos-web"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#F8FAFC] hover:bg-white/10 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
        >
          <ArrowLeft className="h-4 w-4" /> Noveka
        </Link>
        <PersonalizarButton p={p} onClick={() => setOpen(true)} />
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sapphire inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4" /> <span className="sm:hidden">Quiero la mía</span><span className="hidden sm:inline">Quiero una web así</span>
        </a>
      </div>
      <PersonalizarSheet open={open} onClose={() => setOpen(false)} p={p} data={business} styleSlug={slug} businessSlug={negocio ? business.slug : undefined} />
    </div>
  );
}
