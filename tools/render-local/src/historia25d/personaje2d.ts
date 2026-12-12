// Personajes 2D de las historias 2.5D (exploración, rama explorar/historias-2.5d).
// Se dibujan en un <canvas> cuadro a cuadro (sin imágenes guardadas) y se montan como plano
// dentro del set 3D. Estilo de las historias actuales: contorno limpio, cabeza grande, cara expresiva.
// Diferencias con la plantilla 2D de main: piel con tono real (nunca blanco papel), model sheet
// con vistas frente / 3/4 / perfil, visemas para lip sync y movimiento secundario (pelo, delantal).
// Todo es determinista: depende solo de t (segundos) y de la semilla.

export const INK = "#1B1B22";

export type Vista = "frente" | "tres4" | "perfil";
export type Expr = "neutral" | "feliz" | "preocupado" | "estresado" | "cansado" | "sorpresa" | "alivio" | "duda" | "triste" | "orgullo";
export type Pose = "abajo" | "cabeza" | "celebrar" | "celular" | "hombros" | "senalar" | "amasar" | "bandeja" | "brazos-cruzados";
export type Visema = "X" | "A" | "E" | "I" | "O" | "U" | "M" | "F";

export type Look = {
  nombre: string;
  piel: string; // tono con subtono cálido
  pielSombra: string;
  camisa: string;
  pantalon: string;
  zapatos: string;
  pelo: "corto" | "afro" | "mono" | "trenzas" | "ondulado" | "rapado" | "cola";
  colorPelo: string;
  acc?: "delantal" | "gorro" | "gorra" | "panoleta";
  accColor?: string;
  bigote?: boolean;
  aretes?: string;
  gafas?: boolean;
  edad?: "joven" | "adulto" | "mayor";
};

// Reparto colombiano de la exploración. Tonos de piel reales (Monk Skin Tone aproximado, subtono cálido).
export const REPARTO25D: Record<string, Look> = {
  // Afrocolombiana del Pacífico, dueña de la panadería (protagonista de la demo).
  yolanda: { nombre: "Yolanda", piel: "#7A4A2E", pielSombra: "#5E3721", camisa: "#E8A33D", pantalon: "#3B3A4A", zapatos: "#2A2230", pelo: "trenzas", colorPelo: "#1A1110", acc: "delantal", accColor: "#F3EBDD", aretes: "#F2C14E", edad: "adulto" },
  // Hijo, trigueño, ayuda en el mostrador.
  brayan: { nombre: "Brayan", piel: "#B07A52", pielSombra: "#8F5E3C", camisa: "#2F6DB5", pantalon: "#2A2D3A", zapatos: "#F1F1F1", pelo: "rapado", colorPelo: "#17100C", acc: "gorra", accColor: "#C2412D", edad: "joven" },
  // Cliente mayor, mestiza, piel clara cálida.
  dona_marta: { nombre: "Doña Marta", piel: "#D9A57E", pielSombra: "#BC8761", camisa: "#7C5CA8", pantalon: "#4A4453", zapatos: "#3A2E2A", pelo: "mono", colorPelo: "#B9B3AC", gafas: true, edad: "mayor" },
  // Vecinos de la fila (extras).
  jhon: { nombre: "Jhon", piel: "#5C3A24", pielSombra: "#452A19", camisa: "#2E9E6A", pantalon: "#2B3040", zapatos: "#EDEDED", pelo: "afro", colorPelo: "#120B08", edad: "joven" },
  lucia: { nombre: "Lucía", piel: "#C68E66", pielSombra: "#A7714B", camisa: "#E05D7A", pantalon: "#3B4A6B", zapatos: "#3A2E2A", pelo: "ondulado", colorPelo: "#3A2216", aretes: "#E5E7EB", edad: "adulto" },
  // Panadero moreno con bigote.
  don_ever: { nombre: "Don Éver", piel: "#9A6440", pielSombra: "#7A4B2E", camisa: "#F4EFE6", pantalon: "#3A3F4B", zapatos: "#2B2B2B", pelo: "corto", colorPelo: "#2B1B14", acc: "gorro", accColor: "#F7F3EA", bigote: true, edad: "adulto" },
};

