"use client";

import { useEffect } from "react";
import { captureUtm } from "@/lib/utm";

/** Guarda los UTM de la primera visita. No pinta nada. */
export default function UtmCapture() {
  useEffect(() => {
    captureUtm();
  }, []);
  return null;
}
