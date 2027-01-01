"use client";

import React, { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { PUBLICIDAD, formatCOP } from "@/lib/planes";

/** Fragmentos de videos que Noveka ya produjo. No son trabajos de clientes. */
const MUESTRAS = [
  { id: "dato", nombre: "Dato curioso", alt: "Gato ilustrado en una ventana de noche" },
  { id: "historia", nombre: "Historia animada", alt: "Celador ilustrado en la portería de un edificio" },
  { id: "producto", nombre: "Producto en 3D", alt: "Hamburguesa en 3D sobre fondo rojo oscuro" },
];

/** Se reproduce una vez al entrar en pantalla (menos de 5 s, sin sonido). Con movimiento reducido queda la imagen. */
function Muestra({ id, nombre, alt }: (typeof MUESTRAS)[number]) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <li>
      <video ref={ref} src={`/publicidad/${id}.mp4`} poster={`/publicidad/${id}.webp`} width={480} height={854} muted playsInline preload="none" role="img" aria-label={alt} />
      <span>{nombre}</span>
    </li>
  );
}

function Precio({ valor }: { valor: number | null }) {
  return valor === null ? (
    <p className="nv-pub-price"><strong>Te lo cotizamos</strong></p>
  ) : (
    <p className="nv-pub-price"><strong>{formatCOP(valor)}</strong> al mes</p>
  );
}

export function PublicidadIA({ onSola, onConPlan }: { onSola: () => void; onConPlan: () => void }) {
  return (
    <section id="publicidad" className="nv-sec nv-pub" aria-labelledby="pub-titulo">
      <div className="nv-pub-top">
        <div className="nv-pub-text">
          <h2 id="pub-titulo">Publicidad con IA para tus redes</h2>
          <p className="nv-lead">
            Hacemos los videos de tu negocio con inteligencia artificial, sin que tengas que grabar ni salir en cámara.
          </p>
          <ul className="nv-pub-list">
            {PUBLICIDAD.features.map((f) => (
              <li key={f}><Check aria-hidden="true" />{f}</li>
            ))}
          </ul>
        </div>
        <div>
          <ul className="nv-pub-clips">
            {MUESTRAS.map((m) => <Muestra key={m.id} {...m} />)}
          </ul>
          <p className="nv-note">Son videos que hicimos para las redes de Noveka.</p>
        </div>
      </div>

      <div className="nv-pub-opts">
        <div>
          <h3>Solo la publicidad</h3>
          <p>No necesitas tener página ni asistente con nosotros.</p>
          <Precio valor={PUBLICIDAD.priceSolo} />
          <button type="button" className="nv-btn nv-btn-line" onClick={onSola}>Pedir solo la publicidad</button>
        </div>
        <div>
          <h3>Sumada a un plan</h3>
          <p>Con el Básico, el Avanzado o el Premium, aparte de su precio.</p>
          <Precio valor={PUBLICIDAD.priceConPlan} />
          <button type="button" className="nv-btn nv-btn-blue" onClick={onConPlan}>Sumarla a mi plan</button>
        </div>
      </div>
      <p className="nv-note nv-pub-nota">
        La inversión en pauta no está incluida. Si quieres pagar anuncios en Instagram o TikTok, ese dinero lo pones tú
        directamente en la plataforma.
      </p>
    </section>
  );
}
