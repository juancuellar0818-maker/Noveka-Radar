// Visuales 2D del Anuncio Pro. Cada uno es una receta: compone su plano dentro del rectángulo del
// sujeto (layout), anima con curvas que van de inicio a fin del plano y sincroniza con la voz.
import React from "react";
import { AbsoluteFill } from "remotion";
import { norm } from "./diseno.js";
import { clamp, Ctx, ease, hexA, Icono, IconoVidrio, mezclar, rect, rng, suave, TEXTO, tramo, Trazo, Vidrio } from "./ui";

type Props = { ctx: Ctx; caja: ReturnType<typeof rect> };
const fuenteUI = "Inter Tight";

/** Momento (s, relativo al plano) en que la voz dice una palabra del plano. */
export function cuando(ctx: Ctx, palabra: string, defecto = 0.3) {
  if (typeof palabra !== "string" || !palabra) return defecto * ctx.dur;
  const w = (ctx.p.palabras ?? []).find((x: any) => norm(String(x.w ?? "")) === norm(String(palabra ?? "")));
  return w ? w.t0 : defecto * ctx.dur;
}
const Texto: React.FC<{ children: React.ReactNode; tam: number; color?: string; peso?: number; style?: React.CSSProperties }> = ({ children, tam, color = TEXTO.alto, peso = 600, style }) => (
  <div style={{ fontFamily: fuenteUI, fontWeight: peso, fontSize: tam, color, letterSpacing: -0.2, lineHeight: 1.15, ...style }}>{children}</div>
);
const Caja: React.FC<{ caja: Props["caja"]; children: React.ReactNode; style?: React.CSSProperties }> = ({ caja, children, style }) => (
  <div style={{ position: "absolute", left: caja.x, top: caja.y, width: caja.w, height: caja.h, ...style }}>{children}</div>
);
const Badge: React.FC<{ n: number; color: string; tam?: number; style?: React.CSSProperties }> = ({ n, color, tam = 46, style }) => (
  <div style={{ position: "absolute", minWidth: tam, height: tam, borderRadius: tam, background: color, color: "#0B0F17", fontFamily: fuenteUI, fontWeight: 800, fontSize: tam * 0.55, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px", boxShadow: `0 0 24px ${hexA(color, 0.5)}`, ...style }}>{n}</div>
);

// ── Fila de clientes: tú atiendes; las notificaciones se acumulan ──
const FilaClientes: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const mensajes: string[] = ctx.p.textos?.mensajes ?? ["¿Lo tienen en azul?", "¿Cuánto vale?", "¿Hola? 👀"];
  const n = mensajes.filter((_, i) => t > dur * (0.12 + i * 0.24)).length;
  const s = caja.w / 760;
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: 0, top: caja.h * 0.18, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <Vidrio style={{ left: 0, top: 0, width: 400, height: 470 }} radio={36}>
          <div style={{ position: "absolute", left: 40, top: 40, display: "flex", gap: 22, alignItems: "flex-end" }}>
            <Icono nombre="persona" tam={150} color={TEXTO.alto} k={tramo(t, 0, 0.7)} ancho={1.3} />
            <Icono nombre="persona" tam={110} color={TEXTO.medio} k={tramo(t, 0.15, 0.7)} ancho={1.3} />
          </div>
          <svg width={400} height={60} style={{ position: "absolute", left: 0, top: 230 }}><Trazo d="M30 30 H370" k={tramo(t, 0.2, 0.6)} color={hexA("#FFFFFF", 0.35)} ancho={2} /></svg>
          <Texto tam={40} peso={800} style={{ position: "absolute", left: 40, top: 300 }}>{ctx.p.textos?.estado ?? "Atendiendo"}</Texto>
          <Texto tam={30} color={TEXTO.medio} style={{ position: "absolute", left: 40, top: 352 }}>{ctx.p.textos?.sub ?? "en el mostrador"}</Texto>
        </Vidrio>
      </div>
      <div style={{ position: "absolute", left: caja.w * 0.53, top: caja.h * 0.04, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <Vidrio style={{ left: 0, top: 0, width: 330, height: 640 }} radio={48} tinte={paleta.acento}>
          <div style={{ position: "absolute", left: 26, top: 28 }}><Icono nombre="chat" tam={44} color={TEXTO.medio} /></div>
          {mensajes.map((m, i) => {
            const k = tramo(t, dur * (0.12 + i * 0.24), 0.45, "back-suave");
            return (
              <div key={i} style={{ position: "absolute", left: 22, top: 110 + i * 150, width: 286, opacity: clamp(k * 2), transform: `translateY(${(1 - k) * 30}px) scale(${0.9 + 0.1 * k})`, transformOrigin: "0 0" }}>
                <Vidrio style={{ position: "relative", width: 286, height: 118 }} radio={24}>
                  <Texto tam={30} style={{ position: "absolute", left: 22, top: 20, width: 250 }}>{m}</Texto>
                  <Texto tam={22} color={TEXTO.medio} style={{ position: "absolute", right: 20, bottom: 12 }}>sin leer</Texto>
                </Vidrio>
              </div>
            );
          })}
        </Vidrio>
        {n > 0 && <Badge n={n} color={paleta.acento} tam={64} style={{ right: -24, top: -24, transform: `scale(${0.8 + 0.2 * ease("resorte", (t - dur * (0.12 + (n - 1) * 0.24)) / 0.4)})` }} />}
      </div>
    </Caja>
  );
};

// ── Inventario + lupa: recorre y tacha; "Azul: ?" queda sin confirmar ──
const InventarioLupa: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const filas = [["Negro", "4"], ["Blanco", "2"], ["Verde", "0"], ["Gris", "1"], ["Azul", "?"]];
  const alto = 112, s = Math.min(caja.w / 760, caja.h / 760);
  const recorrido = ease("cubic-inout", clamp(t / (dur * 0.85)));
  const yLupa = 150 + recorrido * (filas.length - 1) * alto;
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ position: "relative", width: 700, height: 740 }} radio={40}>
          <Texto tam={30} color={TEXTO.medio} style={{ position: "absolute", left: 48, top: 40, letterSpacing: 4, textTransform: "uppercase" }}>Inventario</Texto>
          <Texto tam={52} peso={800} style={{ position: "absolute", left: 48, top: 80 }}>Celular 128 GB</Texto>
          {filas.map(([c, n], i) => {
            const y = 190 + i * alto;
            const pasada = yLupa > y + 40;
            const kTacha = clamp((yLupa - (y + 40)) / 90);
            const esAzul = c === "Azul";
            return (
              <div key={c} style={{ position: "absolute", left: 48, top: y, width: 604, height: alto - 14 }}>
                <svg width={604} height={2} style={{ position: "absolute", top: alto - 16 }}><line x1={0} x2={604} y1={1} y2={1} stroke={hexA("#FFFFFF", 0.1)} /></svg>
                <div style={{ position: "absolute", left: 0, top: 26, width: 34, height: 34, borderRadius: 34, background: { Negro: "#1D1D20", Blanco: "#EDEDED", Verde: "#4D6B4F", Gris: "#8A8F98", Azul: "#2F6BFF" }[c], border: "1px solid rgba(255,255,255,0.3)" }} />
                <Texto tam={40} style={{ position: "absolute", left: 60, top: 20, opacity: pasada && !esAzul ? 0.45 : 1 }}>{c}</Texto>
                <Texto tam={44} peso={800} color={esAzul ? paleta.acento : TEXTO.alto} style={{ position: "absolute", right: 0, top: 16, opacity: pasada && !esAzul ? 0.45 : 1, transform: esAzul ? `scale(${1 + 0.25 * ease("resorte", (t - dur * 0.8) / 0.5)})` : undefined }}>{n}</Texto>
                {!esAzul && (
                  <svg width={604} height={80} style={{ position: "absolute", left: 0, top: 0 }}><Trazo d="M0 42 L 604 38" k={kTacha} color={hexA(paleta.acento, 0.85)} ancho={3} /></svg>
                )}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 420, top: yLupa - 90, transform: `rotate(${mezclar(-8, 6, recorrido)}deg)` }}>
            <div style={{ position: "absolute", left: 18, top: 18, width: 132, height: 132, borderRadius: 132, backdropFilter: "blur(2px) brightness(1.25)", background: hexA(paleta.acento, 0.08) }} />
            <Icono nombre="lupa" tam={200} color={TEXTO.alto} ancho={1.2} k={tramo(t, 0, 0.5)} />
          </div>
        </Vidrio>
      </div>
    </Caja>
  );
};

