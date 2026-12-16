/**
 * Dominio server-side del page builder: reserva de diseño/paleta, borradores y
 * publicación atómica.
 *
 * Reglas de unicidad (solo entre páginas PUBLISHED):
 *  - `layoutSignature` único → dos negocios no publican la misma estructura.
 *  - `colorSignature` único  → dos negocios no publican la misma paleta.
 *  - Además, la paleta se elige con distancia perceptual mínima frente a las
 *    publicadas para evitar colores casi idénticos.
 *
 * Si la combinación elegida ya está ocupada, `planFreeDesign` ajusta
 * variantes/orden y/o asigna la siguiente paleta libre; la publicación avisa
 * qué se ajustó.
 */

import { randomBytes } from "node:crypto";
import { Prisma, type BusinessPage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPageAccess } from "@/lib/billing/subscription";
import {
  PALETTE_FAMILIES,
  type DesignResult,
  type FreeDesign,
  type PagePalette,
  type PaletteFamily,
  type PublishPageResult,
  type ReservedDesign,
  type SectionConfig,
} from "./types";
import {
  defaultSectionsFor,
  defaultTemplateForVertical,
  getComponent,
  getTemplate,
  hasTemplate,
  normalizeSections,
  validateSections,
} from "./registry";
import {
  generatePalette,
  isPagePalette,
  paletteDistance,
  paletteFromLegacyTheme,
  paletteSignature,
  legacyFamilyFromTheme,
  validatePalette,
} from "./palette";
import { colorSignature, designSignature, layoutSignature } from "./signature";

export const PALETTE_DISTANCE_THRESHOLD = 12;
const DESIGN_RETRY_LIMIT = 3;
const MAX_PALETTE_SEEDS = 80;

/* ─── Utilidades ─── */

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isKnownPrismaError(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

export function parsePageSections(
  templateId: string,
  raw: unknown
): SectionConfig[] {
  const result = validateSections(templateId, raw);
  return result.ok ? result.sections : normalizeSections(getTemplate(templateId).id, raw);
}

export function parsePagePalette(
  raw: unknown,
  fallbackTheme?: string | null
): PagePalette {
  if (isPagePalette(raw)) return raw;
  return paletteFromLegacyTheme(fallbackTheme);
}

/** Lee una fila BusinessPage de forma segura (siempre devuelve algo válido). */
export function readPageConfig(page: Pick<BusinessPage, "templateId" | "sections" | "palette">): {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
} {
  const templateId = hasTemplate(page.templateId) ? page.templateId : "studio";
  return {
    templateId,
    sections: parsePageSections(templateId, page.sections),
    palette: parsePagePalette(page.palette),
  };
}

export async function getReservedDesigns(
  excludeTenantId?: string
): Promise<ReservedDesign[]> {
  const rows = await prisma.businessPage.findMany({
    where: {
      status: "PUBLISHED",
      ...(excludeTenantId ? { tenantId: { not: excludeTenantId } } : {}),
    },
    select: {
      tenantId: true,
      layoutSignature: true,
      colorSignature: true,
      palette: true,
    },
  });

  return rows.flatMap((row) => {
    if (!row.layoutSignature || !row.colorSignature) return [];
    const palette = isPagePalette(row.palette) ? row.palette : null;
    return [
      {
        tenantId: row.tenantId,
        layoutSignature: row.layoutSignature,
        colorSignature: row.colorSignature,
        palette,
      },
    ];
  });
}

/* ─── Candidatos de layout ─── */

function layoutKey(templateId: string, sections: SectionConfig[]): string {
  return `${templateId}|${sections.map((s) => `${s.id}:${s.variant}`).join(",")}`;
}

/** Permutaciones de una lista (para n <= 5 son 120 como máximo). */
function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  const result: T[][] = [];
  const permute = (current: T[], remaining: T[]) => {
    if (result.length >= 120) return;
    if (remaining.length === 0) {
      result.push([...current]);
      return;
    }
    for (let i = 0; i < remaining.length; i += 1) {
      const nextRemaining = [
        ...remaining.slice(0, i),
        ...remaining.slice(i + 1),
      ];
      permute([...current, remaining[i]], nextRemaining);
      if (result.length >= 120) break;
    }
  };
  permute([], items);
  return result;
}