// ───── utilidades ─────
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function P(g: CanvasRenderingContext2D, d: string, fill?: string | null, stroke?: string | null, sw = 8) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(p); }
}
function elipse(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill?: string | null, stroke?: string | null, sw = 6, rot = 0) {
  g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw; g.stroke(); }
}
function linea(g: CanvasRenderingContext2D, pts: number[], color: string, sw: number) {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = color; g.lineWidth = sw; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
}

// ───── visemas (lip sync preparado; en la demo sin voz la boca va cerrada) ─────
// Forma de boca por visema: apertura 0..1 y ancho relativo.
export const VISEMAS: Record<Visema, { open: number; ancho: number; dientes?: boolean }> = {
  X: { open: 0, ancho: 1 },          // reposo
  A: { open: 0.95, ancho: 1.15, dientes: true },
  E: { open: 0.55, ancho: 1.35, dientes: true },
  I: { open: 0.35, ancho: 1.4, dientes: true },
  O: { open: 0.75, ancho: 0.75 },
  U: { open: 0.4, ancho: 0.55 },
  M: { open: 0, ancho: 0.9 },        // m, b, p: labios juntos
  F: { open: 0.18, ancho: 1.05, dientes: true }, // f, v: dientes sobre labio
};
/** Palabra → secuencia de visemas por sílaba (aproximado para español). Se usa cuando haya voz. */
export function visemasDePalabra(w: string): Visema[] {
  const s = w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const out: Visema[] = [];
  for (const ch of s) {
    if ("a".includes(ch)) out.push("A");
    else if ("e".includes(ch)) out.push("E");
    else if ("i".includes(ch) || ch === "y") out.push("I");
    else if ("o".includes(ch)) out.push("O");
    else if ("u".includes(ch)) out.push("U");
    else if ("mbp".includes(ch)) out.push("M");
    else if ("fv".includes(ch)) out.push("F");
  }
  return out.length ? out : ["X"];
}

export type EstadoPersonaje = {
  vista: Vista;
  expr: Expr;
  pose: Pose;
  t: number;          // segundos
  semilla: number;
  mira?: number;       // -1..1 pupilas
  visema?: Visema;     // sin voz: "X"
  /** 0..1 cuánto ilumina la pantalla del celular la cara (luz fría desde abajo). */
  luzCelular?: number;
  /** 0..1 intensidad de la transición de pose (para gestos que entran). */
  gesto?: number;
  /** Movimiento del cuerpo (pasos) para el balanceo al caminar. */
  caminando?: boolean;
};

/** Tamaño del lienzo del personaje. El origen (pies) queda en (CW/2, CH-30). */
export const CW = 720;
export const CH = 1152;
export const ESC = 1.28; // unidades de dibujo → px del lienzo
/** Altura del personaje en unidades de dibujo (pies a coronilla) ≈ 820. */
export const ALTO_DIBUJO = 830;