// ── Calle: el trazo cruza de tu tienda a la del frente ──
const CalleFrente: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const s = Math.min(caja.w / 760, caja.h / 860);
  const k = ease("cubic-inout", clamp((t - dur * 0.15) / (dur * 0.65)));
  const path = "M 170 690 C 200 520, 420 560, 470 430 S 600 250, 600 210";
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 760, height: 860, transform: `translate(-50%,-50%) scale(${s})` }}>
        <svg width={760} height={860} style={{ position: "absolute", overflow: "visible" }}>
          {/* Calle en perspectiva: dos bordes que se dibujan y franjas */}
          <Trazo d="M 40 520 L 720 330" k={tramo(t, 0, 0.6)} color={hexA("#FFFFFF", 0.35)} ancho={2} />
          <Trazo d="M 40 640 L 720 450" k={tramo(t, 0.1, 0.6)} color={hexA("#FFFFFF", 0.35)} ancho={2} />
          {[0, 1, 2, 3, 4].map((i) => <Trazo key={i} d={`M ${110 + i * 130} ${562 - i * 36} l 60 -17`} k={tramo(t, 0.2 + i * 0.05, 0.3)} color={hexA("#FFFFFF", 0.22)} ancho={5} />)}
          <Trazo d={path} k={k} color={paleta.acento} ancho={6} extra={{ opacity: 0.9 }} />
        </svg>
        <div style={{ position: "absolute", left: 20, top: 600 }}>
          <Icono nombre="tienda" tam={300} color={hexA(TEXTO.alto, 1 - 0.55 * k)} ancho={1.1} k={tramo(t, 0, 0.6)} />
          <Texto tam={38} color={TEXTO.medio} style={{ marginTop: -6, opacity: 1 - 0.4 * k }}>Tu tienda</Texto>
        </div>
        <div style={{ position: "absolute", left: 470, top: -60 }}>
          <Icono nombre="tienda" tam={280} color={mezclar(0, 1, k) > 0.85 ? paleta.acento : TEXTO.alto} ancho={1.1} k={tramo(t, 0.2, 0.6)} />
          <Texto tam={38} color={TEXTO.medio}>La del frente</Texto>
        </div>
        {/* El cliente: un punto que recorre el trazo */}
        <svg width={760} height={860} style={{ position: "absolute", overflow: "visible" }}>
          <path id="ruta" d={path} fill="none" stroke="none" />
          <circle r={18} fill={paleta.acento} style={{ offsetPath: `path("${path}")`, offsetDistance: `${k * 100}%`, filter: `drop-shadow(0 0 14px ${paleta.acento})` } as any} />
        </svg>
      </div>
    </Caja>
  );
};

// ── Catálogo: barrido de luz por la cuadrícula; se detiene en el azul ──
const CatalogoEscaneo: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const r = rng(ctx.p.semilla);
  const colores = ["#1D1D20", "#E9E6E0", "#4D6B4F", "#8A8F98", "#B98C7A", "#2F6BFF", "#D9CBB8", "#3F3F5A", "#A13D3D"];
  const orden = colores.map((c, i) => ({ c, i, o: r() })).sort((a, b) => a.o - b.o).map((x) => x.c);
  const iAzul = orden.indexOf("#2F6BFF");
  const cols = 3, tam = Math.min(caja.w, caja.h * 0.9) / 3.25;
  const k = ease("quint-inout", clamp(t / (dur * 0.7)));
  const fila = Math.floor(iAzul / cols), col = iAzul % cols;
  const scanY = k * (fila + 0.5) * (tam * 1.08);
  const fin = clamp((t - dur * 0.7) / 0.35);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: (caja.w - tam * 3.16) / 2, top: (caja.h - tam * 3.24) / 2, width: tam * 3.16, height: tam * 3.24 }}>
        {orden.map((c, i) => {
          const x = (i % cols) * tam * 1.08, y = Math.floor(i / cols) * tam * 1.08;
          const esta = i === iAzul;
          const dim = fin * (esta ? 0 : 0.6);
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: tam, height: tam, opacity: 1 - dim, transform: `scale(${esta ? 1 + 0.08 * ease("resorte", fin) : 1})` }}>
              <Vidrio style={{ inset: 0, border: esta && fin > 0 ? `2px solid ${paleta.acento}` : undefined }} radio={tam * 0.16}>
                <div style={{ position: "absolute", left: tam * 0.33, top: tam * 0.14, width: tam * 0.34, height: tam * 0.58, borderRadius: tam * 0.06, background: `linear-gradient(160deg, ${c}, ${hexA("#000000", 0.4)})`, border: "1px solid rgba(255,255,255,0.25)" }} />
                <div style={{ position: "absolute", left: tam * 0.14, right: tam * 0.14, bottom: tam * 0.1, height: 6, borderRadius: 3, background: hexA("#FFFFFF", 0.18) }} />
              </Vidrio>
              {esta && fin > 0.2 && <div style={{ position: "absolute", right: -14, top: -14 }}><Badge n={"✓" as any} color={paleta.acento} tam={54} /></div>}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: -30, right: -30, top: scanY - 60, height: 120, background: `linear-gradient(180deg, transparent, ${hexA(paleta.acento, 0.28)} 50%, transparent)`, opacity: 1 - fin, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: -30, right: -30, top: scanY, height: 2, background: paleta.acento, opacity: (1 - fin) * 0.9, boxShadow: `0 0 18px ${paleta.acento}` }} />
        <div style={{ position: "absolute", left: col * tam * 1.08, top: -60 }} />
      </div>
    </Caja>
  );
};