function applyArrangement(
  base: SectionConfig[],
  optionalIndices: number[],
  arrangement: SectionConfig[]
): SectionConfig[] {
  const reordered = base.map((section) => ({ ...section }));
  optionalIndices.forEach((position, k) => {
    reordered[position] = { ...arrangement[k] };
  });
  return reordered;
}

/**
 * Genera variantes/ordenaciones alternativas deterministas para una estructura.
 * Empieza por cambios mínimos (variantes) y luego permuta las secciones
 * opcionales combinadas con sus variantes: studio ≈ 144 combinaciones,
 * clinic ≈ 720, compact ≈ 12.
 */
export function buildLayoutCandidates(
  templateId: string,
  base: SectionConfig[]
): SectionConfig[][] {
  const results: SectionConfig[][] = [];
  const seen = new Set<string>();
  const MAX_CANDIDATES = 800;
  const add = (list: SectionConfig[]) => {
    if (results.length >= MAX_CANDIDATES) return;
    const key = layoutKey(templateId, list);
    if (seen.has(key)) return;
    seen.add(key);
    results.push(list.map((section) => ({ ...section })));
  };

  add(base);

  // 1. Variantes por sección manteniendo el orden actual (producto cartesiano acotado).
  const variantChoices = base.map((section) => {
    const component = getComponent(section.id);
    if (!component) return [section.variant];
    const all = component.variants.map((variant) => variant.id);
    return all.includes(section.variant)
      ? [section.variant, ...all.filter((id) => id !== section.variant)]
      : all;
  });
  let combos: SectionConfig[][] = [[]];
  for (let i = 0; i < base.length; i += 1) {
    const next: SectionConfig[][] = [];
    for (const prefix of combos) {
      for (const variant of variantChoices[i]) {
        next.push([...prefix, { id: base[i].id, variant }]);
        if (next.length >= 96) break;
      }
      if (next.length >= 96) break;
    }
    combos = next;
  }
  for (const combo of combos) add(combo);

  // 2. Permutaciones de secciones opcionales (hero y obligatorias mantienen su lugar).
  const optionalIndices = base
    .map((section, index) => (getComponent(section.id)?.required ? -1 : index))
    .filter((index) => index >= 0);

  if (optionalIndices.length > 1) {
    const items = optionalIndices.map((index) => base[index]);
    const baseKey = layoutKey(templateId, base);
    const allPerms =
      optionalIndices.length <= 5
        ? permutations(items)
        : [items, [...items].reverse()];
    const originalOrder = items.map((item) => item.id).join(",");

    for (const permutation of allPerms) {
      if (results.length >= MAX_CANDIDATES) break;
      const permKey = permutation.map((item) => item.id).join(",");
      if (permKey === originalOrder) continue;

      const reordered = applyArrangement(base, optionalIndices, permutation);
      add(reordered);

      // Variantes sobre el arreglo permutado (todas las combinaciones).
      for (const combo of combos) {
        if (results.length >= MAX_CANDIDATES) break;
        const comboKey = layoutKey(templateId, combo);
        if (comboKey === baseKey) continue;
        const variantById = new Map(combo.map((section) => [section.id, section.variant]));
        const withVariants = reordered.map((section) => ({
          id: section.id,
          variant: variantById.get(section.id) ?? section.variant,
        }));
        add(withVariants);
      }
    }
  }

  return results;
}

/* ─── Paletas libres ─── */

function collectReservedPalettes(reserved: ReservedDesign[]): PagePalette[] {
  return reserved
    .map((item) => item.palette)
    .filter((palette): palette is PagePalette => Boolean(palette));
}