/** Dibuja el personaje completo. `dir` = 1 mira a la derecha de la pantalla, -1 a la izquierda. */
export function dibujarPersonaje(g: CanvasRenderingContext2D, look: Look, e: EstadoPersonaje, dir: 1 | -1) {
  g.save();
  g.clearRect(0, 0, CW, CH);
  g.translate(CW / 2, CH - 30);
  g.scale(ESC * dir, ESC);
  const k = e.vista === "frente" ? 0 : e.vista === "tres4" ? 0.55 : 1; // giro hacia el perfil
  const t = e.t;
  const sd = e.semilla;
  const resp = Math.sin(t * 2.1 + sd) * 3; // respiración: el torso sube y baja
  const respira = 1 + 0.014 * Math.sin(t * 2.1 + sd);
  const fb = Math.floor(t * 30 + sd * 17) % 104; // parpadeo cada ~3,5 s
  const blink = fb < 2 ? 0.08 : fb < 4 ? 0.5 : 1;
  const mayor = look.edad === "mayor";
  const sw = 8;
  const bob = e.caminando ? Math.abs(Math.sin(t * 6.2)) * -10 : 0;
  g.translate(0, bob);

  // Hombros caídos o erguidos según la expresión/pose.
  const caida = e.pose === "hombros" || e.expr === "triste" || e.expr === "cansado" ? 16 : e.expr === "orgullo" ? -8 : 0;
  const anchoT = lerp(1, 0.6, k);

  // ── piernas y zapatos ──
  const paso = e.caminando ? Math.sin(t * 6.2) * 26 : 0;
  const pierna = (x: number, dx: number) => {
    linea(g, [x, -236, x + dx * 0.6, -120, x + dx, -14], INK, 36);
    linea(g, [x, -236, x + dx * 0.6, -120, x + dx, -14], look.pantalon, 28);
  };
  const xl = lerp(-30, -8, k), xr = lerp(30, 14, k);
  pierna(xl, -12 - paso);
  pierna(xr, 12 + paso);
  const zapato = (x: number) => P(g, `M${x - 40 + 30 * k} -4 Q ${x - 44 + 30 * k} -26 ${x} -24 Q ${x + 46 + 26 * k} -22 ${x + 50 + 30 * k} -2 Z`, look.zapatos, INK, 6);
  zapato(xl - 12 - paso); zapato(xr + 12 + paso);

  g.save();
  g.translate(0, resp);
  g.scale(1, respira);

  // ── brazo de atrás (en 3/4 y perfil queda detrás del torso) ──
  const hombroY = -446 + caida;
  const hX = 92 * anchoT;
  const manos = brazosDePose(e, hX, hombroY, k);
  if (k > 0.3) dibujarBrazo(g, look, manos.izq, true);

  // ── torso ──
  const tw = 100 * anchoT;
  P(g, `M${-tw} -230 C ${-tw - 6} ${-410 + caida} ${-tw * 0.72} ${-470 + caida} 0 ${-472 + caida} C ${tw * 0.72} ${-470 + caida} ${tw + 6} ${-410 + caida} ${tw} -230 Z`, look.camisa, INK, 9);
  // volumen: luz lateral y sombra suave
  P(g, `M${tw * 0.35} ${-462 + caida} C ${tw * 0.85} ${-440 + caida} ${tw * 0.95} -380 ${tw * 0.94} -236 L ${tw * 0.6} -236 C ${tw * 0.64} -356 ${tw * 0.58} -420 ${tw * 0.35} ${-462 + caida} Z`, "rgba(255,255,255,0.16)");
  P(g, `M${-tw * 0.94} -300 C ${-tw * 0.6} -290 ${-tw * 0.4} -240 ${-tw * 0.4} -230 L ${-tw} -228 Z`, "rgba(0,0,0,0.13)");
  if (look.acc === "delantal") {
    const vuelo = Math.sin(t * 1.7 + sd) * 5 + (e.caminando ? Math.sin(t * 6.2) * 8 : 0); // movimiento secundario
    const aw = 74 * anchoT, off = 18 * k;
    P(g, `M${-aw + off} -410 L ${aw + off} -410 L ${aw * 1.18 + off + vuelo} -200 Q ${off} ${-188 + Math.abs(vuelo) * 0.5} ${-aw * 1.18 + off + vuelo} -200 Z`, look.accColor ?? "#F3EBDD", INK, 7);
    linea(g, [-aw + off, -410, -aw * 0.6 + off, -466 + caida], INK, 6);
    linea(g, [aw + off, -410, aw * 0.6 + off, -466 + caida], INK, 6);
    P(g, `M${-30 * anchoT + off} -340 h ${60 * anchoT} v 40 h ${-60 * anchoT} Z`, null, "rgba(27,27,34,0.55)", 5);
    // harina en el delantal
    elipse(g, 22 * anchoT + off, -280, 16, 9, "rgba(255,255,255,0.55)");
    elipse(g, -34 * anchoT + off, -250, 10, 6, "rgba(255,255,255,0.45)");
  }
  // cuello de la camisa
  linea(g, [-40 * anchoT + 20 * k, -466 + caida, 20 * k, -432 + caida, 40 * anchoT + 20 * k, -466 + caida], INK, 7);

  // ── celular en la mano (perspectiva, pantalla encendida) ──
  if (e.pose === "celular") dibujarCelularMano(g, manos.der, t, k);

  // ── brazo delantero(s) ──
  if (k <= 0.3) dibujarBrazo(g, look, manos.izq, false);
  dibujarBrazo(g, look, manos.der, false);

  // ── cabeza ──
  g.save();
  const cabY = -612 + caida * 0.6 + (e.pose === "cabeza" ? 6 : 0);
  const inclina = e.expr === "triste" || e.expr === "cansado" ? 0.06 : e.expr === "duda" ? -0.08 : 0;
  g.translate(0, cabY);
  g.rotate(inclina);
  dibujarCabeza(g, look, e, k, blink, t, sd, sw);
  g.restore();

  g.restore(); // respiración
  g.restore();
}

