// Datos curiosos (formato 4): del storyboard al plan de render.
// - Tiempos: con voz (words de voz.json) o, en el piloto sin voz, estimados a ritmo de lectura.
// - Coherencia: cada plano ilustra su frase (ancla en la frase, cifras del visual dichas en la frase).
// - ADN de diseño (transiciones, cámaras, fondos, letra, entrada de texto, acento) comparado con los
//   últimos 10 datos curiosos: si una parte se parece más de 20 %, se prueba otra semilla.
// No toca el Anuncio Pro v1: solo importa constantes y curvas de ../anuncio/diseno.js.
import { barajar, clamp, ESCALAS, norm, rng, SANS, SERIF, uno } from "../anuncio/diseno.js";

export const FPS = 30;
export const LECTURA_PPS = 2.5; // palabras por segundo cuando no hay voz (lectura cómoda en pantalla)

// Paleta Noveka fija + un color por serie (los acentos ya probados con contraste AA sobre la base).
export const BASE = { fondo: ["#05070B", "#0B0F17"], superficie: "#111827" };
export const AZULES = ["#60A5FA", "#3B82F6"];
export const COLOR_SERIE = {
  numero_del_dia: { clave: "ambar", color: "#FFC15A" },
  mito_o_verdad: { clave: "coral", color: "#FF7A59" },
  por_que_pasa: { clave: "lila", color: "#B79BFF" },
  comparacion_visual: { clave: "menta", color: "#45E3B5" },
  dato_del_dia: { clave: "cielo", color: "#7DD3FC" },
};
export const COLOR_SUBTEMA = { animales: "#45E3B5", civilizaciones: "#FFC15A", tradiciones: "#FF7A59", cualquier_cosa: "#B79BFF" };
export const VEREDICTO = { mito: "#FF7A59", verdad: "#45E3B5", depende: "#FFC15A" };
export const NOMBRE_SERIE = {
  numero_del_dia: "Número del día", mito_o_verdad: "Mito o verdad", por_que_pasa: "Por qué pasa",
  comparacion_visual: "Comparación visual", dato_del_dia: "Dato del día",
};

// Lenguaje visual de datos: qué pide cada pieza.
export const VISUALES = {
  tema: { pide: [], cifras: [] }, // el tema real ilustrado (escena dibujada en src/dato/temas/<tema_modulo>.tsx)
  pregunta: { pide: ["texto"], cifras: [] },
  "numero-grande": { pide: ["valor", "etiqueta"], cifras: ["valor"] },
  "lado-a-lado": { pide: ["a", "b"], cifras: ["a.valor", "b.valor"] },
  "grafico-barras": { pide: ["barras"], cifras: ["barras[].valor"] },
  "grafico-linea": { pide: ["puntos"], cifras: [] },
  pictograma: { pide: ["total", "destacados", "icono"], cifras: ["total", "destacados"] },
  "mapa-simple": { pide: ["puntos"], cifras: [] },
  "icono-dato": { pide: ["icono", "texto"], cifras: [] },
  veredicto: { pide: ["veredicto"], cifras: [] },
  "texto-cinetico": { pide: ["texto"], cifras: [] },
  remate: { pide: ["texto"], cifras: [] },
};

// Transiciones motivadas por la relación entre planos (nunca la misma dos veces en un video).
export const TRANS_POR_RELACION = {
  explica: ["empuje", "corte-movimiento", "match-color"],
  intensifica: ["whip-pan", "zoom-a-traves", "whip-tilt"],
  revela: ["mascara-circulo", "barrido-luz", "enfoque"],
  cierra: ["cinta", "empuje-vertical", "corte-seco"],
  continua: ["corte-seco", "match-color", "corte-movimiento", "empuje"],
};
const RELACION_POR_ROL = { contexto: "explica", escalada: "intensifica", revelacion: "revela", remate: "cierra" };
export const CAMARAS = ["deriva-diagonal", "empuje-lento", "paralaje-capas", "inclinacion-perspectiva", "acercamiento-foco", "paneo-guiado", "asentamiento", "barrido-lateral", "zoom-revela", "rotacion-suave", "descenso", "elevacion-2d"];
export const CURVAS_CAM = ["bezier-noveka", "cubic-inout", "expo-out", "quint-inout"];
export const FONDOS = ["reticula", "cinta-fondo", "brillo", "puntos"];
export const ENTRADAS = ["mascara", "desenfoque", "tracking", "escala", "subida"];