function familyOrder(
  preferred: PaletteFamily | null | undefined,
  reservedPalettes: PagePalette[]
): PaletteFamily[] {
  const usage = new Map<PaletteFamily, number>();
  for (const family of PALETTE_FAMILIES) usage.set(family, 0);
  for (const palette of reservedPalettes) {
    usage.set(palette.family, (usage.get(palette.family) ?? 0) + 1);
  }
  const sorted = [...PALETTE_FAMILIES].sort((a, b) => {
    const diff = (usage.get(a) ?? 0) - (usage.get(b) ?? 0);
    return diff !== 0
      ? diff
      : PALETTE_FAMILIES.indexOf(a) - PALETTE_FAMILIES.indexOf(b);
  });
  if (preferred && sorted.includes(preferred)) {
    return [preferred, ...sorted.filter((family) => family !== preferred)];
  }
  return sorted;
}

/**
 * Busca `count` paletas válidas, exactamente únicas y perceptual-distintas de
 * las reservadas (y entre sí). Si el umbral es imposible de cumplir, lo relaja
 * por tramos: la unicidad exacta (`colorSignature`) nunca se sacrifica.
 */
export function findFreePalettes(
  reserved: ReservedDesign[],
  options: {
    count?: number;
    preferredFamily?: PaletteFamily | null;
    threshold?: number;
    excludeSignatures?: string[];
  } = {}
): PagePalette[] {
  const count = Math.max(1, options.count ?? 1);
  const baseThreshold = options.threshold ?? PALETTE_DISTANCE_THRESHOLD;
  const reservedPalettes = collectReservedPalettes(reserved);
  const usedSignatures = new Set<string>([
    ...reserved.map((item) => item.colorSignature),
    ...(options.excludeSignatures ?? []),
  ]);
  const families = familyOrder(options.preferredFamily, reservedPalettes);
  const picked: PagePalette[] = [];
  const thresholds = [baseThreshold, Math.max(4, Math.round(baseThreshold / 2)), 0];

  for (const threshold of thresholds) {
    for (let seed = 0; seed < MAX_PALETTE_SEEDS && picked.length < count; seed += 1) {
      for (const family of families) {
        if (picked.length >= count) break;
        const candidate = generatePalette(family, seed);
        if (!validatePalette(candidate)) continue;
        const sig = paletteSignature(candidate);
        if (usedSignatures.has(sig)) continue;

        const tooCloseReserved =
          threshold > 0 &&
          reservedPalettes.some(
            (existing) => paletteDistance(existing, candidate) < threshold
          );
        if (tooCloseReserved) continue;

        const tooClosePicked =
          threshold > 0 &&
          picked.some((existing) => paletteDistance(existing, candidate) < threshold);
        if (tooClosePicked) continue;

        usedSignatures.add(sig);
        picked.push(candidate);
      }
    }
    if (picked.length >= count) break;
  }

  return picked;
}

/* ─── Plan de diseño libre (puro, testeable) ─── */

export interface PlanDesignInput {
  templateId: string;
  sections: SectionConfig[];
  preferredPalette?: PagePalette | null;
  preferredFamily?: PaletteFamily | null;
  threshold?: number;
}

