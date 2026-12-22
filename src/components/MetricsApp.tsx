"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Check, Copy, ExternalLink, Link2, Loader2, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { MetricsHorarios, type HorCta, type HorPoint, type HorPost } from "@/components/MetricsHorarios";
import { MetricsPredicciones } from "@/components/MetricsPredicciones";

/* Métricas de videos (Instagram y TikTok). Los datos los carga n8n desde Zernio (tablas social_*);
   los rankings salen de la función analytics_rankings, la misma que lee la skill marketing-noveka. */

type Verdict = "funciona" | "neutro" | "flojo" | "pocos datos";

interface RankRow {
  valor: string;
  videos: number;
  vistas_prom: number;
  vistas_mediana: number;
  interaccion_pct: number | null;
  guardados_por_mil: number | null;
  compartidos_por_mil: number | null;
  seguidores_ganados: number;
  completado_prom: number | null;
  comentarios_palabra: number;
  veredicto: Verdict;
}
interface PostRef {
  titulo: string | null;
  red: string;
  nicho: string | null;
  angulo: string | null;
  estilo: string | null;
  franja: string | null;
  vistas: number;
  guardados: number | null;
  compartidos: number | null;
  url: string | null;
}
interface Rankings {
  generado_en: string;
  ventana_dias: number;
  videos_medidos: number;
  vistas_mediana_general: number | null;
  sin_vincular_a_brief: number;
  reglas_veredicto: string;
  interaccion: string;
  dimensiones: Record<string, RankRow[]>;
  mejores: PostRef[];
  peores: PostRef[];
}
interface PostRow {
  post_id: string;
  platform: string;
  url: string | null;
  caption: string | null;
  published_at: string | null;
  views: number | null;
  likes: number | null;
  saves: number | null;
  shares: number | null;
  brief_id: string | null;
  titulo: string | null;
  captured_at: string | null;
}
interface BriefOpt {
  id: string;
  titulo: string;
  red: string;
}
interface AccountRow {
  platform: string;
  day: string;
  followers: number | null;
}

const DIMS: { id: string; label: string }[] = [
  { id: "nicho", label: "Nicho" },
  { id: "angulo", label: "Ángulo" },
  { id: "pilar", label: "Pilar" },
  { id: "red", label: "Red" },
  { id: "estilo_animacion", label: "Estilo" },
  { id: "formato", label: "Formato" },
  { id: "franja", label: "Franja" },
  { id: "dia_semana", label: "Día" },
  { id: "palabra_cta", label: "Palabra CTA" },
];

const VERDICT_STYLE: Record<Verdict, string> = {
  funciona: "text-emerald-300 bg-emerald-400/10 border-emerald-400/30",
  neutro: "text-[#94A3B8] bg-white/5 border-white/10",
  flojo: "text-rose-300 bg-rose-400/10 border-rose-400/30",
  "pocos datos": "text-amber-200 bg-amber-300/10 border-amber-300/25",
};

const nf = new Intl.NumberFormat("es-CO");
const fmt = (n: number | null | undefined) => (n === null || n === undefined ? "—" : nf.format(n));

