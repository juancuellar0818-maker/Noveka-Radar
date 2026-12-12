// Personajes 2D de las historias 2.5D (exploración, rama explorar/historias-2.5d).
// Se dibujan en un <canvas> cuadro a cuadro (sin imágenes guardadas) y se montan como plano
// dentro del set 3D. Estilo de las historias actuales: contorno limpio, cabeza grande, cara expresiva.
// Diferencias con la plantilla 2D de main: piel con tono real (nunca blanco papel), model sheet
// con vistas frente / 3/4 / perfil, visemas para lip sync y movimiento secundario (pelo, delantal).
// Todo es determinista: depende solo de t (segundos) y de la semilla.

export const INK = "#1B1B22";

export type Vista = "frente" | "tres4" | "perfil";
export type Expr = "neutral" | "feliz" | "preocupado" | "estresado" | "cansado" | "sorpresa" | "alivio" | "duda" | "triste" | "orgullo";
export type Pose = "abajo" | "cabeza" | "celebrar" | "celular" | "mostrar-celular" | "hombros" | "senalar" | "amasar" | "bandeja" | "brazos-cruzados";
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


// ───────────────────────────────────────────────────────────────────────────────
// Dibujo por vista. Cada vista tiene su propio dibujo (no es la de frente corrida):
// - frente: simétrico, dos ojos, dos orejas a los lados.
// - tres4: torso girado y más angosto (hombro cercano adelante), brazo lejano medio oculto detrás
//   del pecho, pies en diagonal, nariz que asoma por el contorno, ojo lejano angosto junto al borde,
//   oreja al costado de la cabeza (del lado de la nuca) y mandíbula marcada.
// - perfil: silueta de perfil (frente, nariz, labios y mentón en el contorno), un ojo de lado, oreja al
//   centro de la cabeza, torso y piernas de lado, un solo brazo a la vista.
// Pelo, trenzas, gorra (visera hacia donde mira), gorro, gafas y delantal se redibujan en cada vista.
// Coordenadas: origen en los pies, y hacia arriba negativa, el personaje mira hacia +x (dir voltea).
// ───────────────────────────────────────────────────────────────────────────────

type Pt = [number, number];
type Brazo = { hombro: Pt; codo: Pt; mano: Pt; abierta?: boolean };

/** Dibuja el personaje completo. `dir` = 1 mira a la derecha de la pantalla, -1 a la izquierda. */
export function dibujarPersonaje(g: CanvasRenderingContext2D, look: Look, e: EstadoPersonaje, dir: 1 | -1) {
  g.save();
  g.clearRect(0, 0, CW, CH);
  g.translate(CW / 2, CH - 30);
  g.scale(ESC * dir, ESC);
  const V = e.vista;
  const t = e.t;
  const sd = e.semilla;
  const resp = Math.sin(t * 2.1 + sd) * 3; // respiración: el torso sube y baja
  const respira = 1 + 0.014 * Math.sin(t * 2.1 + sd);
  const fb = Math.floor(t * 30 + sd * 17) % 104; // parpadeo cada ~3,5 s
  const blink = fb < 2 ? 0.08 : fb < 4 ? 0.5 : 1;
  const bob = e.caminando ? Math.abs(Math.sin(t * 6.2)) * -10 : 0;
  const balanceo = e.caminando ? 0 : Math.sin(t * 0.9 + sd * 2) * 2.5; // peso que se mece en reposo
  g.translate(balanceo, bob);

  const caida = e.pose === "hombros" || e.expr === "triste" || e.expr === "cansado" ? 16 : e.expr === "orgullo" ? -8 : 0;
  const hY = -446 + caida;

  // ── piernas ──
  dibujarPiernas(g, look, V, e.caminando ? Math.sin(t * 6.2) : 0);

  g.save();
  g.translate(0, resp);
  g.scale(1, respira);

  const cabY = -612 + caida * 0.6 + (e.pose === "cabeza" ? 6 : 0);
  const inclina = (e.expr === "triste" || e.expr === "cansado" ? 0.06 : e.expr === "duda" ? -0.08 : 0) + 0.018 * Math.sin(t * 1.3 + sd);
  const enCabeza = (fn: () => void) => { g.save(); g.translate(0, cabY); g.rotate(inclina); fn(); g.restore(); };

  // pelo de atrás (trenzas, moño, melena): detrás del cuerpo
  enCabeza(() => peloAtras(g, look, V, t, sd));

  const { cerca, lejos } = brazosDePose(e, V, hY);
  const sobreCabeza = e.pose === "cabeza" || e.pose === "celebrar";
  const lejosAdelante = V === "tres4" && !["abajo", "hombros", "cabeza", "celebrar"].includes(e.pose);

  // brazo lejano: en 3/4 el brazo queda detrás del pecho (se asoma); en perfil queda oculto por el cuerpo
  if (V === "perfil") dibujarBrazo(g, look, lejos, "todo", true);
  if (V === "tres4" && !sobreCabeza) dibujarBrazo(g, look, lejos, lejosAdelante ? "sup" : "todo", true);

  dibujarTorso(g, look, V, caida, t, sd, !!e.caminando);

  const celularEn: "cerca" | "lejos" = V === "perfil" ? "cerca" : "lejos";
  if (V === "tres4" && lejosAdelante) {
    dibujarBrazo(g, look, lejos, "ant", false);
    if (e.pose === "celular") dibujarCelularMano(g, lejos.mano, t, V);
    if (e.pose === "mostrar-celular") dibujarCelularMostrado(g, lejos.mano, t);
  }
  if (V === "frente") {
    if (!sobreCabeza) dibujarBrazo(g, look, lejos, "todo", false);
    if (e.pose === "celular") dibujarCelularMano(g, lejos.mano, t, V);
    if (e.pose === "mostrar-celular") dibujarCelularMostrado(g, lejos.mano, t);
  }
  if (!sobreCabeza) {
    dibujarBrazo(g, look, cerca, "todo", false);
    if (e.pose === "celular" && celularEn === "cerca") dibujarCelularMano(g, cerca.mano, t, V);
    if (e.pose === "mostrar-celular" && V === "perfil") dibujarCelularMostrado(g, cerca.mano, t);
  }

  // en 3/4 con manos en la cabeza el brazo lejano pasa detrás de la cara (solo asoma la mano)
  if (sobreCabeza && V === "tres4") dibujarBrazo(g, look, lejos, "todo", false);

  // ── cabeza ──
  enCabeza(() => dibujarCabeza(g, look, e, V, blink, t, sd));

  // manos en la cabeza / celebrar: los dos brazos van encima de la cabeza para que se vean completos
  if (sobreCabeza) {
    if (V === "frente") dibujarBrazo(g, look, lejos, "todo", false);
    dibujarBrazo(g, look, cerca, "todo", false);
  }

  g.restore(); // respiración
  g.restore();
}

