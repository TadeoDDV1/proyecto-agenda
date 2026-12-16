/**
 * Reglas de visibilidad compartidas entre la página pública (nav) y las
 * secciones: el header solo enlaza secciones que realmente se renderizan.
 */

import type { PageRenderContext } from "../types";

export function hasTeamContent(context: PageRenderContext): boolean {
  return context.staff.length > 0;
}

export function hasReviewsContent(context: PageRenderContext): boolean {
  return (
    context.testimonials.length > 0 &&
    context.featured !== null &&
    context.averageRating !== null
  );
}

export function hasSpaceContent(context: PageRenderContext): boolean {
  const { tenant, businessHours, waHref, instagramHref } = context;
  return Boolean(
    tenant.story ||
      tenant.description ||
      tenant.address ||
      tenant.phone ||
      waHref ||
      instagramHref ||
      businessHours.length > 0
  );
}

export function hasHoursContent(context: PageRenderContext): boolean {
  return context.businessHours.length > 0 || Boolean(context.tenant.address);
}

export function hasServicesNav(context: PageRenderContext): boolean {
  return context.services.length > 0;
}