// ── Cinta curva con iconos de vidrio (referencia) ──
const ICONO_DE: Record<string, string> = { foto: "foto", color: "color", disponibilidad: "stock", menu: "menu", horario: "horario", mesa: "mesa" };
const ETIQUETA_DE: Record<string, [string, string]> = { foto: ["Foto", "real"], color: ["Color", "exacto"], disponibilidad: ["Stock", "al día"], menu: ["Menú", "del día"], horario: ["Horario", "de hoy"], mesa: ["Mesa", "libre"] };
const CintaIconos: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const anclas: string[] = (ctx.p.ancla ?? []).map(norm).filter((a: string) => ICONO_DE[a]);
  const r = rng(ctx.p.semilla);
  const curv = 0.18 + r() * 0.2, inv = r() > 0.5 ? 1 : -1;
  const Wc = caja.w, Hc = caja.h;
  const y0 = Hc * 0.55;
  const yA = Hc * 0.82, yB = Hc * 0.18; // la cinta sube en diagonal
  const d = `M -120 ${yA + 60} C ${Wc * 0.3} ${yA - inv * Hc * curv * 0.5}, ${Wc * 0.6} ${yB + inv * Hc * curv * 0.5}, ${Wc + 120} ${yB - 60}`;
  const kCinta = tramo(t, 0, 0.9);
  const tam = Math.min(190, Wc / (anclas.length + 1.2));
  void y0;
  return (
    <Caja caja={caja}>
      <svg width={Wc} height={Hc} style={{ position: "absolute", overflow: "visible", transform: "perspective(1200px) rotateX(18deg)" }}>
        <defs>
          <linearGradient id="gcinta" x1="0" x2="1">
            <stop offset="0" stopColor={hexA(paleta.acento2, 0.0)} /><stop offset="0.3" stopColor={hexA(paleta.acento2, 0.55)} /><stop offset="0.7" stopColor={hexA(paleta.acento, 0.6)} /><stop offset="1" stopColor={hexA(paleta.acento, 0.0)} />
          </linearGradient>
        </defs>
        <Trazo d={d} k={kCinta} color="url(#gcinta)" ancho={120} extra={{ strokeLinecap: "butt", opacity: 0.55 }} />
        <Trazo d={d} k={kCinta} color={hexA("#FFFFFF", 0.35)} ancho={1.5} extra={{ transform: "translate(0,-60)" }} />
        <Trazo d={d} k={kCinta} color={hexA("#FFFFFF", 0.18)} ancho={1.5} extra={{ transform: "translate(0,60)" }} />
      </svg>
      {anclas.map((a, i) => {
        const t0 = Math.min(cuando(ctx, a, 0.2 + i * 0.2) - 0.25, 0.3 + i * 0.32); // nunca una cinta vacía
        const k = ease("back-suave", clamp((t - t0) / 0.55));
        const fx = (i + 1) / (anclas.length + 1);
        const x = fx * Wc - tam / 2;
        const yCurva = mezclar(yA, yB, fx) - tam / 2 - 40;
        const activo = clamp((t - t0) / 0.3) * (1 - clamp((t - t0 - 0.9) / 0.5)) ;
        const [e1, e2] = ETIQUETA_DE[a];
        return (
          <div key={a} style={{ position: "absolute", left: x + (1 - k) * 260, top: yCurva - (1 - k) * 40, width: tam, opacity: clamp(k * 1.6) }}>
            <IconoVidrio nombre={ICONO_DE[a]} tam={tam} paleta={paleta} k={k} activo={activo} style={{ position: "relative" }} />
            <div style={{ position: "absolute", top: tam + 18, width: tam + 80, left: -40, textAlign: "center" }}>
              <span style={{ fontFamily: tip.sans, fontSize: tip.escala.S * 0.85, color: TEXTO.alto }}>{e1} </span>
              <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: tip.escala.S, color: paleta.acento }}>{e2}</span>
            </div>
          </div>
        );
      })}
    </Caja>
  );
};

// ── Lista de precios oficial (va junto a la etiqueta 3D) ──
export const ListaPrecios: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const filas: [string, string, boolean][] = ctx.p.textos?.filas ?? [["Celular 128 GB", "$1.299.000", true], ["Celular 128 GB", "$1.150.000", false], ["Funda", "$49.000", true]];
  const s = Math.min(caja.w / 780, caja.h / 340);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ position: "relative", width: 780, height: 340 }} radio={34}>
          <Texto tam={24} color={TEXTO.medio} style={{ position: "absolute", left: 40, top: 28, letterSpacing: 4, textTransform: "uppercase" }}>Lista oficial</Texto>
          <div style={{ position: "absolute", right: 30, top: 22, padding: "4px 14px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.3)", fontFamily: fuenteUI, fontSize: 20, color: TEXTO.medio }}>Ejemplo</div>
          {filas.map(([n, p, ok], i) => {
            const t0 = dur * (0.15 + i * 0.18);
            const k = tramo(t, t0, 0.4);
            return (
              <div key={i} style={{ position: "absolute", left: 40, top: 86 + i * 80, width: 700, height: 70, opacity: clamp(k * 1.5), transform: `translateX(${(1 - k) * 30}px)` }}>
                <Texto tam={34} color={TEXTO.medio} style={{ position: "absolute", left: 0, top: 14 }}>{n}</Texto>
                <Texto tam={40} peso={800} color={ok ? TEXTO.alto : hexA(TEXTO.alto, 0.5)} style={{ position: "absolute", right: 80, top: 10 }}>{p}</Texto>
                {!ok && <svg width={260} height={60} style={{ position: "absolute", right: 70, top: 0 }}><Trazo d="M10 34 L 250 28" k={tramo(t, t0 + 0.35, 0.35)} color="#FF6B6B" ancho={4} /></svg>}
                {ok && <div style={{ position: "absolute", right: 0, top: 6 }}><Icono nombre="check" tam={52} color={paleta.acento} k={tramo(t, t0 + 0.3, 0.4)} ancho={2.4} /></div>}
              </div>
            );
          })}
        </Vidrio>
      </div>
    </Caja>
  );
};

