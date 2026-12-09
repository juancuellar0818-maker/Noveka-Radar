"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { STYLES } from "@/plantillas/registry";
import { getBusiness } from "@/plantillas/negocios";
import { whatsappLink } from "@/lib/site";

/** Sección pública "Ejemplos de web": muestra los estilos de plantilla con datos ficticios. */
export function WebExamplesSection() {
  const wa = whatsappLink("Hola Noveka, vi los ejemplos de web y quiero una para mi negocio.");
  return (
    <section
      id="ejemplos-web"
      className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
      aria-labelledby="ejemplos-web-titulo"
    >
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-bevel text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-4">
          <span>Ejemplos de web</span>
        </div>
        <h2 id="ejemplos-web-titulo" className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] mb-4">
          Tu web no tiene que parecerse a la de nadie
        </h2>
        <p className="text-[#94A3B8]">
          Seis estilos distintos para negocios locales. Entra a cada uno y míralo en tu celular o en el computador.
          Los negocios y los textos son ficticios, hechos para mostrar el diseño.
        </p>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {STYLES.map((s) => {
          const biz = getBusiness(s.defaultBusiness);
          return (
            <li key={s.slug} className="group">
              <Link
                href={`/ejemplos/${s.slug}`}
                className="web-example-card liquid-glass-bevel glass-sheen block h-full rounded-3xl p-4 sm:p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
              >
                <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0B0F17] aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/ejemplos/${s.slug}-desktop.webp`}
                    alt={`Ejemplo de web estilo ${s.name}${biz ? ` para ${biz.category.toLowerCase()}` : ""}`}
                    width={960}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-apple group-hover:scale-[1.03]"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/ejemplos/${s.slug}-movil.webp`}
                    alt=""
                    aria-hidden="true"
                    width={260}
                    height={563}
                    loading="lazy"
                    decoding="async"
                    className="absolute bottom-0 right-3 w-[22%] rounded-t-xl border border-white/20 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] translate-y-[8%] transition-transform duration-700 ease-apple group-hover:translate-y-0"
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#F8FAFC]">{s.name}</h3>
                    <p className="mt-1 text-sm text-[#94A3B8] leading-relaxed">{s.summary}</p>
                    <p className="mt-2 text-xs text-[#60A5FA]">Ideal para: {s.bestFor.slice(0, 3).join(", ")}</p>
                  </div>
                  <span className="shrink-0 mt-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-400/30 text-[#60A5FA]" aria-hidden="true">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                <span className="sr-only">Ver el ejemplo completo</span>
              </Link>
            </li>
          );
        })}
        <li className="flex md:col-span-2 lg:col-span-3">
          <div className="liquid-glass-bevel rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8 w-full text-center sm:text-left">
            <div>
              <h3 className="text-xl font-bold text-[#F8FAFC]">¿Cuál va con tu negocio?</h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Te mostramos el estilo con tus colores y tus servicios. Escríbenos y lo armamos contigo.
              </p>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sapphire glass-sheen md:shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Quiero una web así
            </a>
          </div>
        </li>
      </ul>
    </section>
  );
}
