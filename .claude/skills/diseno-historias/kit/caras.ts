// Expresiones como vectores de números: se pueden mezclar cuadro a cuadro (nunca hay salto seco de cara).
// ab = apertura del ojo (izq/der) · arc = ojo feliz en arco · pz = pupila · mx,my = mirada · cI,cD = altura de ceja · kI,kD = ángulo (+ pena, − enojo)
// w,c,o = ancho, curva y apertura de boca · t = dientes · ond = boca temblorosa · lado = boca torcida · rub, got, lag = rubor, gota, lágrima
export type Cara = Record<"abI" | "abD" | "arc" | "pz" | "mx" | "my" | "cI" | "cD" | "kI" | "kD" | "w" | "c" | "o" | "t" | "ond" | "lado" | "rub" | "got" | "lag" | "bri", number>;
const B: Cara = { abI: 1, abD: 1, arc: 0, pz: 1, mx: 0, my: 0, cI: 0, cD: 0, kI: 0, kD: 0, w: 34, c: 10, o: 0, t: 0, ond: 0, lado: 0, rub: 0.35, got: 0, lag: 0, bri: 0 };
const x = (p: Partial<Cara>): Cara => ({ ...B, ...p });
export const CARAS = {
  neutra: B,
  feliz: x({ c: 24, w: 46, cI: 8, cD: 8, rub: 0.8, abI: 0.95, abD: 0.95 }),
  risa: x({ arc: 1, abI: 0.1, abD: 0.1, w: 56, c: 26, o: 0.85, t: 1, cI: 16, cD: 16, rub: 1 }),
  sorpresa: x({ abI: 1.28, abD: 1.28, pz: 0.72, cI: 30, cD: 30, w: 20, c: 0, o: 0.8 }),
  susto: x({ abI: 1.32, abD: 1.32, pz: 0.5, cI: 26, cD: 26, kI: 14, kD: 14, w: 40, c: -14, o: 0.55, t: 1, got: 1, rub: 0 }),
  triste: x({ abI: 0.72, abD: 0.72, cI: 6, cD: 6, kI: 20, kD: 20, c: -20, w: 34, rub: 0.2, my: 0.35 }),
  llanto: x({ abI: 0.6, abD: 0.6, cI: 8, cD: 8, kI: 24, kD: 24, c: -22, w: 38, o: 0.35, lag: 1, ond: 0.6, bri: 1 }),
  enojo: x({ abI: 0.62, abD: 0.62, cI: -12, cD: -12, kI: -22, kD: -22, c: -18, w: 38, rub: 0.1 }),
  duda: x({ abI: 0.62, abD: 1, cI: -6, cD: 26, kI: -6, kD: 4, c: -6, w: 28, lado: 0.7 }),
  pena: x({ abI: 0.85, abD: 0.85, cI: 12, cD: 12, kI: 22, kD: 22, w: 36, c: -8, ond: 1, got: 1 }),
  ternura: x({ abI: 1.1, abD: 1.1, pz: 1.35, cI: 16, cD: 16, kI: 16, kD: 16, c: 16, w: 28, rub: 0.9, bri: 1 }),
  cansancio: x({ abI: 0.42, abD: 0.42, cI: -2, cD: -2, kI: 12, kD: 12, c: -8, w: 28, my: 0.4, rub: 0.1 }),
  decidida: x({ abI: 0.82, abD: 0.82, cI: -6, cD: -6, kI: -13, kD: -13, c: 14, w: 40, rub: 0.5 }),
  complice: x({ abI: 0.05, abD: 0.95, cI: -2, cD: 20, c: 22, w: 42, lado: 0.8, rub: 0.7 }),
  altivo: x({ abI: 0.5, abD: 0.5, cI: 10, cD: 18, kI: -6, kD: -4, c: 8, w: 30, lado: 0.6 }),
  antojo: x({ abI: 1.2, abD: 1.2, pz: 1.4, cI: 20, cD: 20, c: 18, w: 34, o: 0.35, bri: 1, rub: 0.7 }),
} satisfies Record<string, Cara>;
export type NomCara = keyof typeof CARAS;
export const mezclarCara = (a: Cara, b: Cara, k: number): Cara => Object.fromEntries(Object.keys(a).map((q) => [q, a[q as keyof Cara] + (b[q as keyof Cara] - a[q as keyof Cara]) * k])) as Cara;