export function planFreeDesign(
  input: PlanDesignInput,
  reserved: ReservedDesign[]
): DesignResult {
  const templateId = input.templateId;
  if (!hasTemplate(templateId)) {
    return { ok: false, code: "INVALID", message: `La plantilla «${templateId}» no existe.` };
  }

  const validated = validateSections(templateId, input.sections);
  if (!validated.ok) {
    return { ok: false, code: "INVALID", message: validated.error };
  }

  const originalSig = layoutSignature(templateId, validated.sections);
  const usedLayouts = new Set(reserved.map((item) => item.layoutSignature));
  const candidates = buildLayoutCandidates(templateId, validated.sections);
  const chosenSections = candidates.find(
    (candidate) => !usedLayouts.has(layoutSignature(templateId, candidate))
  );

  if (!chosenSections) {
    return {
      ok: false,
      code: "DESIGN_TAKEN",
      message:
        "No quedan combinaciones de diseño libres para esta plantilla. Prueba otra plantilla o cambia las secciones.",
    };
  }

  const chosenLayoutSig = layoutSignature(templateId, chosenSections);
  const layoutAdjusted = chosenLayoutSig !== originalSig;
  const threshold = input.threshold ?? PALETTE_DISTANCE_THRESHOLD;
  const reservedPalettes = collectReservedPalettes(reserved);
  const usedColorSignatures = new Set(reserved.map((item) => item.colorSignature));

  let palette: PagePalette | null = null;
  let paletteAdjusted = false;
  const notes: string[] = [];

  if (input.preferredPalette && isPagePalette(input.preferredPalette)) {
    const preferred = input.preferredPalette;
    const preferredSig = paletteSignature(preferred);
    const available =
      validatePalette(preferred) &&
      !usedColorSignatures.has(preferredSig) &&
      (threshold <= 0 ||
        reservedPalettes.every(
          (existing) => paletteDistance(existing, preferred) >= threshold
        ));
    if (available) {
      palette = preferred;
    } else {
      paletteAdjusted = true;
    }
  }

  if (!palette) {
    const found = findFreePalettes(reserved, {
      count: 1,
      preferredFamily: input.preferredPalette?.family ?? input.preferredFamily ?? null,
      threshold,
    });
    if (found.length === 0) {
      return {
        ok: false,
        code: "NO_PALETTE",
        message: "No se pudo asignar una paleta libre. Intenta nuevamente.",
      };
    }
    palette = found[0];
    paletteAdjusted = Boolean(input.preferredPalette) || paletteAdjusted;
    if (
      input.preferredFamily &&
      palette.family !== input.preferredFamily
    ) {
      notes.push(
        `La familia ${input.preferredFamily} estaba muy usada; se asignó ${palette.family}.`
      );
    }
  }

  if (layoutAdjusted) {
    notes.unshift(
      "Se ajustaron variantes/orden de las secciones para no repetir el diseño de otra página."
    );
  }
  if (paletteAdjusted) {
    notes.push(
      "La paleta elegida ya estaba en uso o era muy parecida; se asignó una paleta libre."
    );
  }

  const layoutSig = chosenLayoutSig;
  const colorSig = colorSignature(palette);
  const design: FreeDesign = {
    templateId,
    sections: chosenSections,
    palette,
    layoutSignature: layoutSig,
    colorSignature: colorSig,
    designSignature: designSignature(layoutSig, colorSig),
    layoutAdjusted,
    paletteAdjusted,
    notes,
  };

  return { ok: true, design };
}

/**
 * Propone varias combinaciones libres (mismo layout ajustado + distintas
 * paletas). Lo usan el wizard web y el bot para ofrecer opciones sin choques.
 */
export function suggestFreeDesigns(
  input: PlanDesignInput & { count?: number },
  reserved: ReservedDesign[]
): { ok: true; options: FreeDesign[]; layoutAdjusted: boolean } | { ok: false; code: "INVALID" | "DESIGN_TAKEN" | "NO_PALETTE"; message: string } {
  const templateId = input.templateId;
  if (!hasTemplate(templateId)) {
    return { ok: false, code: "INVALID", message: `La plantilla «${templateId}» no existe.` };
  }
  const validated = validateSections(templateId, input.sections);
  if (!validated.ok) {
    return { ok: false, code: "INVALID", message: validated.error };
  }

  const originalSig = layoutSignature(templateId, validated.sections);
  const usedLayouts = new Set(reserved.map((item) => item.layoutSignature));
  const candidates = buildLayoutCandidates(templateId, validated.sections);
  const chosenSections = candidates.find(
    (candidate) => !usedLayouts.has(layoutSignature(templateId, candidate))
  );
  if (!chosenSections) {
    return {
      ok: false,
      code: "DESIGN_TAKEN",
      message: "No quedan combinaciones de diseño libres para esta plantilla.",
    };
  }

  const layoutSig = layoutSignature(templateId, chosenSections);
  const layoutAdjusted = layoutSig !== originalSig;
  const count = Math.max(1, Math.min(4, input.count ?? 3));
  const threshold = input.threshold ?? PALETTE_DISTANCE_THRESHOLD;
  const palettes = findFreePalettes(reserved, {
    count,
    preferredFamily: input.preferredPalette?.family ?? input.preferredFamily ?? null,
    threshold,
  });
  if (palettes.length === 0) {
    return { ok: false, code: "NO_PALETTE", message: "No se pudo asignar una paleta libre." };
  }

  const notes = layoutAdjusted
    ? ["Se ajustaron variantes/orden de las secciones para no repetir el diseño de otra página."]
    : [];

  const options: FreeDesign[] = palettes.map((palette) => {
    const colorSig = colorSignature(palette);
    return {
      templateId,
      sections: chosenSections,
      palette,
      layoutSignature: layoutSig,
      colorSignature: colorSig,
      designSignature: designSignature(layoutSig, colorSig),
      layoutAdjusted,
      paletteAdjusted: false,
      notes: [...notes],
    };
  });

  return { ok: true, options, layoutAdjusted };
}

