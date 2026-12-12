// Recetas del set (desde cero, sin caché): la paleta del local sale de la semilla o de una clave fija.
// Cada video guarda la receta en su ADN para no repetir el mismo local en los últimos 10.
export type RecetaSet = {
  clave: string; pared: string; paredLado: string; azulejo: string; fachada: string;
  piso: [string, string]; toldo: [string, string]; marco: string; madera: string;
};

export const RECETAS: RecetaSet[] = [
  { clave: "menta", pared: "#CFE8D8", paredLado: "#BFDDCB", azulejo: "#C2553F", fachada: "#7FB7A8", piso: ["#3F6F66", "#E9E3D3"], toldo: ["#2E7D6B", "#F3EEE2"], marco: "#B5452F", madera: "#8A5634" },
  { clave: "terracota", pared: "#EFC3A0", paredLado: "#E6B28C", azulejo: "#2F5D8A", fachada: "#C8643C", piso: ["#A9573A", "#EADBC4"], toldo: ["#2F5D8A", "#F4EDE1"], marco: "#264B6E", madera: "#7A4426" },
  { clave: "amarillo-pueblo", pared: "#F6DC8C", paredLado: "#EFCE73", azulejo: "#3D7F4E", fachada: "#E9B949", piso: ["#B8432F", "#F2E6CC"], toldo: ["#3D7F4E", "#F7EFDC"], marco: "#B8432F", madera: "#93582F" },
  { clave: "durazno", pared: "#F4C98E", paredLado: "#F0B97E", azulejo: "#3E8E9C", fachada: "#F5A75E", piso: ["#C9774E", "#F1E2C8"], toldo: ["#D9413A", "#F7EBDD"], marco: "#2E7D6B", madera: "#9A5B34" },
];

export function recetaSet(semilla: number, clave?: string): RecetaSet {
  return RECETAS.find((r) => r.clave === clave) ?? RECETAS[Math.abs(semilla) % RECETAS.length];
}