// ───── piernas y zapatos ─────
function dibujarPiernas(g: CanvasRenderingContext2D, look: Look, V: Vista, paso: number) {
  const pierna = (cad: Pt, pie: Pt, oscura: boolean) => {
    const rod: Pt = [lerp(cad[0], pie[0], 0.55) + (V === "perfil" ? 6 : 0), -120];
    linea(g, [cad[0], cad[1], rod[0], rod[1], pie[0], pie[1]], INK, 36);
    linea(g, [cad[0], cad[1], rod[0], rod[1], pie[0], pie[1]], oscura ? sombrear(look.pantalon) : look.pantalon, 28);
  };
  const zapatoFrente = (x: number, lado: 1 | -1) =>
    P(g, `M${x - 40 * lado} -4 Q ${x - 44 * lado} -26 ${x} -24 Q ${x + 30 * lado} -22 ${x + 34 * lado} -2 Z`, look.zapatos, INK, 6);
  const zapatoDiag = (x: number, oscuro: boolean) =>
    P(g, `M${x - 24} -2 Q ${x - 30} -26 ${x - 2} -26 Q ${x + 34} -26 ${x + 50} -8 Q ${x + 52} 0 ${x + 40} 0 Z`, oscuro ? sombrear(look.zapatos) : look.zapatos, INK, 6);
  const zapatoPerfil = (x: number, oscuro: boolean) =>
    P(g, `M${x - 30} -2 Q ${x - 34} -30 ${x - 6} -30 Q ${x + 26} -30 ${x + 56} -12 Q ${x + 64} -2 ${x + 52} 0 Z`, oscuro ? sombrear(look.zapatos) : look.zapatos, INK, 6);
  if (V === "frente") {
    const s = paso * 10;
    pierna([-30, -236], [-42 - s, -14], false); pierna([30, -236], [42 + s, -14], false);
    zapatoFrente(-42 - s, -1); zapatoFrente(42 + s, 1);
  } else if (V === "tres4") {
    const s = paso * 22;
    pierna([18, -236], [30 + s, -16], true); zapatoDiag(30 + s, true);  // pierna lejana, detrás
    pierna([-22, -236], [-30 - s, -14], false); zapatoDiag(-30 - s, false);
  } else {
    const s = paso * 34;
    pierna([4, -236], [10 + s, -16], true); zapatoPerfil(10 + s, true);
    pierna([-4, -236], [-4 - s, -14], false); zapatoPerfil(-4 - s, false);
  }
}

// ───── torso, delantal y cuello por vista ─────
function dibujarTorso(g: CanvasRenderingContext2D, look: Look, V: Vista, c: number, t: number, sd: number, caminando: boolean) {
  const vuelo = Math.sin(t * 1.7 + sd) * 5 + (caminando ? Math.sin(t * 6.2) * 8 : 0); // movimiento secundario del delantal
  const delantal = look.acc === "delantal";
  const tela = look.accColor ?? "#F3EBDD";
  if (V === "frente") {
    const tw = 100;
    P(g, `M${-tw} -230 C ${-tw - 6} ${-410 + c} ${-tw * 0.72} ${-470 + c} 0 ${-472 + c} C ${tw * 0.72} ${-470 + c} ${tw + 6} ${-410 + c} ${tw} -230 Z`, look.camisa, INK, 9);
    P(g, `M${tw * 0.35} ${-462 + c} C ${tw * 0.85} ${-440 + c} ${tw * 0.95} -380 ${tw * 0.94} -236 L ${tw * 0.6} -236 C ${tw * 0.64} -356 ${tw * 0.58} -420 ${tw * 0.35} ${-462 + c} Z`, "rgba(255,255,255,0.16)");
    P(g, `M${-tw * 0.94} -300 C ${-tw * 0.6} -290 ${-tw * 0.4} -240 ${-tw * 0.4} -230 L ${-tw} -228 Z`, "rgba(0,0,0,0.13)");
    if (delantal) {
      const aw = 74;
      P(g, `M${-aw} -410 L ${aw} -410 L ${aw * 1.18 + vuelo} -200 Q 0 ${-188 + Math.abs(vuelo) * 0.5} ${-aw * 1.18 + vuelo} -200 Z`, tela, INK, 7);
      linea(g, [-aw, -410, -aw * 0.6, -466 + c], INK, 6);
      linea(g, [aw, -410, aw * 0.6, -466 + c], INK, 6);
      P(g, `M-30 -340 h 60 v 40 h -60 Z`, null, "rgba(27,27,34,0.55)", 5);
      elipse(g, 22, -280, 16, 9, "rgba(255,255,255,0.55)");
      elipse(g, -34, -250, 10, 6, "rgba(255,255,255,0.45)");
    }
    linea(g, [-40, -466 + c, 0, -432 + c, 40, -466 + c], INK, 7);
    return;
  }
  if (V === "tres4") {
    P(g, `M-80 -230 C -90 ${-400 + c} -66 ${-468 + c} 8 ${-472 + c} C 64 ${-470 + c} 88 ${-420 + c} 78 -230 Z`, look.camisa, INK, 9);
    P(g, `M30 ${-462 + c} C 70 ${-440 + c} 80 -380 74 -236 L 48 -236 C 54 -356 52 -420 30 ${-462 + c} Z`, "rgba(255,255,255,0.16)");
    P(g, `M-80 -420 C -62 -360 -58 -300 -60 -232 L -80 -230 C -88 -320 -88 -380 -80 -420 Z`, "rgba(0,0,0,0.16)");
    linea(g, [26, -458 + c, 36, -360, 30, -238], "rgba(27,27,34,0.22)", 4); // línea central: muestra el giro
    if (delantal) {
      P(g, `M-24 -410 L 62 -410 L ${84 + vuelo} -200 Q 26 ${-190 + Math.abs(vuelo) * 0.5} ${-40 + vuelo} -200 Z`, tela, INK, 7);
      linea(g, [-24, -410, -12, -466 + c], INK, 6);
      linea(g, [62, -410, 44, -466 + c], INK, 6);
      linea(g, [-26, -328, -82, -322], INK, 6); // cinta hacia la espalda
      P(g, `M-82 -322 q -22 -16 -26 4 q 4 16 26 -4 Z`, tela, INK, 5); // moño de la cinta
      P(g, `M0 -342 h 48 v 38 h -48 Z`, null, "rgba(27,27,34,0.55)", 5);
      elipse(g, 46, -272, 14, 8, "rgba(255,255,255,0.55)");
      elipse(g, -6, -248, 9, 6, "rgba(255,255,255,0.45)");
    }
    linea(g, [-18, -466 + c, 24, -434 + c, 58, -462 + c], INK, 7);
    return;
  }
  // perfil
  P(g, `M-50 -230 C -60 -320 -64 ${-420 + c} -28 ${-464 + c} C -6 ${-478 + c} 30 ${-472 + c} 46 ${-432 + c} C 62 -384 64 -300 50 -230 Z`, look.camisa, INK, 9);
  P(g, `M-50 -400 C -42 -340 -40 -280 -42 -232 L -50 -230 C -58 -310 -60 -360 -50 -400 Z`, "rgba(0,0,0,0.16)");
  P(g, `M28 ${-458 + c} C 48 -420 56 -360 52 -240 L 38 -240 C 42 -350 38 -410 28 ${-458 + c} Z`, "rgba(255,255,255,0.14)");
  if (delantal) {
    P(g, `M20 -412 C 48 -416 58 -382 60 -330 C 64 -280 66 -240 ${70 + vuelo} -196 Q 46 -188 24 -196 C 22 -260 16 -340 20 -412 Z`, tela, INK, 7);
    linea(g, [20, -412, 6, -466 + c], INK, 6);
    linea(g, [22, -320, -50, -314], INK, 6);
    P(g, `M-52 -314 q -22 -16 -26 4 q 4 16 26 -4 Z`, tela, INK, 5);
    elipse(g, 46, -268, 10, 7, "rgba(255,255,255,0.55)");
  }
  linea(g, [-4, -468 + c, 20, -442 + c, 36, -462 + c], INK, 7);
}

