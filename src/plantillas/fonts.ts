import {
  DM_Sans,
  Newsreader,
  Work_Sans,
  Cormorant_Garamond,
  Manrope,
  Bricolage_Grotesque,
  Nunito,
  Fraunces,
  Karla,
} from "next/font/google";

/** Fuentes autoalojadas por next/font (se descargan en el build, no en el navegador del visitante). */
export const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", variable: "--f-dm" });
export const newsreader = Newsreader({ subsets: ["latin"], display: "swap", variable: "--f-news", style: ["normal", "italic"] });
export const workSans = Work_Sans({ subsets: ["latin"], display: "swap", variable: "--f-work" });
export const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", variable: "--f-corm", weight: ["400", "500", "600", "700"] });
export const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--f-manrope" });
export const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--f-brico" });
export const nunito = Nunito({ subsets: ["latin"], display: "swap", variable: "--f-nunito" });
export const fraunces = Fraunces({ subsets: ["latin"], display: "swap", variable: "--f-fraunces", style: ["normal", "italic"] });
export const karla = Karla({ subsets: ["latin"], display: "swap", variable: "--f-karla" });
