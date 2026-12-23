import React from "react";
import { Check, Minus } from "lucide-react";
import { COMPARATIVO, PLANES, formatCOP, planLabel, porDia } from "@/lib/planes";

/**
 * Tabla de precios. El plan más completo va primero, el recomendado al centro y más grande,
 * y cada precio lleva su equivalente por día junto al total y a la forma de cobro.
 */
export function PlanesNoveka({ onElegir }: { onElegir: (plan: string) => void }) {
  return (
    <section id="planes" className="nv-sec nv-planes" aria-labelledby="planes-titulo">
      <div className="nv-sec-head">
        <h2 id="planes-titulo">Cuánto cuesta, en pesos colombianos</h2>
        <p>Los tres incluyen la instalación, la capacitación de tu equipo y soporte directo con nosotros.</p>
      </div>

      <div className="nv-plan-grid">
        {PLANES.map((p) => (
          <article key={p.id} className={`nv-plan${p.featured ? " nv-plan-top" : ""}`} aria-labelledby={`plan-${p.id}`}>
            {p.featured && <p className="nv-plan-tag">El que recomendamos</p>}
            <h3 id={`plan-${p.id}`}>{p.name}</h3>
            <p className="nv-plan-who">{p.forWho}</p>
            <p className="nv-plan-price">
              {p.prefix && <span>{p.prefix}</span>}
              <strong>{formatCOP(p.price)}</strong>
            </p>
            <p className="nv-plan-day">Son unos {porDia(p.price)} al día durante un año</p>
            <p className="nv-plan-bill">{p.billing}</p>
            <button type="button" className={p.featured ? "nv-btn nv-btn-white" : "nv-btn nv-btn-line"} onClick={() => onElegir(planLabel(p))}>
              {p.cta}
            </button>
            <ul>
              {p.features.map((f) => (
                <li key={f}>
                  <Check aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="nv-plan-time">Listo en {p.delivery}</p>
          </article>
        ))}
      </div>

      <div className="nv-compare">
        <h3>Qué cambia entre uno y otro</h3>
        <table>
          <thead>
            <tr>
              <td />
              {PLANES.map((p) => (
                <th key={p.id} scope="col" className={p.featured ? "nv-col-top" : undefined}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARATIVO.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.values.map((v, i) => (
                  <td key={PLANES[i].id} className={PLANES[i].featured ? "nv-col-top" : undefined}>
                    {typeof v === "string" ? v : v ? (
                      <><Check aria-hidden="true" className="nv-yes" /><span className="sr-only">Sí</span></>
                    ) : (
                      <><Minus aria-hidden="true" className="nv-no" /><span className="sr-only">No</span></>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
