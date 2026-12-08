"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Maximize2, Monitor, Smartphone, Tablet } from "lucide-react";
import { STYLES, getStyle } from "@/plantillas/registry";
import { BUSINESSES } from "@/plantillas/negocios";
import { useAliadosSession } from "./useAliadosSession";
import { UseAsBaseModal } from "./UseAsBaseModal";

const DEVICES = [
  { id: "movil", label: "Móvil", width: 390, height: 780, Icon: Smartphone },
  { id: "tablet", label: "Tablet", width: 820, height: 900, Icon: Tablet },
  { id: "escritorio", label: "Escritorio", width: 1280, height: 800, Icon: Monitor },
] as const;

export function TemplateGallery() {
  const authed = useAliadosSession();
  const [styleSlug, setStyleSlug] = useState(STYLES[0].slug);
  const [businessSlug, setBusinessSlug] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<(typeof DEVICES)[number]["id"]>("movil");
  const [baseOpen, setBaseOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(0);

  const style = getStyle(styleSlug) ?? STYLES[0];
  const device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0];
  const business = businessSlug ?? style.defaultBusiness;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, [authed]);

  if (!authed) {
    return <div className="min-h-screen grid place-items-center text-sm text-[#94A3B8]" role="status">Verificando sesión…</div>;
  }

  const scale = boxW ? Math.min(1, (boxW - 2) / device.width) : 1;
  const src = `/aliados/plantillas/${style.slug}?negocio=${business}&embed=1`;

  return (
    <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-16">
      <header className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#60A5FA]">Herramienta para aliados</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">Plantillas web</h1>
        <p className="mt-2 text-sm text-[#94A3B8] max-w-2xl">
          Cinco estilos distintos para mostrar a un prospecto y usar de base en la web de cada cliente. Todo el texto es de ejemplo.
        </p>
      </header>

      <div role="tablist" aria-label="Estilos de plantilla" className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {STYLES.map((s) => {
          const active = s.slug === style.slug;
          return (
            <button
              key={s.slug}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => { setStyleSlug(s.slug); setBusinessSlug(null); }}
              className={`shrink-0 min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors duration-300 ease-apple focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                active ? "bg-blue-600/30 border-blue-400/50 text-white" : "bg-white/[0.04] border-white/10 text-[#94A3B8] hover:text-white"
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Vista previa" className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div role="radiogroup" aria-label="Tamaño de pantalla" className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
              {DEVICES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={deviceId === id}
                  onClick={() => setDeviceId(id)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                    deviceId === id ? "bg-blue-600/35 text-white" : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#94A3B8]">
              Negocio de ejemplo
              <select
                value={business}
                onChange={(e) => setBusinessSlug(e.target.value)}
                className="liquid-input min-h-[44px] rounded-xl px-3 text-sm text-[#F8FAFC] bg-[#0B0F17]"
              >
                {BUSINESSES.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
              </select>
            </label>
          </div>

          <div ref={boxRef} className="rounded-2xl border border-white/10 bg-[#0B0F17] overflow-hidden">
            <div style={{ height: device.height * scale }}>
              <iframe
                key={`${style.slug}-${business}`}
                title={`Vista previa ${style.name} en ${device.label}`}
                src={src}
                loading="lazy"
                style={{ width: device.width, height: device.height, transform: `scale(${scale})`, transformOrigin: "top left", border: 0, background: "#fff" }}
              />
            </div>
          </div>
        </section>

        <aside className="liquid-glass rounded-2xl border border-white/10 p-5 h-fit" aria-label="Ficha del estilo">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">{style.name}</h2>
          <p className="mt-2 text-sm text-[#94A3B8]">{style.summary}</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">Tono</dt><dd className="text-[#CBD5E1]">{style.mood}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">Tipografía</dt><dd className="text-[#CBD5E1]">{style.fonts}</dd></div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">Paleta</dt>
              <dd className="mt-1.5 flex gap-2">
                {style.palette.map((c) => (
                  <span key={c.hex} className="flex flex-col items-center gap-1 text-[10px] text-[#94A3B8]">
                    <span className="h-9 w-9 rounded-lg border border-white/20" style={{ background: c.hex }} />
                    {c.label}
                  </span>
                ))}
              </dd>
            </div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">Ideal para</dt><dd className="text-[#CBD5E1]">{style.bestFor.join(", ")}</dd></div>
          </dl>
          <div className="mt-5 grid gap-2">
            <Link
              href={`/aliados/plantillas/${style.slug}?negocio=${business}`}
              className="btn-sapphire inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl text-sm font-semibold"
            >
              <Maximize2 className="h-4 w-4" /> Ver en pantalla completa
            </Link>
            <button
              type="button"
              onClick={() => setBaseOpen(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl text-sm font-semibold bg-white/[0.06] border border-white/15 text-[#F8FAFC] hover:bg-white/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
            >
              <BookOpen className="h-4 w-4" /> Usar como base
            </button>
          </div>
        </aside>
      </div>

      <UseAsBaseModal style={style} open={baseOpen} onClose={() => setBaseOpen(false)} />
    </div>
  );
}