type Brazo = { hombro: [number, number]; codo: [number, number]; mano: [number, number]; abierta?: boolean };

function brazosDePose(e: EstadoPersonaje, hX: number, hY: number, k: number): { izq: Brazo; der: Brazo } {
  const t = e.t;
  const off = 16 * k; // en 3/4 los hombros se corren hacia el frente
  const L: [number, number] = [-hX + off, hY + 14];
  const R: [number, number] = [hX + off, hY + 14];
  const g = clamp01(e.gesto ?? 1);
  const mezcla = (a: [number, number], b: [number, number]): [number, number] => [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
  const abajoI: Brazo = { hombro: L, codo: [L[0] - 26, hY + 130], mano: [L[0] - 18, hY + 236] };
  const abajoD: Brazo = { hombro: R, codo: [R[0] + 26, hY + 130], mano: [R[0] + 18, hY + 236] };
  const conGesto = (a: Brazo, b: Brazo): Brazo => ({ hombro: a.hombro, codo: mezcla(a.codo, b.codo), mano: mezcla(a.mano, b.mano), abierta: b.abierta });
  switch (e.pose) {
    case "cabeza":
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 90, hY - 40], mano: [-70 + off, hY - 210], abierta: true }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 90, hY - 40], mano: [70 + off, hY - 210], abierta: true }),
      };
    case "celebrar": {
      const w = Math.sin(t * 9) * 14;
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 70, hY - 90], mano: [L[0] - 60 + w, hY - 250], abierta: true }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 70, hY - 90], mano: [R[0] + 60 - w, hY - 250], abierta: true }),
      };
    }
    case "celular":
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 6, hY + 150], mano: [-10 + off, hY + 96] }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 18, hY + 150], mano: [36 + off * 1.6, hY + 80] }),
      };
    case "hombros":
      return { izq: { ...abajoI, codo: [L[0] - 14, hY + 136], mano: [L[0] - 4, hY + 246] }, der: { ...abajoD, codo: [R[0] + 14, hY + 136], mano: [R[0] + 4, hY + 246] } };
    case "senalar":
      return { izq: abajoI, der: conGesto(abajoD, { hombro: R, codo: [R[0] + 110, hY + 40], mano: [R[0] + 210, hY - 10] }) };
    case "amasar": {
      const a = Math.sin(t * 5.5) * 18;
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 10, hY + 150], mano: [-30 + off + a * 0.4, hY + 190 + a] }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 10, hY + 150], mano: [50 + off - a * 0.4, hY + 190 - a] }),
      };
    }
    case "bandeja":
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 4, hY + 150], mano: [-40 + off, hY + 150] }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 4, hY + 150], mano: [80 + off, hY + 150] }),
      };
    case "brazos-cruzados":
      return {
        izq: conGesto(abajoI, { hombro: L, codo: [L[0] - 20, hY + 150], mano: [50 + off, hY + 120] }),
        der: conGesto(abajoD, { hombro: R, codo: [R[0] + 20, hY + 150], mano: [-50 + off, hY + 130] }),
      };
    default:
      return { izq: abajoI, der: abajoD };
  }
}

function dibujarBrazo(g: CanvasRenderingContext2D, look: Look, b: Brazo, atras: boolean) {
  const pts = [b.hombro[0], b.hombro[1], b.codo[0], b.codo[1], b.mano[0], b.mano[1]];
  linea(g, pts, INK, 30);
  linea(g, pts, atras ? sombrear(look.camisa) : look.camisa, 22);
  // manga hasta el codo, antebrazo de piel
  const mx = (b.codo[0] + b.mano[0]) / 2, my = (b.codo[1] + b.mano[1]) / 2;
  linea(g, [mx, my, b.mano[0], b.mano[1]], atras ? look.pielSombra : look.piel, 20);
  elipse(g, b.mano[0], b.mano[1], b.abierta ? 22 : 18, b.abierta ? 20 : 17, atras ? look.pielSombra : look.piel, INK, 6);
  if (b.abierta) for (let i = -1; i <= 1; i++) linea(g, [b.mano[0] + i * 10, b.mano[1] - 16, b.mano[0] + i * 13, b.mano[1] - 32], INK, 5);
}

