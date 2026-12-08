import localFont from "next/font/local";

/**
 * Fuentes autoalojadas (archivos en ./fuentes, licencia OFL). No se descargan
 * de Google en el build ni en el navegador del visitante.
 */
export const dmSans = localFont({
  src: [
    { path: "./fuentes/DMSans.woff2", weight: "100 1000", style: "normal" },
  ],
  display: "swap",
  variable: "--f-dm",
});

export const newsreader = localFont({
  src: [
    { path: "./fuentes/Newsreader.woff2", weight: "200 800", style: "normal" },
    { path: "./fuentes/NewsreaderItalic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  variable: "--f-news",
});

export const workSans = localFont({
  src: [
    { path: "./fuentes/WorkSans.woff2", weight: "100 900", style: "normal" },
  ],
  display: "swap",
  variable: "--f-work",
});

export const cormorant = localFont({
  src: [
    { path: "./fuentes/Cormorant.woff2", weight: "300 700", style: "normal" },
    { path: "./fuentes/CormorantItalic.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
  variable: "--f-corm",
});

export const manrope = localFont({
  src: [
    { path: "./fuentes/Manrope.woff2", weight: "200 800", style: "normal" },
  ],
  display: "swap",
  variable: "--f-manrope",
});

export const bricolage = localFont({
  src: [
    { path: "./fuentes/Bricolage.woff2", weight: "200 800", style: "normal" },
  ],
  display: "swap",
  variable: "--f-brico",
});

export const nunito = localFont({
  src: [
    { path: "./fuentes/Nunito.woff2", weight: "200 1000", style: "normal" },
  ],
  display: "swap",
  variable: "--f-nunito",
});

export const fraunces = localFont({
  src: [
    { path: "./fuentes/Fraunces.woff2", weight: "100 900", style: "normal" },
    { path: "./fuentes/FrauncesItalic.woff2", weight: "100 900", style: "italic" },
  ],
  display: "swap",
  variable: "--f-fraunces",
});

export const karla = localFont({
  src: [
    { path: "./fuentes/Karla.woff2", weight: "200 800", style: "normal" },
  ],
  display: "swap",
  variable: "--f-karla",
});

