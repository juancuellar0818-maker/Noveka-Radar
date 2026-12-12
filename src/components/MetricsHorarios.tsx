"use client";

import React, { useMemo, useState } from "react";
import { Clock, Lightbulb } from "lucide-react";

/* Análisis de horarios y estrategia para /aliados/metricas.
   Todo se calcula en el navegador con la vista social_post_latest (última medición por publicación) y la
   serie social_post_metrics (una medición cada ~6 h). No necesita migración.
   Reglas:
   - Para juzgar la hora de publicación cuentan videos con 24 h o más (la serie real muestra que las vistas casi se frenan ahí; analytics_rankings usa 48 h porque el % completado de TikTok tarda más).
   - Con "Ambas redes" se compara el índice (vistas / mediana de su red), porque TikTok y Instagram tienen
     escalas distintas; con una red sola se muestra la mediana de vistas.
   - Menos de 3 videos en un grupo = "pocos datos". Son señales de trabajo, no verdades. */

export interface HorPost {
  post_id: string;
  platform: string;
  published_at: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  avg_watch_seconds: number | string | null;
  duration_seconds: number | string | null;
  completion_rate: number | string | null;
  skip_rate: number | string | null;
  brief_id: string | null;
  titulo: string | null;
  caption: string | null;
  cta_comentarios: number | null;
  cta_keyword?: string | null;
}
/** Comentario con la palabra del CTA (tabla cta_comment_events). Su post_id es otro id de Zernio que no
    coincide con social_posts, así que se vincula por red + palabra del brief + fecha posterior a la publicación. */
export interface HorCta {
  platform: string;
  keyword: string | null;
  created_at: string;
}
export interface HorPoint {
  post_id: string;
  captured_at: string;
  views: number | null;
}

type Red = "todas" | "instagram" | "tiktok";
const MIN_N = 3;
const MIN_AGE_MS = 24 * 3600 * 1000; // las vistas casi se frenan a las 24 h (serie real, dic 2026); el ranking general sigue en 48 h
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const FRANJAS: { id: string; label: string; from: number; to: number }[] = [
  { id: "manana", label: "Mañana 5–12", from: 5, to: 12 },
  { id: "almuerzo", label: "Almuerzo 12–1:30", from: 12, to: 13.5 },
  { id: "tarde", label: "Tarde 1:30–6:30", from: 13.5, to: 18.5 },
  { id: "noche", label: "Noche 6:30–9:30", from: 18.5, to: 21.5 },
  { id: "tardenoche", label: "Tarde-noche 9:30–11", from: 21.5, to: 23 },
  { id: "madrugada", label: "Madrugada 11–5", from: 23, to: 29 },
];
const DUR: { label: string; max: number }[] = [
  { label: "Menos de 20 s", max: 20 },
  { label: "20–29 s", max: 30 },
  { label: "30–39 s", max: 40 },
  { label: "40 s o más", max: Infinity },
];

const nf = new Intl.NumberFormat("es-CO");
const idxFmt = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (n: number | null | undefined, d = 0) =>
  n === null || n === undefined || Number.isNaN(n) ? "—" : nf.format(Number(n.toFixed(d)));
const num = (v: number | string | null | undefined) => (v === null || v === undefined || v === "" ? null : Number(v));
const redName = (p: string) => (p === "instagram" ? "Instagram" : p === "tiktok" ? "TikTok" : p);