export function MetricsApp() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [days, setDays] = useState(90);
  const [dim, setDim] = useState("nicho");
  const [rank, setRank] = useState<Rankings | null>(null);
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [briefs, setBriefs] = useState<BriefOpt[]>([]);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [copied, setCopied] = useState(false);
  const [horPosts, setHorPosts] = useState<HorPost[]>([]);
  const [series, setSeries] = useState<HorPoint[]>([]);
  const [ctas, setCtas] = useState<HorCta[]>([]);

  const load = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    setState("loading");
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const [r, p, b, a, h, s, c] = await Promise.all([
      sb.rpc("analytics_rankings", { p_days: days, p_min_age_hours: 48 }),
      sb.from("social_post_latest").select("post_id,platform,url,caption,published_at,views,likes,saves,shares,brief_id,titulo,captured_at").order("published_at", { ascending: false, nullsFirst: false }).limit(60),
      sb.from("video_briefs").select("id,titulo,red").in("estado", ["listo", "programado", "publicado"]).order("updated_at", { ascending: false }).limit(80),
      sb.from("social_account_metrics").select("platform,day,followers").not("followers", "is", null).order("day", { ascending: false }).limit(40),
      sb
        .from("social_post_latest")
        .select("post_id,platform,published_at,views,likes,comments,shares,saves,avg_watch_seconds,duration_seconds,completion_rate,skip_rate,brief_id,titulo,caption,cta_comentarios,cta_keyword")
        .gte("published_at", since)
        .limit(1000),
      sb.from("social_post_metrics").select("post_id,captured_at,views").gte("captured_at", since).order("captured_at", { ascending: true }).limit(10000),
      sb.from("cta_comment_events").select("platform,keyword,created_at").gte("created_at", since).limit(5000),
    ]);
    const err = r.error || p.error;
    if (err) {
      setError(err.message);
      setState("error");
      return;
    }
    setRank(r.data as Rankings);
    setPosts((p.data || []) as PostRow[]);
    setBriefs((b.data || []) as BriefOpt[]);
    setAccounts((a.data || []) as AccountRow[]);
    // El análisis de horarios es opcional: si falla, el resto de la pantalla sigue.
    setHorPosts(h.error ? [] : ((h.data || []) as HorPost[]));
    setSeries(s.error ? [] : ((s.data || []) as HorPoint[]));
    setCtas(c.error ? [] : ((c.data || []) as HorCta[]));
    setState("ready");
  }, [days]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      router.replace("/aliados/login");
      return;
    }
    const sb = getSupabaseClient();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/aliados/login");
      else load();
    });
  }, [router, load]);

  const flat = useMemo(() => {
    const out: { dim: string; label: string; row: RankRow }[] = [];
    for (const d of DIMS) for (const row of rank?.dimensiones?.[d.id] || []) out.push({ dim: d.id, label: d.label, row });
    return out;
  }, [rank]);
  const works = flat.filter((x) => x.row.veredicto === "funciona").sort((a, b) => b.row.vistas_mediana - a.row.vistas_mediana).slice(0, 6);
  const weak = flat.filter((x) => x.row.veredicto === "flojo").sort((a, b) => a.row.vistas_mediana - b.row.vistas_mediana).slice(0, 6);
  const rows = rank?.dimensiones?.[dim] || [];
  const maxMed = Math.max(1, ...rows.map((r) => r.vistas_mediana));

  const followers = useMemo(() => {
    const seen = new Map<string, AccountRow>();
    for (const a of accounts) if (!seen.has(a.platform)) seen.set(a.platform, a);
    return [...seen.values()];
  }, [accounts]);

  async function link(postId: string, briefId: string) {
    const sb = getSupabaseClient();
    if (!sb || !briefId) return;
    const { error: e } = await sb.from("social_posts").update({ brief_id: briefId, link_source: "manual" }).eq("id", postId);
    if (e) setError(e.message);
    else load();
  }

  async function copyJson() {
    if (!rank) return;
    await navigator.clipboard.writeText(JSON.stringify(rank, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const empty = state === "ready" && (rank?.videos_medidos ?? 0) === 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-3 sm:px-6 lg:px-8 py-5 space-y-4 text-[#F8FAFC]">
      <header className="liquid-glass rounded-3xl p-4 sm:p-5 flex flex-wrap items-center gap-3">
        <div className="h-11 w-11 rounded-2xl liquid-glass-elevated grid place-items-center border border-white/10">
          <BarChart3 className="h-5 w-5 text-[#60A5FA]" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg sm:text-xl font-semibold leading-tight">Métricas de videos</h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">Qué funciona y qué casi no en Instagram y TikTok.</p>
        </div>
        <select
          aria-label="Ventana de tiempo"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="liquid-input rounded-xl px-3 min-h-[44px] text-sm"
        >
          <option value={30}>30 días</option>
          <option value={90}>90 días</option>
          <option value={180}>180 días</option>
        </select>
        <button onClick={load} aria-label="Actualizar" className="liquid-glass rounded-xl min-h-[44px] min-w-[44px] grid place-items-center">
          {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </button>
        <button onClick={copyJson} disabled={!rank} className="btn-sapphire rounded-xl min-h-[44px] px-4 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copiado" : "Copiar aprendizajes"}
        </button>
      </header>

      {state === "error" && (
        <div role="alert" className="liquid-glass rounded-2xl p-4 text-sm text-rose-200 border-rose-400/30">
          No se pudieron cargar las métricas: {error}. Si es la primera vez, falta aplicar la migración de analíticas.
        </div>
      )}

      {state === "ready" && rank && (
        <>
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-label="Resumen">
            <Kpi label="Videos medidos" value={fmt(rank.videos_medidos)} hint={`últimos ${rank.ventana_dias} días, con 48 h o más`} />
            <Kpi label="Vistas típicas" value={fmt(rank.vistas_mediana_general)} hint="mediana por video" />
            <Kpi label="Sin vincular" value={fmt(rank.sin_vincular_a_brief)} hint="publicaciones sin brief" />
            <Kpi
              label="Seguidores"
              value={followers.length ? followers.map((f) => `${f.platform === "instagram" ? "IG" : "TT"} ${fmt(f.followers)}`).join(" · ") : "—"}
              hint="última lectura"
            />
          </section>

          {empty ? (
            <div className="liquid-glass rounded-3xl p-5 text-sm text-[#94A3B8] space-y-2">
              <p className="text-[#F8FAFC] font-semibold">Todavía no hay videos con métricas.</p>
              <p>
                El flujo de n8n &ldquo;Noveka · Sincronizar métricas de Zernio&rdquo; trae las cifras cada 6 horas. Cuando esté activo y pasen 48 horas de la primera publicación, aquí aparece el
                ranking. Una publicación se vincula sola a su brief por URL o por hora programada; si no, se vincula a mano abajo.
              </p>
            </div>
          ) : (
            <>
              <section className="grid md:grid-cols-2 gap-3" aria-label="Qué funciona y qué no">
                <Verdicts title="Lo que está funcionando" icon="up" items={works} empty="Aún nada supera 1,25 veces la mediana con 3 o más videos." />
                <Verdicts title="Lo que casi no funciona" icon="down" items={weak} empty="Nada flojo todavía (o hay pocos videos por grupo)." />
              </section>

              <section className="liquid-glass rounded-3xl p-4 sm:p-5 space-y-3" aria-label="Ranking por dimensión">
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                  {DIMS.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDim(d.id)}
                      aria-pressed={dim === d.id}
                      className={`shrink-0 rounded-full px-4 min-h-[44px] text-sm border ${dim === d.id ? "btn-sapphire border-transparent font-semibold" : "liquid-glass text-[#94A3B8]"}`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                {rows.length === 0 ? (
                  <p className="text-sm text-[#94A3B8]">Sin datos para esta dimensión (los videos sin brief vinculado no cuentan aquí).</p>
                ) : (
                  <ul className="space-y-2">
                    {rows.map((r) => (
                      <li key={r.valor} className="rounded-2xl bg-white/[0.03] border border-white/5 p-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{r.valor}</span>
                          <span className={`text-[11px] rounded-full border px-2 py-0.5 ${VERDICT_STYLE[r.veredicto]}`}>{r.veredicto}</span>
                          <span className="text-xs text-[#94A3B8] ml-auto">{r.videos} {r.videos === 1 ? "video" : "videos"}</span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-white/5 overflow-hidden" aria-hidden>
                          <div className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]" style={{ width: `${Math.max(3, (r.vistas_mediana / maxMed) * 100)}%` }} />
                        </div>
                        <dl className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-x-3 gap-y-1 text-xs text-[#94A3B8]">
                          <Stat k="Vistas (mediana)" v={fmt(r.vistas_mediana)} />
                          <Stat k="Interacción" v={r.interaccion_pct === null ? "—" : `${r.interaccion_pct}%`} />
                          <Stat k="Guardados/1000" v={fmt(r.guardados_por_mil)} />
                          <Stat k="Compartidos/1000" v={fmt(r.compartidos_por_mil)} />
                          <Stat k="Comentarios palabra" v={fmt(r.comentarios_palabra)} />
                        </dl>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-[11px] text-[#94A3B8]">
                  Veredicto: {rank.reglas_veredicto}. Interacción: {rank.interaccion}. Son reglas de trabajo, no verdades: con pocos videos, mandan los datos nuevos.
                </p>
              </section>

              <MetricsHorarios posts={horPosts} series={series} ctas={ctas} days={days} />

              <section className="grid md:grid-cols-2 gap-3" aria-label="Mejores y peores videos">
                <PostList title="Mejores videos" items={rank.mejores} />
                <PostList title="Peores videos" items={rank.peores} />
              </section>
            </>
          )}

          <MetricsPredicciones />

          <section className="liquid-glass rounded-3xl p-4 sm:p-5 space-y-3" aria-label="Publicaciones">
            <h2 className="text-sm font-semibold">Publicaciones recientes</h2>
            {posts.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">Aún no hay publicaciones sincronizadas.</p>
            ) : (
              <ul className="space-y-2">
                {posts.map((p) => (
                  <li key={p.post_id} className="rounded-2xl bg-white/[0.03] border border-white/5 p-3 space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{p.titulo || p.caption || "(sin texto)"}</p>
                        <p className="text-xs text-[#94A3B8]">
                          {p.platform === "instagram" ? "Instagram" : p.platform === "tiktok" ? "TikTok" : p.platform}
                          {p.published_at ? ` · ${new Date(p.published_at).toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short" })}` : ""}
                          {` · ${fmt(p.views)} vistas · ${fmt(p.likes)} me gusta · ${fmt(p.shares)} compartidos · ${fmt(p.saves)} guardados`}
                        </p>
                      </div>
                      {p.url && (
                        <a href={p.url} target="_blank" rel="noreferrer" aria-label="Abrir publicación" className="liquid-glass rounded-xl min-h-[44px] min-w-[44px] grid place-items-center">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                    {!p.brief_id && (
                      <label className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <Link2 className="h-4 w-4 shrink-0" aria-hidden />
                        <select
                          defaultValue=""
                          onChange={(e) => link(p.post_id, e.target.value)}
                          className="liquid-input rounded-xl px-3 min-h-[44px] text-sm flex-1 min-w-0"
                          aria-label="Vincular con un brief"
                        >
                          <option value="">Vincular con un brief…</option>
                          {briefs.filter((b) => b.red === p.platform).map((b) => (
                            <option key={b.id} value={b.id}>{b.titulo}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="liquid-glass rounded-2xl p-3">
      <p className="text-[11px] uppercase tracking-wide text-[#94A3B8]">{label}</p>
      <p className="text-lg font-semibold leading-tight mt-1 break-words">{value}</p>
      <p className="text-[11px] text-[#94A3B8] mt-0.5">{hint}</p>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide">{k}</dt>
      <dd className="text-[#F8FAFC]">{v}</dd>
    </div>
  );
}

function Verdicts({ title, icon, items, empty }: { title: string; icon: "up" | "down"; items: { dim: string; label: string; row: RankRow }[]; empty: string }) {
  const Icon = icon === "up" ? TrendingUp : TrendingDown;
  return (
    <div className="liquid-glass rounded-3xl p-4 space-y-2">
      <h2 className={`text-sm font-semibold inline-flex items-center gap-2 ${icon === "up" ? "text-emerald-300" : "text-rose-300"}`}>
        <Icon className="h-4 w-4" aria-hidden /> {title}
      </h2>
      {items.length === 0 ? (
        <p className="text-xs text-[#94A3B8]">{empty}</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((x) => (
            <li key={x.dim + x.row.valor} className="flex items-baseline gap-2 text-sm">
              <span className="text-[11px] text-[#94A3B8] shrink-0">{x.label}</span>
              <span className="font-medium truncate">{x.row.valor}</span>
              <span className="ml-auto text-xs text-[#94A3B8] shrink-0">{fmt(x.row.vistas_mediana)} · {x.row.videos}v</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PostList({ title, items }: { title: string; items: PostRef[] }) {
  return (
    <div className="liquid-glass rounded-3xl p-4 space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <ol className="space-y-1.5">
        {items.map((p, i) => (
          <li key={i} className="text-sm flex gap-2">
            <span className="text-[#94A3B8] w-4 shrink-0">{i + 1}.</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{p.titulo || "(sin brief vinculado)"}</span>
              <span className="block text-[11px] text-[#94A3B8] truncate">
                {[p.red, p.nicho, p.angulo, p.franja].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className="text-xs text-[#94A3B8] shrink-0">{fmt(p.vistas)}</span>
          </li>
        ))}
        {items.length === 0 && <li className="text-xs text-[#94A3B8]">Sin datos.</li>}
      </ol>
    </div>
  );
}