// ───── poses: manos por vista. "cerca" = brazo del lado de la cámara; "lejos" = el otro ─────
function brazosDePose(e: EstadoPersonaje, V: Vista, hY: number): { cerca: Brazo; lejos: Brazo } {
  const t = e.t;
  const gs = clamp01(e.gesto ?? 1);
  const mez = (a: Pt, b: Pt): Pt => [lerp(a[0], b[0], gs), lerp(a[1], b[1], gs)];
  const pasoBrazo = e.caminando ? Math.sin(t * 6.2) : 0;
  // hombros por vista
  const HN: Pt = V === "frente" ? [-92, hY + 14] : V === "tres4" ? [-70, hY + 16] : [-4, hY + 16];
  const HL: Pt = V === "frente" ? [92, hY + 14] : V === "tres4" ? [48, hY + 10] : [14, hY + 10];
  const B = (h: Pt, codo: Pt, mano: Pt, abierta?: boolean): Brazo => ({ hombro: h, codo, mano, abierta });
  // brazos abajo (reposo), con balanceo al caminar
  const sw = pasoBrazo * (V === "frente" ? 6 : 24);
  const abajoN = V === "frente" ? B(HN, [HN[0] - 26, hY + 130], [HN[0] - 18, hY + 236])
    : V === "tres4" ? B(HN, [HN[0] - 14 - sw * 0.5, hY + 130], [HN[0] - 10 - sw, hY + 234])
    : B(HN, [HN[0] + 8 - sw * 0.5, hY + 130], [HN[0] + 20 - sw, hY + 232]);
  const abajoL = V === "frente" ? B(HL, [HL[0] + 26, hY + 130], [HL[0] + 18, hY + 236])
    : V === "tres4" ? B(HL, [HL[0] + 24 + sw * 0.5, hY + 126], [HL[0] + 36 + sw, hY + 226])
    : B(HL, [HL[0] + 6 + sw * 0.5, hY + 126], [HL[0] + 16 + sw, hY + 226]);
  const con = (a: Brazo, b: Brazo): Brazo => ({ hombro: a.hombro, codo: mez(a.codo, b.codo), mano: mez(a.mano, b.mano), abierta: b.abierta });
  const w = Math.sin(t * 9) * 14;
  const a = Math.sin(t * 5.5) * 18;
  type Par = { cerca: Brazo; lejos: Brazo };
  const tabla: Record<Vista, Partial<Record<Pose, Par>>> = {
    frente: {
      cabeza: { cerca: B(HN, [-206, hY - 70], [-122, hY - 232], true), lejos: B(HL, [206, hY - 70], [122, hY - 232], true) },
      celebrar: { cerca: B(HN, [HN[0] - 70, hY - 90], [HN[0] - 60 + w, hY - 250], true), lejos: B(HL, [HL[0] + 70, hY - 90], [HL[0] + 60 - w, hY - 250], true) },
      celular: { cerca: B(HN, [HN[0] - 6, hY + 150], [-10, hY + 96]), lejos: B(HL, [HL[0] + 18, hY + 150], [36, hY + 80]) },
      hombros: { cerca: B(HN, [HN[0] - 14, hY + 136], [HN[0] - 4, hY + 246]), lejos: B(HL, [HL[0] + 14, hY + 136], [HL[0] + 4, hY + 246]) },
      senalar: { cerca: abajoN, lejos: B(HL, [HL[0] + 110, hY + 40], [HL[0] + 196, hY - 10]) },
      "mostrar-celular": { cerca: abajoN, lejos: B(HL, [HL[0] + 70, hY + 60], [HL[0] + 90, hY - 40]) },
      amasar: { cerca: B(HN, [HN[0] - 10, hY + 150], [-30 + a * 0.4, hY + 190 + a]), lejos: B(HL, [HL[0] + 10, hY + 150], [50 - a * 0.4, hY + 190 - a]) },
      bandeja: { cerca: B(HN, [HN[0] - 4, hY + 150], [-40, hY + 150]), lejos: B(HL, [HL[0] + 4, hY + 150], [80, hY + 150]) },
      "brazos-cruzados": { cerca: B(HN, [HN[0] - 20, hY + 150], [50, hY + 120]), lejos: B(HL, [HL[0] + 20, hY + 150], [-50, hY + 130]) },
    },
    tres4: {
      cabeza: { cerca: B(HN, [-196, hY - 64], [-104, hY - 236], true), lejos: B(HL, [196, hY - 96], [140, hY - 262], true) },
      celebrar: { cerca: B(HN, [-140, hY - 90], [-128 + w, hY - 250], true), lejos: B(HL, [132, hY - 100], [140 - w, hY - 256], true) },
      celular: { cerca: B(HN, [-84, hY + 146], [-36, hY + 172]), lejos: B(HL, [98, hY + 156], [88, hY + 98]) },
      hombros: { cerca: B(HN, [-80, hY + 136], [-72, hY + 244]), lejos: B(HL, [66, hY + 132], [80, hY + 236]) },
      senalar: { cerca: abajoN, lejos: B(HL, [150, hY + 40], [236, hY - 10]) },
      "mostrar-celular": { cerca: abajoN, lejos: B(HL, [140, hY + 50], [214, hY - 10]) },
      amasar: { cerca: B(HN, [-64, hY + 162], [26 + a * 0.4, hY + 196 + a]), lejos: B(HL, [100, hY + 150], [104 - a * 0.4, hY + 186 - a]) },
      bandeja: { cerca: B(HN, [-56, hY + 160], [26, hY + 150]), lejos: B(HL, [112, hY + 140], [132, hY + 146]) },
      "brazos-cruzados": { cerca: B(HN, [-64, hY + 150], [60, hY + 120]), lejos: B(HL, [78, hY + 150], [-8, hY + 132]) },
    },
    perfil: {
      cabeza: { cerca: B(HN, [-166, hY - 74], [-30, hY - 272], true), lejos: B(HL, [-40, hY - 150], [-70, hY - 286], true) },
      celebrar: { cerca: B(HN, [60, hY - 90], [70 + w, hY - 252], true), lejos: B(HL, [40, hY - 100], [26 - w, hY - 256], true) },
      celular: { cerca: B(HN, [30, hY + 156], [100, hY + 112]), lejos: abajoL },
      hombros: { cerca: B(HN, [10, hY + 136], [22, hY + 244]), lejos: abajoL },
      senalar: { cerca: B(HN, [100, hY + 40], [200, hY - 10]), lejos: abajoL },
      "mostrar-celular": { cerca: B(HN, [110, hY + 50], [214, hY - 10]), lejos: abajoL },
      amasar: { cerca: B(HN, [52, hY + 160], [100 + a * 0.4, hY + 190 + a]), lejos: B(HL, [74, hY + 150], [126 - a * 0.4, hY + 184 - a]) },
      bandeja: { cerca: B(HN, [52, hY + 160], [96, hY + 150]), lejos: B(HL, [84, hY + 150], [140, hY + 146]) },
      "brazos-cruzados": { cerca: B(HN, [52, hY + 150], [40, hY + 120]), lejos: abajoL },
    },
  };
  const par = tabla[V][e.pose];
  if (!par) return { cerca: abajoN, lejos: abajoL };
  if (e.pose === "hombros") return par;
  return { cerca: con(abajoN, par.cerca), lejos: con(abajoL, par.lejos) };
}