// ── Cifras dichas en una frase (dígitos o palabras) ──
const UNIDADES = { cero: 0, uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, quinientos: 500, mil: 1000, millon: 1e6, millones: 1e6 };
export function cifrasDe(texto) {
  const out = new Set();
  const t = String(texto ?? "");
  for (const m of t.matchAll(/\d+(?:[.,]\d+)*/g)) {
    const limpio = m[0].replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
    out.add(Number(limpio));
  }
  const ws = norm(t).split(/\s+/);
  let acum = null;
  for (let i = 0; i < ws.length; i++) {
    const v = UNIDADES[ws[i]];
    if (v === undefined) { if (ws[i] === "y" && acum != null) continue; if (acum != null) out.add(acum); acum = null; continue; }
    if (v >= 1000) acum = (acum ?? 1) * v; else acum = (acum ?? 0) + v;
  }
  if (acum != null) out.add(acum);
  return out;
}
const leer = (obj, ruta) => {
  if (ruta.includes("[]")) { const [a, b] = ruta.split("[]."); return (obj[a] ?? []).map((x) => x?.[b]); }
  return [ruta.split(".").reduce((o, k) => o?.[k], obj)];
};

// Señales de venta (mismas del revisor del Guionista, sin tildes).
export const VENTA = [
  /\ba mano\b.*\b(contra|frente a|versus|vs)\b/, /\bcon (un |una |el |la |tu )?(bot|chatbot|asistente|ia|respuestas \w+|automatizacion)\b.*\b(minutos|segundos|horas|min)\b/,
  /\brespuestas (guardadas|automaticas|rapidas|programadas)\b/, /\b(ahorra|ahorras|ahorrar)\b.*\b(horas|minutos|tiempo|plata|dinero)\b/,
  /\bdeja de (perder|responder|contestar)\b/, /\btu negocio (necesita|deberia|merece)\b/, /\bautomatiza(r|lo|la|ndo)?\b/,
  /\b(te ayudamos|lo hacemos por ti|contactanos|escribenos)\b/,
];
// Puro entretenimiento (Juan José, 2026-12-18): nada que lleve a Noveka, a la bio o a la web en la voz, el texto o el CTA.
export const A_NOVEKA = [/\bnoveka\b/, /\b(enlace|link)\b/, /\bbio\b/, /\b(nuestra|la|mi) (web|pagina)\b/, /\b(escribenos|escribeme)\b/, /\bpor (dm|interno|privado)\b/];

