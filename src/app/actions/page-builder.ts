"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requestSubscription } from "@/lib/billing/subscription";
import {
  getReservedDesigns,
  planFreeDesign,
  publishBusinessPageForTenant,
  saveBusinessPageDraft,
  suggestFreeDesigns,
  unpublishBusinessPage,
} from "@/lib/page-builder/design";
import { validateSections } from "@/lib/page-builder/registry";
import { isPagePalette } from "@/lib/page-builder/palette";
import {
  PALETTE_FAMILIES,
  type FreeDesign,
  type PagePalette,
  type PaletteFamily,
  type SectionConfig,
} from "@/lib/page-builder/types";

type PublishErrorCode = "INACTIVE" | "INVALID" | "DESIGN_TAKEN" | "UNKNOWN";

/**
 * Solo dueño o administrador del negocio pueden editar su página pública.
 * Devuelve el tenantId de la sesión o null si no está autorizado.
 */
async function requireManagerTenantId(): Promise<string | null> {
  const session = await getSession();
  if (!session?.tenantId) return null;
  if (!["OWNER", "ADMIN"].includes(session.role)) return null;
  return session.tenantId;
}

/** Guarda el borrador de la página (lo despublica si estaba publicada). */
export async function savePageDraftAction(input: {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
}): Promise<{ success: true; previewToken: string } | { success: false; error: string }> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  if (!input || typeof input.templateId !== "string" || !Array.isArray(input.sections)) {
    return { success: false, error: "Datos de página inválidos." };
  }

  const validated = validateSections(input.templateId, input.sections);
  if (!validated.ok) return { success: false, error: validated.error };

  if (!isPagePalette(input.palette)) {
    return { success: false, error: "La paleta seleccionada no es válida." };
  }

  try {
    const result = await saveBusinessPageDraft(tenantId, {
      templateId: input.templateId,
      sections: validated.sections,
      palette: input.palette,
    });
    if (!result.ok) return { success: false, error: result.error };

    revalidatePath("/admin/mi-pagina");
    return { success: true, previewToken: result.previewToken };
  } catch (error) {
    console.error("[page-builder] Error al guardar borrador:", error);
    return { success: false, error: "No se pudo guardar el borrador. Intenta nuevamente." };
  }
}

/** Propone paletas libres para la estructura actual (sin reservar diseño). */
export async function suggestDesignAction(input: {
  templateId: string;
  sections: SectionConfig[];
  preferredFamily?: PaletteFamily | null;
  count?: number;
}): Promise<
  | { success: true; options: FreeDesign[]; layoutAdjusted: boolean }
  | { success: false; error: string }
> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  if (!input || typeof input.templateId !== "string" || !Array.isArray(input.sections)) {
    return { success: false, error: "Datos de página inválidos." };
  }

  const validated = validateSections(input.templateId, input.sections);
  if (!validated.ok) return { success: false, error: validated.error };

  const preferredFamily =
    input.preferredFamily && PALETTE_FAMILIES.includes(input.preferredFamily)
      ? input.preferredFamily
      : null;

  try {
    const reserved = await getReservedDesigns(tenantId);
    const result = suggestFreeDesigns(
      {
        templateId: input.templateId,
        sections: validated.sections,
        preferredFamily,
        count: input.count,
      },
      reserved
    );
    if (!result.ok) return { success: false, error: result.message };

    return {
      success: true,
      options: result.options,
      layoutAdjusted: result.layoutAdjusted,
    };
  } catch (error) {
    console.error("[page-builder] Error al sugerir diseños:", error);
    return { success: false, error: "No se pudieron buscar combinaciones libres." };
  }
}

/**
 * Simula la publicación de la combinación actual: indica si el layout o la
 * paleta se ajustarán para no repetir el diseño de otra página publicada.
 */
export async function previewDesignAction(input: {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
}): Promise<
  { success: true; design: FreeDesign } | { success: false; error: string }
> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  if (!input || typeof input.templateId !== "string" || !Array.isArray(input.sections)) {
    return { success: false, error: "Datos de página inválidos." };
  }

  const validated = validateSections(input.templateId, input.sections);
  if (!validated.ok) return { success: false, error: validated.error };

  try {
    const reserved = await getReservedDesigns(tenantId);
    const result = planFreeDesign(
      {
        templateId: input.templateId,
        sections: validated.sections,
        preferredPalette: input.palette,
      },
      reserved
    );
    if (!result.ok) return { success: false, error: result.message };

    return { success: true, design: result.design };
  } catch (error) {
    console.error("[page-builder] Error al previsualizar diseño:", error);
    return { success: false, error: "No se pudo probar el diseño. Intenta nuevamente." };
  }
}

/** Publica la página del negocio (ajusta diseño/paleta si ya están ocupados). */
export async function publishPageAction(input: {
  templateId: string;
  sections: SectionConfig[];
  palette?: PagePalette;
}): Promise<
  | { success: true; design: FreeDesign; adjustments: string[] }
  | { success: false; code: PublishErrorCode; error: string }
> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) {
    return { success: false, code: "UNKNOWN", error: "No autorizado." };
  }

  if (!input || typeof input.templateId !== "string" || !Array.isArray(input.sections)) {
    return { success: false, code: "INVALID", error: "Datos de página inválidos." };
  }

  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true },
    });
    if (!tenant) {
      return { success: false, code: "INACTIVE", error: "El negocio no existe." };
    }

    const result = await publishBusinessPageForTenant(tenantId, {
      templateId: input.templateId,
      sections: input.sections,
      palette: input.palette,
    });

    if (!result.ok) {
      return { success: false, code: result.code, error: result.message };
    }

    revalidatePath("/admin/mi-pagina");
    revalidatePath(`/b/${tenant.slug}`);
    return {
      success: true,
      design: result.design,
      adjustments: result.adjustments,
    };
  } catch (error) {
    console.error("[page-builder] Error al publicar página:", error);
    return {
      success: false,
      code: "UNKNOWN",
      error: "No se pudo publicar la página. Intenta nuevamente.",
    };
  }
}

/** Regresa la página a borrador y la oculta del público. */
export async function unpublishPageAction(): Promise<
  { success: true } | { success: false; error: string }
> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true },
    });
    if (!tenant) return { success: false, error: "El negocio no existe." };

    await unpublishBusinessPage(tenantId);

    revalidatePath("/admin/mi-pagina");
    revalidatePath(`/b/${tenant.slug}`);
    return { success: true };
  } catch (error) {
    console.error("[page-builder] Error al despublicar página:", error);
    return { success: false, error: "No se pudo despublicar la página. Intenta nuevamente." };
  }
}

/** Registra la solicitud de activación de la suscripción de página. */
export async function requestSubscriptionAction(): Promise<
  { success: true; message: string } | { success: false; error: string }
> {
  const tenantId = await requireManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    const subscription = await requestSubscription(tenantId);
    revalidatePath("/admin/mi-pagina");
    revalidatePath("/superadmin");

    const message =
      subscription.status === "ACTIVE" || subscription.status === "TRIAL"
        ? "Tu suscripción ya está activa."
        : "Solicitud de activación registrada. Un administrador de la plataforma revisará tu caso y activará la página.";

    return { success: true, message };
  } catch (error) {
    console.error("[page-builder] Error al solicitar suscripción:", error);
    return {
      success: false,
      error: "No se pudo registrar la solicitud. Intenta nuevamente.",
    };
  }
}
