// Visuales 2D nuevos del Anuncio Pro (lote "Nichos variados", 2026-12-10). Recetas genéricas:
// todo el contenido sale de `textos` del storyboard, y cada entrada se ancla a una palabra de la voz.
//  - frase-grande: texto cinético (F9), líneas que entran en su palabra; una puede tacharse.
//  - chat-respuesta: el mensaje del cliente y la respuesta EXACTA del asistente (F7).
//  - ficha: tarjeta de datos (cliente, pedido, tallas, inmueble) con filas que se encienden (F10).
//  - diagrama-pasos: pasos encadenados que se encienden en su palabra (F11, "cómo funciona por dentro").
//  - tarjetas: 2–3 tarjetas (opciones, preguntas o un choque de citas).
import React from "react";
import { norm } from "./diseno.js";
import { clamp, Ctx, ease, hexA, Icono, rect, TEXTO, tramo, Vidrio } from "./ui";

type Props = { ctx: Ctx; caja: ReturnType<typeof rect> };
const fuenteUI = "Inter Tight";
/** Momento (s, relativo al plano) en que la voz dice una palabra del plano (o una fracción de la duración). */
function cuando(ctx: Ctx, palabra: string | undefined, defecto: number) {
  if (!palabra) return defecto * ctx.dur;
  const w = (ctx.p.palabras ?? []).find((x: any) => norm(String(x.w ?? "")) === norm(String(palabra ?? "")));
  return w ? w.t0 : defecto * ctx.dur;
}
const Texto: React.FC<{ children: React.ReactNode; tam: number; color?: string; peso?: number; style?: React.CSSProperties }> = ({ children, tam, color = TEXTO.alto, peso = 600, style }) => (
  <div style={{ fontFamily: fuenteUI, fontWeight: peso, fontSize: tam, color, letterSpacing: -0.2, lineHeight: 1.18, ...style }}>{children}</div>
);
const Escala: React.FC<{ caja: Props["caja"]; w: number; h: number; children: React.ReactNode }> = ({ caja, w, h, children }) => {
  const s = Math.min(caja.w / w, caja.h / h);
  return (
    <div style={{ position: "absolute", left: caja.x, top: caja.y, width: caja.w, height: caja.h }}>
      <div style={{ position: "absolute", left: caja.w / 2, top: caja.h / 2, width: w, height: h, transform: `translate(-50%,-50%) scale(${s})` }}>{children}</div>
    </div>
  );
};
const Ejemplo: React.FC<{ k: number; style?: React.CSSProperties }> = ({ k, style }) => (
  <div style={{ position: "absolute", padding: "6px 14px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.28)", fontFamily: fuenteUI, fontWeight: 600, fontSize: 22, color: TEXTO.medio, letterSpacing: 2, textTransform: "uppercase", opacity: k, ...style }}>Datos de ejemplo</div>
);