/** Brazo en dos tramos: manga (hombro→codo) y antebrazo de piel (codo→mano). */
function dibujarBrazo(g: CanvasRenderingContext2D, look: Look, b: Brazo, parte: "todo" | "sup" | "ant", atras: boolean) {
  const sup = [b.hombro[0], b.hombro[1], b.codo[0], b.codo[1]];
  const ant = [b.codo[0], b.codo[1], b.mano[0], b.mano[1]];
  const piel = atras ? look.pielSombra : look.piel;
  const camisa = atras ? sombrear(look.camisa) : look.camisa;
  if (parte !== "ant") linea(g, sup, INK, 32);
  if (parte !== "sup") linea(g, ant, INK, 28);
  if (parte !== "ant") linea(g, sup, camisa, 24);
  if (parte !== "sup") {
    linea(g, ant, piel, 20);
    // puño de la manga en el codo
    elipse(g, b.codo[0], b.codo[1], 13, 13, camisa);
    elipse(g, b.mano[0], b.mano[1], b.abierta ? 22 : 18, b.abierta ? 20 : 17, piel, INK, 6);
    if (b.abierta) {
      const ang = Math.atan2(b.mano[1] - b.codo[1], b.mano[0] - b.codo[0]);
      for (let i = -1; i <= 1; i++) {
        const aa = ang + i * 0.38;
        linea(g, [b.mano[0] + Math.cos(aa) * 14, b.mano[1] + Math.sin(aa) * 14, b.mano[0] + Math.cos(aa) * 32, b.mano[1] + Math.sin(aa) * 32], INK, 5);
      }
    }
  }
}

function sombrear(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.78), gg = Math.round(((n >> 8) & 255) * 0.78), b = Math.round((n & 255) * 0.78);
  return `rgb(${r},${gg},${b})`;
}

/** Color de la pantalla del celular: el mismo tinte cae en la cara. */
const PANTALLA = { r: 150, g: 196, b: 255 };

function dibujarCelularMano(g: CanvasRenderingContext2D, mano: Pt, t: number, V: Vista) {
  const [x, y] = mano;
  g.save();
  g.translate(x - 6, y - 62);
  if (V === "frente") { g.rotate(-0.16); g.transform(1, 0, -0.18, 1, 0, 0); }
  else if (V === "tres4") { g.rotate(-0.42); g.transform(0.7, 0, -0.2, 1, 0, 0); }
  else { g.rotate(-0.75); g.transform(0.42, 0, 0, 1, 0, 0); }
  P(g, "M-30 -60 h60 a12 12 0 0 1 12 12 v100 a12 12 0 0 1 -12 12 h-60 a12 12 0 0 1 -12 -12 v-100 a12 12 0 0 1 12 -12 Z", "#151922", INK, 6);
  const brillo = 0.78 + 0.08 * Math.sin(t * 3);
  P(g, "M-32 -50 h64 v94 h-64 Z", `rgba(${PANTALLA.r},${PANTALLA.g},${PANTALLA.b},${brillo})`);
  P(g, "M-26 -40 h40 v10 h-40 Z", "rgba(255,255,255,0.9)");
  P(g, "M-26 -22 h30 v10 h-30 Z", "rgba(255,255,255,0.7)");
  P(g, "M-10 -2 h36 v10 h-36 Z", "rgba(29,78,216,0.85)");
  g.restore();
}

/**
 * Celular mostrado a otro (el giro): grande, pantalla hacia la cámara, con el chat legible
 * (mensaje del cliente → respuesta automática → pedido anotado). Mide ~1,3 veces el celular normal y va con el brazo estirado, lejos de la cara.
 */
function dibujarCelularMostrado(g: CanvasRenderingContext2D, mano: Pt, t: number) {
  const [x, y] = mano;
  g.save();
  g.translate(x + 4, y - 80);
  g.rotate(0.08);
  g.scale(1.3, 1.3);
  P(g, "M-34 -66 h68 a12 12 0 0 1 12 12 v112 a12 12 0 0 1 -12 12 h-68 a12 12 0 0 1 -12 -12 v-112 a12 12 0 0 1 12 -12 Z", "#151922", INK, 4);
  P(g, "M-38 -56 h76 v106 h-76 Z", "#ECF3FF");
  P(g, "M-38 -56 h76 v14 h-76 Z", "#1D4ED8");
  elipse(g, -30, -49, 4, 4, "#FFFFFF");
  const k = (i: number) => clamp01((t * 1.6) % 4 - i * 0.6); // las burbujas aparecen una tras otra
  g.globalAlpha = k(0); P(g, "M-34 -36 h48 a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -6 6 h-48 Z", "#FFFFFF", "rgba(27,27,34,0.25)", 1.5);
  linea(g, [-30, -27, 4, -27], "rgba(27,27,34,0.6)", 3);
  g.globalAlpha = k(1); P(g, "M34 -12 h-50 a6 6 0 0 0 -6 6 v8 a6 6 0 0 0 6 6 h50 Z", "#3B82F6");
  linea(g, [-14, -3, 28, -3], "rgba(255,255,255,0.9)", 3);
  g.globalAlpha = k(2); P(g, "M-34 14 h64 v26 h-64 Z", "#FFFFFF", "#22A06B", 2);
  linea(g, [-28, 22, 0, 22], "rgba(27,27,34,0.6)", 3); linea(g, [-28, 31, 18, 31], "rgba(27,27,34,0.4)", 3);
  P(g, "M18 22 l4 4 l8 -9", null, "#22A06B", 3);
  g.globalAlpha = 1;
  g.restore();
}

