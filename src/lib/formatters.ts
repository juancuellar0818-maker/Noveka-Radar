import { Lead, PhoneType, PriorityTier, RecommendedPackage, PACKAGE_VALUES } from "@/types/database";

/**
 * Formats numbers in Colombian Peso format: e.g. $45.000.000 COP
 */
export function formatCOP(value: number | null | undefined, includeSuffix = true): string {
  const safeVal = Number(value || 0);
  const formatted = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(safeVal);
  // Intl es-CO produces "$ 45.000.000"; normalize spacing for clean executive look
  const compact = formatted.replace(/\s+/g, "");
  return includeSuffix ? `${compact} COP` : compact;
}

/**
 * Formats relative or short timestamp in Spanish (Colombia)
 */
export function formatDateTimeCO(isoString: string | null | undefined): string {
  if (!isoString) return "Sin registro";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Fecha inválida";

  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatRelativeTime(isoString: string | null | undefined): string {
  if (!isoString) return "Nunca";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Nunca";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Hace instantes";
  if (diffMins < 60) return `Hace ${diffMins} min`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Hace ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `Hace ${diffDays}d`;
  return formatDateTimeCO(isoString);
}

/**
 * Normalizes Colombian phone numbers into +57XXXXXXXXXX and detects phone_type
 */
export function normalizeColombianPhone(raw: string | null | undefined): {
  phone_clean: string | null;
  phone_type: PhoneType;
} {
  if (!raw || !raw.trim()) {
    return { phone_clean: null, phone_type: "sin_telefono" };
  }

  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return { phone_clean: null, phone_type: "sin_telefono" };
  }

  let local = digits;
  if (local.startsWith("57") && local.length >= 12) {
    local = local.slice(2);
  } else if (local.startsWith("0057") && local.length >= 14) {
    local = local.slice(4);
  }

  // Colombian mobile numbers are 10 digits starting with 3
  if (local.length === 10 && local.startsWith("3")) {
    return {
      phone_clean: `+57${local}`,
      phone_type: "celular",
    };
  }

  // Colombian landlines (e.g., 601, 602, 604, 605 or 7-digit local)
  if (local.length >= 7) {
    return {
      phone_clean: `+57${local}`,
      phone_type: "fijo",
    };
  }

  return {
    phone_clean: `+57${local}`,
    phone_type: "fijo",
  };
}

/**
 * Builds wa.me URL for Colombian cellular numbers
 */
export function buildWhatsAppUrl(phoneCleanOrRaw: string | null | undefined, message: string): string {
  const digits = (phoneCleanOrRaw || "").replace(/\D/g, "");
  const normalized = digits.startsWith("57") ? digits : `57${digits}`;
  const encoded = encodeURIComponent(message || "");
  return `https://wa.me/${normalized}?text=${encoded}`;
}

/**
 * Replaces template variables dynamically:
 * {negocio}, {ciudad}, {nicho}, {resenas}, {paquete_sugerido}, {asesor_noveka}
 */
export function interpolateTemplate(
  templateContent: string,
  lead: Lead,
  advisorName: string
): string {
  const replacements: Record<string, string> = {
    "{negocio}": lead.business_name || "su empresa",
    "{ciudad}": lead.city || "Colombia",
    "{nicho}": lead.category || "su sector",
    "{resenas}": String(lead.reviews_count ?? 0),
    "{paquete_sugerido}": lead.recommended_package || "Avanzado",
    "{asesor_noveka}": advisorName || "Equipo Noveka",
  };

  let result = templateContent;
  for (const [token, val] of Object.entries(replacements)) {
    result = result.split(token).join(val);
  }
  return result;
}

/**
 * Computes score_total and priority_tier locally when needed (mirrors PostgreSQL generated columns)
 */
export function computeLeadScoring(
  scoreVolume: number,
  scoreDigitalPain: number,
  scoreNicheAffinity: number
): { score_total: number; priority_tier: PriorityTier } {
  const v = Math.max(0, Math.min(50, Math.round(scoreVolume || 0)));
  const d = Math.max(0, Math.min(35, Math.round(scoreDigitalPain || 0)));
  const n = Math.max(0, Math.min(15, Math.round(scoreNicheAffinity || 0)));
  const total = v + d + n;

  let priority_tier: PriorityTier = "Archivado";
  if (total >= 75) priority_tier = "Alta";
  else if (total >= 45) priority_tier = "Media";

  return { score_total: total, priority_tier };
}

export function getDealValueForPackage(pkg: RecommendedPackage): number {
  return PACKAGE_VALUES[pkg] ?? PACKAGE_VALUES["Avanzado"];
}
