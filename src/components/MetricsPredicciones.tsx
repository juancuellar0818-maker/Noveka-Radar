"use client";

import React, { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";

/* Predicción del panel contra lo que pasó a las 24 h y 7 días, por video y versión.
   Lee video_predicciones (migración propuesta). Si la tabla no existe o está vacía, no muestra nada. */

interface Pred {
  id: string;
  pieza: string;
  brief_id: string | null;
  version: string;
  prediccion: { ret3?: number | null; visto_s?: number | null } | null;
  calibrado: boolean;
  objeciones: string[] | null;
  aprendizajes: string[] | null;
}
interface Medida {
  captured_at: string;
  avg_watch_seconds: number | null;
  skip_rate: number | null;
  retention: Record<string, number> | null;
}
interface Pub {
  brief_id: string | null;
  platform: string;
  published_at: string | null;
  social_post_metrics: Medida[];
}

const pct = (x: number | null | undefined) => (x === null || x === undefined ? "sin dato" : `${Math.round(x)} %`);
const EDADES = [
  { label: "24 h", min: 20, max: 30, meta: 24 },
  { label: "7 días", min: 156, max: 180, meta: 168 },
];

function lectura(pub: Pub, e: (typeof EDADES)[number]): string {
  if (!pub.published_at) return "sin dato";
  const t0 = new Date(pub.published_at).getTime();
  const m = pub.social_post_metrics
    .map((x) => ({ x, h: (new Date(x.captured_at).getTime() - t0) / 36e5 }))
    .filter((y) => y.h >= e.min && y.h <= e.max)
    .sort((a, b) => Math.abs(a.h - e.meta) - Math.abs(b.h - e.meta))[0]?.x;
  if (!m) return "sin dato";
  if (pub.platform === "instagram") return m.skip_rate === null ? "sin dato" : `${pct(Number(m.skip_rate) * 100)} se lo salta`;
  const r3 = m.retention?.["3"];
  return r3 === undefined ? "sin dato" : `${pct(Number(r3) * 100)} sigue a los 3 s`;
}

export function MetricsPredicciones() {
  const [preds, setPreds] = useState<Pred[]>([]);
  const [pubs, setPubs] = useState<Pub[]>([]);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;
    let vivo = true;
    (async () => {
      const p = await sb.from("video_predicciones").select("id,pieza,brief_id,version,prediccion,calibrado,objeciones,aprendizajes").order("creado_en", { ascending: false }).limit(30);
      if (p.error || !p.data?.length || !vivo) return;
      const filas = p.data as Pred[];
      const ids = filas.map((x) => x.brief_id).filter((x): x is string => !!x);
      const s = ids.length
        ? await sb.from("social_posts").select("brief_id,platform,published_at,social_post_metrics(captured_at,avg_watch_seconds,skip_rate,retention)").in("brief_id", ids)
        : null;
      if (!vivo) return;
      setPreds(filas);
      setPubs(s && !s.error ? (s.data as unknown as Pub[]) : []);
    })();
    return () => {
      vivo = false;
    };
  }, []);

  if (!preds.length) return null;

  return (
    <section className="liquid-glass rounded-3xl p-4 sm:p-5 space-y-3" aria-label="Predicción contra realidad">
      <div>
        <h2 className="text-sm font-semibold">Predicción contra realidad</h2>
        <p className="text-xs text-[#94A3B8]">El panel es simulado. Mientras diga «sin calibrar», úsalo por sus objeciones, no por sus números.</p>
      </div>
      <ul className="space-y-2">
        {preds.map((p) => {
          const suyas = pubs.filter((x) => x.brief_id && x.brief_id === p.brief_id);
          return (
            <li key={p.id} className="rounded-2xl bg-white/[0.03] border border-white/5 p-3 space-y-2">
              <p className="text-sm font-medium break-words">
                {p.pieza} <span className="text-xs text-[#94A3B8]">· {p.version}</span>
              </p>
              <p className="text-xs text-[#94A3B8]">
                Panel: {pct(p.prediccion?.ret3)} sigue a los 3 s{p.calibrado ? "" : " (simulado, sin calibrar)"}
              </p>
              {suyas.length === 0 ? (
                <p className="text-xs text-[#94A3B8]">Todavía sin publicar o sin métricas.</p>
              ) : (
                suyas.map((x) => (
                  <p key={x.platform} className="text-xs">
                    <span className="text-[#94A3B8]">{x.platform === "instagram" ? "Instagram" : "TikTok"}: </span>
                    {EDADES.map((e) => `${e.label}, ${lectura(x, e)}`).join(" · ")}
                  </p>
                ))
              )}
              <Lista titulo="Objeciones principales" items={p.objeciones} />
              <Lista titulo="Aprendizajes" items={p.aprendizajes} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Lista({ titulo, items }: { titulo: string; items: string[] | null }) {
  if (!items?.length) return null;
  return (
    <div className="text-xs">
      <p className="text-[#94A3B8]">{titulo}</p>
      <ul className="list-disc pl-4 space-y-0.5">
        {items.slice(0, 5).map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