function median(xs: number[]) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function mean(xs: number[]) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}
/** Hora decimal y día (0 = lunes) en Bogotá (UTC−5 todo el año, sin horario de verano). */
function bogota(iso: string) {
  const d = new Date(new Date(iso).getTime() - 5 * 3600 * 1000);
  return { h: d.getUTCHours() + d.getUTCMinutes() / 60, hour: d.getUTCHours(), dow: (d.getUTCDay() + 6) % 7 };
}
function franjaOf(h: number) {
  const hh = h < 5 ? h + 24 : h;
  return FRANJAS.find((f) => hh >= f.from && hh < f.to)?.id ?? "madrugada";
}
function hourLabel(h: number) {
  const ampm = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${ampm}`;
}

interface Scored extends HorPost {
  v: number;
  idx: number; // vistas / mediana de su red
  cta: number; // comentarios con la palabra del CTA
  b: ReturnType<typeof bogota>;
  dur: number | null;
  watch: number | null;
}
interface Group {
  n: number;
  value: number | null; // índice (todas) o mediana de vistas (una red)
}

export function MetricsHorarios({ posts, series, ctas = [], days }: { posts: HorPost[]; series: HorPoint[]; ctas?: HorCta[]; days: number }) {
  const [red, setRed] = useState<Red>("todas");
  const now = Date.now();

  // Videos con 48 h o más y vistas medidas, dentro de la ventana.
  const scored = useMemo<Scored[]>(() => {
    const since = now - days * 86400000;
    const base = posts.filter((p) => {
      if (p.views === null || !p.published_at) return false;
      const t = new Date(p.published_at).getTime();
      return t >= since && t <= now - MIN_AGE_MS;
    });
    const medByRed = new Map<string, number>();
    for (const r of new Set(base.map((p) => p.platform))) {
      medByRed.set(r, median(base.filter((p) => p.platform === r).map((p) => Number(p.views))) || 1);
    }
    const ctaOf = (p: HorPost) => {
      const kw = (p.cta_keyword || "").trim().toUpperCase();
      if (!kw || !p.published_at) return p.cta_comentarios || 0;
      const n = ctas.filter((c) => c.platform === p.platform && (c.keyword || "").toUpperCase() === kw && c.created_at >= (p.published_at as string)).length;
      return Math.max(n, p.cta_comentarios || 0);
    };
    return base.map((p) => ({
      ...p,
      cta: ctaOf(p),
      v: Number(p.views),
      idx: Number(p.views) / (medByRed.get(p.platform) || 1),
      b: bogota(p.published_at as string),
      dur: num(p.duration_seconds),
      watch: num(p.avg_watch_seconds),
    }));
  }, [posts, ctas, days, now]);

  const sel = useMemo(() => (red === "todas" ? scored : scored.filter((p) => p.platform === red)), [scored, red]);
  const groupOf = (xs: Scored[]): Group => ({
    n: xs.length,
    value: red === "todas" ? median(xs.map((x) => x.idx)) : median(xs.map((x) => x.v)),
  });
  const show = (g: Group) => (g.value === null ? "—" : red === "todas" ? `${idxFmt.format(g.value)}×` : fmt(g.value));

  // 1) Día × franja de publicación.
  const grid = useMemo(() => {
    const cells: Group[][] = DIAS.map((_, d) =>
      FRANJAS.map((f) => groupOf(sel.filter((p) => p.b.dow === d && franjaOf(p.b.h) === f.id))),
    );
    const byFranja = FRANJAS.map((f) => ({ ...f, g: groupOf(sel.filter((p) => franjaOf(p.b.h) === f.id)) }));
    const byDia = DIAS.map((d, i) => ({ label: d, g: groupOf(sel.filter((p) => p.b.dow === i)) }));
    const byHora = Array.from({ length: 24 }, (_, h) => ({ h, g: groupOf(sel.filter((p) => p.b.hour === h)) })).filter((x) => x.g.n > 0);
    return { cells, byFranja, byDia, byHora };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, red]);
  const maxCell = Math.max(0.0001, ...grid.cells.flat().map((c) => c.value ?? 0));

  // 2) A qué hora del día llegan las vistas (diferencia entre mediciones, repartida por hora).
  const arrival = useMemo(() => {
    const ids = new Set(posts.filter((p) => red === "todas" || p.platform === red).map((p) => p.post_id));
    const byPost = new Map<string, HorPoint[]>();
    for (const s of series) {
      if (!ids.has(s.post_id) || s.views === null) continue;
      const arr = byPost.get(s.post_id) || [];
      arr.push(s);
      byPost.set(s.post_id, arr);
    }
    const hours = new Array(24).fill(0) as number[];
    let first = Infinity;
    let last = -Infinity;
    for (const arr of byPost.values()) {
      arr.sort((a, b) => a.captured_at.localeCompare(b.captured_at));
      for (let i = 1; i < arr.length; i++) {
        const t0 = new Date(arr[i - 1].captured_at).getTime();
        const t1 = new Date(arr[i].captured_at).getTime();
        const delta = Math.max(0, Number(arr[i].views) - Number(arr[i - 1].views));
        const span = Math.round((t1 - t0) / 3600000);
        if (span <= 0 || span > 24 || delta === 0) continue; // huecos largos no dicen a qué hora llegó
        first = Math.min(first, t0);
        last = Math.max(last, t1);
        for (let k = 0; k < span; k++) hours[bogota(new Date(t0 + k * 3600000).toISOString()).hour] += delta / span;
      }
    }
    const total = hours.reduce((a, b) => a + b, 0);
    const spanDays = Number.isFinite(first) ? (last - first) / 86400000 : 0;
    const top = hours
      .map((v, h) => ({ h, v }))
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);
    return { hours, total, spanDays, top };
  }, [posts, series, red]);
  const maxHour = Math.max(1, ...arrival.hours);

  // 3) Instagram vs TikTok.
  const redes = useMemo(() => {
    const rows = ["instagram", "tiktok"].map((r) => {
      const xs = scored.filter((p) => p.platform === r);
      const views = xs.reduce((a, p) => a + p.v, 0);
      const inter = xs.reduce((a, p) => a + (p.likes || 0) + 2 * (p.comments || 0) + 3 * (p.shares || 0) + 3 * (p.saves || 0), 0);
      const pct = xs.filter((p) => p.watch !== null && p.dur).map((p) => (p.watch as number) / (p.dur as number));
      return {
        r,
        n: xs.length,
        med: median(xs.map((p) => p.v)),
        watch: mean(xs.filter((p) => p.watch !== null).map((p) => p.watch as number)),
        pctVisto: mean(pct),
        inter: views ? (inter / views) * 100 : null,
        shares: views ? (xs.reduce((a, p) => a + (p.shares || 0), 0) / views) * 1000 : null,
        comments: xs.reduce((a, p) => a + (p.comments || 0), 0),
        cta: xs.reduce((a, p) => a + p.cta, 0),
        ctaMil: views ? (xs.reduce((a, p) => a + p.cta, 0) / views) * 1000 : null,
        skip: mean(xs.map((p) => num(p.skip_rate)).filter((x): x is number => x !== null)),
        completo: mean(xs.map((p) => num(p.completion_rate)).filter((x): x is number => x !== null)),
      };
    });
    // Mismo video en las dos redes (mismo brief o mismo texto).
    const key = (p: Scored) => p.brief_id || (p.caption || p.titulo || "").slice(0, 40);
    const pairs = new Map<string, { ig?: Scored; tt?: Scored }>();
    for (const p of scored) {
      const k = key(p);
      if (!k) continue;
      const e = pairs.get(k) || {};
      if (p.platform === "instagram") e.ig = p;
      if (p.platform === "tiktok") e.tt = p;
      pairs.set(k, e);
    }
    const both = [...pairs.values()].filter((e) => e.ig && e.tt);
    const ttWins = both.filter((e) => (e.tt as Scored).v > (e.ig as Scored).v).length;
    return { rows, both: both.length, ttWins };
  }, [scored]);

  // 4) Duración.
  const durRows = useMemo(
    () =>
      DUR.map((d, i) => {
        const lo = i === 0 ? 0 : DUR[i - 1].max;
        const xs = sel.filter((p) => p.dur !== null && (p.dur as number) >= lo && (p.dur as number) < d.max);
        const pct = xs.filter((p) => p.watch !== null && p.dur).map((p) => (p.watch as number) / (p.dur as number));
        return { label: d.label, g: groupOf(xs), pct: mean(pct) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sel, red],
  );

  // 5) Lecturas automáticas (solo con 3 o más videos por grupo).
  const tips = useMemo(() => {
    const out: string[] = [];
    const okF = grid.byFranja.filter((f) => f.g.n >= MIN_N && f.g.value !== null).sort((a, b) => (b.g.value as number) - (a.g.value as number));
    if (okF.length >= 2) out.push(`Por ahora rinde más publicar en ${okF[0].label.toLowerCase()} (${show(okF[0].g)}, ${okF[0].g.n} videos) que en ${okF[okF.length - 1].label.toLowerCase()} (${show(okF[okF.length - 1].g)}).`);
    if (arrival.top.length && arrival.spanDays >= 2) {
      out.push(`Las vistas llegan sobre todo entre ${arrival.top.map((x) => hourLabel(x.h)).join(", ")} (serie de ${fmt(arrival.spanDays, 1)} días).`);
    }
    const okD = durRows.filter((d) => d.g.n >= MIN_N && d.pct !== null).sort((a, b) => (b.pct as number) - (a.pct as number));
    if (okD.length >= 2) out.push(`Los de ${okD[0].label.toLowerCase()} se ven en mayor proporción (${fmt((okD[0].pct as number) * 100)} % del video en promedio).`);
    const [ig, tt] = redes.rows;
    if (ig.ctaMil !== null && tt.ctaMil !== null && ig.n >= MIN_N && tt.n >= MIN_N && ig.cta + tt.cta > 0) {
      const mejor = ig.ctaMil >= tt.ctaMil ? ig : tt;
      out.push(`Por cada 1.000 vistas, ${redName(mejor.r)} trae más comentarios con la palabra (${fmt(ig.ctaMil, 1)} en Instagram frente a ${fmt(tt.ctaMil, 1)} en TikTok): menos vistas no siempre es peor.`);
    }
    if (redes.both >= MIN_N) out.push(`En ${redes.ttWins} de ${redes.both} videos publicados en las dos redes, TikTok sacó más vistas que Instagram.`);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid, arrival, durRows, redes, red]);

  if (!posts.length) return null;

  return (
    <section className="liquid-glass rounded-3xl p-4 sm:p-5 space-y-5" aria-label="Horarios y estrategia">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold inline-flex items-center gap-2 mr-auto">
          <Clock className="h-4 w-4 text-[#60A5FA]" aria-hidden /> Horarios y estrategia
        </h2>
        {(["todas", "instagram", "tiktok"] as Red[]).map((r) => (
          <button
            key={r}
            onClick={() => setRed(r)}
            aria-pressed={red === r}
            className={`rounded-full px-4 min-h-[44px] text-sm border ${red === r ? "btn-sapphire border-transparent font-semibold" : "liquid-glass text-[#94A3B8]"}`}
          >
            {r === "todas" ? "Ambas redes" : redName(r)}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-[#94A3B8]">
        Hora de Colombia. {red === "todas" ? "Con ambas redes se compara el índice: 1,00× es lo típico de cada red (TikTok y Instagram tienen escalas distintas)." : "Cifra = mediana de vistas."}{" "}
        Cuentan {sel.length} publicaciones con 24 h o más. Un grupo con menos de {MIN_N} videos dice &ldquo;pocos datos&rdquo;.
      </p>

      {tips.length > 0 && (
        <div className="rounded-2xl bg-[#1D4ED8]/10 border border-[#3B82F6]/25 p-3 space-y-1.5">
          <p className="text-xs font-semibold inline-flex items-center gap-1.5 text-[#93C5FD]">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden /> Lo que dicen los datos hasta hoy
          </p>
          <ul className="text-xs text-[#F8FAFC] space-y-1 list-disc pl-4">
            {tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. Vistas por hora del día */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold">A qué hora llegan las vistas</h3>
        {arrival.total === 0 ? (
          <Few text="Todavía no hay dos mediciones seguidas de un mismo video. El flujo mide cada 6 horas: en 1 o 2 días aparece." />
        ) : (
          <>
            <div className="flex items-end gap-[2px] h-28" role="img" aria-label={`Vistas por hora del día. Más vistas: ${arrival.top.map((x) => hourLabel(x.h)).join(", ")}`}>
              {arrival.hours.map((v, h) => (
                <div key={h} className="flex-1 h-full flex flex-col justify-end" title={`${hourLabel(h)}: ${fmt(v)} vistas`}>
                  <div
                    className={`rounded-t-sm ${arrival.top.some((x) => x.h === h) ? "bg-[#60A5FA]" : "bg-[#1D4ED8]/70"}`}
                    style={{ height: `${Math.max(v > 0 ? 3 : 0, (v / maxHour) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-[#94A3B8]" aria-hidden>
              <span>12 a. m.</span>
              <span>6 a. m.</span>
              <span>12 p. m.</span>
              <span>6 p. m.</span>
              <span>11 p. m.</span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Vistas nuevas entre una medición y la siguiente, repartidas por igual en esas horas (las mediciones van cada ~6 h, así que es una aproximación). Ojo: casi todas las vistas llegan en las primeras 24 h, así que esta curva también refleja a qué hora se subió cada video.{" "}
              {arrival.spanDays < 3 ? `Pocos datos: solo hay ${fmt(arrival.spanDays, 1)} días de serie.` : `Serie de ${fmt(arrival.spanDays, 1)} días.`}
            </p>
          </>
        )}
      </div>

      {/* 2. Día × franja de publicación */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold">Cuándo conviene publicar (día y franja de subida)</h3>
        {sel.length === 0 ? (
          <Few text="Aún no hay publicaciones con 24 h o más en esta red." />
        ) : (
          <>
            <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[520px] text-[11px] border-separate border-spacing-[3px]">
                <thead>
                  <tr>
                    <th className="text-left text-[#94A3B8] font-normal" />
                    {FRANJAS.map((f) => (
                      <th key={f.id} className="text-[#94A3B8] font-normal leading-tight px-1">
                        {f.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DIAS.map((d, i) => (
                    <tr key={d}>
                      <th className="text-left text-[#94A3B8] font-normal pr-1">{d}</th>
                      {grid.cells[i].map((c, j) => (
                        <td
                          key={j}
                          className="rounded-lg text-center h-11 border border-white/5"
                          style={{ background: c.n ? `rgba(59,130,246,${0.12 + 0.6 * ((c.value ?? 0) / maxCell)})` : "rgba(255,255,255,0.02)" }}
                          title={c.n ? `${c.n} ${c.n === 1 ? "video" : "videos"}` : "sin videos"}
                        >
                          {c.n ? (
                            <>
                              <span className="block text-[#F8FAFC] font-semibold">{show(c)}</span>
                              <span className="block text-[10px] text-[#CBD5E1]">{c.n}v</span>
                            </>
                          ) : (
                            <span className="text-[#475569]">·</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <BarList title="Por franja" rows={grid.byFranja.map((f) => ({ label: f.label, g: f.g }))} show={show} />
              <BarList title="Por día" rows={grid.byDia} show={show} />
            </div>
            <BarList title="Por hora exacta de subida" rows={grid.byHora.map((x) => ({ label: hourLabel(x.h), g: x.g }))} show={show} />
          </>
        )}
      </div>

      {/* 3. Instagram vs TikTok */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold">Instagram frente a TikTok</h3>
        <div className="grid grid-cols-2 gap-2">
          {redes.rows.map((r) => (
            <div key={r.r} className="rounded-2xl bg-white/[0.03] border border-white/5 p-3 space-y-1">
              <p className="text-sm font-semibold">
                {redName(r.r)} <span className="text-[11px] font-normal text-[#94A3B8]">{r.n} videos</span>
              </p>
              <dl className="grid grid-cols-1 gap-y-1 text-xs text-[#94A3B8]">
                <Row k="Vistas (mediana)" v={fmt(r.med)} />
                <Row k="Tiempo visto" v={r.watch === null ? "—" : `${fmt(r.watch, 1)} s`} />
                <Row k="% del video visto" v={r.pctVisto === null ? "—" : `${fmt(r.pctVisto * 100)} %`} />
                <Row k="Interacción" v={r.inter === null ? "—" : `${fmt(r.inter, 1)} %`} />
                <Row k="Compartidos/1000" v={fmt(r.shares, 1)} />
                <Row k="Comentarios" v={fmt(r.comments)} />
                <Row k="Dijeron la palabra" v={`${fmt(r.cta)}${r.ctaMil === null ? "" : ` · ${fmt(r.ctaMil, 1)}/1000`}`} />
                {r.r === "instagram" ? (
                  <Row k="Se saltan" v={r.skip === null ? "—" : `${fmt(r.skip * 100)} %`} />
                ) : (
                  <Row k="Lo ven completo" v={r.completo === null ? "—" : `${fmt(r.completo * 100, 1)} %`} />
                )}
              </dl>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[#94A3B8]">
          {redes.both
            ? `${redes.both} videos salieron en las dos redes; TikTok ganó en vistas en ${redes.ttWins}.`
            : "Aún no hay videos medidos en las dos redes."}{" "}
          Instagram no entrega &ldquo;% completado&rdquo; y TikTok no entrega &ldquo;tasa de salto&rdquo;.
        </p>
      </div>

      {/* 4. Duración */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold">Duración del video</h3>
        <ul className="space-y-1.5">
          {durRows.map((d) => (
            <li key={d.label} className="flex items-center gap-2 text-xs">
              <span className="w-28 shrink-0 text-[#94A3B8]">{d.label}</span>
              <span className="flex-1 text-[#F8FAFC]">
                {d.g.n ? `${show(d.g)} · ${d.pct === null ? "—" : `${fmt(d.pct * 100)} % visto`}` : "—"}
              </span>
              <span className="text-[#94A3B8] shrink-0">{d.g.n < MIN_N ? (d.g.n ? `${d.g.n}v · pocos datos` : "sin videos") : `${d.g.n}v`}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Few({ text }: { text: string }) {
  return <p className="text-xs text-amber-200/90 rounded-xl bg-amber-300/5 border border-amber-300/20 p-3">{text}</p>;
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt>{k}</dt>
      <dd className="text-[#F8FAFC] text-right whitespace-nowrap">{v}</dd>
    </div>
  );
}

function BarList({ title, rows, show }: { title: string; rows: { label: string; g: Group }[]; show: (g: Group) => string }) {
  const max = Math.max(0.0001, ...rows.map((r) => r.g.value ?? 0));
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] uppercase tracking-wide text-[#94A3B8]">{title}</p>
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-2 text-xs">
            <span className="w-28 shrink-0 text-[#94A3B8] truncate" title={r.label}>{r.label}</span>
            <span className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden" aria-hidden>
              {r.g.n > 0 && (
                <span
                  className={`block h-full rounded-full ${r.g.n < MIN_N ? "bg-amber-300/50" : "bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]"}`}
                  style={{ width: `${Math.max(4, ((r.g.value ?? 0) / max) * 100)}%` }}
                />
              )}
            </span>
            <span className="w-20 text-right shrink-0 leading-tight">
              <span className="block text-[#F8FAFC]">{r.g.n ? show(r.g) : "—"}</span>
              <span className="block text-[10px] text-[#94A3B8]">{r.g.n === 0 ? "sin videos" : r.g.n < MIN_N ? `${r.g.n}v · pocos datos` : `${r.g.n} videos`}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