// ── El tema es el protagonista (Juan José, 2026-12-18) ──
// Qué cuenta como tema real, como gráfica/icono genérico y como solo texto.
export const CONTENIDO = {
  tema: "tema",
  "numero-grande": "grafica", "lado-a-lado": "grafica", "grafico-barras": "grafica", "grafico-linea": "grafica", pictograma: "grafica", "mapa-simple": "grafica", "icono-dato": "grafica",
  pregunta: "texto", "texto-cinetico": "texto", veredicto: "texto", remate: "texto",
};
export const TECNICAS = ["zoom-escala", "corte", "rayos", "proceso", "con-y-sin", "flujo", "seguimiento", "escena"];
export const COBERTURA = { temaMin: 0.7, graficaMax: 0.15, ganchoTextoMax: 1.5 };
const FRACCION = { media: 2, tercera: 3, cuarta: 4, quinta: 5, sexta: 6, septima: 7, octava: 8, novena: 9, decima: 10 };
/** Cifras que aparecen en un texto, como cadenas comparables ("6", "1/6"). "un/una/uno" sueltos no cuentan. */
export function cifrasTexto(texto) {
  let t = String(texto ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ/ ]/g, " ");
  t = t.replace(/\buna (media|tercera|cuarta|quinta|sexta|septima|octava|novena|decima) parte\b/g, (_, f) => `1/${FRACCION[f]}`);
  const out = new Set();
  for (const m of t.matchAll(/\d+\/\d+/g)) out.add(m[0]);
  t = t.replace(/\d+\/\d+/g, " ").replace(/\b(un|una|uno)\b/g, " ");
  for (const v of cifrasDe(t)) out.add(String(v));
  return out;
}
const fuentesOk = (fs = []) => {
  const buenas = fs.filter((f) => /^https?:\/\//.test(f?.url ?? "") && String(f?.cita ?? "").length >= 8 && /^\d{4}-\d{2}-\d{2}$/.test(f?.consultado ?? ""));
  const dominios = new Set(buenas.map((f) => new URL(f.url).hostname.replace(/^www\./, "")));
  return buenas.length >= 2 && dominios.size >= 2;
};
/** Ficha visual: estructuras reales, pasos del mecanismo y cifras, cada uno con 2 fuentes independientes. */
export function revisarFicha(ficha) {
  const fallas = [];
  if (!ficha) return { ok: false, fallas: ["falta la ficha visual (la hace el Guionista antes del guion)"] };
  if (!ficha.estructuras?.length) fallas.push("la ficha no tiene estructuras reales que dibujar");
  for (const e of ficha.estructuras ?? []) {
    if (!e.id || !e.nombre) fallas.push(`estructura sin id o nombre en español`);
    if (!e.como_funciona || String(e.como_funciona).length < 15) fallas.push(`estructura "${e.nombre}": falta cómo funciona`);
    if (!e.dibujo || String(e.dibujo).length < 10) fallas.push(`estructura "${e.nombre}": falta cómo se dibuja (forma, color, proporción)`);
    if (!fuentesOk(e.fuentes)) fallas.push(`estructura "${e.nombre}": necesita 2 fuentes de dominios distintos con cita y fecha`);
  }
  if (!ficha.mecanismo?.length) fallas.push("la ficha no explica el mecanismo paso a paso");
  for (const m of ficha.mecanismo ?? []) if (!fuentesOk(m.fuentes)) fallas.push(`paso "${m.id}" del mecanismo: necesita 2 fuentes independientes`);
  for (const c of ficha.cifras ?? []) if (!fuentesOk(c.fuentes)) fallas.push(`cifra ${c.valor}: necesita 2 fuentes independientes`);
  if (!ficha.movimiento || String(ficha.movimiento).length < 20) fallas.push("la ficha no dice qué se mueve y qué cambia");
  return { ok: !fallas.length, fallas };
}
function nombresDe(ficha, id) {
  const e = (ficha?.estructuras ?? []).find((x) => x.id === id);
  return e ? [e.nombre, ...(e.sinonimos ?? [])].map(norm) : [];
}
/** Coherencia estricta de un plano ilustrado contra la ficha. */
function revisarTema(p, ficha, fallas, cruces) {
  if (!p.escena) fallas.push("plano de tema sin escena dibujada");
  if (!p.muestra || String(p.muestra).length < 12) fallas.push("falta la columna 'qué parte real del tema se ve' (muestra)");
  if (!TECNICAS.includes(p.tecnica)) fallas.push(`técnica "${p.tecnica ?? ""}" no está en ${TECNICAS.join(", ")}`);
  if (!p.estructuras?.length) fallas.push("el plano no dice qué estructuras reales dibuja");
  const ids = new Set((ficha?.estructuras ?? []).map((e) => e.id));
  for (const id of p.estructuras ?? []) if (!ids.has(id)) fallas.push(`dibuja "${id}", que no está en la ficha visual con sus fuentes`);
  const pasos = new Set((ficha?.mecanismo ?? []).map((m) => m.id));
  for (const id of p.pasos ?? []) if (!pasos.has(id)) fallas.push(`muestra el paso "${id}", que no está en la ficha`);
  const frase = norm(p.frase ?? "");
  const nombres = (p.estructuras ?? []).flatMap((id) => nombresDe(ficha, id));
  const dicho = nombres.find((n) => n && frase.includes(n));
  if (dicho) cruces.push(dicho); else fallas.push("la voz no nombra nada de lo que se ve en el plano (coherencia estricta: imagen = lo que se dice)");
  for (const et of p.etiquetas ?? []) {
    const n = String(et).trim().split(/\s+/).length;
    if (n < 1 || n > 3) fallas.push(`etiqueta "${et}" debe tener de 1 a 3 palabras`);
    const todos = (ficha?.estructuras ?? []).flatMap((e) => [e.nombre, ...(e.sinonimos ?? [])]).map(norm);
    if (!todos.includes(norm(et))) fallas.push(`etiqueta "${et}" no nombra una estructura de la ficha`);
  }
  if (p.metafora && String(p.metafora_justificacion ?? "").length < 30) fallas.push("usa una metáfora sin justificar por qué no se puede mostrar lo real");
}

// ── Coherencia: ¿la imagen ilustra lo que se dice? ──
export function revisarPlano(p, i, cfg) {
  const fallas = [];
  const cruces = [];
  const def = VISUALES[p.visual];
  if (!def) return { ok: false, motivo: `visual "${p.visual}" no existe en el catálogo`, cruces };
  if (cfg.ficha) {
    if (p.visual === "tema") revisarTema(p, cfg.ficha, fallas, cruces);
    // Cifras en pantalla o en la voz: deben estar en la ficha con fuentes.
    const permitidas = new Set((cfg.ficha.cifras ?? []).map((c) => String(c.valor)));
    const textos = [p.frase, p.titulo, p.cta, ...(p.etiquetas ?? []), JSON.stringify(p.datos ?? {})];
    for (const v of cifrasTexto(textos.join(" "))) if (!permitidas.has(v)) fallas.push(`la cifra ${v} aparece pero no está en las cifras de la ficha con fuentes`);
  }
  const frase = norm(p.frase ?? "");
  if (!frase) fallas.push("plano sin frase");
  if (!p.ancla || !frase.includes(norm(p.ancla))) fallas.push(`el ancla "${p.ancla ?? ""}" no está en la frase`);
  else cruces.push(p.ancla);
  for (const campo of def.pide) if (p.datos?.[campo] === undefined || p.datos?.[campo] === "") fallas.push(`falta datos.${campo} para ${p.visual}`);
  const dichas = new Set([...cifrasDe(p.frase), ...(cfg.numeros_contexto ?? []).map(Number)]);
  for (const ruta of def.cifras) for (const v of leer(p.datos ?? {}, ruta)) {
    if (v === undefined) continue;
    if (!dichas.has(Number(v))) fallas.push(`la cifra ${v} se ve pero no se dice en la frase`);
    else cruces.push(String(v));
  }
  // Un dato curioso no es un anuncio disfrazado (Juan José, 2026-12-18): ni en la voz ni en la pieza.
  const todo = norm([p.frase, JSON.stringify(p.datos ?? {})].join(" "));
  if (A_NOVEKA.some((r) => r.test(todo))) fallas.push("lleva a Noveka, a la bio o a la web: este formato es puro entretenimiento (CTA solo seguir, guardar, compartir o comentar)");
  if (VENTA.some((r) => r.test(todo))) fallas.push("suena a anuncio (problema → solución de servicio, ahorro, 'a mano contra…'): el dato debe sorprender solo");
  if (!p.porque || p.porque.length < 20) fallas.push("falta el porqué del plano (mínimo 20 caracteres)");
  if (p.visual === "veredicto" && !["mito", "verdad", "depende"].includes(p.datos?.veredicto)) fallas.push("veredicto debe ser mito, verdad o depende");
  if (i === 0 && !(p.visual === "tema" && p.titulo) && !["pregunta", "numero-grande", "texto-cinetico", "lado-a-lado", "pictograma"].includes(p.visual)) fallas.push("el primer plano debe arrancar con texto en pantalla (pregunta, número, texto cinético, comparación o pictograma)");
  return fallas.length ? { ok: false, motivo: fallas.join("; "), cruces } : { ok: true, cruces };
}

// ── Tiempos ──
function palabras(frase) { return String(frase).split(/\s+/).filter(Boolean); }
export function tiempos(planosCfg, voz) {
  let t = 0, wi = 0;
  const words = [];
  const planos = planosCfg.map((p, i) => {
    const ws = palabras(p.frase);
    let dur, locales;
    if (voz?.words?.length) {
      const mios = voz.words.slice(wi, wi + ws.length);
      const ini = i === 0 ? 0 : t;
      const fin = i === planosCfg.length - 1 ? Math.max(mios.at(-1).end + 1.2, ini + 1.5) : voz.words[wi + ws.length]?.start ?? mios.at(-1).end + 0.3;
      dur = fin - ini;
      locales = mios.map((w) => ({ w: w.word ?? w.w, start: w.start, end: w.end }));
    } else {
      const lect = ws.length / LECTURA_PPS;
      dur = Math.max(i === 0 ? 1.6 : 1.9, lect + (i === 0 ? 0.15 : 0.45));
      if (i === planosCfg.length - 1) dur += 0.3; // el remate respira antes del bucle
      const paso = (dur - (i === 0 ? 0.1 : 0.3) - 0.2) / ws.length;
      locales = ws.map((w, k) => ({ w, start: t + (i === 0 ? 0 : 0.3) + k * paso, end: t + (i === 0 ? 0 : 0.3) + (k + 1) * paso }));
    }
    const ini = t; t += dur; wi += ws.length;
    const w0 = words.length; words.push(...locales); const w1 = words.length - 1;
    return { ...p, i, ini, fin: t, dur, w0, w1, palabras: locales.map((w) => ({ w: w.w, t0: w.start - ini })) };
  });
  return { planos, words, total: t };
}

// ── Plan completo para una semilla ──
export function crearPlanDato({ config, voz, semilla, evitar = {} }) {
  const r = rng(semilla);
  const serie = config.serie;
  const colorSerie = serie === "dato_del_dia" && COLOR_SUBTEMA[config.subtema] ? COLOR_SUBTEMA[config.subtema] : COLOR_SERIE[serie]?.color ?? "#7DD3FC";
  const acento = uno(r, AZULES);
  const sans = uno(r, SANS.filter((s) => s !== evitar.sans));
  const serif = uno(r, SERIF.filter((s) => s !== evitar.serif));
  const escala = ESCALAS[Math.floor(r() * ESCALAS.length)];
  const entrada = uno(r, ENTRADAS.filter((e) => e !== evitar.entrada));
  const { planos: base, words, total } = tiempos(config.planos, voz);
  const camaras = barajar(r, CAMARAS);
  const fondos = barajar(r, FONDOS);
  const usadas = new Set();
  const planos = base.map((p, i) => {
    const relacion = i === 0 ? null : RELACION_POR_ROL[p.rol] ?? "continua";
    let transicion = null;
    if (i > 0) {
      const opciones = barajar(r, TRANS_POR_RELACION[relacion]).filter((x) => !usadas.has(x));
      transicion = opciones[0] ?? barajar(r, TRANS_POR_RELACION.continua).find((x) => !usadas.has(x)) ?? "corte-seco";
      usadas.add(transicion);
      // El storyboard puede fijar la transición cuando la imagen la motiva (pasar a través, cámara continua).
      if (p.transicion) transicion = p.transicion;
    }
    const conDuracion = ["atraves", "fundido", "whip-pan", "whip-tilt", "zoom-a-traves", "mascara-circulo", "barrido-luz", "enfoque", "cinta", "empuje", "empuje-vertical"].includes(transicion);
    const coherencia = revisarPlano(p, i, config);
    // Subtítulos: si la pieza ya muestra casi la misma frase, no se repite abajo.
    const enPieza = new Set(norm([p.datos?.texto, p.datos?.etiqueta, p.datos?.explica, p.titulo].filter(Boolean).join(" ")).split(/\s+/).filter((w) => w.length > 2));
    const deFrase = norm(p.frase).split(/\s+/).filter((w) => w.length > 2);
    const repetidas = deFrase.length ? deFrase.filter((w) => enPieza.has(w)).length / deFrase.length : 0;
    return {
      ...p, relacion, transicion, transFija: !!p.transicion, transDur: conDuracion ? (transicion === "atraves" ? 14 : 10) : 0, e3d: p.e3d ?? config.motor === "three",
      anim: { tipo: camaras[i % camaras.length], easing: CURVAS_CAM[Math.floor(r() * CURVAS_CAM.length)], recorrido: +(0.06 + r() * 0.05).toFixed(3), secundarias: [] },
      fondo2d: fondos[i % fondos.length], semilla: Math.floor(r() * 1e6),
      tecnica: "2d", tecnica_explica: p.tecnica ?? null, layout: "dato-centro", sujeto: p.datos?.etiqueta ?? p.datos?.texto ?? "", coherencia,
      entradaTexto: entrada, subs: repetidas < 0.6,
    };
  });
  const veredicto = planos.find((p) => p.visual === "veredicto")?.datos?.veredicto ?? planos.find((p) => p.sello)?.sello;
  // Cobertura: ≥70 % tema real, ≤15 % gráficas o iconos, ningún plano de solo texto (salvo gancho < 1,5 s), cierre con tema.
  const suma = { tema: 0, grafica: 0, texto: 0 };
  for (const p of planos) suma[CONTENIDO[p.visual] ?? "texto"] += p.dur;
  const cobertura = { tema_pct: Math.round((suma.tema / total) * 100), grafica_pct: Math.round((suma.grafica / total) * 100), texto_pct: Math.round((suma.texto / total) * 100), fallas: [] };
  const ficha = revisarFicha(config.ficha);
  if (!ficha.ok) cobertura.fallas.push(...ficha.fallas.map((f) => `ficha visual: ${f}`));
  if (suma.tema / total < COBERTURA.temaMin) cobertura.fallas.push(`el tema real se ve solo ${cobertura.tema_pct} % del tiempo (mínimo 70 %)`);
  if (suma.grafica / total > COBERTURA.graficaMax) cobertura.fallas.push(`gráficas o iconos ocupan ${cobertura.grafica_pct} % (máximo 15 %)`);
  planos.forEach((p, i) => { if (CONTENIDO[p.visual] === "texto" && !(i === 0 && p.dur < COBERTURA.ganchoTextoMax)) cobertura.fallas.push(`plano ${i + 1} es solo texto sobre fondo (${p.visual})`); });
  if (CONTENIDO[planos.at(-1)?.visual] !== "tema") cobertura.fallas.push("el cierre no muestra el tema (remate visual, no solo texto)");
  const plan = {
    formato: "datos_curiosos", id: config.id, serie, nombreSerie: NOMBRE_SERIE[serie] ?? serie, subtema: config.subtema ?? "",
    fps: FPS, total, cuadros: Math.ceil(total * FPS), semilla, conVoz: !!voz?.words?.length,
    paleta: { clave: COLOR_SERIE[serie]?.clave ?? "cielo", fondo: BASE.fondo, superficie: BASE.superficie, acento, acento2: colorSerie },
    veredictoColor: veredicto ? VEREDICTO[veredicto] : null,
    tipografia: { sans, serif, escala },
    fuente: config.fuente_rotulo ?? "",
    planos, words, temaModulo: config.tema_modulo ?? null, cobertura,
    coherencia: {
      ok: planos.every((p) => p.coherencia.ok) && !cobertura.fallas.length,
      fallas: [...planos.filter((p) => !p.coherencia.ok).map((p) => ({ plano: p.i + 1, motivo: p.coherencia.motivo })), ...cobertura.fallas.map((m) => ({ plano: "video", motivo: m }))],
    },
  };
  plan.adn = {
    serie, visuales: planos.map((p) => p.visual), tecnicas: planos.map((p) => p.tecnica_explica ?? "—"), escenas: planos.map((p) => `${config.tema_modulo ?? ""}/${p.escena ?? p.visual}`), transiciones: planos.slice(1).map((p) => p.transicion),
    camaras: planos.map((p) => p.anim.tipo), fondos: planos.map((p) => p.fondo2d),
    tipografia: `${sans}|${serif}`, entrada, acento,
  };
  return plan;
}

// ── Comparación de ADN (0 = nada igual, 1 = idéntico) ──
const porPosicion = (a = [], b = []) => { const n = Math.max(a.length, b.length, 1); let s = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) s++; return s / n; };
export const PESOS_DISENO = { transiciones: 0.3, camaras: 0.3, fondos: 0.15, tipografia: 0.15, entrada: 0.1 };
export function compararAdnDato(a, b) {
  if (!a || !b) return { diseno: 0, visuales: 0, partes: {} };
  // En videos de tema ilustrado todas las piezas son "tema": la estructura que se compara es la secuencia de técnicas.
  const conTema = (x) => (x.visuales ?? []).filter((v) => v === "tema").length >= (x.visuales ?? []).length * 0.7;
  const secA = conTema(a) && a.tecnicas ? a.tecnicas : a.visuales, secB = conTema(b) && b.tecnicas ? b.tecnicas : b.visuales;
  const partes = {
    transiciones: porPosicion(a.transiciones, b.transiciones),
    camaras: porPosicion(a.camaras, b.camaras),
    fondos: porPosicion(a.fondos, b.fondos),
    tipografia: a.tipografia === b.tipografia ? 1 : a.tipografia?.split("|")[0] === b.tipografia?.split("|")[0] ? 0.5 : 0,
    entrada: a.entrada === b.entrada ? 1 : 0,
  };
  const diseno = Object.entries(PESOS_DISENO).reduce((s, [k, w]) => s + partes[k] * w, 0);
  return { diseno: +diseno.toFixed(3), visuales: +porPosicion(secA, secB).toFixed(3), partes: Object.fromEntries(Object.entries(partes).map(([k, v]) => [k, +v.toFixed(2)])) };
}
export { clamp };
