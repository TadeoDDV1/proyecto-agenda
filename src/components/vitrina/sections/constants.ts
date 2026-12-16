import { formatCurrency } from "@/lib/utils";
import type { PageCopy } from "@/lib/page-copy";

/** Nombres cortos de días indexados como `Date.getDay()` (0 = domingo). */
export const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Nombres completos en minúsculas para frases. */
export const DAY_NAMES_FULL = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

/** Iniciales de un nombre (máximo 2) para retratos sin foto. */
export function initialsOf(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Primer nombre para llamadas a la acción breves. */
export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** Precio de servicio con el formato del negocio; los gratuitos se rotulan. */
export function formatServicePrice(
  price: number,
  currency: string,
  copy: PageCopy
): string {
  if (price <= 0) return copy.services.freeLabel;
  return formatCurrency(price, currency);
}

/** "HH:MM" → minutos desde medianoche. */
export function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return 0;
  return hours * 60 + minutes;
}

/** Minutos desde medianoche → "HH:MM". */
export function minutesToTime(value: number): string {
  const minutes = Math.max(0, Math.round(value));
  const hours = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
