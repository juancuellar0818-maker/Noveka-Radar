// video.json + voz.json (o tiempos estimados) → plan por cuadros. Sin dependencias.
const lim = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
export const partir = (s) => s.trim().split(/\s+/);
/** Sin voz: 15,8 caracteres por segundo (Liam medido en 4 videos) + pausas de coma y punto. */
export function estimar(escenas) {
  let t = 0.05; const words = [];
  for (const e of escenas) for (const w of partir(e.frase)) { const d = (w.length + 1) / 17.2; words.push({ w, start: +t.toFixed(3), end: +(t + d * 0.92).toFixed(3) }); t += d + (/[.?!]$/.test(w) ? 0.3 : /[,:;]$/.test(w) ? 0.16 : 0); }
  return { durationSec: t, words, estimada: true };
}
/** Cortes al pulso: con el desfase de música que más cortes acerca, y moviendo cada corte hasta N cuadros sin tapar la palabra. */
function alPulso(escenas, bpm, fps, max) {
  const p = (60 / bpm) * fps; let mejor = { n: -1, d: 0 };
  const cerca = (c, d) => { const r = (((c - d) % p) + p) % p; return r > p / 2 ? r - p : r; };
  for (let d = 0; d < p; d += 0.5) { const n = escenas.slice(1).filter((e) => { const r = cerca(e.ini, d); return r <= max + 1 && r >= -2; }).length; if (n > mejor.n) mejor = { n, d }; }
  for (const e of escenas.slice(1)) { const r = cerca(e.ini, mejor.d); if (r <= max + 1 && r >= -2) e.ini -= Math.max(-1, Math.min(max, Math.round(r))); }
  return mejor.d / fps;
}
export function planear(v, voz, tk) {
  const fps = tk.lienzo.fps, real = voz ?? estimar(v.escenas), W = real.words, errores = []; let i = 0;
  const cf = (s) => Math.round(s * fps), cola = v.cola_s ?? 0.55, cuadros = Math.ceil((real.durationSec + cola) * fps);
  const claves = new Set(v.claves.map(lim));
  const escenas = v.escenas.map((e) => {
    const toks = partir(e.frase), i0 = i; toks.forEach((t) => { if (!W[i] || lim(W[i].w) !== lim(t)) errores.push(`voz y guion no coinciden en "${t}" / "${W[i]?.w}" (${e.id})`); i++; });
    return { ...e, w0: i0, w1: i - 1, palabras: W.slice(i0, i) };
  });
  escenas.forEach((e, k) => { e.ini = k ? Math.max(escenas[k - 1].ini + 1, cf(W[e.w0].start) - tk.ritmo.corte_adelanta_cuadros) : 0; });
  const pulso_s = v.bpm ? alPulso(escenas, v.bpm, fps, tk.ritmo.corte_al_pulso_max_cuadros) : null;
  escenas.forEach((e, k) => {
    e.fin = k < escenas.length - 1 ? escenas[k + 1].ini : cuadros; e.dur = e.fin - e.ini;
    const busca = (a) => { const [p, n = 1] = a.split("#"); const h = e.palabras.filter((q) => lim(q.w) === lim(p))[n - 1]; if (!h) errores.push(`ancla "${a}" no está en ${e.id}`); return h ? cf(h.start) - e.ini : 0; };
    e.a = Object.fromEntries(Object.entries(e.anclas ?? {}).map(([k2, a]) => [k2, busca(a)]));
    e.sonidos = (e.sfx ?? []).map(([fam, a, vol, mas = 0]) => ({ fam, t: Math.max(0, (a === "ini" ? 0 : busca(a)) + e.ini + mas) / fps, vol }));
  });
  // Título: grupos de máx. 2 líneas; se corta en pausa fuerte, cambio de escena o falta de espacio.
  const ancho = (l) => l.reduce((s, p) => s + (p.w.length * 0.815 + 0.24) * tk.titulo.cuerpo, 0);
  const cabe = (r) => { const n = r.findIndex((x) => /[.?!:,]$/.test(x.w)); return n >= 0 && n <= 1 && ancho(r.slice(0, n + 1)) <= tk.titulo.ancho_max; };
  const grupos = []; let g = null;
  escenas.forEach((e) => { g = null; e.palabras.forEach((p, k) => {
    const q = { w: p.w.toUpperCase(), f: k === 0 ? e.ini + (e.ini ? 1 : -3) : cf(p.start) - 1, clave: claves.has(lim(p.w)), color: v.claves_color?.[lim(p.w)] };
    const L = g?.lineas.at(-1);
    if (g && ancho([...L, q]) <= tk.titulo.ancho_max) L.push(q);
    else if (g && g.lineas.length < tk.titulo.lineas_max) g.lineas.push([q]);
    // tercera línea (el original también la usa) solo para no dejar una o dos palabras huérfanas
    else if (g && g.lineas.length === tk.titulo.lineas_max && cabe(e.palabras.slice(k))) g.lineas.push([q]);
    else { g = { ini: q.f, lineas: [[q]] }; grupos.push(g); }
    if (/[.?!:]$/.test(p.w) || (/,$/.test(p.w) && g.lineas.flat().length >= 3)) g = null;
  }); });
  grupos.forEach((x, k) => { x.fin = grupos[k + 1]?.ini ?? cuadros; });
  return { id: v.id, marca: v.marca !== false, fps, cuadros, total: cuadros / fps, pulso_s, escenas, grupos, conVoz: !!voz, errores };
}
