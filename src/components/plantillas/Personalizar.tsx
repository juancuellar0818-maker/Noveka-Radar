"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Check, ImagePlus, Palette as PaletteIcon, Trash2, X } from "lucide-react";
import type { ComponentType } from "react";
import type { BusinessData, TemplateProps } from "@/plantillas/types";
import { ORIGINAL_PALETTE_ID } from "@/plantillas/paletas";
import { LOGO_ACCEPT } from "@/plantillas/personalizar/logo";
import { STYLES } from "@/plantillas/registry";
import type { Personalizacion } from "./usePersonalizacion";

/** La plantilla con la paleta y el logo del visitante. `data-pal` fija las variables del estilo. */
export function PlantillaTematizada({
  Component,
  data,
  p,
}: {
  Component: ComponentType<TemplateProps>;
  data: BusinessData;
  p: Personalizacion;
}) {
  return (
    <div data-pal={p.palette ? p.palette.id : undefined}>
      {p.css && <style>{p.css}</style>}
      <Component data={p.themed(data)} />
    </div>
  );
}

export function PersonalizarButton({ p, onClick }: { p: Personalizacion; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="relative inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#F8FAFC] hover:bg-white/10 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
    >
      <PaletteIcon className="h-4 w-4" /> Personalizar
      {p.active && <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" aria-label="con cambios" />}
    </button>
  );
}

/**
 * Panel para elegir la paleta de colores y subir el logo.
 * `styleSlug` y `businessSlug` permiten saltar a otro estilo conservando lo elegido.
 */
export function PersonalizarSheet({
  open,
  onClose,
  p,
  data,
  styleSlug,
  businessSlug,
}: {
  open: boolean;
  onClose: () => void;
  p: Personalizacion;
  data: BusinessData;
  styleSlug: string;
  businessSlug?: string;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]),a[href],input:not([disabled])");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(await p.subirLogo(file));
    setBusy(false);
  }

  const originalOn = p.paletteId === ORIGINAL_PALETTE_ID;
  const chipBase =
    "flex flex-col items-center gap-1.5 rounded-2xl border p-2 min-h-[44px] text-[11px] leading-tight text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]";

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center sm:justify-end sm:p-4" role="presentation">
      <button type="button" aria-label="Cerrar" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/55 cursor-default" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full sm:w-[400px] max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl liquid-glass-elevated border border-white/15 p-5 text-[#F8FAFC] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-lg font-bold">Hazla tuya</h2>
            <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">
              Prueba tus colores y tu logo para ver cómo quedaría tu web.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
            aria-label="Cerrar panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <section className="mt-5" aria-labelledby={`${titleId}-col`}>
          <h3 id={`${titleId}-col`} className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">Colores</h3>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            <li>
              <button
                type="button"
                onClick={() => p.setPaletteId(ORIGINAL_PALETTE_ID)}
                aria-pressed={originalOn}
                className={`${chipBase} w-full ${originalOn ? "border-[#60A5FA] bg-blue-500/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
              >
                <span className="relative h-9 w-9 rounded-full border border-white/25" style={{ background: data.brand.primary }}>
                  {originalOn && <Check className="absolute inset-0 m-auto h-4 w-4" style={{ color: data.brand.onPrimary }} aria-hidden="true" />}
                </span>
                Marca del ejemplo
              </button>
            </li>
            {p.palettes.map((pal) => {
              const on = p.paletteId === pal.id;
              return (
                <li key={pal.id}>
                  <button
                    type="button"
                    onClick={() => p.setPaletteId(pal.id)}
                    aria-pressed={on}
                    className={`${chipBase} w-full ${on ? "border-[#60A5FA] bg-blue-500/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
                  >
                    <span
                      className="relative h-9 w-9 rounded-full border border-white/25"
                      style={{ background: `linear-gradient(135deg, ${pal.swatch[0]} 0 55%, ${pal.swatch[1]} 55% 100%)` }}
                    >
                      {on && <Check className="absolute inset-0 m-auto h-4 w-4" style={{ color: pal.onPrimary }} aria-hidden="true" />}
                    </span>
                    {pal.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-6" aria-labelledby={`${titleId}-logo`}>
          <h3 id={`${titleId}-logo`} className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">Tu logo</h3>
          <input ref={fileRef} type="file" accept={LOGO_ACCEPT} onChange={onFile} className="sr-only" tabIndex={-1} aria-label="Elegir archivo de logo" />
          {p.logo ? (
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo.src} alt="Vista previa de tu logo" className="h-14 w-24 shrink-0 rounded-lg bg-white object-contain p-1.5" />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => fileRef.current?.click()} className="min-h-[44px] rounded-xl border border-white/15 px-3 text-xs font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]">
                    Cambiar
                  </button>
                  <button type="button" onClick={() => { p.quitarLogo(); setError(null); }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 px-3 text-xs font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]">
                    <Trash2 className="h-3.5 w-3.5" /> Quitar
                  </button>
                </div>
              </div>
              <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-xs text-[#CBD5E1]">
                <input type="checkbox" checked={p.logo.showName} onChange={(e) => p.setShowName(e.target.checked)} className="h-5 w-5 accent-[#3B82F6]" />
                Mostrar también el nombre del negocio
              </label>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="btn-sapphire mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold disabled:opacity-60"
            >
              <ImagePlus className="h-4 w-4" /> {busy ? "Cargando…" : "Subir mi logo"}
            </button>
          )}
          {error && <p role="alert" className="mt-2 text-xs text-[#FCA5A5]">{error}</p>}
          <p className="mt-3 text-[11px] leading-relaxed text-[#94A3B8]">
            PNG, JPG, WEBP o SVG (hasta 3 MB). El logo se queda solo en este navegador mientras la pestaña esté abierta:
            no se sube a ningún servidor ni lo guardamos nosotros. Si tiene fondo blanco, se ve mejor en los estilos claros.
          </p>
        </section>

        <section className="mt-6" aria-labelledby={`${titleId}-est`}>
          <h3 id={`${titleId}-est`} className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">Verlo en otro estilo</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {STYLES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/ejemplos/${s.slug}${businessSlug ? `?negocio=${businessSlug}` : ""}`}
                  onClick={onClose}
                  aria-current={s.slug === styleSlug ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center rounded-xl border px-3 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${s.slug === styleSlug ? "border-[#60A5FA] bg-blue-500/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
                >
                  {s.name.split(" / ")[0]}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