// ── Traspaso: la conversación viaja del asistente a ti ──
const Traspaso: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  // La semilla decide el sentido del traspaso (espejo) y la curva del cable.
  const r = rng(ctx.p.semilla + 17);
  const espejo = r() > 0.5, tension = 160 + r() * 200;
  const s = Math.min(caja.w / 760, caja.h / 860);
  const X = (x: number, w = 0) => (espejo ? 760 - x - w : x);
  const d = `M ${X(250)} 330 C ${X(250 + tension)} 360, ${X(510 - tension)} 520, ${X(510)} 560`;
  const k = ease("cubic-inout", clamp((t - dur * 0.15) / (dur * 0.45)));
  const llega = clamp((t - dur * 0.55) / 0.3);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 760, height: 860, transform: `translate(-50%,-50%) scale(${s})` }}>
        <svg width={760} height={860} style={{ position: "absolute", overflow: "visible" }}>
          <Trazo d={d} k={k} color={hexA(paleta.acento, 0.85)} ancho={5} />
          <circle r={16} fill={paleta.acento} style={{ offsetPath: `path("${d}")`, offsetDistance: `${k * 100}%`, filter: `drop-shadow(0 0 14px ${paleta.acento})` } as any} />
        </svg>
        <Vidrio style={{ left: X(10, 420), top: 40, width: 420, height: 300 }} radio={36} fuerte>
          <div style={{ position: "absolute", left: 36, top: 34 }}><Icono nombre="bot" tam={96} color={TEXTO.alto} k={tramo(t, 0, 0.6)} /></div>
          <Texto tam={44} peso={800} style={{ position: "absolute", left: 36, top: 150 }}>Asistente</Texto>
          <Texto tam={32} color={TEXTO.medio} style={{ position: "absolute", left: 36, top: 206, opacity: tramo(t, 0.25, 0.5) }}>{ctx.p.textos?.cita ?? "“No lo sé con certeza”"}</Texto>
        </Vidrio>
        <Vidrio style={{ left: X(320, 430), top: 530, width: 430, height: 300, border: `1px solid ${hexA(paleta.acento, 0.3 + 0.6 * llega)}`, boxShadow: `0 0 ${70 * llega}px ${hexA(paleta.acento, 0.35 * llega)}, 0 30px 60px rgba(0,0,0,0.45)` }} radio={36} tinte={paleta.acento} fuerte>
          <div style={{ position: "absolute", left: 36, top: 32 }}><Icono nombre="persona" tam={96} color={llega > 0.5 ? paleta.acento : TEXTO.alto} k={tramo(t, 0.1, 0.6)} /></div>
          <div style={{ position: "absolute", right: 36, top: 40, transform: `rotate(${Math.sin(clamp(llega) * Math.PI * 2) * 14 * (1 - llega)}deg)` }}><Icono nombre="campana" tam={64} color={paleta.acento} k={llega} /></div>
          <Texto tam={30} color={TEXTO.medio} style={{ position: "absolute", left: 36, top: 156 }}>{ctx.p.textos?.dueno ?? "Tú, el dueño"}</Texto>
          <div style={{ position: "absolute", left: 36, top: 206, opacity: llega, transform: `translateY(${(1 - llega) * 16}px)` }}>
            <span style={{ fontFamily: tip.sans, fontSize: 48, color: TEXTO.alto }}>{ctx.p.textos?.toca?.[0] ?? "Te toca "}</span>
            <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 54, color: paleta.acento }}>{ctx.p.textos?.toca?.[1] ?? "a ti"}</span>
          </div>
        </Vidrio>
      </div>
    </Caja>
  );
};

// ── Barras en perspectiva con desenfoque (estilo app de bienestar digital) ──
const BarrasPerspectiva: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const r = rng(ctx.p.semilla);
  const n = 6, destacada = Math.floor(r() * 2) + 2;
  const alturas = Array.from({ length: n }, (_, i) => (i === destacada ? 1 : 0.35 + r() * 0.45));
  const giro = -24 - r() * 14, incl = 56 + r() * 8;
  const ancho = 120, sep = 170;
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h * 0.72, perspective: 1600 }}>
        <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `rotateX(${incl}deg) rotateZ(${giro}deg)` }}>
          {/* Piso con retícula fina */}
          <div style={{ position: "absolute", left: -480, top: -480, width: 960, height: 960, backgroundImage: `linear-gradient(${hexA("#FFFFFF", 0.06)} 1px, transparent 1px), linear-gradient(90deg, ${hexA("#FFFFFF", 0.06)} 1px, transparent 1px)`, backgroundSize: "64px 64px", maskImage: "radial-gradient(circle, black 30%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, black 30%, transparent 70%)" }} />
          {alturas.map((a, i) => {
            const k = tramo(t, dur * 0.05 + i * 0.12, 0.9, "back-suave");
            const h = 430 * a * k;
            const x = (i - (n - 1) / 2) * sep;
            const esta = i === destacada;
            const prof = Math.abs(i - destacada);
            const col = esta ? paleta.acento : hexA("#FFFFFF", 0.22);
            return (
              <div key={i} style={{ position: "absolute", left: x - ancho / 2, top: -ancho / 2, width: ancho, height: ancho, transformStyle: "preserve-3d" }}>
                {/* cara superior (se eleva) y frente */}
                <div style={{ position: "absolute", inset: 0, transform: `translateZ(${h}px)`, filter: `blur(${esta ? 0 : prof * 1.3}px)`, background: esta ? paleta.acento : hexA("#FFFFFF", 0.34), borderRadius: 10, boxShadow: esta ? `0 0 60px ${hexA(paleta.acento, 0.6)}` : undefined }} />
                <div style={{ position: "absolute", left: 0, top: ancho, width: ancho, height: h, transformOrigin: "0 0", transform: `rotateX(90deg)`, filter: `blur(${esta ? 0 : prof * 1.3}px)`, background: `linear-gradient(0deg, ${hexA(esta ? paleta.acento2 : "#FFFFFF", esta ? 0.9 : 0.08)}, ${esta ? paleta.acento : hexA("#FFFFFF", 0.2)})`, borderRadius: "0 0 10px 10px", border: `1px solid ${hexA("#FFFFFF", 0.15)}` }} />
                <div style={{ position: "absolute", left: ancho, top: 0, width: h, height: ancho, transformOrigin: "0 0", transform: `rotateY(90deg)`, filter: `blur(${esta ? 0 : prof * 1.3}px)`, background: `linear-gradient(90deg, ${hexA(esta ? paleta.acento2 : "#FFFFFF", esta ? 0.7 : 0.05)}, ${hexA(esta ? paleta.acento : "#FFFFFF", esta ? 0.75 : 0.12)})` }} />
                <div style={{ position: "absolute", left: 0, top: ancho + 16, width: ancho, textAlign: "center", fontFamily: fuenteUI, fontWeight: 700, fontSize: 30, color: esta ? paleta.acento : TEXTO.medio }}>{i + 1}</div>
                {void col}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: caja.h * 0.02, opacity: tramo(t, dur * 0.45, 0.5) }}>
        <span style={{ fontFamily: tip.sans, fontSize: tip.escala.S, color: TEXTO.alto }}>Pieza {destacada + 1}: </span>
        <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: tip.escala.S * 1.1, color: paleta.acento }}>asistente</span>
      </div>
    </Caja>
  );
};