/* ─── Persistencia de borradores y publicación ─── */

export async function ensureBusinessPage(tenantId: string) {
  const existing = await prisma.businessPage.findUnique({ where: { tenantId } });
  if (existing) return existing;

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { vertical: true, brandTheme: true },
  });

  const templateId = defaultTemplateForVertical(tenant?.vertical);
  const sections = defaultSectionsFor(templateId);
  let palette = generatePalette(legacyFamilyFromTheme(tenant?.brandTheme), 0);
  if (!validatePalette(palette)) {
    palette = generatePalette("TERRACOTTA", 0);
  }

  return prisma.businessPage.upsert({
    where: { tenantId },
    update: {},
    create: {
      tenantId,
      status: "DRAFT",
      templateId,
      sections: sections as unknown as Prisma.InputJsonValue,
      palette: palette as unknown as Prisma.InputJsonValue,
      previewToken: randomBytes(16).toString("hex"),
    },
  });
}

export async function rotatePreviewToken(tenantId: string) {
  await ensureBusinessPage(tenantId);
  const token = randomBytes(16).toString("hex");
  await prisma.businessPage.update({ where: { tenantId }, data: { previewToken: token } });
  return token;
}

export async function saveBusinessPageDraft(
  tenantId: string,
  input: {
    templateId: string;
    sections: unknown;
    palette?: unknown;
  }
): Promise<{ ok: true; page: BusinessPage; previewToken: string } | { ok: false; error: string }> {
  if (!hasTemplate(input.templateId)) {
    return { ok: false, error: "La plantilla seleccionada no existe." };
  }
  const validated = validateSections(input.templateId, input.sections);
  if (!validated.ok) return { ok: false, error: validated.error };

  const existing = await ensureBusinessPage(tenantId);
  const palette = isPagePalette(input.palette)
    ? input.palette
    : parsePagePalette(existing.palette);

  const previewToken = existing.previewToken ?? randomBytes(16).toString("hex");

  const page = await prisma.businessPage.update({
    where: { tenantId },
    data: {
      status: "DRAFT",
      templateId: input.templateId,
      sections: validated.sections as unknown as Prisma.InputJsonValue,
      palette: palette as unknown as Prisma.InputJsonValue,
      layoutSignature: null,
      colorSignature: null,
      designSignature: null,
      publishedAt: null,
      previewToken,
    },
  });

  return { ok: true, page, previewToken };
}

export async function unpublishBusinessPage(
  tenantId: string
): Promise<{ ok: true; pageId: string }> {
  const page = await prisma.businessPage.findUnique({ where: { tenantId } });
  if (!page) return { ok: true, pageId: "" };

  const updated = await prisma.businessPage.update({
    where: { tenantId },
    data: {
      status: "DRAFT",
      layoutSignature: null,
      colorSignature: null,
      designSignature: null,
      publishedAt: null,
    },
  });
  return { ok: true, pageId: updated.id };
}