// ── Texto cinético ──
const FraseGrande: React.FC<Props> = ({ ctx, caja }) => {
  const { t, paleta, tip } = ctx;
  const lineas: any[] = ctx.p.textos?.lineas ?? [{ t: ctx.p.frase }];
  return (
    <div style={{ position: "absolute", left: caja.x, top: caja.y, width: caja.w, height: caja.h, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
      {lineas.map((l, i) => {
        const t0 = cuando(ctx, l.at, 0.08 + i * 0.22);
        const k = tramo(t, t0 - 0.06, 0.55);
        const tam = (l.tam === "L" ? tip.escala.L : l.tam === "S" ? tip.escala.S * 1.3 : tip.escala.M) * (l.escala ?? 1);
        const kT = l.tacha ? tramo(t, cuando(ctx, l.tacha, 0.7), 0.45, "cubic-inout") : 0;
        return (
          <div key={i} style={{ position: "relative", alignSelf: l.alinear === "derecha" ? "flex-end" : "flex-start", opacity: clamp(k * 1.6), transform: `translateY(${(1 - k) * 40}px)`, filter: `blur(${(1 - clamp(k * 1.4)) * 8}px)` }}>
            <span style={{ fontFamily: l.acento ? tip.serif : tip.sans, fontStyle: l.acento ? "italic" : "normal", fontSize: tam, lineHeight: 1.04, color: l.acento ? paleta.acento : l.tenue ? TEXTO.medio : TEXTO.alto, letterSpacing: l.acento ? 0 : -tam * 0.02 }}>{l.t}</span>
            {l.tacha && <div style={{ position: "absolute", left: -6, top: "54%", height: Math.max(6, tam * 0.07), width: `${kT * 104}%`, background: "#FF5A5F", borderRadius: 8, boxShadow: "0 0 18px rgba(255,90,95,0.55)" }} />}
          </div>
        );
      })}
    </div>
  );
};

// ── Chat: cliente pregunta, el asistente responde (mensaje literal) ──
const ChatRespuesta: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta } = ctx;
  const tx = ctx.p.textos ?? {};
  const tP = 0.12, tR = Math.min(cuando(ctx, tx.palabraRespuesta, 0.42), dur * 0.62);
  const kP = tramo(t, tP, 0.45, "back-suave"), kR = tramo(t, tR, 0.55, "back-suave");
  const escribiendo = t > tP + 0.35 && t < tR;
  const puntos = [0, 1, 2].map((i) => 0.25 + 0.75 * tramo(t, tP + 0.35 + i * 0.16, 0.22)); // aparecen una vez (sin bucle)
  const kE = tramo(t, tR + 0.4, 0.5);
  return (
    <Escala caja={caja} w={760} h={900}>
      <Vidrio style={{ position: "absolute", left: 0, top: 0, width: 760, height: 900 }} radio={44}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 760, height: 120, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ position: "absolute", left: 34, top: 30, width: 60, height: 60, borderRadius: 60, background: hexA(paleta.acento, 0.25), border: `1px solid ${hexA(paleta.acento, 0.6)}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icono nombre={tx.icono ?? "chat"} tam={34} color={paleta.acento} /></div>
          <Texto tam={34} peso={800} style={{ position: "absolute", left: 112, top: 26 }}>{tx.nombre ?? "WhatsApp del negocio"}</Texto>
          <Texto tam={24} color={TEXTO.medio} style={{ position: "absolute", left: 112, top: 70 }}>{escribiendo ? "escribiendo…" : tx.estado ?? "en línea"}</Texto>
        </div>
        <div style={{ position: "absolute", left: 34, top: 170, maxWidth: 560, opacity: clamp(kP * 1.5), transform: `translateX(${(1 - kP) * -60}px)` }}>
          <div style={{ padding: "22px 28px 44px", borderRadius: "32px 32px 32px 10px", background: "rgba(255,255,255,0.92)", color: "#0B0F17", fontFamily: fuenteUI, fontWeight: 600, fontSize: 36, lineHeight: 1.22, position: "relative" }}>
            {tx.cliente ?? "¿Tienen disponible?"}
            <span style={{ position: "absolute", right: 22, bottom: 10, fontSize: 22, opacity: 0.55 }}>{tx.hora ?? "10:04 p. m."}</span>
          </div>
        </div>
        {escribiendo && (
          <div style={{ position: "absolute", right: 34, top: 420, padding: "18px 26px", borderRadius: 30, background: hexA(paleta.acento, 0.2), display: "flex", gap: 10 }}>
            {puntos.map((o, i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 16, background: paleta.acento, opacity: o }} />)}
          </div>
        )}
        <div style={{ position: "absolute", right: 34, top: 410, width: 600, opacity: clamp(kR * 1.5), transform: `translateX(${(1 - kR) * 60}px) scale(${0.96 + 0.04 * kR})`, transformOrigin: "100% 0" }}>
          <Texto tam={22} color={paleta.acento} peso={700} style={{ textAlign: "right", marginBottom: 8, letterSpacing: 2, textTransform: "uppercase" }}>{tx.quien ?? "Asistente"}</Texto>
          <div style={{ padding: "24px 30px 46px", borderRadius: "32px 32px 10px 32px", background: `linear-gradient(150deg, ${hexA(paleta.acento, 0.96)}, ${hexA(paleta.acento2, 0.96)})`, color: "#0B0F17", fontFamily: fuenteUI, fontWeight: 700, fontSize: 36, lineHeight: 1.22, position: "relative", boxShadow: `0 24px 60px rgba(0,0,0,0.45), 0 0 50px ${hexA(paleta.acento, 0.3)}` }}>
            {tx.respuesta ?? "Sí, ya te confirmo."}
            <span style={{ position: "absolute", right: 22, bottom: 10, fontSize: 22, opacity: 0.6 }}>{tx.horaRespuesta ?? tx.hora ?? "10:04 p. m."}</span>
          </div>
        </div>
        {tx.ejemplo !== false && <Ejemplo k={kE} style={{ left: 34, bottom: 34 }} />}
      </Vidrio>
    </Escala>
  );
};

// ── Ficha de datos con filas que se encienden ──
const Ficha: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const filas: any[] = tx.filas ?? [];
  const alto = 104, H = 250 + filas.length * alto + 90;
  const kSello = tx.sello ? tramo(t, cuando(ctx, tx.selloAt, 0.78), 0.45, "back-suave") : 0;
  return (
    <Escala caja={caja} w={760} h={H}>
      <Vidrio style={{ position: "absolute", left: 0, top: 0, width: 760, height: H }} radio={40} fuerte>
        <Texto tam={26} color={TEXTO.medio} peso={700} style={{ position: "absolute", left: 46, top: 42, letterSpacing: 4, textTransform: "uppercase", opacity: tramo(t, 0, 0.4) }}>{tx.etiqueta ?? "Ficha"}</Texto>
        <div style={{ position: "absolute", left: 46, top: 84, opacity: tramo(t, 0.08, 0.5), transform: `translateY(${(1 - tramo(t, 0.08, 0.5)) * 20}px)` }}>
          <span style={{ fontFamily: tip.sans, fontSize: 58, color: TEXTO.alto }}>{tx.titulo ?? ""} </span>
          {tx.tituloCursiva && <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 62, color: paleta.acento }}>{tx.tituloCursiva}</span>}
        </div>
        {filas.map((f, i) => {
          const [et, val, estado, at] = f;
          const t0 = cuando(ctx, at, 0.14 + (i / Math.max(1, filas.length)) * 0.6);
          const k = tramo(t, t0, 0.45);
          const y = 210 + i * alto;
          const no = estado === false;
          return (
            <div key={i} style={{ position: "absolute", left: 46, top: y, width: 668, height: alto - 16, opacity: clamp(0.18 + k), transform: `translateX(${(1 - k) * 30}px)` }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: -8, height: 1, background: "rgba(255,255,255,0.1)" }} />
              <Texto tam={30} color={TEXTO.medio} style={{ position: "absolute", left: 0, top: 26 }}>{et}</Texto>
              <Texto tam={38} peso={700} color={no ? hexA("#FFFFFF", 0.45) : TEXTO.alto} style={{ position: "absolute", right: 74, top: 20, textAlign: "right", textDecoration: no ? "line-through" : "none" }}>{val}</Texto>
              {estado !== undefined && estado !== null && (
                <div style={{ position: "absolute", right: 0, top: 18, width: 52, height: 52, borderRadius: 52, background: no ? "rgba(255,90,95,0.18)" : hexA(paleta.acento, 0.2), border: `1px solid ${no ? "rgba(255,90,95,0.7)" : hexA(paleta.acento, 0.8)}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
                  {no ? <div style={{ fontFamily: fuenteUI, fontWeight: 800, fontSize: 30, color: "#FF7A7E" }}>×</div> : <Icono nombre="check" tam={32} color={paleta.acento} k={k} />}
                </div>
              )}
            </div>
          );
        })}
        {tx.ejemplo !== false && <Ejemplo k={tramo(t, dur * 0.3, 0.5)} style={{ left: 46, bottom: 30 }} />}
        {tx.sello && <div style={{ position: "absolute", right: 40, bottom: 26, padding: "10px 22px", border: `4px solid ${paleta.acento}`, borderRadius: 14, color: paleta.acento, fontFamily: fuenteUI, fontWeight: 800, fontSize: 32, letterSpacing: 2, transform: `rotate(-5deg) scale(${0.6 + 0.4 * kSello})`, opacity: clamp(kSello * 1.4) }}>{tx.sello}</div>}
      </Vidrio>
    </Escala>
  );
};

