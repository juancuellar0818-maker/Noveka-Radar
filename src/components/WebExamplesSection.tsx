"use client";

import React, { useState } from "react";
import Link from "next/link";
import { STYLES } from "@/plantillas/registry";
import { getBusiness } from "@/plantillas/negocios";
import { whatsappLink } from "@/lib/site";

/**
 * Sección pública "Ejemplos de web". En computador es una lista grande con vista previa que
 * cambia al pasar el cursor o el foco; en celular, tarjetas que se deslizan de lado.
 */
export function WebExamplesSection() {
  const [activo, setActivo] = useState(STYLES[0].slug);
  const wa = whatsappLink("Hola Noveka, vi los ejemplos de web y quiero una para mi negocio.");

  return (
    <section id="ejemplos-web" className="nv-sec nv-ej" aria-labelledby="ejemplos-web-titulo">
      <div className="nv-sec-head">
        <h2 id="ejemplos-web-titulo">Tu página no tiene que parecerse a la de nadie</h2>
        <p>
          Seis estilos para negocios locales. Entra a cualquiera, cámbiale los colores y ponle tu logo.
          Los negocios son ficticios.
        </p>
      </div>

      <div className="nv-ej-grid">
        <ul className="nv-ej-list">
          {STYLES.map((s) => {
            const biz = getBusiness(s.defaultBusiness);
            return (
              <li key={s.slug}>
                <Link
                  href={`/ejemplos/${s.slug}`}
                  data-active={s.slug === activo}
                  onMouseEnter={() => setActivo(s.slug)}
                  onFocus={() => setActivo(s.slug)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/ejemplos/${s.slug}-movil.webp`} alt="" width={390} height={844} loading="lazy" decoding="async" />
                  <span className="nv-ej-name">{s.name}</span>
                  <span className="nv-ej-biz">{biz?.category}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="nv-ej-stage" aria-hidden="true">
          {STYLES.map((s) => (
            <div key={s.slug} data-active={s.slug === activo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="nv-ej-desk" src={`/ejemplos/${s.slug}-desktop.webp`} alt="" width={1440} height={900} loading="lazy" decoding="async" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="nv-ej-phone" src={`/ejemplos/${s.slug}-movil.webp`} alt="" width={390} height={844} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>

      <p className="nv-ej-cta">
        ¿Ya viste cuál va contigo?{" "}
        <a href={wa} target="_blank" rel="noopener noreferrer">Pídela por WhatsApp</a>
      </p>
    </section>
  );
}
