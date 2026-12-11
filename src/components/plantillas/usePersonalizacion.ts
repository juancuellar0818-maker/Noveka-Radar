"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { BusinessData } from "@/plantillas/types";
import { ORIGINAL_PALETTE_ID, applyBrand, findPalette, getPalettes, paletteCss, type Palette } from "@/plantillas/paletas";
import { procesarLogo } from "@/plantillas/personalizar/logo";

const KEY_LOGO = "noveka:tpl:logo";
const keyPalette = (style: string) => `noveka:tpl:paleta:${style}`;

interface StoredLogo {
  src: string;
  showName: boolean;
}

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    /* sessionStorage lleno o bloqueado: la personalización vive solo en esta vista */
  }
}

/**
 * Paleta y logo elegidos por el visitante. Se guardan solo en sessionStorage (la sesión
 * del navegador): al cerrar la pestaña desaparecen y no se envían a ningún servidor.
 */
export function usePersonalizacion(styleSlug: string) {
  const [paletteId, setPaletteIdState] = useState<string>(ORIGINAL_PALETTE_ID);
  const [logo, setLogo] = useState<StoredLogo | null>(null);

  useEffect(() => {
    setPaletteIdState(read(keyPalette(styleSlug)) ?? ORIGINAL_PALETTE_ID);
    try {
      const raw = read(KEY_LOGO);
      const parsed = raw ? (JSON.parse(raw) as StoredLogo) : null;
      setLogo(parsed && typeof parsed.src === "string" && parsed.src.startsWith("data:image/") ? parsed : null);
    } catch {
      setLogo(null);
    }
  }, [styleSlug]);

  const palettes = useMemo(() => getPalettes(styleSlug), [styleSlug]);
  const palette: Palette | undefined = findPalette(styleSlug, paletteId);

  const setPaletteId = useCallback(
    (id: string) => {
      setPaletteIdState(id);
      write(keyPalette(styleSlug), id === ORIGINAL_PALETTE_ID ? null : id);
    },
    [styleSlug],
  );

  /** Devuelve un mensaje de error en español, o null si todo salió bien. */
  const subirLogo = useCallback(async (file: File): Promise<string | null> => {
    const res = await procesarLogo(file);
    if (!res.ok) return res.error;
    const next = { src: res.src, showName: false };
    setLogo(next);
    write(KEY_LOGO, JSON.stringify(next));
    return null;
  }, []);

  const quitarLogo = useCallback(() => {
    setLogo(null);
    write(KEY_LOGO, null);
  }, []);

  const setShowName = useCallback((showName: boolean) => {
    setLogo((cur) => {
      if (!cur) return cur;
      const next = { ...cur, showName };
      write(KEY_LOGO, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Datos del negocio con la paleta y el logo del visitante aplicados. */
  const themed = useCallback(
    (data: BusinessData): BusinessData => {
      const withBrand = applyBrand(data, palette);
      return logo ? { ...withBrand, logo: { ...withBrand.logo, customSrc: logo.src, showName: logo.showName } } : withBrand;
    },
    [palette, logo],
  );

  return {
    palettes,
    palette,
    paletteId: palette ? palette.id : ORIGINAL_PALETTE_ID,
    setPaletteId,
    logo,
    subirLogo,
    quitarLogo,
    setShowName,
    themed,
    css: paletteCss(palette),
    active: Boolean(palette || logo),
  };
}

export type Personalizacion = ReturnType<typeof usePersonalizacion>;
