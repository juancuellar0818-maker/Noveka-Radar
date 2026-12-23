"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { SECTORES, TEMAS, type Registro, type Sector, type Tema } from "./conversaciones";

interface Mensaje {
  de: "cliente" | "ia";
  texto: string;
}

interface Fila extends Registro {
  id: number;
  hora: string;
}

const FILAS_INICIALES: Fila[] = [
  { id: -1, hora: "8:12 p. m.", nombre: "Laura Gómez", canal: "WhatsApp", pidio: "Cambio de cita", sigue: "Viernes, 9:00 a. m." },
  { id: -2, hora: "7:35 p. m.", nombre: "Carlos Mendoza", canal: "Página web", pidio: "Información de servicios", sigue: "Llamarlo mañana" },
];

function sinMovimiento() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** 9:47 p. m. y de ahí en adelante, un par de minutos por conversación. */
function horaDe(n: number) {
  return `9:${String(Math.min(59, 47 + n * 2)).padStart(2, "0")} p. m.`;
}

/**
 * Demo de la landing: el visitante escribe como cliente, el asistente contesta y la
 * conversación queda anotada en el CRM. Corre sola una vez al cargar. Todo es ficticio.
 */
export function DemoEnVivo({ children }: { children: React.ReactNode }) {
  const [sector, setSector] = useState<Sector>("clinica");
  const [mensajes, setMensajes] = useState<Mensaje[]>([{ de: "cliente", texto: SECTORES.clinica.temas.cita.pregunta }]);
  const [escribiendo, setEscribiendo] = useState(true);
  const [ocupado, setOcupado] = useState(true);
  const [filas, setFilas] = useState<Fila[]>(FILAS_INICIALES);
  const [vuelta, setVuelta] = useState(0);

  const timers = useRef<number[]>([]);
  const contador = useRef(0);
  const scroll = useRef<HTMLDivElement>(null);

  const limpiar = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const correr = useCallback(
    (s: Sector, tema: Tema) => {
      limpiar();
      const conv = SECTORES[s].temas[tema];
      const n = contador.current++;
      setVuelta(n);
      const registrar = () => {
        setFilas((prev) => [{ id: n, hora: horaDe(n), ...conv.registro }, ...prev.filter((f) => f.id !== n)].slice(0, 4));
        setOcupado(false);
      };
      setOcupado(true);
      setMensajes([{ de: "cliente", texto: conv.pregunta }]);

      if (sinMovimiento()) {
        setMensajes([
          { de: "cliente", texto: conv.pregunta },
          ...conv.turnos.map((texto, i): Mensaje => ({ de: i % 2 ? "cliente" : "ia", texto })),
        ]);
        setEscribiendo(false);
        registrar();
        return;
      }

      let t = 500;
      conv.turnos.forEach((texto, i) => {
        const esIa = i % 2 === 0;
        if (esIa) timers.current.push(window.setTimeout(() => setEscribiendo(true), t));
        t += esIa ? 1100 : 1300;
        timers.current.push(
          window.setTimeout(() => {
            setEscribiendo(false);
            setMensajes((prev) => [...prev, { de: esIa ? "ia" : "cliente", texto }]);
          }, t)
        );
        t += 250;
      });
      timers.current.push(window.setTimeout(registrar, t + 250));
    },
    [limpiar]
  );

  useEffect(() => {
    contador.current = 0;
    correr("clinica", "cita");
    return limpiar;
  }, [correr, limpiar]);

  useEffect(() => {
    const el = scroll.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [mensajes, escribiendo]);

  const datos = SECTORES[sector];

  return (
    <>
      <section className="nv-hero" id="inicio">
        <div className="nv-hero-text">{children}</div>

        <div className="nv-demo" id="demo-interactiva">
          <div className="nv-tabs" role="group" aria-label="Tipo de negocio de la demo">
            {(Object.keys(SECTORES) as Sector[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === sector}
                onClick={() => {
                  setSector(s);
                  correr(s, "cita");
                }}
              >
                {SECTORES[s].tab}
              </button>
            ))}
          </div>

          <div className="nv-chat">
            <div className="nv-chat-head">
              <div>
                <strong>{datos.negocio}</strong>
                <span>Ya cerró, pero contesta</span>
              </div>
              <time>{horaDe(vuelta)}</time>
            </div>

            <div className="nv-chat-body" ref={scroll} role="log" aria-label="Conversación de ejemplo" tabIndex={0}>
              {mensajes.map((m, i) => (
                <p key={`${vuelta}-${i}`} className={`nv-msg nv-msg-${m.de}`}>
                  <span className="sr-only">{m.de === "ia" ? "Asistente: " : "Cliente: "}</span>
                  {m.texto}
                </p>
              ))}
              {escribiendo && (
                <p className="nv-msg nv-msg-ia nv-typing" aria-hidden="true">
                  <i /><i /><i />
                </p>
              )}
            </div>

            <div className="nv-chat-ask">
              <p>Escríbele tú:</p>
              {TEMAS.map((tema) => (
                <button key={tema} type="button" disabled={ocupado} onClick={() => correr(sector, tema)}>
                  {datos.temas[tema].pregunta}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="nv-crm" aria-labelledby="crm-titulo">
        <div className="nv-crm-head">
          <h2 id="crm-titulo">Y al otro día lo encuentras anotado</h2>
          <button
            type="button"
            className="nv-textbtn"
            onClick={() => {
              contador.current = 0;
              setFilas(FILAS_INICIALES);
              setSector("clinica");
              correr("clinica", "cita");
            }}
          >
            <RotateCcw aria-hidden="true" /> Repetir la demo
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th scope="col">Hora</th>
              <th scope="col">Cliente</th>
              <th scope="col">Qué pidió</th>
              <th scope="col">Qué sigue</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.id} className={f.id >= 0 ? "nv-row-new" : undefined}>
                <td>{f.hora}</td>
                <td>
                  <strong>{f.nombre}</strong>
                  <span>{f.canal}</span>
                </td>
                <td>{f.pidio}</td>
                <td>{f.sigue}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="nv-note">Demo con negocios, nombres y datos de ejemplo.</p>
      </section>
    </>
  );
}
