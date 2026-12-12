import { isCalendarOwner } from "@/lib/supabase";
import type { IslandToolId } from "@/components/FloatingIsland";

/**
 * Roles del portal /aliados.
 * - admin: solo el correo de Juan José (CALENDAR_OWNER_EMAIL). Ve todo.
 * - aliado: cualquier otra cuenta activa del equipo. Solo Radar y Bandeja de chats.
 *
 * Esto solo decide qué se muestra. El bloqueo real de datos está en Supabase (RLS,
 * migración 20261212090000_roles_admin_aliado.sql, función is_noveka_admin()).
 */
export type AlliesRole = "admin" | "aliado";

export function getAlliesRole(email: string | null | undefined): AlliesRole {
  return isCalendarOwner(email) ? "admin" : "aliado";
}

export const ALIADO_TOOLS: readonly IslandToolId[] = ["radar", "bandeja"];

/** Rutas que un aliado puede abrir (exactas). */
const ALIADO_ROUTES = new Set(["/aliados", "/aliados/bandeja", "/aliados/login"]);

export function canOpenAlliesRoute(role: AlliesRole, pathname: string): boolean {
  if (role === "admin") return true;
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return ALIADO_ROUTES.has(clean);
}
