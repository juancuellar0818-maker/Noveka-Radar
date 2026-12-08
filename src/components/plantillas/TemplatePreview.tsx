"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getStyle } from "@/plantillas/registry";
import { BUSINESSES, getBusiness } from "@/plantillas/negocios";
import { useAliadosSession } from "./useAliadosSession";
import { UseAsBaseModal } from "./UseAsBaseModal";

function Inner({ slug }: { slug: string }) {
  const authed = useAliadosSession();
  const params = useSearchParams();
  const [baseOpen, setBaseOpen] = useState(false);
  const style = getStyle(slug);
  const embed = params.get("embed") === "1";

  if (!authed) {
    return <div className="min-h-screen grid place-items-center text-sm text-[#94A3B8]" role="status">Verificando sesión…</div>;
  }
  if (!style) {
    return (
      <div className="min-h-screen grid place-items-center px-6 text-center">
        <div>
          <p className="text-[#F8FAFC] font-semibold">No existe ese estilo de plantilla.</p>
          <Link href="/aliados/plantillas" className="mt-3 inline-flex min-h-[44px] items-center text-[#60A5FA] underline">Volver a la galería</Link>
        </div>
      </div>
    );
  }

  const business = getBusiness(params.get("negocio")) ?? getBusiness(style.defaultBusiness) ?? BUSINESSES[0];
  const { Component } = style;

  return (
    <div className="bg-white">
      {!embed && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-2xl liquid-glass-elevated border border-white/15 px-2 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8)]" role="toolbar" aria-label="Controles de la vista previa">
          <Link href="/aliados/plantillas" className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap text-[#F8FAFC] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]">
            <ArrowLeft className="h-4 w-4" /> Galería
          </Link>
          <span className="hidden sm:inline text-xs text-[#94A3B8] px-1">{style.name} · {business.name}</span>
          <button type="button" onClick={() => setBaseOpen(true)} className="btn-sapphire inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap">
            <BookOpen className="h-4 w-4" /> Usar como base
          </button>
        </div>
      )}
      <Component data={business} />
      <UseAsBaseModal style={style} open={baseOpen} onClose={() => setBaseOpen(false)} />
    </div>
  );
}

export function TemplatePreview({ slug }: { slug: string }) {
  return (
    <Suspense fallback={null}>
      <Inner slug={slug} />
    </Suspense>
  );
}