function sombrear(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.78), gg = Math.round(((n >> 8) & 255) * 0.78), b = Math.round((n & 255) * 0.78);
  return `rgb(${r},${gg},${b})`;
}

function dibujarCelularMano(g: CanvasRenderingContext2D, mano: Brazo, t: number, k: number) {
  const [x, y] = mano.mano;
  g.save();
  g.translate(x - 8, y - 70);
  g.rotate(-0.16 + 0.1 * k);
  g.transform(1, 0, -0.18, 1, 0, 0); // perspectiva: la pantalla mira hacia la cara
  P(g, "M-30 -60 h60 a12 12 0 0 1 12 12 v100 a12 12 0 0 1 -12 12 h-60 a12 12 0 0 1 -12 -12 v-100 a12 12 0 0 1 12 -12 Z", "#151922", INK, 6);
  const brillo = 0.75 + 0.1 * Math.sin(t * 3);
  P(g, "M-32 -50 h64 v94 h-64 Z", `rgba(150,200,255,${brillo})`);
  P(g, "M-26 -40 h40 v10 h-40 Z", "rgba(255,255,255,0.9)");
  P(g, "M-26 -22 h30 v10 h-30 Z", "rgba(255,255,255,0.7)");
  P(g, "M-10 -2 h36 v10 h-36 Z", "rgba(29,78,216,0.85)");
  g.restore();
}

function dibujarPelo(g: CanvasRenderingContext2D, look: Look, capa: "atras" | "frente", k: number, t: number, sd: number) {
  const c = look.colorPelo;
  const sw = 8;
  const fx = 40 * k; // la cara se corre hacia el frente en 3/4 y perfil
  const swing = Math.sin(t * 1.9 + sd) * 6; // movimiento secundario del pelo
  if (capa === "atras") {
    if (look.pelo === "trenzas") {
      // trenzas que caen por la espalda con balanceo
      for (let i = 0; i < 3; i++) {
        const x0 = -110 + i * 40 - fx * 1.2;
        const pts: number[] = [];
        P(g, `M${x0} -40 Q ${x0 - 20 + swing} 120 ${x0 - 6 + swing * 1.6} 250`, null, INK, 30);
        P(g, `M${x0} -40 Q ${x0 - 20 + swing} 120 ${x0 - 6 + swing * 1.6} 250`, null, c, 22);
        for (let j = 0; j < 5; j++) elipse(g, x0 - 12 + swing * (0.3 + j * 0.25), 10 + j * 50, 11, 7, "rgba(255,255,255,0.08)");
        elipse(g, x0 - 6 + swing * 1.6, 258, 12, 10, look.aretes ?? "#F2C14E", INK, 4);
        void pts;
      }
      P(g, `M${-150 + fx * 0.3} -10 C -170 -150 -80 -176 ${fx * 0.4} -176 C 90 -176 170 -150 ${156 - fx * 0.2} -10 Z`, c, INK, sw);
    }
    if (look.pelo === "mono") elipse(g, -10 - fx * 1.6, -168, 56, 50, c, INK, sw);
    if (look.pelo === "cola") P(g, `M${100 - fx * 2.4} -120 C ${210 - fx * 3} ${-110 + swing} ${220 - fx * 3} ${50 + swing} ${176 - fx * 3} 140 C 160 50 150 -20 ${96 - fx * 2.4} -60 Z`, c, INK, sw);
    if (look.pelo === "afro") for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; elipse(g, Math.cos(a) * 150 - fx * 0.6, -40 + Math.sin(a) * 140 - 30, 70, 64, c, INK, sw); }
    return;
  }
  // capa frente
  const base = (d: string) => P(g, d, c, INK, sw);
  switch (look.pelo) {
    case "rapado":
      P(g, `M${-148 + fx * 0.6} -30 C -150 -140 -70 -158 ${fx} -158 C 80 -158 150 -140 ${146} -30 C 120 -110 70 -128 ${fx} -128 C -60 -128 -120 -110 ${-148 + fx * 0.6} -30 Z`, c, INK, 6);
      for (let i = 0; i < 14; i++) elipse(g, -120 + i * 18 + fx * 0.4, -134 + Math.abs(i - 7) * 2.5, 2.5, 2.5, "rgba(0,0,0,0.25)");
      break;
    case "trenzas":
      base(`M${-152 + fx * 0.5} -6 C -162 -132 -80 -166 ${fx} -166 C 84 -166 162 -132 ${150} -6 C 130 -90 ${70 + fx} -116 ${fx} -112 C -70 -112 -128 -80 ${-152 + fx * 0.5} -6 Z`);
      for (let i = -3; i <= 3; i++) linea(g, [i * 34 + fx, -160, i * 38 + fx * 0.8, -112], "rgba(255,255,255,0.12)", 4);
      break;
    case "mono":
      base(`M${-152 + fx * 0.5} -4 C -162 -130 -80 -162 ${fx} -162 C 80 -162 162 -130 152 -4 C 110 -80 ${40 + fx} -100 ${-10 + fx} -96 C -70 -96 -130 -64 ${-152 + fx * 0.5} -4 Z`);
      break;
    case "afro":
      for (let i = 0; i < 7; i++) elipse(g, -120 + i * 40 + fx * 0.6, -128 - (i % 2) * 16, 46, 40, c, INK, sw);
      break;
    case "ondulado":
      base(`M${-150 + fx * 0.5} 10 C -168 -120 -90 -168 ${fx} -168 C 90 -168 168 -120 150 10 C 140 -40 120 -80 90 -90 C 60 -70 20 -100 ${-10 + fx} -92 C -40 -74 -90 -96 -120 -70 C -140 -40 ${-148 + fx * 0.5} -10 ${-150 + fx * 0.5} 10 Z`);
      break;
    default:
      base(`M${-148 + fx * 0.5} -20 C -156 -130 -80 -160 ${fx} -160 C 80 -160 156 -130 148 -20 C 130 -70 90 -84 ${40 + fx} -80 C 10 -100 -40 -100 -60 -80 C -100 -84 -130 -70 ${-148 + fx * 0.5} -20 Z`);
  }
}

