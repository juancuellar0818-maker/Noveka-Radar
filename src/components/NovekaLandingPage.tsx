"use client";

import React, { useState } from "react";
import localFont from "next/font/local";
import Link from "next/link";
import { Lock } from "lucide-react";
import { AppointmentModal } from "./AppointmentModal";
import { WebExamplesSection } from "./WebExamplesSection";
import { DemoEnVivo } from "./landing/DemoEnVivo";
import { PlanesNoveka } from "./landing/PlanesNoveka";
import { PublicidadIA } from "./landing/PublicidadIA";
import { Calculadora } from "./landing/Calculadora";
import { WhatsAppIcon } from "@/plantillas/comun/WhatsAppIcon";
import { ASESORIA_LABEL, PLANES, planLabel, publicidadSolaLabel } from "@/lib/planes";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/site";
import "./landing/landing.css";

/** Mona Sans (OFL), autoalojada. Títulos en ancho expandido y texto en ancho normal. */
const mona = localFont({
  src: "./landing/fuentes/MonaSans.woff2",
  weight: "200 900",
  display: "swap",
  variable: "--f-mona",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const AVANZADO_LABEL = planLabel(PLANES.find((p) => p.id === "avanzado")!);

const ENLACES = [
  { href: "#soluciones", label: "Qué hacemos" },
  { href: "#ejemplos-web", label: "Ejemplos" },
  { href: "#calculadora-roi", label: "Calculadora" },
  { href: "#planes", label: "Precios" },
  { href: "#publicidad", label: "Publicidad" },
];

/** El recorrido de un cliente. Es una secuencia real: primero busca, luego escribe, después vuelve. */
const RECORRIDO = [
  {
    momento: "Te buscan",
    pieza: "Página web",
    texto: "Una página rápida, hecha para tu negocio y lista para aparecer en Google. Quien llega entiende qué vendes y te escribe con un toque.",
  },
  {
    momento: "Te escriben",
    pieza: "Asistente con IA",
    texto: "Contesta WhatsApp a cualquier hora con tus precios, tus horarios y tu forma de hablar. Agenda la cita y te pasa la conversación cuando hace falta una persona.",
  },
  {
    momento: "Vuelven",
    pieza: "CRM",
    texto: "Cada cliente queda con su nombre, lo que pidió y lo que sigue. Si alguien no cerró, el sistema te avisa para que lo retomes.",
  },
];

export function NovekaLandingPage() {
  const [abierto, setAbierto] = useState(false);
  const [conPublicidad, setConPublicidad] = useState(false);
  const [plan, setPlan] = useState(ASESORIA_LABEL);

  const agendar = (p: string = ASESORIA_LABEL, publicidad = false) => {
    setPlan(p);
    setConPublicidad(publicidad);
    setAbierto(true);
  };

  return (
    <div className={`nv ${mona.variable}`}>
      <a href="#contenido" className="nv-skip">Saltar al contenido</a>

      <header className="nv-head">
        <a href="#inicio" className="nv-logo">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V5l14 14V5" /></svg>
          Noveka
        </a>
        <nav aria-label="Secciones">
          {ENLACES.map((e) => <a key={e.href} href={e.href}>{e.label}</a>)}
        </nav>
        <div className="nv-head-end">
          <Link href="/aliados" className="nv-aliados" aria-label="Acceso de aliados">
            <Lock aria-hidden="true" /> <span>Aliados</span>
          </Link>
          <button type="button" className="nv-btn nv-btn-blue nv-btn-sm" onClick={() => agendar()}>Agendar</button>
        </div>
      </header>

      <main id="contenido">
        <DemoEnVivo>
          <h1>Tu negocio contesta aunque ya hayas cerrado</h1>
          <p className="nv-lead">
            Hacemos la página web, el asistente de WhatsApp con IA y el CRM de negocios colombianos.
            El cliente escribe, recibe respuesta y queda anotado sin que tú cojas el celular.
          </p>
          <div className="nv-actions">
            <button type="button" className="nv-btn nv-btn-blue" onClick={() => agendar()}>Agendar una llamada</button>
            <a href="#planes" className="nv-btn nv-btn-line">Ver precios</a>
          </div>
          <p className="nv-from">Somos de Cali y trabajamos con negocios de toda Colombia.</p>
        </DemoEnVivo>

        <section id="soluciones" className="nv-sec nv-rec" aria-labelledby="rec-titulo">
          <h2 id="rec-titulo">Acompañamos a tu cliente de principio a fin</h2>
          <ol>
            {RECORRIDO.map((r) => (
              <li key={r.momento}>
                <h3>{r.momento}</h3>
                <p className="nv-rec-pieza">{r.pieza}</p>
                <p>{r.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <WebExamplesSection />
        <Calculadora onAgendar={() => agendar()} />
        <PlanesNoveka onElegir={(p) => agendar(p)} />
        <PublicidadIA
          onSola={() => agendar(publicidadSolaLabel())}
          onConPlan={() => agendar(AVANZADO_LABEL, true)}
        />

        <section className="nv-sec nv-fin" aria-labelledby="fin-titulo">
          <h2 id="fin-titulo">Cuéntanos qué te preguntan todos los días</h2>
          <p>Con eso te decimos qué se puede automatizar y qué no vale la pena.</p>
          <div className="nv-actions">
            <a
              className="nv-btn nv-btn-white"
              href={whatsappLink("Hola Noveka, quiero contarles sobre mi negocio.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="nv-wa" /> Escribir al {WHATSAPP_DISPLAY}
            </a>
            <button type="button" className="nv-btn nv-btn-line" onClick={() => agendar()}>Agendar una llamada</button>
          </div>
        </section>
      </main>

      <footer className="nv-foot">
        <p><strong>Noveka</strong> Páginas web, asistentes con IA y CRM. Cali, Colombia.</p>
        <p>
          <Link href="/aliados">Acceso de aliados</Link>
          <span>© 2026 Noveka</span>
        </p>
      </footer>

      <a
        href={whatsappLink("Hola Noveka, quiero información sobre sus servicios.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir a Noveka por WhatsApp"
        className="nv-float"
      >
        <WhatsAppIcon className="nv-wa" />
      </a>

      <AppointmentModal isOpen={abierto} initialPlan={plan} initialPublicidad={conPublicidad} onClose={() => setAbierto(false)} />
    </div>
  );
}