export async function publishBusinessPageForTenant(
  tenantId: string,
  input: {
    templateId?: string;
    sections?: unknown;
    palette?: unknown;
  } = {}
): Promise<PublishPageResult> {
  const access = await getPageAccess(tenantId);
  if (!access.canPublish) {
    return {
      ok: false,
      code: "INACTIVE",
      message: `${access.message} Activa tu suscripción para publicar la página.`,
    };
  }

  const [tenant, existingPage] = await Promise.all([
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { vertical: true, brandTheme: true },
    }),
    prisma.businessPage.findUnique({ where: { tenantId } }),
  ]);
  if (!tenant) {
    return { ok: false, code: "INACTIVE", message: "El negocio no existe." };
  }

  const templateId =
    input.templateId ??
    (existingPage && hasTemplate(existingPage.templateId)
      ? existingPage.templateId
      : defaultTemplateForVertical(tenant.vertical));
  if (!hasTemplate(templateId)) {
    return { ok: false, code: "INVALID", message: "La plantilla seleccionada no existe." };
  }

  const rawSections =
    input.sections ??
    (existingPage ? parsePageSections(templateId, existingPage.sections) : defaultSectionsFor(templateId));
  const validated = validateSections(templateId, rawSections);
  if (!validated.ok) {
    return { ok: false, code: "INVALID", message: validated.error };
  }

  const preferredPalette =
    input.palette !== undefined
      ? parsePagePalette(
          input.palette,
          existingPage ? undefined : tenant.brandTheme
        )
      : existingPage
        ? parsePagePalette(existingPage.palette, tenant.brandTheme)
        : paletteFromLegacyTheme(tenant.brandTheme);

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= DESIGN_RETRY_LIMIT; attempt += 1) {
    try {
      const result = await prisma.$transaction(
        async (tx) => {
          const reservedRows = await tx.businessPage.findMany({
            where: { status: "PUBLISHED", tenantId: { not: tenantId } },
            select: {
              tenantId: true,
              layoutSignature: true,
              colorSignature: true,
              palette: true,
            },
          });
          const reserved: ReservedDesign[] = reservedRows.flatMap((row) => {
            if (!row.layoutSignature || !row.colorSignature) return [];
            return [
              {
                tenantId: row.tenantId,
                layoutSignature: row.layoutSignature,
                colorSignature: row.colorSignature,
                palette: isPagePalette(row.palette) ? row.palette : null,
              },
            ];
          });

          const planned = planFreeDesign(
            {
              templateId,
              sections: validated.sections,
              preferredPalette,
            },
            reserved
          );
          if (!planned.ok) return planned;

          const design = planned.design;
          const data = {
            status: "PUBLISHED" as const,
            templateId: design.templateId,
            sections: design.sections as unknown as Prisma.InputJsonValue,
            palette: design.palette as unknown as Prisma.InputJsonValue,
            layoutSignature: design.layoutSignature,
            colorSignature: design.colorSignature,
            designSignature: design.designSignature,
            publishedAt: new Date(),
          };

          const page = existingPage
            ? await tx.businessPage.update({ where: { tenantId }, data })
            : await tx.businessPage.create({
                data: {
                  tenantId,
                  ...data,
                  previewToken: randomBytes(16).toString("hex"),
                },
              });

          return { ok: true as const, design, pageId: page.id };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );

      if (!result.ok) {
        return {
          ok: false,
          code: result.code === "INVALID" ? "INVALID" : "DESIGN_TAKEN",
          message: result.message,
        };
      }

      return {
        ok: true,
        design: result.design,
        pageId: result.pageId,
        adjustments: result.design.notes,
      };
    } catch (error) {
      lastError = error;
      if (isKnownPrismaError(error, "P2034") || isKnownPrismaError(error, "P2002")) {
        await sleep(40 * attempt);
        continue;
      }
      console.error("[page-builder] Error publicando página:", error);
      return {
        ok: false,
        code: "UNKNOWN",
        message: "No se pudo publicar la página. Intenta nuevamente.",
      };
    }
  }

  console.error("[page-builder] No se pudo publicar tras reintentos:", lastError);
  return {
    ok: false,
    code: "DESIGN_TAKEN",
    message:
      "Otra página acaba de ocupar ese diseño. Intenta publicar de nuevo para recibir una combinación libre.",
  };
}