function dibujarCabeza(g: CanvasRenderingContext2D, look: Look, e: EstadoPersonaje, k: number, blink: number, t: number, sd: number, sw: number) {
  const expr = e.expr;
  const fx = 46 * k; // centro de la cara corrido hacia el frente
  dibujarPelo(g, look, "atras", k, t, sd);
  // cabeza: en perfil se ve la nariz sobresaliendo del contorno
  const R = 150;
  g.beginPath();
  g.ellipse(0, 0, R * lerp(1, 0.94, k), R, 0, 0, Math.PI * 2);
  g.fillStyle = look.piel; g.fill();
  g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
  if (k > 0.7) {
    // nariz y mentón de perfil
    P(g, `M${R * 0.9} -10 Q ${R + 26} 18 ${R * 0.92} 34`, look.piel, INK, 7);
  }
  // sombra inferior de la cabeza y brillo
  P(g, `M-150 10 A150 150 0 0 0 150 10 A150 118 0 0 1 -150 10 Z`, "rgba(0,0,0,0.12)");
  elipse(g, -58 + fx * 0.4, -78, 36, 24, "rgba(255,255,255,0.18)");
  // orejas: en 3/4 una sola, en perfil al centro
  const oreja = (x: number, lado: 1 | -1) => P(g, `M${x} -6 q ${30 * lado} 6 ${26 * lado} 34 q ${-6 * lado} 24 ${-30 * lado} 14`, look.piel, INK, 7);
  if (k < 0.3) { oreja(-146, -1); oreja(146, 1); }
  else oreja(lerp(-146, -30, k), -1);
  if (look.aretes) elipse(g, lerp(-150, -36, k), 44, 8, 10, look.aretes, INK, 4);
  dibujarPelo(g, look, "frente", k, t, sd);
  if (look.acc === "gorra") {
    P(g, `M-134 -56 C -134 -176 134 -176 134 -56 Z`, look.accColor ?? "#C2412D", INK, 8);
    P(g, `M${70 + fx} -60 L ${196 + fx * 0.6} -46 Q ${200 + fx * 0.6} -30 ${70 + fx} -40 Z`, look.accColor ?? "#C2412D", INK, 7);
  }
  if (look.acc === "gorro") {
    P(g, `M-112 -96 C -156 -236 -40 -256 -8 -204 C 24 -266 156 -236 112 -96 Z`, look.accColor ?? "#FFFFFF", INK, 8);
    P(g, `M-120 -114 h240 v36 h-240 Z`, "#EDEBE6", INK, 7);
  }

  // ── cara ──
  const ceja = expr === "preocupado" || expr === "estresado" || expr === "cansado" || expr === "triste" ? 1 : 0;
  const sube = expr === "sorpresa" ? 22 : expr === "feliz" || expr === "alivio" || expr === "orgullo" ? 8 : 0;
  const ojoR = expr === "sorpresa" ? 30 : expr === "cansado" ? 12 : expr === "triste" ? 18 : 23;
  const mira = e.mira ?? 0;
  // ojos: en 3/4 el lejano se angosta; en perfil solo se ve el cercano
  const ojos: { x: number; esc: number }[] = k < 0.3 ? [{ x: -50, esc: 1 }, { x: 50, esc: 1 }] : k < 0.8 ? [{ x: -34 + fx, esc: 0.68 }, { x: 58 + fx, esc: 1 }] : [{ x: 70 + fx * 0.5, esc: 0.9 }];
  for (const o of ojos) {
    const dirCeja = o.x < fx ? -1 : 1;
    linea(g, [o.x - 32 * o.esc * dirCeja * -1, -50 + 8 * ceja - sube, o.x + 28 * o.esc * dirCeja * -1, -46 - 20 * ceja - sube].map((v, i) => (i % 2 === 0 ? v : v)), INK, 10);
    if (expr === "feliz" || expr === "orgullo") {
      linea(g, [o.x - 28 * o.esc, -4, o.x, -30, o.x + 28 * o.esc, -4], INK, 9);
    } else {
      elipse(g, o.x, -6, 27 * o.esc, ojoR * blink + 2, "#FFFFFF", INK, 6);
      if (blink > 0.6) {
        elipse(g, o.x + 11 * mira * o.esc + 6 * k, -2 + 6 * Math.abs(mira), 10 * o.esc, 10, "#2A1A12");
        elipse(g, o.x + 4 + 11 * mira * o.esc + 6 * k, -6 + 6 * Math.abs(mira), 3.5, 3.5, "#FFFFFF");
      }
      if (expr === "cansado") linea(g, [o.x - 28 * o.esc, -14, o.x + 28 * o.esc, -14], INK, 7);
    }
    if (look.gafas) elipse(g, o.x, -6, 38 * o.esc, 38, "rgba(191,227,245,0.18)", INK, 6);
  }
  if (look.gafas && ojos.length === 2) linea(g, [ojos[0].x + 36 * ojos[0].esc, -8, ojos[1].x - 36, -8], INK, 6);
  // nariz
  if (k < 0.7) P(g, `M${-2 + fx * 1.1} 14 q ${12 + 8 * k} 14 -2 22`, null, "rgba(27,27,34,0.7)", 5);
  // mejillas (rubor cálido sobre piel morena: más naranja que rosado)
  const rub = expr === "feliz" || expr === "alivio" || expr === "orgullo" ? 0.5 : 0.2;
  for (const o of ojos) elipse(g, o.x + (o.x < fx ? -40 : 40) * o.esc, 36, 22 * o.esc, 12, `rgba(214,104,74,${rub})`);
  if (look.bigote) P(g, `M${-46 + fx} 40 Q ${-20 + fx} 26 ${fx} 38 Q ${20 + fx} 26 ${46 + fx} 40 Q ${30 + fx} 50 ${fx} 44 Q ${-30 + fx} 50 ${-46 + fx} 40 Z`, look.colorPelo, INK, 5);
  // arrugas de expresión para personajes mayores
  if (look.edad === "mayor") { linea(g, [-96 + fx, 10, -88 + fx, 30], "rgba(27,27,34,0.35)", 3); linea(g, [96 + fx, 10, 88 + fx, 30], "rgba(27,27,34,0.35)", 3); }
  // boca
  const v = VISEMAS[e.visema ?? "X"];
  const bx = fx * 1.05 + (k > 0.8 ? 24 : 0);
  if (v.open > 0.04) {
    const mw = 40 * v.ancho + 8, mh = 6 + 62 * v.open;
    elipse(g, bx, 70, mw * lerp(1, 0.6, k), mh / 2 + 3, "#5A1E1E", INK, 6);
    if (v.dientes) linea(g, [bx - mw * 0.6, 70 - mh / 2 + 5, bx + mw * 0.6, 70 - mh / 2 + 5], "#FFFFFF", 7);
  } else {
    const anch = lerp(1, 0.6, k);
    switch (expr) {
      case "feliz": case "alivio": case "orgullo":
        P(g, `M${bx - 44 * anch} 58 Q ${bx} 106 ${bx + 44 * anch} 58 Q ${bx} 74 ${bx - 44 * anch} 58 Z`, "#5A1E1E", INK, 6); break;
      case "sorpresa": elipse(g, bx, 74, 18 * anch, 24, "#5A1E1E", INK, 6); break;
      case "estresado": P(g, `M${bx - 40 * anch} 74 l ${16 * anch} -10 l ${16 * anch} 10 l ${16 * anch} -10 l ${16 * anch} 10`, null, INK, 7); break;
      case "triste": case "cansado": linea(g, [bx - 32 * anch, 82, bx, 66, bx + 32 * anch, 82], INK, 8); break;
      case "preocupado": linea(g, [bx - 30 * anch, 76, bx, 68, bx + 30 * anch, 78], INK, 8); break;
      case "duda": linea(g, [bx - 28 * anch, 74, bx + 30 * anch, 66], INK, 8); break;
      default: linea(g, [bx - 30 * anch, 70, bx, 80, bx + 30 * anch, 70], INK, 8);
    }
  }
  // sudor / lágrima
  if (expr === "estresado" || expr === "preocupado") {
    const o = expr === "estresado" ? 0.6 + 0.4 * Math.sin(t * 2) : 0.85;
    g.globalAlpha = o;
    P(g, `M${118 - fx * 0.3} -112 q-24 38 0 56 q24 -18 0 -56 z`, "#7DD3FC", INK, 5);
    g.globalAlpha = 1;
  }
  if (expr === "triste") {
    const y = 20 + ((t * 40) % 60);
    elipse(g, ojos[ojos.length - 1].x + 10, y, 7, 10, "rgba(125,211,252,0.9)", INK, 3);
  }
  // luz de la pantalla del celular en la cara: degradado frío desde abajo
  const lc = e.luzCelular ?? (e.pose === "celular" ? 0.8 : 0);
  if (lc > 0) {
    const gr = g.createRadialGradient(fx, 130, 10, fx, 60, 210);
    gr.addColorStop(0, `rgba(150,200,255,${0.42 * lc})`);
    gr.addColorStop(1, "rgba(150,200,255,0)");
    g.save();
    g.beginPath(); g.ellipse(0, 0, R * lerp(1, 0.94, k), R, 0, 0, Math.PI * 2); g.clip();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = gr; g.fillRect(-R, -R, R * 2, R * 2);
    g.restore();
  }
}

/**
 * Elige la vista del model sheet según el ángulo entre hacia dónde mira el personaje (yaw, radianes)
 * y la dirección personaje → cámara en el plano del piso.
 * Devuelve la vista y para qué lado de la pantalla mira (dir).
 */
export function vistaPorAngulo(rumbo: number, haciaCamara: number): { vista: Vista; dir: 1 | -1; grados: number } {
  let d = haciaCamara - rumbo;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const a = Math.abs(d) * (180 / Math.PI);
  const vista: Vista = a < 22 ? "frente" : a < 62 ? "tres4" : "perfil";
  // si la cámara está a la derecha del personaje (d<0), el personaje se ve mirando a la izquierda... y viceversa
  const dir: 1 | -1 = d < 0 ? 1 : -1;
  return { vista, dir, grados: a };
}
