// Tabla única por video y red: atributos + métricas a 24 h, 7 días y última. Escribe datos/tabla.json y datos/tabla.csv.
// Cada atributo lleva su origen: registrado | reconstruido | desconocido. Una métrica fuera de la ventana de edad queda vacía, no se rellena.
import fs from "node:fs"; import path from "node:path"; import { DATOS, RAIZ, leer, norm, subir, briefDe } from "./lib/base.mjs";
const c = leer(path.join(DATOS, "crudo.json")), A = leer(path.join(RAIZ, "videos-publicados.json")), R = leer(path.join(DATOS, "rasgos.json"));
const J = Object.fromEntries(c.jobs.map((j) => [j.id, j])), S = {}; for (const m of c.metricas) (S[m.post_id] ??= []).push(m);
const VOCES = subir("render/preview/voces") && path.dirname(subir("render/preview/voces"));
const carga = (rel) => { if (!rel || !VOCES) return null; const f = path.join(VOCES, rel.endsWith(".json") ? rel : rel + "/voz.json"); return fs.existsSync(f) ? leer(f) : null; };
const n = (x) => (x == null ? null : Number(x)), r = (x, d = 4) => (x == null || !isFinite(x) ? null : +x.toFixed(d));
const VENT = { h24: [20, 30, 24], d7: [156, 180, 168] };
const foto = (m, h) => { if (!m) return null; const v = n(m.views) || 0, t = (k) => (v ? r(n(m[k]) / v) : null), q = m.retention || {}, g = (s) => n(q[s]);
  return { edad_h: Math.round(h), vistas: v, alcance: n(m.reach) || null, likes: n(m.likes), comentarios: n(m.comments), compartidos: n(m.shares), guardados: n(m.saves), seguidores: n(m.follows),
    tasa_like: t("likes"), tasa_comentario: t("comments"), tasa_compartido: t("shares"), tasa_guardado: t("saves"),
    visto_s: r(n(m.avg_watch_seconds), 2), completado: r(n(m.completion_rate)), salto: r(n(m.skip_rate), 3), r1: g("1"), r2: g("2"), r3: g("3"), r5: g("5"), r10: g("10"), curva: Object.keys(q).length ? Object.values(q).map(Number) : null }; };
const filas = c.posts.map((p) => {
  const { b, origen } = briefDe(p, c.briefs), id = b?.job_id?.slice(0, 8) || (norm(p.caption).startsWith("tu peluqueria pierde") ? "peluquer" : null), a = A.videos[id] || {}, ra = R[id], vz = carga(a.voz);
  const w = (vz?.words || []).map((x) => ({ t: x.w ?? x.text, i: x.start, f: x.end })).filter((x) => !/^\[/.test(x.t)), pal = w.map((x) => x.t).join(" ");
  const pub = new Date(p.published_at), bog = new Date(pub - 18e6), s = (S[p.id] || []).map((m) => ({ m, h: (new Date(m.captured_at) - pub) / 36e5 }));
  const cerca = ([lo, hi, o]) => { const x = s.filter((y) => y.h >= lo && y.h <= hi).sort((x, y) => Math.abs(x.h - o) - Math.abs(y.h - o))[0]; return x ? foto(x.m, x.h) : null; };
  const u = s.at(-1), dc = !!b?.metricas?.datos_curiosos, hist = /^V[24]/.test(a.v || ""), corte = (t) => w.filter((x) => x.i < t).map((x) => x.t).join(" ");
  const pals = (b?.cta_keyword || a.palabra_cta || null), dur = ra?.dur || n(p.duration_seconds);
  return { id, red: p.platform, titulo: b?.titulo || a.titulo || (p.caption || "").slice(0, 70), brief: origen, carril: dc ? "datos" : hist ? "historia_noveka" : a.v ? "anuncio" : "desconocido",
    version: a.v || "desconocido", skill: A.versiones[a.v]?.skill || "desconocido", commit: A.versiones[a.v]?.commit || "desconocido", origen_version: A.versiones[a.v]?.origen || "desconocido",
    tema: b?.nicho || a.nicho || "desconocido", angulo: b?.angulo || "desconocido", gancho_tipo: a.gancho_tipo || "desconocido", gancho_texto: corte(3) || "desconocido", imagen_0s: a.imagen_0s || "desconocido",
    cta: pals ? "palabra" : dc ? "seguir" : hist ? "bio" : "desconocido", palabra_cta: pals, cta_en_voz: w.length ? w.slice(-14).map((x) => x.t).join(" ") : "desconocido",
    dur_s: dur, estilo: A.versiones[a.v]?.que_es || "desconocido", voz: vz ? (vz.voiceId || vz.voice) : "desconocido", palabras: w.length || null, ppm: w.length ? Math.round(w.length / ((w.at(-1).f - w[0].i) / 60)) : null, primera_palabra_s: w[0]?.i ?? null,
    noveka_s: w.find((x) => /noveka|asistente/i.test(x.t))?.i ?? null, musica: b?.metricas?.datos_curiosos?.musica || "desconocido", portada: "desconocido (la base no la guarda)", cortes_min: ra ? r(ra.cortes.length / dur * 60, 1) : null, primer_corte_s: ra?.cortes[0] ?? null, mov_3s: ra ? r((ra.mov_seg[0] + ra.mov_seg[1] + ra.mov_seg[2]) / 3, 2) : null,
    publicado: p.published_at, fecha: bog.toISOString().slice(0, 10), hora: bog.toISOString().slice(11, 16), dia: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][bog.getUTCDay()], guion: pal || "desconocido", h24: cerca(VENT.h24), d7: cerca(VENT.d7), total: u ? foto(u.m, u.h) : null };
});
fs.writeFileSync(path.join(DATOS, "tabla.json"), JSON.stringify(filas, null, 1));
const plano = filas.map((f) => { const o = {}; for (const [k, v] of Object.entries(f)) if (["h24", "d7", "total"].includes(k)) for (const m of ["edad_h", "vistas", "likes", "comentarios", "compartidos", "guardados", "seguidores", "tasa_like", "visto_s", "completado", "salto", "r1", "r3", "r5", "r10"]) o[`${k}_${m}`] = v?.[m] ?? null; else o[k] = v; return o; });
const e = (v) => (v == null ? "" : /[",\n]/.test(v + "") ? `"${(v + "").replace(/"/g, '""')}"` : v + "");
fs.writeFileSync(path.join(DATOS, "tabla.csv"), "﻿" + [Object.keys(plano[0]).join(","), ...plano.map((x) => Object.values(x).map(e).join(","))].join("\n"));
console.log(filas.length, "filas;", filas.filter((f) => f.h24).length, "con 24 h;", filas.filter((f) => f.d7).length, "con 7 d;", filas.filter((f) => f.guion === "desconocido").map((f) => f.id));