// ── Retícula de seis piezas de vidrio ──
const ReticulaPiezas: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const r = rng(ctx.p.semilla);
  const destacada = Math.floor(r() * 6);
  const nombres = ["catalogo", "chat", "horario", "bot", "etiqueta", "campana"];
  const iconos = nombres.map((_, i) => (i === destacada ? "bot" : nombres[i] === "bot" ? "menu" : nombres[i]));
  const tam = Math.min(caja.w / 3.4, caja.h / 2.6);
  const gx = (caja.w - tam * 3.3) / 2, gy = (caja.h - tam * 2.2) / 2;
  const fin = tramo(t, dur * 0.55, 0.5);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${mezclar(22, 12, suave(t / dur))}deg)` }}>
        <svg width={caja.w} height={caja.h} style={{ position: "absolute" }}>
          {[0, 1, 2, 3].map((i) => <Trazo key={i} d={`M ${gx + i * tam * 1.15 - 12} ${gy - 30} V ${gy + tam * 2.2 + 30}`} k={tramo(t, i * 0.05, 0.6)} color={hexA("#FFFFFF", 0.08)} ancho={1} />)}
        </svg>
        {iconos.map((ic, i) => {
          const x = gx + (i % 3) * tam * 1.15, y = gy + Math.floor(i / 3) * tam * 1.15;
          const k = tramo(t, 0.08 * i, 0.6, "back-suave");
          const esta = i === destacada;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y + (1 - k) * 40, opacity: clamp(k * 1.5) * (esta ? 1 : 1 - 0.55 * fin), transform: `scale(${esta ? 1 + 0.08 * ease("resorte", fin) : 1})` }}>
              <IconoVidrio nombre={ic === "catalogo" ? "menu" : ic} tam={tam} paleta={paleta} k={k} activo={esta ? fin : 0} style={{ position: "relative" }} />
              <div style={{ position: "absolute", left: 14, top: 10, fontFamily: fuenteUI, fontWeight: 700, fontSize: 24, color: TEXTO.medio }}>{i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: -10, opacity: fin }}>
        <span style={{ fontFamily: tip.sans, fontSize: tip.escala.S, color: TEXTO.alto }}>Esta es la del </span>
        <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: tip.escala.S * 1.1, color: paleta.acento }}>asistente</span>
      </div>
    </Caja>
  );
};

// ── Notificación con la pregunta exacta ──
const Notificacion: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const tx = ctx.p.textos ?? {};
  const pregunta: string = tx.pregunta ?? ctx.p.texto2d ?? "¿Tienen mesa para cuatro?";
  const kIn = tramo(t, 0.05, 0.6, "back-suave");
  const tEscribe = cuando(ctx, tx.palabraEscribe ?? "tienen", 0.35);
  const kFoto = tx.foto ? tramo(t, cuando(ctx, "foto", 0.3) - 0.1, 0.5, "back-suave") : 0;
  const letras = Math.round(clamp((t - tEscribe + 0.1) / 0.7) * pregunta.length);
  const s = Math.min(caja.w / 760, 1.2);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h * 0.45, transform: `translate(-50%,-50%) scale(${s}) translateY(${(1 - kIn) * -140}px)`, opacity: clamp(kIn * 1.4) }}>
        <Vidrio style={{ position: "relative", width: 740, height: 300 }} radio={44} fuerte>
          <div style={{ position: "absolute", left: 36, top: 36, width: 84, height: 84, borderRadius: 22, background: `linear-gradient(140deg, ${paleta.acento}, ${paleta.acento2})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icono nombre="chat" tam={52} color="#0B0F17" ancho={2} />
          </div>
          <Texto tam={34} peso={800} style={{ position: "absolute", left: 146, top: 40 }}>{tx.titulo ?? "Cliente nuevo"}</Texto>
          <Texto tam={26} color={TEXTO.medio} style={{ position: "absolute", right: 40, top: 46 }}>ahora</Texto>
          {tx.foto && (
            <div style={{ position: "absolute", right: 36, top: 96, width: 150, height: 170, borderRadius: 20, overflow: "hidden", transform: `scale(${0.6 + 0.4 * kFoto})`, opacity: clamp(kFoto * 1.5), background: `linear-gradient(160deg, ${hexA(paleta.acento, 0.85)}, ${paleta.acento2})`, boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
              {/* Silueta de un corte (dibujo propio, no una foto real) */}
              <svg viewBox="0 0 150 170" width={150} height={170}>
                <path d="M75 36c-26 0-42 18-42 44 0 22 6 40 2 62h80c-4-22 2-40 2-62 0-26-16-44-42-44z" fill="#1A0F14" opacity={0.85} />
                <ellipse cx={75} cy={86} rx={22} ry={27} fill="#F2D3C2" />
                <path d="M53 80c6-20 38-26 46-2-14-8-30-8-46 2z" fill="#1A0F14" />
                <path d="M40 170c4-26 18-36 35-36s31 10 35 36z" fill="#F2D3C2" opacity={0.9} />
              </svg>
            </div>
          )}
          <Texto tam={46} peso={600} style={{ position: "absolute", left: 146, top: 100, width: tx.foto ? 390 : 560 }}>
            {letras > 0 ? pregunta.slice(0, letras) : <span style={{ color: TEXTO.medio }}>escribiendo…</span>}
          </Texto>
        </Vidrio>
      </div>
      <div style={{ position: "absolute", left: caja.w / 2 - 300, top: caja.h * 0.45 + 200 * s, width: 600, opacity: 0.6 * kIn }}>
        {[0, 1].map((i) => <Vidrio key={i} style={{ position: "relative", marginTop: 14, width: 600 - i * 60, marginLeft: i * 30, height: 40, opacity: 0.5 - i * 0.2 }} radio={20} />)}
      </div>
      {void dur}
    </Caja>
  );
};