// ───── pelo ─────
function trenza(g: CanvasRenderingContext2D, x0: number, y0: number, largo: number, swing: number, c: string, cuenta: string) {
  const d = `M${x0} ${y0} Q ${x0 - 16 + swing} ${y0 + largo * 0.55} ${x0 - 6 + swing * 1.6} ${y0 + largo}`;
  P(g, d, null, INK, 30);
  P(g, d, null, c, 22);
  for (let j = 0; j < 5; j++) elipse(g, x0 - 10 + swing * (0.3 + j * 0.25), y0 + 40 + j * (largo / 6), 10, 6, "rgba(255,255,255,0.08)");
  elipse(g, x0 - 6 + swing * 1.6, y0 + largo + 8, 12, 10, cuenta, INK, 4);
}

function peloAtras(g: CanvasRenderingContext2D, look: Look, V: Vista, t: number, sd: number) {
  const c = look.colorPelo;
  const sw = 8;
  const swing = Math.sin(t * 1.9 + sd) * 6; // movimiento secundario
  const cuenta = look.aretes ?? "#F2C14E";
  switch (look.pelo) {
    case "trenzas": {
      const xs = V === "frente" ? [-128, -100, 100, 128] : V === "tres4" ? [-140, -114, -88] : [-150, -126, -102];
      for (const x of xs) trenza(g, x, -30, 280, swing, c, cuenta);
      if (V === "frente") P(g, `M-150 -10 C -170 -150 -80 -176 0 -176 C 80 -176 170 -150 150 -10 Z`, c, INK, sw);
      break;
    }
    case "mono": {
      const [x, y] = V === "frente" ? [-10, -168] : V === "tres4" ? [-92, -148] : [-150, -96];
      elipse(g, x, y, 56, 50, c, INK, sw);
      linea(g, [x - 30, y - 10, x + 20, y + 14], "rgba(255,255,255,0.18)", 4);
      break;
    }
    case "afro": {
      const off = V === "frente" ? 0 : V === "tres4" ? -30 : -56;
      for (let i = 0; i < 11; i++) { const an = (i / 11) * Math.PI * 2; elipse(g, Math.cos(an) * 150 + off, -70 + Math.sin(an) * 140, 70, 64, c, INK, sw); }
      break;
    }
    case "ondulado": {
      const d = V === "frente" ? `M-150 -40 C -178 80 -162 170 -122 198 C -60 212 60 212 122 198 C 162 170 178 80 150 -40 Z`
        : V === "tres4" ? `M-156 -40 C -188 80 -172 178 -122 202 C -60 216 10 210 50 196 C 80 150 70 60 50 -40 Z`
        : `M-150 -40 C -192 80 -178 182 -122 208 C -84 216 -44 208 -24 192 C -34 120 -40 40 -40 -40 Z`;
      P(g, d, c, INK, sw);
      break;
    }
    case "cola":
      P(g, `M100 -120 C 210 ${-110 + swing} 220 ${50 + swing} 176 140 C 160 50 150 -20 96 -60 Z`, c, INK, sw);
      break;
  }
}

