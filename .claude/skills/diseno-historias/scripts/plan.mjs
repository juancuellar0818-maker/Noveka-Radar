// historia.json (+ voz opcional) → plan por cuadros: tomas, anclas por palabra, subtítulos y chequeos del guion.
const lim = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const FPS = 30, cf = (s) => Math.round(s * FPS);
export function planear(v, voz = null) {
  const errores = [], tomas = [], grupos = [], claves = new Set(v.claves.map(lim)); let t = 0, iw = 0;
  for (const e of v.tomas) {
    const ini = cf(t), toks = e.texto.trim().split(/\s+/), W = []; let u = t + (e.antes ?? (tomas.length ? 0.12 : 0.02));
    for (const w of toks) {
      // Sin voz: ritmo de lectura (~2,9 palabras/s) con pausas de coma y punto. Con voz: tiempos reales.
      const r = voz?.words[iw++], d = 0.17 + w.length * 0.031, a = r ? r.start : u, b = r ? r.end : u + d;
      if (r && lim(r.w) !== lim(w)) errores.push(`voz y guion no coinciden en "${w}" (${e.id})`);
      W.push({ w, a, b }); u = b + (/[.?!]$/.test(w) ? 0.34 : /[,:;]$/.test(w) ? 0.16 : 0);
    }
    t = u - 0.2 + (e.aire ?? 0.3); const fin = cf(t);
    const ancla = (q) => { const [p, n = 1] = q.split("#"), h = W.filter((x) => lim(x.w) === lim(p))[n - 1]; if (!h) errores.push(`ancla "${q}" no está en ${e.id}`); return h ? cf(h.a) - ini : 0; };
    tomas.push({ ...e, ini, fin, dur: fin - ini, a: Object.fromEntries(Object.entries(e.anclas ?? {}).map(([k, q]) => [k, ancla(q)])) });
    // Subtítulos: grupos de hasta 3 palabras o 17 letras; se corta en puntuación.
    let g = null; const mios = [];
    W.forEach((p, i) => { const q = { w: p.w, f: cf(p.a), clave: claves.has(lim(p.w)) }, largo = g ? g.p.reduce((s, x) => s + x.w.length + 1, 0) + p.w.length : 0; if (g && g.p.length < 3 && largo <= 17) g.p.push(q); else { g = { ini: q.f, p: [q] }; mios.push(g); } if (/[.?!:,]$/.test(p.w)) g = null; });
    mios.forEach((x, i) => { x.fin = mios[i + 1]?.ini ?? fin; }); grupos.push(...mios);
  }
  const cuadros = tomas.at(-1).fin, marca = tomas.filter((x) => x.marca).reduce((s, x) => s + x.dur, 0) / cuadros;
  if (v.modo === "b" && marca > 0.15) errores.push(`Noveka ocupa ${(marca * 100).toFixed(1)} % (máximo 15 %)`);
  if (v.modo === "a" && marca) errores.push("modo (a) no lleva marca");
  if (cuadros / FPS < 45 || cuadros / FPS > 60) errores.push(`dura ${(cuadros / FPS).toFixed(1)} s (45 a 60)`);
  const gancho = tomas[0].texto.split(/\s+/).length; if (gancho > 8) errores.push("el gancho pasa de 8 palabras");
  return { id: v.id, modo: v.modo, fps: FPS, cuadros, total: cuadros / FPS, marca: +marca.toFixed(3), tomas, grupos, conVoz: !!voz, errores };
}