// ── Dos chats: la pregunta salta al otro restaurante ──
const DosChats: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const tx = ctx.p.textos ?? {};
  const [nomA, nomB] = tx.nombres ?? ["Tu restaurante", "Otro restaurante"];
  const s = Math.min(caja.w / 780, caja.h / 900);
  const k = ease("quint-inout", clamp((t - dur * 0.2) / (dur * 0.45)));
  const resp = tramo(t, dur * 0.7, 0.4, "back-suave");
  const x = mezclar(70, 420, k), y = mezclar(250, 600, k) - Math.sin(k * Math.PI) * 160;
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 780, height: 900, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ left: 0, top: 60, width: 420, height: 380, opacity: 1 - 0.4 * k }} radio={36}>
          <Texto tam={30} peso={800} style={{ position: "absolute", left: 30, top: 26 }}>{nomA}</Texto>
          <Texto tam={24} color={TEXTO.medio} style={{ position: "absolute", left: 30, top: 66 }}>sin responder · 12 min</Texto>
        </Vidrio>
        <Vidrio style={{ left: 360, top: 420, width: 420, height: 420, border: `1px solid ${hexA(paleta.acento, 0.2 + 0.6 * resp)}` }} radio={36} tinte={paleta.acento}>
          <Texto tam={30} peso={800} style={{ position: "absolute", left: 30, top: 26 }}>{nomB}</Texto>
          <Texto tam={24} color={paleta.acento} style={{ position: "absolute", left: 30, top: 66, opacity: resp }}>en línea</Texto>
          <div style={{ position: "absolute", left: 30, top: 300, opacity: clamp(resp * 1.5), transform: `scale(${0.8 + 0.2 * resp})`, transformOrigin: "0 100%" }}>
            <div style={{ padding: "16px 24px", borderRadius: 24, background: hexA(paleta.acento, 0.9), color: "#0B0F17", fontFamily: fuenteUI, fontWeight: 700, fontSize: 30 }}>{tx.respuesta ?? "¡Sí, te esperamos!"}</div>
          </div>
        </Vidrio>
        <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${mezclar(-3, 2, k)}deg)` }}>
          <div style={{ padding: "18px 26px", borderRadius: 26, background: "rgba(255,255,255,0.92)", color: "#0B0F17", fontFamily: fuenteUI, fontWeight: 700, fontSize: 32, boxShadow: "0 20px 40px rgba(0,0,0,0.4)", whiteSpace: (tx.pregunta ?? "").length > 24 ? "normal" : "nowrap", maxWidth: 420 }}>{tx.pregunta ?? "¿Tienen mesa para cuatro?"}</div>
        </div>
      </div>
    </Caja>
  );
};

// ── Riel de comandas que se llena ──
const RielComandas: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const r = rng(ctx.p.semilla);
  const n = 6, s = Math.min(caja.w / 800, caja.h / 760);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 800, height: 760, transform: `translate(-50%,-50%) scale(${s})` }}>
        <svg width={800} height={100} style={{ position: "absolute", top: 120 }}>
          <defs><linearGradient id="riel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E5E7EB" /><stop offset="0.5" stopColor="#6B7280" /><stop offset="1" stopColor="#D1D5DB" /></linearGradient></defs>
          <rect x={0} y={30} width={800 * tramo(t, 0, 0.6)} height={16} rx={8} fill="url(#riel)" />
        </svg>
        {Array.from({ length: n }, (_, i) => {
          const t0 = dur * 0.06 + i * dur * 0.13;
          const k = tramo(t, t0, 0.5, "back-suave");
          const x = 30 + i * 125, rot = (r() - 0.5) * 8;
          return (
            <div key={i} style={{ position: "absolute", left: x + (1 - k) * 600, top: 150, width: 150, height: 300 + r() * 80, opacity: clamp(k * 2), transform: `rotate(${rot * k}deg)`, transformOrigin: "50% 0", background: "linear-gradient(180deg,#FBFAF6,#ECE8DF)", borderRadius: "4px 4px 2px 2px", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", padding: 14 }}>
              <div style={{ fontFamily: fuenteUI, fontWeight: 800, fontSize: 26, color: "#1F2937" }}>#{23 + i}</div>
              {Array.from({ length: 5 }, (_, j) => <div key={j} style={{ height: 8, width: `${50 + r() * 45}%`, background: "#9CA3AF", borderRadius: 4, marginTop: 16 }} />)}
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 10, bottom: 20, filter: "blur(1.5px)", opacity: 0.8 }}>
          <Icono nombre="telefono" tam={130} color={TEXTO.medio} ancho={1.2} />
          <Badge n={Math.max(1, Math.round(tramo(t, 0, dur) * 4))} color={paleta.acento} tam={44} style={{ right: 8, top: 6 }} />
        </div>
      </div>
    </Caja>
  );
};

// ── Reloj: arco de 7:00 a 7:32 y "visto" ──
const RelojEspera: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const k = ease("cubic-inout", clamp((t - dur * 0.08) / (dur * 0.7)));
  const R = Math.min(caja.w, caja.h) * 0.36;
  const min = Math.round(k * 32);
  const ang = (k * 32 / 60) * Math.PI * 2;
  const cx = caja.w / 2, cy = caja.h * 0.45;
  const arco = `M ${cx} ${cy - R} A ${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${cx + R * Math.sin(ang)} ${cy - R * Math.cos(ang)}`;
  const visto = tramo(t, dur * 0.8, 0.35, "back-suave");
  return (
    <Caja caja={caja}>
      <svg width={caja.w} height={caja.h} style={{ position: "absolute", overflow: "visible" }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={hexA("#FFFFFF", 0.1)} strokeWidth={22} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={cx + Math.sin(a) * (R - 46)} y1={cy - Math.cos(a) * (R - 46)} x2={cx + Math.sin(a) * (R - 30)} y2={cy - Math.cos(a) * (R - 30)} stroke={hexA("#FFFFFF", 0.3)} strokeWidth={3} strokeLinecap="round" />; })}
        {k > 0.001 && <path d={arco} fill="none" stroke={paleta.acento} strokeWidth={22} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${hexA(paleta.acento, 0.6)})` }} />}
        <line x1={cx} y1={cy} x2={cx + Math.sin(ang) * (R - 70)} y2={cy - Math.cos(ang) * (R - 70)} stroke={TEXTO.alto} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, width: caja.w, top: cy - tip.escala.L * 0.6, textAlign: "center", fontFamily: tip.sans, fontSize: tip.escala.L * 0.8, color: TEXTO.alto, fontVariantNumeric: "tabular-nums" }}>{ctx.p.textos?.reloj ? (k < 0.5 ? ctx.p.textos.reloj[0] : ctx.p.textos.reloj[1]) : `7:${String(min).padStart(2, "0")}`}</div>
      <div style={{ position: "absolute", left: cx - 220, top: cy + R + 40, opacity: clamp(visto * 1.5), transform: `scale(${0.85 + 0.15 * visto})` }}>
        <Vidrio style={{ position: "relative", width: 440, height: 96 }} radio={28}>
          <Texto tam={32} style={{ position: "absolute", left: 30, top: 26 }}>{ctx.p.textos?.visto ?? "Visto 7:32 p. m."}</Texto>
          <div style={{ position: "absolute", right: 26, top: 22, display: "flex" }}><Icono nombre="check" tam={44} color={paleta.acento} k={visto} /><Icono nombre="check" tam={44} color={paleta.acento} k={visto} style={{ marginLeft: -26 }} /></div>
        </Vidrio>
      </div>
    </Caja>
  );
};

