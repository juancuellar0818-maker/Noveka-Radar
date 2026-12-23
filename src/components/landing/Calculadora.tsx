"use client";

import React, { useMemo, useState } from "react";
import { PLANES, formatCOP } from "@/lib/planes";

const AVANZADO = PLANES.find((p) => p.id === "avanzado")!;

/** Calculadora de ventas perdidas por contestar tarde. Todos los supuestos se dicen en pantalla. */
export function Calculadora({ onAgendar }: { onAgendar: () => void }) {
  const [mensajes, setMensajes] = useState(25);
  const [ticket, setTicket] = useState(180000);
  const [demora, setDemora] = useState(30);

  const r = useMemo(() => {
    const perdida = Math.round(mensajes * 26 * (demora / 100) * 0.25 * ticket);
    const recuperable = Math.round(perdida * 0.5);
    const dias = Math.max(1, Math.round((AVANZADO.price / recuperable) * 30));
    return { perdida, recuperable, dias };
  }, [mensajes, ticket, demora]);

  const campos = [
    { id: "calc-mensajes", label: "Mensajes que recibes al día", valor: `${mensajes}`, min: 5, max: 150, step: 5, value: mensajes, set: setMensajes },
    { id: "calc-ticket", label: "Lo que te deja una venta promedio", valor: formatCOP(ticket), min: 50000, max: 2000000, step: 10000, value: ticket, set: setTicket },
    { id: "calc-demora", label: "Clientes a los que les contestas tarde", valor: `${demora} %`, min: 10, max: 60, step: 5, value: demora, set: setDemora },
  ];

  return (
    <section id="calculadora-roi" className="nv-sec nv-calc" aria-labelledby="calc-titulo">
      <div className="nv-calc-in">
        <h2 id="calc-titulo">¿Cuánto se te va por contestar tarde?</h2>
        {campos.map((c) => (
          <div key={c.id} className="nv-field">
            <label htmlFor={c.id}>{c.label}</label>
            <output htmlFor={c.id}>{c.valor}</output>
            <input
              id={c.id}
              type="range"
              className="noveka-slider"
              min={c.min}
              max={c.max}
              step={c.step}
              value={c.value}
              aria-valuetext={c.valor}
              onChange={(e) => c.set(Number(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div className="nv-calc-out">
        <p>Podrías estar perdiendo</p>
        <strong>{formatCOP(r.perdida)}</strong>
        <p>al mes en ventas</p>
        <p className="nv-calc-sub">
          Si recuperas la mitad, son <b>{formatCOP(r.recuperable)}</b> al mes. Con eso, el plan Avanzado
          ({formatCOP(AVANZADO.price)}) se paga en {r.dias > 90 ? "más de 90 días" : r.dias === 1 ? "un día" : `unos ${r.dias} días`}.
        </p>
        <button type="button" className="nv-btn nv-btn-blue" onClick={onAgendar}>Revisar mi caso</button>
        <p className="nv-note">
          Es un estimado, no una promesa. Supone 26 días de trabajo al mes y que se pierde 1 de cada 4 clientes
          a los que se les contesta tarde.
        </p>
      </div>
    </section>
  );
}