function peloFrente(g: CanvasRenderingContext2D, look: Look, V: Vista) {
  const c = look.colorPelo;
  const base = (d: string, sw = 8) => P(g, d, c, INK, sw);
  const brillo = "rgba(0,0,0,0.28)"; // rayas de las trenzas pegadas (surcos), no brillos
  if (V === "frente") {
    switch (look.pelo) {
      case "rapado":
        base(`M-148 -30 C -150 -140 -70 -158 0 -158 C 80 -158 150 -140 146 -30 C 120 -110 70 -128 0 -128 C -60 -128 -120 -110 -148 -30 Z`, 6);
        for (let i = 0; i < 14; i++) elipse(g, -120 + i * 18, -134 + Math.abs(i - 7) * 2.5, 2.5, 2.5, "rgba(0,0,0,0.25)");
        return;
      case "trenzas":
        base(`M-152 -6 C -162 -132 -80 -166 0 -166 C 84 -166 162 -132 150 -6 C 130 -90 70 -116 0 -112 C -70 -112 -128 -80 -152 -6 Z`);
        for (let i = -3; i <= 3; i++) linea(g, [i * 34, -160, i * 38, -112], brillo, 4);
        return;
      case "mono":
        base(`M-152 -4 C -162 -130 -80 -162 0 -162 C 80 -162 162 -130 152 -4 C 110 -80 40 -100 -10 -96 C -70 -96 -130 -64 -152 -4 Z`);
        return;
      case "afro":
        for (let i = 0; i < 7; i++) elipse(g, -120 + i * 40, -128 - (i % 2) * 16, 46, 40, c, INK, 8);
        return;
      case "ondulado":
        base(`M-150 10 C -168 -120 -90 -168 0 -168 C 90 -168 168 -120 150 10 C 140 -40 120 -80 90 -90 C 60 -70 20 -100 -10 -92 C -40 -74 -90 -96 -120 -70 C -140 -40 -148 -10 -150 10 Z`);
        return;
      default:
        base(`M-148 -20 C -156 -130 -80 -160 0 -160 C 80 -160 156 -130 148 -20 C 130 -70 90 -84 40 -80 C 10 -100 -40 -100 -60 -80 C -100 -84 -130 -70 -148 -20 Z`);
        return;
    }
  }
  if (V === "tres4") {
    // la nuca queda a la izquierda: el pelo baja hasta detrás de la oreja; la línea de la frente queda a la derecha
    switch (look.pelo) {
      case "rapado":
        base(`M-150 4 C -158 -130 -70 -158 10 -158 C 90 -156 146 -120 140 -44 C 120 -108 70 -128 20 -126 C -40 -124 -96 -96 -112 -40 C -122 -16 -136 0 -150 4 Z`, 6);
        for (let i = 0; i < 12; i++) elipse(g, -110 + i * 18, -138 + Math.abs(i - 6) * 3, 2.5, 2.5, "rgba(0,0,0,0.25)");
        return;
      case "trenzas":
        base(`M-152 22 C -170 -120 -90 -168 10 -166 C 100 -164 154 -120 144 -34 C 128 -92 76 -116 24 -112 C -20 -108 -58 -86 -76 -50 C -86 -28 -98 0 -108 24 Z`);
        for (let i = 0; i < 6; i++) P(g, `M${118 - i * 30} ${-142 + i * 6} Q ${50 - i * 30} -128 ${-30 - i * 20} ${-70 + i * 14}`, null, brillo, 4);
        return;
      case "mono":
        base(`M-152 20 C -170 -120 -90 -166 10 -164 C 100 -162 156 -120 144 -36 C 126 -90 76 -112 24 -108 C -24 -104 -62 -84 -80 -48 C -90 -26 -100 0 -110 22 Z`);
        for (let i = 0; i < 4; i++) P(g, `M${110 - i * 34} -140 Q ${30 - i * 30} -124 ${-60 - i * 16} -90`, null, "rgba(255,255,255,0.10)", 3);
        return;
      case "afro":
        for (let i = 0; i < 7; i++) elipse(g, -150 + i * 36, -126 - (i % 2) * 14, 46, 40, c, INK, 8);
        return;
      case "ondulado":
        base(`M-152 40 C -172 -120 -90 -170 10 -168 C 100 -166 158 -120 146 -24 C 130 -62 110 -84 80 -92 C 50 -74 10 -100 -20 -90 C -50 -76 -80 -60 -96 -20 C -104 10 -120 36 -152 40 Z`);
        return;
      default:
        base(`M-150 12 C -160 -126 -84 -162 10 -160 C 96 -158 150 -124 142 -42 C 124 -84 90 -96 50 -92 C 20 -108 -30 -104 -60 -80 C -84 -60 -100 -20 -110 12 Z`);
        return;
    }
  }
  // perfil: el pelo cubre la mitad de atrás; la frente queda libre a la derecha
  switch (look.pelo) {
    case "rapado":
      base(`M-152 30 C -164 -120 -80 -166 40 -158 C 92 -152 122 -124 124 -98 C 90 -114 50 -108 20 -92 C -10 -76 -30 -46 -42 -14 C -54 20 -92 48 -152 30 Z`, 6);
      for (let i = 0; i < 10; i++) elipse(g, -120 + i * 20, -130 + Math.abs(i - 4) * 4, 2.5, 2.5, "rgba(0,0,0,0.25)");
      return;
    case "afro":
      for (let i = 0; i < 6; i++) elipse(g, -150 + i * 40, -126 - (i % 2) * 14, 48, 42, c, INK, 8);
      return;
    case "ondulado":
      base(`M-156 60 C -178 -110 -80 -174 40 -164 C 100 -158 130 -124 130 -90 C 110 -100 90 -96 70 -84 C 40 -96 10 -80 -10 -60 C -30 -40 -40 -10 -46 20 C -60 56 -100 74 -156 60 Z`);
      return;
    default: {
      base(`M-156 50 C -176 -110 -80 -172 40 -162 C 96 -156 126 -124 128 -92 C 96 -110 56 -106 24 -88 C -6 -70 -30 -40 -42 -4 C -50 30 -72 64 -110 72 C -134 74 -150 64 -156 50 Z`);
      if (look.pelo === "trenzas" || look.pelo === "mono") for (let i = 0; i < 5; i++) P(g, `M${110 - i * 26} ${-150 + i * 10} Q ${30 - i * 26} -130 ${-80 - i * 14} ${-60 + i * 22}`, null, brillo, 4);
      return;
    }
  }
}

// ───── cabeza ─────
const R = 150;
function contornoCabeza(V: Vista): Path2D {
  if (V === "frente") { const p = new Path2D(); p.ellipse(0, 0, R, R, 0, 0, Math.PI * 2); return p; }
  if (V === "tres4") return new Path2D(`M0 -150 C 84 -150 146 -88 146 -8 C 146 56 128 108 86 136 C 52 154 12 156 -30 150 C -100 138 -148 78 -148 -6 C -148 -88 -84 -150 0 -150 Z`);
  // perfil: frente, entrecejo, nariz, labios y mentón en el contorno
  return new Path2D(`M20 -158 C 90 -150 130 -110 130 -58 C 130 -38 124 -24 127 -8 L 168 24 Q 160 38 136 40 Q 143 52 139 63 Q 131 70 135 76 Q 142 88 131 100 Q 133 126 104 140 C 70 154 10 150 -30 138 C -110 120 -158 60 -156 -20 C -150 -110 -70 -164 20 -158 Z`);
}

function oreja(g: CanvasRenderingContext2D, look: Look, x: number, y: number, esc: number) {
  // oreja con forma (no una "c" pintada): borde exterior y pliegue interior, abierta hacia la cara (+x)
  P(g, `M${x + 8 * esc} ${y - 28} C ${x - 24 * esc} ${y - 34} ${x - 32 * esc} ${y + 22} ${x - 4 * esc} ${y + 42} C ${x + 10 * esc} ${y + 50} ${x + 16 * esc} ${y + 30} ${x + 10 * esc} ${y + 14} C ${x + 6 * esc} ${y} ${x + 14 * esc} ${y - 18} ${x + 8 * esc} ${y - 28} Z`, look.piel, INK, 6);
  linea(g, [x, y - 14, x - 14 * esc, y + 6, x - 2 * esc, y + 26], "rgba(27,27,34,0.45)", 4);
  if (look.aretes) elipse(g, x - 4 * esc, y + 48, 7, 9, look.aretes, INK, 4);
}