// ── Carta con plato agotado ──
const MenuAgotado: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const items: [string, boolean][] = tx.items ?? [["Hamburguesa clásica", true], ["Combo doble", false], ["Papas grandes", true], ["Malteada", true]];
  const [tit1, tit2] = tx.titulo ?? ["La", "carta"];
  const s = Math.min(caja.w / 640, caja.h / 700);
  const tTacha = cuando(ctx, "no", 0.45);
  const kT = tramo(t, tTacha, 0.4);
  const sello = tramo(t, tTacha + 0.35, 0.45, "resorte");
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ position: "relative", width: 620, height: 660 }} radio={38}>
          <div style={{ position: "absolute", left: 44, top: 40 }}>
            <span style={{ fontFamily: tip.sans, fontSize: 52, color: TEXTO.alto }}>{tit1} </span>
            <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 60, color: paleta.acento }}>{tit2}</span>
          </div>
          {items.map(([n, hay], i) => (
            <div key={i} style={{ position: "absolute", left: 44, top: 170 + i * 112, width: 532, opacity: tramo(t, i * 0.08, 0.4) }}>
              <Texto tam={38} color={!hay ? hexA(TEXTO.alto, mezclar(1, 0.45, kT)) : TEXTO.alto}>{n}</Texto>
              <div style={{ height: 1, background: hexA("#FFFFFF", 0.1), marginTop: 26 }} />
              {!hay && <svg width={420} height={60} style={{ position: "absolute", left: -8, top: -4 }}><Trazo d="M0 28 L 330 24" k={kT} color={paleta.acento} ancho={4} /></svg>}
              {!hay && (
                <div style={{ position: "absolute", right: 0, top: -14, padding: "8px 18px", border: `3px solid ${paleta.acento}`, borderRadius: 12, color: paleta.acento, fontFamily: fuenteUI, fontWeight: 800, fontSize: 28, transform: `rotate(-6deg) scale(${sello})`, opacity: clamp(sello) }}>{tx.sello ?? "HOY NO HAY"}</div>
              )}
            </div>
          ))}
        </Vidrio>
      </div>
      {void dur}
    </Caja>
  );
};

// ── Burbujas de chat de vidrio (van sobre el celular 3D en "chat-vidrio") ──
export const BurbujasChat: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const tPreg = 0.15, tResp = Math.min(dur * 0.55, 1.3);
  const kP = tramo(t, tPreg, 0.45, "back-suave"), kR = tramo(t, tResp, 0.5, "back-suave");
  const escribiendo = t > tPreg + 0.4 && t < tResp;
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: 0, top: caja.h * 0.08, opacity: clamp(kP * 1.5), transform: `translateX(${(1 - kP) * -60}px)` }}>
        <Vidrio style={{ position: "relative", width: 520, height: 110 }} radio={30} fuerte>
          <Texto tam={34} style={{ position: "absolute", left: 28, top: 22 }}>{ctx.p.textos?.chatPregunta ?? "¿Tienen mesa para 4?"}</Texto>
          <Texto tam={22} color={TEXTO.medio} style={{ position: "absolute", right: 24, bottom: 10 }}>7:00:01</Texto>
        </Vidrio>
      </div>
      {escribiendo && <div style={{ position: "absolute", right: 0, top: caja.h * 0.3, fontFamily: fuenteUI, fontSize: 30, color: TEXTO.medio }}>escribiendo…</div>}
      <div style={{ position: "absolute", right: 0, top: caja.h * 0.28, opacity: clamp(kR * 1.5), transform: `translateX(${(1 - kR) * 60}px)` }}>
        <div style={{ position: "relative", width: 560, padding: "22px 28px 40px", borderRadius: 30, background: `linear-gradient(150deg, ${hexA(paleta.acento, 0.95)}, ${hexA(paleta.acento2, 0.95)})`, boxShadow: `0 20px 50px rgba(0,0,0,0.45), 0 0 40px ${hexA(paleta.acento, 0.35)}` }}>
          <Texto tam={34} color="#0B0F17" peso={700}>{ctx.p.textos?.chatRespuesta ?? "Sí, a las 7:30 hay mesa para 4. ¿Te la aparto?"}</Texto>
          <Texto tam={22} color="#0B0F17" style={{ position: "absolute", right: 24, bottom: 10, opacity: 0.7 }}>7:00:04</Texto>
        </div>
      </div>
    </Caja>
  );
};

/** Vitrina dibujada (va detrás de la caja 3D como textura del fondo). */
export function dibujarVitrina(g: CanvasRenderingContext2D, w: number, h: number, acento: string, k: number) {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 4; g.lineCap = "round";
  const lin = (x0: number, y0: number, x1: number, y1: number, kk: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * clamp(kk), y0 + (y1 - y0) * clamp(kk)); g.stroke(); };
  lin(w * 0.08, h * 0.15, w * 0.92, h * 0.15, k * 2); lin(w * 0.08, h * 0.85, w * 0.92, h * 0.85, k * 2 - 0.2);
  lin(w * 0.08, h * 0.15, w * 0.08, h * 0.85, k * 2 - 0.4); lin(w * 0.92, h * 0.15, w * 0.92, h * 0.85, k * 2 - 0.4);
  [0.38, 0.6].forEach((y, i) => lin(w * 0.08, h * y, w * 0.92, h * y, k * 2 - 0.5 - i * 0.2));
  // celulares en las repisas (siluetas)
  for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 6; i++) {
    const a = clamp(k * 3 - 1 - (fila * 6 + i) * 0.04);
    if (a <= 0) continue;
    g.globalAlpha = a;
    const x = w * (0.13 + i * 0.13), y = h * (0.19 + fila * 0.225);
    g.fillStyle = fila === 1 && i === 3 ? acento : "rgba(255,255,255,0.16)";
    g.beginPath(); (g as any).roundRect(x, y, w * 0.07, h * 0.16, 10); g.fill();
    g.globalAlpha = 1;
  }
}