// ── Diagrama paso a paso (los pasos de planos anteriores quedan hechos) ──
const DiagramaPasos: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const pasos: any[] = tx.pasos ?? [];
  const activos: number[] = tx.activos ?? pasos.map((_, i) => i);
  const alto = 170, H = 140 + pasos.length * alto;
  const tIni = (i: number) => { const j = activos.indexOf(i); if (j < 0) return -99; return cuando(ctx, pasos[i].at, 0.1 + j * 0.3); };
  return (
    <Escala caja={caja} w={780} h={H}>
      <Texto tam={28} color={TEXTO.medio} peso={700} style={{ position: "absolute", left: 10, top: 10, letterSpacing: 4, textTransform: "uppercase" }}>{tx.titulo ?? "Cómo funciona por dentro"}</Texto>
      <svg width={780} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {pasos.slice(0, -1).map((_, i) => {
          const y0 = 120 + i * alto + 116, y1 = 120 + (i + 1) * alto;
          const t1 = tIni(i + 1); const k = t1 < -50 ? (Math.min(...activos) > i + 1 ? 0 : 1) : tramo(t, t1 - 0.35, 0.4);
          return <line key={i} x1={78} x2={78} y1={y0} y2={y0 + (y1 - y0) * k} stroke={paleta.acento} strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
        })}
      </svg>
      {pasos.map((pa, i) => {
        const hecho = i < Math.min(...activos);
        const t0 = tIni(i);
        const k = hecho ? 1 : t0 < -50 ? 0 : tramo(t, t0, 0.5, "back-suave");
        const foco = activos.includes(i) && (i === Math.max(...activos.filter((a) => tIni(a) <= t)) || activos.length === 1);
        const regla = !!pa.regla;
        const borde = regla ? "#FF7A7E" : paleta.acento;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 120 + i * alto, width: 780, height: 120, opacity: hecho ? 0.55 : clamp(k * 1.4), transform: `translateX(${(1 - k) * 50}px) scale(${foco ? 1 : 0.97})`, transformOrigin: "0 50%" }}>
            <div style={{ position: "absolute", left: 30, top: 14, width: 96, height: 96, borderRadius: 30, background: foco ? hexA(borde, 0.22) : "rgba(255,255,255,0.06)", border: `1px solid ${foco ? borde : "rgba(255,255,255,0.18)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: foco ? `0 0 40px ${hexA(borde, 0.35)}` : undefined }}>
              <Icono nombre={pa.icono ?? "check"} tam={52} color={foco ? borde : TEXTO.alto} k={clamp(k)} />
            </div>
            <div style={{ position: "absolute", left: 160, top: 6 }}>
              <Texto tam={24} color={foco ? borde : TEXTO.medio} peso={700} style={{ letterSpacing: 3, textTransform: "uppercase" }}>{regla ? "Regla" : `Paso ${i + 1}`}</Texto>
              <div style={{ marginTop: 4 }}>
                <span style={{ fontFamily: tip.sans, fontSize: 46, color: TEXTO.alto }}>{pa.t} </span>
                {pa.cursiva && <span style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: 50, color: foco ? borde : TEXTO.medio }}>{pa.cursiva}</span>}
              </div>
            </div>
          </div>
        );
      })}
      {void dur}
    </Escala>
  );
};

// ── Tarjetas (opciones, preguntas o choque de dos citas) ──
const Tarjetas: React.FC<Props> = ({ ctx, caja }) => {
  const { t, dur, paleta, tip } = ctx;
  const tx = ctx.p.textos ?? {};
  const items: any[] = tx.items ?? [];
  const n = items.length, ancho = n >= 3 ? 236 : 340, sep = n >= 3 ? 256 : 380;
  const W = sep * (n - 1) + ancho;
  const tChoque = tx.choque ? cuando(ctx, tx.choque, 0.45) : -1;
  const kC = tx.choque ? tramo(t, tChoque, 0.35, "back-suave") : 0;
  return (
    <Escala caja={caja} w={Math.max(W, 760)} h={620}>
      {items.map((it, i) => {
        const t0 = cuando(ctx, it.at, 0.08 + i * (dur * 0.12) / dur);
        const k = tramo(t, t0, 0.5, "back-suave");
        const x0 = (Math.max(W, 760) - W) / 2 + i * sep;
        const hacia = tx.choque ? ((n - 1) / 2 - i) * 70 * kC : 0;
        const rot = tx.choque ? (i - (n - 1) / 2) * -4 * kC : (i - (n - 1) / 2) * 3;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + hacia, top: 60 + (1 - k) * 80, width: ancho, height: 470, opacity: clamp(k * 1.5), transform: `rotate(${rot}deg)` }}>
            <Vidrio style={{ position: "absolute", inset: 0 }} radio={34} fuerte tinte={it.acento ? paleta.acento : undefined}>
              <div style={{ position: "absolute", left: 26, top: 28 }}><Icono nombre={it.icono ?? "chat"} tam={64} color={it.acento ? paleta.acento : TEXTO.alto} k={clamp(k)} /></div>
              <Texto tam={it.grande ? 64 : 40} peso={800} style={{ position: "absolute", left: 26, top: 130, width: ancho - 52, fontFamily: it.grande ? tip.sans : fuenteUI }}>{it.t}</Texto>
              {it.sub && <Texto tam={30} color={it.acento ? paleta.acento : TEXTO.medio} style={{ position: "absolute", left: 26, bottom: 34, width: ancho - 52 }}>{it.sub}</Texto>}
              {it.duda && <div style={{ position: "absolute", right: 22, top: 22, width: 56, height: 56, borderRadius: 56, background: hexA(paleta.acento, 0.22), border: `1px solid ${paleta.acento}`, color: paleta.acento, fontFamily: tip.sans, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", opacity: tramo(t, t0 + 0.4, 0.4) }}>?</div>}
            </Vidrio>
          </div>
        );
      })}
      {tx.choque && (
        <div style={{ position: "absolute", left: Math.max(W, 760) / 2 - 70, top: 230, width: 140, height: 140, borderRadius: 140, background: "rgba(255,90,95,0.2)", border: "3px solid #FF5A5F", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${kC})`, opacity: clamp(kC * 1.5), boxShadow: "0 0 50px rgba(255,90,95,0.5)" }}>
          <div style={{ fontFamily: fuenteUI, fontWeight: 800, fontSize: 84, color: "#FF7A7E", lineHeight: 1 }}>×</div>
        </div>
      )}
      {tx.pie && <Texto tam={34} color={TEXTO.medio} style={{ position: "absolute", left: 0, width: Math.max(W, 760), top: 560, textAlign: "center", opacity: tramo(t, dur * 0.55, 0.5) }}>{tx.pie}</Texto>}
      {void ease}
    </Escala>
  );
};

export const VISUALES_EXTRA: Record<string, React.FC<Props>> = {
  "frase-grande": FraseGrande, "chat-respuesta": ChatRespuesta, ficha: Ficha, "diagrama-pasos": DiagramaPasos, tarjetas: Tarjetas,
};