function dibujarCabeza(g: CanvasRenderingContext2D, look: Look, e: EstadoPersonaje, V: Vista, blink: number, t: number, sd: number) {
  const expr = e.expr;
  const contorno = contornoCabeza(V);
  g.fillStyle = look.piel; g.fill(contorno);
  // sombra inferior y brillo (recortados a la cabeza)
  g.save(); g.clip(contorno);
  g.beginPath(); g.rect(-220, -220, 440, 440); g.ellipse(V === "frente" ? 0 : 14, -24, 166, 152, 0, 0, Math.PI * 2);
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fill("evenodd");
  if (V !== "frente") {
    // lado de la nuca un poco más oscuro, con degradado suave (sin borde duro)
    const lg = g.createLinearGradient(-150, 0, V === "tres4" ? -30 : -60, 0);
    lg.addColorStop(0, "rgba(0,0,0,0.12)"); lg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = lg; g.fillRect(-220, -220, 440, 440);
  }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = "round"; g.stroke(contorno);
  elipse(g, V === "frente" ? -58 : V === "tres4" ? -30 : -10, -82, 36, 22, "rgba(255,255,255,0.18)");

  // mandíbula en 3/4 (marca el giro)
  if (V === "tres4") linea(g, [-62, 62, -20, 128, 50, 146], "rgba(27,27,34,0.25)", 4);

  peloFrente(g, look, V);
  // orejas: frente a los lados; 3/4 al costado de la nuca; perfil al centro de la cabeza
  if (V === "frente") {
    const o = (x: number, lado: 1 | -1) => P(g, `M${x} -6 q ${30 * lado} 6 ${26 * lado} 34 q ${-6 * lado} 24 ${-30 * lado} 14`, look.piel, INK, 7);
    o(-146, -1); o(146, 1);
    if (look.aretes) { elipse(g, -150, 44, 8, 10, look.aretes, INK, 4); elipse(g, 150, 44, 8, 10, look.aretes, INK, 4); }
  } else oreja(g, look, V === "tres4" ? -86 : -18, -4, V === "tres4" ? 0.85 : 1.05);

  // accesorios de cabeza
  if (look.acc === "gorra") gorra(g, look, V);
  if (look.acc === "gorro") gorro(g, look, V);

  // ── cara ──
  const ceja = expr === "preocupado" || expr === "estresado" || expr === "cansado" || expr === "triste" ? 1 : 0;
  const sube = expr === "sorpresa" ? 22 : expr === "feliz" || expr === "alivio" || expr === "orgullo" ? 8 : 0;
  const ojoR = expr === "sorpresa" ? 30 : expr === "cansado" ? 12 : expr === "triste" ? 18 : 23;
  const sacada = 0.12 * Math.sin(t * 0.7 + sd * 3); // mirada viva: micro movimiento de pupilas
  const mira = (e.mira ?? 0) + sacada;
  const adelante = V === "frente" ? 0 : V === "tres4" ? 5 : 7; // las pupilas miran hacia donde gira la cara
  const centro = V === "frente" ? 0 : V === "tres4" ? 56 : 120;
  const ojos: { x: number; esc: number }[] = V === "frente" ? [{ x: -50, esc: 1 }, { x: 50, esc: 1 }] : V === "tres4" ? [{ x: 8, esc: 1 }, { x: 104, esc: 0.6 }] : [{ x: 88, esc: 0.55 }];
  for (const o of ojos) {
    const adentro = V === "perfil" ? 1 : Math.sign(centro - o.x) || 1;
    const yB = -50 - sube;
    linea(g, [o.x - adentro * 30 * Math.max(o.esc, 0.7), yB + 6 * ceja, o.x + adentro * 26 * Math.max(o.esc, 0.7), yB - 18 * ceja], INK, 10);
    if (expr === "feliz" || expr === "orgullo") {
      linea(g, [o.x - 26 * o.esc, -4, o.x, -28, o.x + 26 * o.esc, -4], INK, 9);
    } else {
      elipse(g, o.x, -6, 27 * o.esc, ojoR * blink + 2, "#FFFFFF", INK, 6);
      if (blink > 0.6) {
        const px = o.x + clamp01(Math.abs(mira)) * Math.sign(mira) * 11 * o.esc + adelante * o.esc;
        elipse(g, px, -2 + 6 * Math.abs(e.mira ?? 0), 10 * Math.max(o.esc, 0.7), 10, "#2A1A12");
        elipse(g, px + 4, -6, 3.5, 3.5, "#FFFFFF");
      }
      if (expr === "cansado") linea(g, [o.x - 26 * o.esc, -14, o.x + 26 * o.esc, -14], INK, 7);
    }
  }
  // gafas por vista (con patilla hacia la oreja en 3/4 y perfil)
  if (look.gafas) {
    if (V === "frente") { for (const o of ojos) elipse(g, o.x, -6, 38, 38, "rgba(191,227,245,0.18)", INK, 6); linea(g, [-12, -8, 12, -8], INK, 6); }
    else if (V === "tres4") {
      elipse(g, 8, -6, 38, 38, "rgba(191,227,245,0.18)", INK, 6);
      elipse(g, 106, -6, 22, 36, "rgba(191,227,245,0.18)", INK, 6);
      linea(g, [46, -8, 84, -8], INK, 6);
      linea(g, [-30, -10, -78, -14], INK, 6);
    } else {
      elipse(g, 100, -6, 12, 36, "rgba(191,227,245,0.22)", INK, 6);
      linea(g, [90, -14, -8, -12], INK, 6);
    }
  }
  // nariz
  if (V === "frente") P(g, `M-2 14 q 12 14 -2 22`, null, "rgba(27,27,34,0.7)", 5);
  if (V === "tres4") {
    P(g, `M134 -4 Q 168 22 136 36 Z`, look.piel);
    P(g, `M138 -2 Q 168 22 136 36`, null, INK, 7);
    linea(g, [118, 30, 128, 34], "rgba(27,27,34,0.5)", 4);
  }
  if (V === "perfil") linea(g, [150, 32, 156, 28], "rgba(27,27,34,0.5)", 4); // aleta de la nariz
  // mejillas: rubor cálido (más naranja que rosado sobre piel morena)
  const rub = expr === "feliz" || expr === "alivio" || expr === "orgullo" ? 0.5 : 0.2;
  const rubor = `rgba(214,104,74,${rub})`;
  if (V === "frente") { elipse(g, -90, 36, 22, 12, rubor); elipse(g, 90, 36, 22, 12, rubor); }
  else if (V === "tres4") { elipse(g, -26, 38, 24, 13, rubor); elipse(g, 120, 38, 10, 11, rubor); }
  else elipse(g, 66, 40, 22, 13, rubor);
  if (look.bigote) {
    if (V === "perfil") P(g, `M136 42 Q 118 38 92 52 Q 116 60 138 54 Z`, look.colorPelo, INK, 5);
    else { const fx = V === "frente" ? 0 : 74, s = V === "frente" ? 1 : 0.8; P(g, `M${fx - 46 * s} 40 Q ${fx - 20 * s} 26 ${fx} 38 Q ${fx + 20 * s} 26 ${fx + 46 * s} 40 Q ${fx + 30 * s} 50 ${fx} 44 Q ${fx - 30 * s} 50 ${fx - 46 * s} 40 Z`, look.colorPelo, INK, 5); }
  }
  if (look.edad === "mayor") {
    if (V === "frente") { linea(g, [-96, 10, -88, 30], "rgba(27,27,34,0.35)", 3); linea(g, [96, 10, 88, 30], "rgba(27,27,34,0.35)", 3); }
    else if (V === "tres4") { linea(g, [-30, 10, -22, 34], "rgba(27,27,34,0.35)", 3); linea(g, [126, 54, 116, 72], "rgba(27,27,34,0.3)", 3); }
    else linea(g, [112, 50, 100, 72], "rgba(27,27,34,0.35)", 3);
  }
  boca(g, e, V, expr);
  // sudor / lágrima
  if (expr === "estresado" || expr === "preocupado") {
    g.globalAlpha = expr === "estresado" ? 0.6 + 0.4 * Math.sin(t * 2) : 0.85;
    const [sx, sy] = V === "frente" ? [118, -112] : V === "tres4" ? [128, -104] : [104, -104];
    P(g, `M${sx} ${sy} q-24 38 0 56 q24 -18 0 -56 z`, "#7DD3FC", INK, 5);
    g.globalAlpha = 1;
  }
  if (expr === "triste") {
    const o = ojos[0];
    elipse(g, o.x + (V === "perfil" ? -4 : 10), 20 + ((t * 40) % 60), 7, 10, "rgba(125,211,252,0.9)", INK, 3);
  }
  // luz de la pantalla del celular: tinte suave del color de la pantalla, desde abajo y adelante
  const lc = e.luzCelular ?? (e.pose === "celular" ? 0.8 : e.pose === "mostrar-celular" ? 0.35 : 0);
  if (lc > 0) {
    const cx = V === "frente" ? 20 : V === "tres4" ? 90 : 140;
    const gr = g.createRadialGradient(cx, 170, 10, cx, 90, 240);
    gr.addColorStop(0, `rgba(${PANTALLA.r},${PANTALLA.g},${PANTALLA.b},${0.55 * lc})`);
    gr.addColorStop(1, `rgba(${PANTALLA.r},${PANTALLA.g},${PANTALLA.b},0)`);
    g.save(); g.clip(contorno);
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = gr; g.fillRect(-220, -220, 440, 440);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 0.35;
    g.fillStyle = gr; g.fillRect(-220, -220, 440, 440);
    g.restore();
  }
}