// ── Agenda con cupos: la respuesta del asistente trae precios (ejemplo) y los cupos libres se encienden ──
const AgendaCupos: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const r = rng(ctx.p.semilla + 31);
  const precios: [string, string][] = tx.precios ?? [];
  const dias: string[] = tx.dias ?? ["Hoy", "Mañana"];
  const horas = ["9:00", "10:30", "12:00", "2:00", "3:30", "5:00"];
  const libres = dias.map(() => horas.map(() => r() > 0.55));
  libres.forEach((d) => { if (!d.some(Boolean)) d[Math.floor(r() * horas.length)] = true; });
  const s = Math.min(caja.w / 760, caja.h / 900);
  const kResp = tramo(t, 0.1, 0.55, "back-suave");
  const tCupos = cuando(ctx, tx.palabraCupos ?? "cupos", dur * 0.45);
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 760, height: 900, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ left: 0, top: 0, width: 760, height: precios.length ? 330 : 230, opacity: clamp(kResp * 1.4), transform: `translateY(${(1 - kResp) * 40}px)` }} radio={40} fuerte tinte={paleta.acento}>
          <div style={{ position: "absolute", left: 36, top: 30 }}><Icono nombre="bot" tam={64} color={paleta.acento} k={kResp} /></div>
          <Texto tam={32} peso={800} style={{ position: "absolute", left: 120, top: 38 }}>Asistente</Texto>
          <div style={{ position: "absolute", right: 34, top: 34, padding: "4px 14px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.3)", fontFamily: fuenteUI, fontSize: 22, color: TEXTO.medio }}>Ejemplo</div>
          {!precios.length && <Texto tam={40} peso={600} style={{ position: "absolute", left: 36, top: 140, width: 680, opacity: tramo(t, 0.3, 0.4) }}>{tx.respuesta ?? "Tengo estos cupos libres:"}</Texto>}
          {precios.map(([n, v], i) => (
            <div key={i} style={{ position: "absolute", left: 36, right: 36, top: 130 + i * 86, display: "flex", justifyContent: "space-between", opacity: tramo(t, 0.35 + i * 0.18, 0.4), transform: `translateX(${(1 - tramo(t, 0.35 + i * 0.18, 0.5, "expo-out")) * 30}px)` }}>
              <Texto tam={38}>{n}</Texto><Texto tam={38} peso={800} color={paleta.acento}>{v}</Texto>
            </div>
          ))}
        </Vidrio>
        {dias.map((d, j) => (
          <div key={j} style={{ position: "absolute", left: 0, top: 400 + j * 250, width: 760 }}>
            <div style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 46, color: TEXTO.alto, opacity: tramo(t, tCupos - 0.3 + j * 0.15, 0.4) }}>{d}</div>
            <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
              {horas.map((h, i) => {
                const on = libres[j][i] ? tramo(t, tCupos + j * 0.25 + i * 0.07, 0.35, "back-suave") : 0;
                const k0 = tramo(t, tCupos - 0.3 + j * 0.15 + i * 0.03, 0.35);
                return (
                  <div key={i} style={{ width: 112, height: 112, borderRadius: 22, border: `1px solid ${libres[j][i] ? hexA(paleta.acento, 0.25 + 0.7 * on) : "rgba(255,255,255,0.1)"}`, background: libres[j][i] ? hexA(paleta.acento, 0.08 + 0.3 * on) : "rgba(255,255,255,0.03)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: k0, transform: `scale(${0.9 + 0.1 * k0 + 0.04 * on})`, boxShadow: on ? `0 0 ${30 * on}px ${hexA(paleta.acento, 0.35 * on)}` : "none" }}>
                    <Texto tam={28} peso={700} color={libres[j][i] ? TEXTO.alto : hexA(TEXTO.medio, 0.5)} style={{ textDecoration: libres[j][i] ? "none" : "line-through" }}>{h}</Texto>
                    <Texto tam={18} color={libres[j][i] ? paleta.acento : hexA(TEXTO.medio, 0.5)} style={{ marginTop: 4 }}>{libres[j][i] ? "libre" : "ocupado"}</Texto>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Caja>
  );
};

// ── Recordatorio de cita: el asistente recuerda, la clienta confirma y la silla queda reservada ──
const RecordatorioCita: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const s = Math.min(caja.w / 760, caja.h / 900);
  const tRec = cuando(ctx, "recuerda", 0.3), tConf = cuando(ctx, "confirma", dur * 0.55);
  const kTarj = tramo(t, 0.05, 0.5, "back-suave");
  const kRec = tramo(t, tRec - 0.15, 0.45, "back-suave");
  const kConf = tramo(t, tConf - 0.1, 0.45, "back-suave");
  const kSilla = tramo(t, tConf + 0.2, 0.6, "cubic-inout");
  return (
    <Caja caja={caja}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: 760, height: 900, transform: `translate(-50%,-50%) scale(${s})` }}>
        <Vidrio style={{ left: 0, top: 0, width: 760, height: 210, opacity: clamp(kTarj * 1.4), transform: `translateY(${(1 - kTarj) * -40}px)` }} radio={38} fuerte>
          <div style={{ position: "absolute", left: 36, top: 44 }}><Icono nombre="calendario" tam={110} color={paleta.acento} k={kTarj} ancho={1.4} /></div>
          <Texto tam={28} color={TEXTO.medio} style={{ position: "absolute", left: 180, top: 50 }}>{tx.etiqueta ?? "Cita de mañana"}</Texto>
          <div style={{ position: "absolute", left: 180, top: 92 }}>
            <span style={{ fontFamily: tip.sans, fontSize: 62, color: TEXTO.alto }}>{tx.hora ?? "4:00"} </span>
            <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 62, color: paleta.acento }}>{tx.periodo ?? "p. m."}</span>
          </div>
        </Vidrio>
        <div style={{ position: "absolute", left: 0, top: 270, maxWidth: 600, opacity: clamp(kRec * 1.4), transform: `translateX(${(1 - kRec) * -60}px)` }}>
          <div style={{ padding: "22px 30px", borderRadius: "30px 30px 30px 8px", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)", fontFamily: fuenteUI, fontSize: 36, fontWeight: 600, color: TEXTO.alto, lineHeight: 1.25 }}>{tx.recordatorio ?? "Hola, te recordamos tu cita de mañana a las 4:00 p. m. ¿Nos confirmas?"}</div>
        </div>
        <div style={{ position: "absolute", right: 0, top: 500, opacity: clamp(kConf * 1.4), transform: `translateX(${(1 - kConf) * 60}px) scale(${0.85 + 0.15 * kConf})`, transformOrigin: "100% 100%" }}>
          <div style={{ padding: "22px 30px", borderRadius: "30px 30px 8px 30px", background: hexA(paleta.acento, 0.92), fontFamily: fuenteUI, fontSize: 38, fontWeight: 800, color: "#0B0F17" }}>{tx.confirma ?? "Sí, confirmo"} ✓</div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 660, width: 760, display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 170, height: 170, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${hexA(paleta.acento, 0.2 + 0.7 * kSilla)}`, background: hexA(paleta.acento, 0.05 + 0.2 * kSilla), boxShadow: `0 0 ${50 * kSilla}px ${hexA(paleta.acento, 0.4 * kSilla)}` }}>
            <Icono nombre={tx.icono ?? "silla"} tam={110} color={kSilla > 0.5 ? paleta.acento : hexA(TEXTO.alto, 0.5)} k={tramo(t, 0.2, 0.6)} ancho={1.3} />
          </div>
          <div>
            <Texto tam={30} color={TEXTO.medio}>{kSilla > 0.5 ? (tx.objeto ?? "La silla") : (tx.objetoAntes ?? "La silla de las 4:00")}</Texto>
            <div style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 58, color: kSilla > 0.5 ? paleta.acento : TEXTO.medio }}>{kSilla > 0.5 ? (tx.reservada ?? "está reservada") : (tx.vacia ?? "¿quedará vacía?")}</div>
          </div>
        </div>
      </div>
    </Caja>
  );
};

export const VISUALES_2D: Record<string, React.FC<Props>> = {
  "agenda-cupos": AgendaCupos, "recordatorio-cita": RecordatorioCita,
  "fila-clientes": FilaClientes, "inventario-lupa": InventarioLupa, "calle-frente": CalleFrente, "catalogo-escaneo": CatalogoEscaneo,
  "cinta-iconos": CintaIconos, traspaso: Traspaso, "barras-perspectiva": BarrasPerspectiva, "reticula-piezas": ReticulaPiezas,
  notificacion: Notificacion, "dos-chats": DosChats, "riel-comandas": RielComandas, "reloj-espera": RelojEspera, "menu-agotado": MenuAgotado,
};
export { AbsoluteFill };
