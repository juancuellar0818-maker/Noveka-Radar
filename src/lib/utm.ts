/**
 * Atribución de visitas por UTM, sin cookies ni datos personales.
 * Guarda en el navegador (localStorage) solo utm_source, utm_medium y utm_campaign
 * de la PRIMERA visita con UTM; la primera atribución no se pisa con una posterior.
 * Esquema acordado: utm_source = tiktok | instagram; utm_medium = bio | dm | comentario;
 * utm_campaign = id corto del video (por ejemplo e1a-trasteo).
 */
const CLAVE = "noveka_utm";
const CAMPOS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const LIMPIO = /^[a-z0-9_.-]{1,40}$/i;

export type Utm = Partial<Record<(typeof CAMPOS)[number], string>>;

/** Lee los UTM de la URL y, si hay y no había guardados, los guarda. */
export function captureUtm(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem(CLAVE)) return;
    const params = new URLSearchParams(window.location.search);
    const utm: Utm = {};
    for (const campo of CAMPOS) {
      const valor = params.get(campo);
      if (valor && LIMPIO.test(valor)) utm[campo] = valor.toLowerCase();
    }
    if (Object.keys(utm).length > 0) {
      window.localStorage.setItem(CLAVE, JSON.stringify(utm));
    }
  } catch {
    /* el navegador bloqueó el almacenamiento: no se atribuye y no pasa nada */
  }
}

/** UTM guardados o null. */
export function getUtm(): Utm | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as Utm) : null;
  } catch {
    return null;
  }
}