function boca(g: CanvasRenderingContext2D, e: EstadoPersonaje, V: Vista, expr: Expr) {
  const v = VISEMAS[e.visema ?? "X"];
  const oscuro = "#5A1E1E";
  if (V === "perfil") {
    // la boca vive en el contorno: el labio está en x≈134
    if (v.open > 0.04) { elipse(g, 128, 76, 8 + 8 * v.ancho, 4 + 16 * v.open, oscuro, INK, 5); return; }
    switch (expr) {
      case "feliz": case "alivio": case "orgullo": P(g, `M136 68 Q 124 92 102 70 Q 120 78 136 68 Z`, oscuro, INK, 5); return;
      case "sorpresa": elipse(g, 130, 78, 10, 14, oscuro, INK, 5); return;
      case "estresado": P(g, `M134 74 l -8 -6 l -8 6 l -8 -6 l -8 6`, null, INK, 6); return;
      case "triste": case "cansado": linea(g, [134, 76, 120, 70, 104, 80], INK, 7); return;
      case "preocupado": linea(g, [134, 74, 108, 78], INK, 7); return;
      case "duda": linea(g, [134, 70, 110, 78], INK, 7); return;
      default: linea(g, [134, 72, 112, 74], INK, 7); return;
    }
  }
  const bx = V === "frente" ? 0 : 74;
  const anch = V === "frente" ? 1 : 0.78;
  if (v.open > 0.04) {
    const mw = 40 * v.ancho + 8, mh = 6 + 62 * v.open;
    elipse(g, bx, 70, mw * anch, mh / 2 + 3, oscuro, INK, 6);
    if (v.dientes) linea(g, [bx - mw * 0.6 * anch, 70 - mh / 2 + 5, bx + mw * 0.6 * anch, 70 - mh / 2 + 5], "#FFFFFF", 7);
    return;
  }
  // en 3/4 la mitad lejana de la boca se acorta
  const iz = 44 * anch, de = V === "tres4" ? 30 : 44;
  switch (expr) {
    case "feliz": case "alivio": case "orgullo":
      P(g, `M${bx - iz} 58 Q ${bx} 106 ${bx + de} 58 Q ${bx} 74 ${bx - iz} 58 Z`, oscuro, INK, 6); break;
    case "sorpresa": elipse(g, bx, 74, 18 * anch, 24, oscuro, INK, 6); break;
    case "estresado": P(g, `M${bx - iz * 0.9} 74 l ${16 * anch} -10 l ${16 * anch} 10 l ${16 * anch} -10 l ${16 * anch} 10`, null, INK, 7); break;
    case "triste": case "cansado": linea(g, [bx - iz * 0.72, 82, bx, 66, bx + de * 0.72, 82], INK, 8); break;
    case "preocupado": linea(g, [bx - iz * 0.68, 76, bx, 68, bx + de * 0.68, 78], INK, 8); break;
    case "duda": linea(g, [bx - iz * 0.64, 74, bx + de * 0.68, 66], INK, 8); break;
    default: linea(g, [bx - iz * 0.68, 70, bx, 80, bx + de * 0.68, 70], INK, 8);
  }
}

function gorra(g: CanvasRenderingContext2D, look: Look, V: Vista) {
  const col = look.accColor ?? "#C2412D";
  const osc = sombrear(col);
  if (V === "frente") {
    // visera de frente: un ala curva que tapa un poco la frente
    P(g, `M-136 -56 C -136 -178 136 -178 136 -56 Z`, col, INK, 8);
    linea(g, [0, -170, 0, -60], "rgba(27,27,34,0.25)", 4);
    P(g, `M-126 -60 Q 0 -6 126 -60 Q 0 -34 -126 -60 Z`, osc, INK, 7);
    return;
  }
  if (V === "tres4") {
    P(g, `M-146 -50 C -150 -180 120 -186 138 -60 Z`, col, INK, 8);
    linea(g, [30, -172, 50, -62], "rgba(27,27,34,0.25)", 4);
    P(g, `M40 -66 Q 150 -72 204 -46 Q 150 -30 34 -46 Z`, osc, INK, 7); // visera hacia adelante en diagonal
    return;
  }
  P(g, `M-148 -48 C -156 -176 110 -188 130 -66 Z`, col, INK, 8);
  linea(g, [40, -174, 70, -64], "rgba(27,27,34,0.25)", 4);
  P(g, `M96 -70 L 220 -58 Q 226 -46 100 -48 Z`, osc, INK, 7); // visera de perfil, recta hacia donde mira
}

function gorro(g: CanvasRenderingContext2D, look: Look, V: Vista) {
  const col = look.accColor ?? "#FFFFFF";
  const dx = V === "frente" ? 0 : V === "tres4" ? -12 : -24;
  P(g, `M${-112 + dx} -96 C ${-156 + dx} -236 ${-40 + dx} -256 ${-8 + dx} -204 C ${24 + dx} -266 ${156 + dx} -236 ${112 + dx} -96 Z`, col, INK, 8);
  if (V === "frente") P(g, `M-120 -114 h240 v36 h-240 Z`, "#EDEBE6", INK, 7);
  else P(g, `M${-132} -112 Q ${dx + 10} -122 ${122} -110 v 36 Q ${dx + 10} -86 -132 -76 Z`, "#EDEBE6", INK, 7);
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
