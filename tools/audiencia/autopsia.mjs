// Comparaciones de la autopsia: medianas por grupo, correlación de rangos con intervalo por remuestreo y caída alrededor de la entrada del asistente.
// Uso: node tools/audiencia/autopsia.mjs   Lee datos/tabla.json, escribe datos/autopsia.json. Solo tasas; cada red aparte; misma edad (24 h; si falta, última y queda contado).
import fs from "node:fs"; import path from "node:path"; import { DATOS, leer } from "./lib/base.mjs"; import { mediana, spearman, icSpearman } from "./lib/estadistica.mjs";
const T = leer(path.join(DATOS, "tabla.json")).filter((f) => f.id !== "7f9c4972"), out = {}; // velitas: 4 vistas en TikTok, primer video de la cuenta
const red = (r) => T.filter((f) => f.red === r).map((f) => ({ ...f, m: f.h24 || f.total, tardia: !f.h24 }));
const TT = red("tiktok").map((f) => ({ ...f, retencion_rel: f.m.visto_s / f.dur_s })), IG = red("instagram").map((f) => ({ ...f, retencion_rel: f.m.visto_s / f.dur_s }));
const met = { tiktok: ["vistas", "r1", "r3", "r5", "r10", "completado", "visto_s", "tasa_like"], instagram: ["vistas", "salto", "visto_s", "tasa_like"] };
const grupo = (L, k, ms) => { const g = {}; for (const f of L) (g[f[k]] ??= []).push(f); return Object.fromEntries(Object.entries(g).map(([v, x]) => [v, { n: x.length, ...Object.fromEntries(ms.map((m) => [m, mediana(x.map((f) => f.m[m]))])) }])); };
const antes = (f) => f.fecha < "2026-12-17", marca = (f) => f.carril !== "datos";
for (const [r, L] of [["tiktok", TT], ["instagram", IG]]) {
  const M = L.filter(marca);
  out[r] = { n: L.length, medidos_a_24h: L.filter((f) => f.h24).length, por_version: grupo(L, "version", met[r]), por_carril: grupo(L, "carril", met[r]), por_gancho: grupo(M, "gancho_tipo", met[r]), por_imagen_0s: grupo(M, "imagen_0s", met[r]),
    por_periodo: grupo(L.map((f) => ({ ...f, periodo: antes(f) ? "7-16 dic" : "17-21 dic" })), "periodo", met[r]), por_dia: grupo(L.map((f) => ({ ...f, finde_noche: ["sáb", "dom"].includes(f.dia) && f.hora > "18" ? "finde noche" : f.hora > "18" ? "semana noche" : "dia" })), "finde_noche", met[r]) };
  const ej = r === "tiktok" ? ["vistas", "r3", "completado", "visto_s", "tasa_like"] : ["vistas", "salto", "visto_s", "tasa_like"];
  out[r].correlaciones = {}; for (const x of ["dur_s", "ppm", "cortes_min", "mov_3s", "noveka_s"]) for (const y of ej) { const P = M.map((f) => [f[x], f.m[y]]).filter(([a, b]) => a != null && b != null); out[r].correlaciones[`${x} ~ ${y}`] = { n: P.length, rho: spearman(P), ic90: icSpearman(P) }; }
  if (r === "tiktok") for (const [a, b] of [["r3", "vistas"], ["completado", "vistas"], ["visto_s", "vistas"], ["tasa_like", "vistas"]]) { const P = M.filter(antes).map((f) => [f.m[a], f.m[b]]); out[r].correlaciones[`(7-16 dic) ${a} ~ ${b}`] = { n: P.length, rho: spearman(P), ic90: icSpearman(P) }; }
}
// Mismo video en las dos redes: ¿se ponen de acuerdo?
const par = TT.filter(marca).map((t) => [t, IG.find((i) => i.id === t.id)]).filter((x) => x[1]);
out.acuerdo_entre_redes = { vistas: { n: par.length, rho: spearman(par.map(([a, b]) => [a.m.vistas, b.m.vistas])) }, "r3 TikTok ~ (1-salto) IG": { n: par.length, rho: spearman(par.map(([a, b]) => [a.m.r3, 1 - b.m.salto])), ic90: icSpearman(par.map(([a, b]) => [a.m.r3, 1 - b.m.salto])) } };
// Fuga por segundo (% de los que quedan) antes y después de que entra el asistente
const fuga = (c, a, b) => (c[a] > 0 && c[b] != null ? 1 - (c[b] / c[a]) ** (1 / (b - a)) : null), E = TT.filter((f) => f.noveka_s && f.m.curva);
out.entrada_asistente = { n: E.length, segundo_mediano: mediana(E.map((f) => f.noveka_s)), queda_mediana: mediana(E.map((f) => f.m.curva[Math.floor(f.noveka_s)])), fuga_4s_antes: mediana(E.map((f) => fuga(f.m.curva, Math.floor(f.noveka_s) - 4, Math.floor(f.noveka_s)))), fuga_4s_despues: mediana(E.map((f) => fuga(f.m.curva, Math.floor(f.noveka_s), Math.floor(f.noveka_s) + 4))), sube_en: E.filter((f) => fuga(f.m.curva, Math.floor(f.noveka_s), Math.floor(f.noveka_s) + 4) > fuga(f.m.curva, Math.floor(f.noveka_s) - 4, Math.floor(f.noveka_s))).length };
out.curva_mediana_tiktok = [0, 1, 2, 3, 4, 5, 7, 10, 15, 20].map((s) => [s, mediana(TT.filter(marca).map((f) => f.m.curva?.[s]))]);
const G = TT.filter(marca), hay = (re) => G.filter((f) => re.test(f.guion)).length;
out.guion_repetido = { videos_de_marca: G.length, "el cliente se va a otro": hay(/otr[oa] (lado|parte|ferreter|sal[oó]n|tienda|taller|clienta)|ya le hab[ií]a comprado a otro|tienda del frente|tienda de la otra cuadra|se la llev[oó] otra/i), "Un/con un asistente": hay(/asistente/i), "si no, no inventa/no promete/te avisa": hay(/no inventa|no promete|no la promete|no opina|te avisa|te pasa la conversaci/i), "una de las seis piezas": hay(/seis piezas/i), "Comenta PALABRA": hay(/Comenta [A-ZÁÉÍÓÚÑ]{3,}/), "abre con la hora": G.filter((f) => f.gancho_tipo === "escena_hora").length };
fs.writeFileSync(path.join(DATOS, "autopsia.json"), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, (k, v) => (typeof v === "number" ? +v.toFixed(3) : v)).replace(/("(tiktok|instagram|por_|corr|entrada|curva|guion|acuerdo)[^"]*":)/g, "\n$1").replace(/("(dur_s|ppm|cortes|mov_3s|noveka_s|\(7)[^"]*~[^"]*":)/g, "\n  $1"));
