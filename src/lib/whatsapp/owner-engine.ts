/**
 * Motor de conversación del dueño por WhatsApp (determinista, sin IA).
 *
 * Permite vincular el WhatsApp personal del dueño con un código temporal y,
 * desde el chat, armar/editar su página pública, revisar el estado, publicar
 * o despublicar, consultar la suscripción o pasar a modo cliente.
 *
 * El worker (`src/bot/*`) solo se encarga del transporte, la persistencia del
 * estado y el envío; acá viven las lecturas/escrituras de negocio.
 */

import { formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";
import { prisma } from "@/lib/prisma";
import { getPageAccess } from "@/lib/billing/subscription";
import { SUBSCRIPTION_STATUS_LABELS } from "@/lib/billing/plans";
import {
  ensureBusinessPage,
  getReservedDesigns,
  publishBusinessPageForTenant,
  readPageConfig,
  saveBusinessPageDraft,
  suggestFreeDesigns,
  unpublishBusinessPage,
} from "@/lib/page-builder/design";
import {
  getAllowedComponents,
  getComponent,
  getTemplate,
  getTemplatesForVertical,
  orderSectionsByTemplate,
} from "@/lib/page-builder/registry";
import { getFamilyLabel } from "@/lib/page-builder/palette";
import {
  PALETTE_FAMILIES,
  type PagePalette,
  type PaletteFamily,
  type SectionConfig,
} from "@/lib/page-builder/types";
import type { EngineInput, EngineResult, FlowContext } from "./types";

/* ─── Utilidades ─── */

function appUrl(): string {
  return (
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function choice(text: string, max: number): number | null {
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  return value >= 1 && value <= max ? value : null;
}

function subscriptionLabel(status: string | null | undefined): string {
  if (!status) return "Sin suscripción";
  return (
    SUBSCRIPTION_STATUS_LABELS[
      status as keyof typeof SUBSCRIPTION_STATUS_LABELS
    ] ?? status
  );
}

function publicPageUrl(tenantSlug: string): string {
  return `${appUrl()}/b/${tenantSlug}`;
}

function previewPageUrl(tenantSlug: string, token: string): string {
  return `${publicPageUrl(tenantSlug)}?preview=${token}`;
}

function ownerMenuText(tenantName?: string): string {
  return [
    tenantName ? `*Panel del dueño · ${tenantName}*` : "*Panel del dueño*",
    "",
    "¿Qué quieres hacer?",
    "",
    "1. Armar / editar mi página",
    "2. Estado de mi página",
    "3. Publicar / despublicar",
    "4. Suscripción",
    "5. Modo cliente (reservar citas)",
    "",
    "Responde con el número de la opción. Escribe *menú* para volver al panel del dueño.",
  ].join("\n");
}

function ownerMenuResult(input: EngineInput, preface?: string): EngineResult {
  const menu = ownerMenuText(input.tenant.name);
  return {
    state: "OWNER_MENU",
    context: {},
    replies: [preface ? `${preface}\n\n${menu}` : menu],
  };
}

function sectionsList(sections: SectionConfig[]): string {
  return sections
    .map((section, index) => {
      const component = getComponent(section.id);
      return `${index + 1}. ${component?.name ?? section.id}`;
    })
    .join("\n");
}

function nextPreferredFamily(
  current: PaletteFamily | undefined,
  used: PaletteFamily[] = []
): PaletteFamily {
  const families = PALETTE_FAMILIES;
  const start = current ? families.indexOf(current) : -1;
  for (let offset = 1; offset <= families.length; offset += 1) {
    const candidate =
      families[(start + offset + families.length) % families.length];
    if (!used.includes(candidate)) return candidate;
  }
  return families[(start + 1 + families.length) % families.length];
}

/* ─── Vinculación del WhatsApp del dueño ─── */

export type TryLinkOwnerResult =
  | { handled: false }
  | { handled: true; linked: boolean; reply: string };

const INVALID_OWNER_CODE_REPLY =
  "Código inválido o vencido. Genera uno nuevo en /admin/whatsapp.";

/**
 * Detecta un mensaje `vincular CODIGO` y, si el código está vigente, vincula
 * el teléfono como dueño del negocio.
 */
export async function tryLinkOwner(
  tenantId: string,
  waId: string,
  text: string
): Promise<TryLinkOwnerResult> {
  const match = /^vincular\b\s*(.*)$/i.exec(text.trim());
  if (!match) return { handled: false };

  const code = match[1].replace(/\s+/g, "").toUpperCase();

  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        name: true,
        ownerLinkCode: true,
        ownerLinkCodeExpiresAt: true,
      },
    });

    const expiresAt = tenant?.ownerLinkCodeExpiresAt;
    const valid =
      Boolean(code) &&
      Boolean(tenant?.ownerLinkCode) &&
      tenant?.ownerLinkCode?.toUpperCase() === code &&
      expiresAt instanceof Date &&
      expiresAt.getTime() > Date.now();

    if (!tenant || !valid) {
      return { handled: true, linked: false, reply: INVALID_OWNER_CODE_REPLY };
    }

    await prisma.tenantOwnerPhone.upsert({
      where: { tenantId_phone: { tenantId, phone: waId } },
      update: {},
      create: { tenantId, phone: waId },
    });

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { ownerLinkCode: null, ownerLinkCodeExpiresAt: null },
    });

    return {
      handled: true,
      linked: true,
      reply: [
        `✅ Tu WhatsApp quedó vinculado como dueño de *${tenant.name}*.`,
        "",
        ownerMenuText(tenant.name),
      ].join("\n"),
    };
  } catch (error) {
    console.error("[whatsapp] Error al vincular WhatsApp del dueño:", error);
    return {
      handled: true,
      linked: false,
      reply: "No se pudo vincular el WhatsApp. Intenta de nuevo en un momento.",
    };
  }
}

/** True si el teléfono está autorizado como dueño del tenant. */
export async function isOwnerPhone(
  tenantId: string,
  waId: string
): Promise<boolean> {
  try {
    const ownerPhone = await prisma.tenantOwnerPhone.findUnique({
      where: { tenantId_phone: { tenantId, phone: waId } },
      select: { id: true },
    });
    return Boolean(ownerPhone);
  } catch (error) {
    console.error("[whatsapp] Error al consultar dueño vinculado:", error);
    return false;
  }
}

/* ─── Motor del dueño ─── */

const MENU_WORDS = ["menu", "inicio", "panel", "volver"];
const GREETING_RE =
  /^(hola|buenas|buen dia|buenas tardes|buenas noches|que tal|hey|holi)\b/;

export async function handleOwnerInbound(
  input: EngineInput
): Promise<EngineResult> {
  const text = normalize(input.text);
  const ctx: FlowContext = { ...input.context };

  const expired =
    input.expiresAt instanceof Date && input.expiresAt.getTime() < Date.now();
  if (expired) {
    return ownerMenuResult(input);
  }

  if (text === "cancelar") {
    return ownerMenuResult(input, "Listo, cancelamos y volvemos al panel del dueño.");
  }

  const waitingOrder =
    input.state === "OWNER_PAGE_ORDER" && ctx.awaitingOrder === true;
  if (!waitingOrder && MENU_WORDS.includes(text)) {
    return ownerMenuResult(input);
  }

  switch (input.state) {
    case "OWNER_PAGE_TEMPLATE":
      return templateStep(input, ctx, text);
    case "OWNER_PAGE_SECTIONS":
      return sectionsStep(input, ctx, text);
    case "OWNER_PAGE_ORDER":
      return orderStep(input, ctx, text);
    case "OWNER_PAGE_STYLE":
      return styleStep(input, ctx, text);
    case "OWNER_PAGE_CONFIRM":
      return confirmStep(input, ctx, text);
    case "OWNER_MENU":
    default:
      return menuStep(input, ctx, text);
  }
}

/* ─── Menú principal del dueño ─── */

async function menuStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (ctx.awaitingUnpublish) {
    return unpublishConfirmStep(input, text);
  }

  if (GREETING_RE.test(text)) {
    return ownerMenuResult(input);
  }

  if (["1", "armar", "editar", "mi pagina", "armar pagina", "editar pagina"].includes(text)) {
    return startPageWizard(input);
  }

  if (["2", "estado", "estado de mi pagina", "mi pagina estado"].includes(text)) {
    return showPageStatus(input);
  }

  if (["3", "publicar", "despublicar", "publicar / despublicar"].includes(text)) {
    return publishOrUnpublish(input);
  }

  if (["4", "suscripcion", "mi suscripcion"].includes(text)) {
    return showSubscription(input);
  }

  if (["5", "cliente", "modo cliente", "modo cliente (reservar citas)"].includes(text)) {
    return {
      state: "MENU",
      context: { asCustomer: true },
      replies: [
        "Listo, ahora estás en modo cliente. Escribe *menú* cuando quieras volver.",
      ],
    };
  }

  return {
    state: "OWNER_MENU",
    context: {},
    replies: [
      `No entendí esa opción. Responde con un número del 1 al 5.\n\n${ownerMenuText(
        input.tenant.name
      )}`,
    ],
  };
}

/* ─── Opción 1: asistente de página ─── */

async function startPageWizard(input: EngineInput): Promise<EngineResult> {
  const access = await getPageAccess(input.tenant.id);
  if (!access.canPublish) {
    return ownerMenuResult(
      input,
      [
        `No puedo editar tu página todavía: ${access.message}`,
        "",
        `Activa o revisa tu suscripción en ${appUrl()}/admin/mi-pagina`,
      ].join("\n")
    );
  }

  await ensureBusinessPage(input.tenant.id);

  const templates = getTemplatesForVertical(input.tenant.vertical);
  const choices = templates.map((template) => template.id);
  const lines = [
    "Perfecto, vamos a armar tu página.",
    "",
    "Elige una plantilla:",
    "",
    ...templates.map(
      (template, index) =>
        `${index + 1}. *${template.name}* — ${template.description}`
    ),
    "",
    "Responde con el número de la plantilla o escribe *0* para volver al panel.",
  ];

  return {
    state: "OWNER_PAGE_TEMPLATE",
    context: { pageTemplateChoices: choices },
    replies: [lines.join("\n")],
  };
}

async function templateStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (text === "0") return ownerMenuResult(input);

  const choices = ctx.pageTemplateChoices ?? [];
  if (choices.length === 0) return startPageWizard(input);

  const index = choice(text, choices.length);
  if (index === null) {
    return {
      state: "OWNER_PAGE_TEMPLATE",
      context: ctx,
      replies: [
        `Responde con un número del 1 al ${choices.length} o *0* para volver al panel.`,
      ],
    };
  }

  const templateId = choices[index - 1];
  const template = getTemplate(templateId);
  const components = getAllowedComponents(templateId);
  const componentIds = components.map((component) => component.id);

  const lines = [
    `Plantilla: *${template.name}*`,
    "",
    "¿Qué secciones quieres incluir?",
    "",
    ...components.map(
      (component, i) =>
        `${i + 1}. *${component.name}*${
          component.required ? " (obligatoria)" : ""
        } — ${component.description}`
    ),
    "",
    "Responde *todas* o los números separados por coma (ej. 1,3,5). Escribe *0* para volver al panel.",
  ];

  return {
    state: "OWNER_PAGE_SECTIONS",
    context: {
      pageTemplateId: templateId,
      pageComponentChoices: componentIds,
    },
    replies: [lines.join("\n")],
  };
}

function parseNumberList(text: string, max: number): number[] | null {
  const tokens = text
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const numbers: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) return null;
    const value = Number(token);
    if (value < 1 || value > max) return null;
    numbers.push(value);
  }
  return numbers;
}

async function sectionsStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (text === "0") return ownerMenuResult(input);

  const templateId = ctx.pageTemplateId;
  const choices = ctx.pageComponentChoices ?? [];
  if (!templateId || choices.length === 0) return startPageWizard(input);

  let selectedIds: string[];

  if (text === "todas" || text === "todos") {
    selectedIds = [...choices];
  } else {
    const numbers = parseNumberList(text, choices.length);
    if (!numbers) {
      return {
        state: "OWNER_PAGE_SECTIONS",
        context: ctx,
        replies: [
          `Responde *todas* o números del 1 al ${choices.length} separados por coma o espacio (ej. 1,3,5), o *0* para volver al panel.`,
        ],
      };
    }
    selectedIds = Array.from(new Set(numbers.map((n) => choices[n - 1])));
  }

  if (selectedIds.length < 2) {
    return {
      state: "OWNER_PAGE_SECTIONS",
      context: ctx,
      replies: [
        "Elige al menos 2 secciones para tu página (la portada es obligatoria).",
      ],
    };
  }

  const components = getAllowedComponents(templateId);
  const missingRequired = components.filter(
    (component) => component.required && !selectedIds.includes(component.id)
  );
  const sections = orderSectionsByTemplate(templateId, selectedIds);

  if (sections.length < 2) {
    return {
      state: "OWNER_PAGE_SECTIONS",
      context: ctx,
      replies: [
        "Elige al menos 2 secciones para tu página (la portada es obligatoria).",
      ],
    };
  }

  const notes = missingRequired.map(
    (component) =>
      `La sección *${component.name}* es obligatoria, así que la agregué automáticamente.`
  );

  const reply = [
    "Así quedó el orden de tus secciones:",
    "",
    sectionsList(sections),
    "",
    ...(notes.length > 0 ? [...notes, ""] : []),
    "1. Continuar con este orden",
    "2. Reordenar secciones",
  ].join("\n");

  return {
    state: "OWNER_PAGE_ORDER",
    context: {
      pageTemplateId: templateId,
      pageSections: sections,
      awaitingOrder: false,
    },
    replies: [reply],
  };
}

async function orderStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (text === "0") return ownerMenuResult(input);

  const templateId = ctx.pageTemplateId;
  const sections = ctx.pageSections ?? [];
  if (!templateId || sections.length === 0) return startPageWizard(input);

  if (ctx.awaitingOrder !== true) {
    if (["1", "continuar", "si", "ok"].includes(text)) {
      return showStyleOptions(input, { templateId, sections });
    }

    if (["2", "reordenar", "ordenar"].includes(text)) {
      return {
        state: "OWNER_PAGE_ORDER",
        context: { ...ctx, awaitingOrder: true },
        replies: [
          [
            "Escribe los números en el nuevo orden, separados por coma o espacio (misma cantidad, sin repetir).",
            "",
            sectionsList(sections),
          ].join("\n"),
        ],
      };
    }

    return {
      state: "OWNER_PAGE_ORDER",
      context: { ...ctx, awaitingOrder: false },
      replies: [
        "Responde *1* para continuar con este orden o *2* para reordenar las secciones.",
      ],
    };
  }

  const numbers = parseNumberList(text, sections.length);
  const unique = numbers ? new Set(numbers) : null;
  const valid =
    numbers !== null &&
    unique !== null &&
    numbers.length === sections.length &&
    unique.size === sections.length;

  if (!valid || !numbers) {
    return {
      state: "OWNER_PAGE_ORDER",
      context: { ...ctx, awaitingOrder: true },
      replies: [
        [
          `Debes escribir exactamente ${sections.length} números del 1 al ${sections.length}, sin repetir.`,
          "",
          sectionsList(sections),
        ].join("\n"),
      ],
    };
  }

  const reordered = numbers.map((n) => ({ ...sections[n - 1] }));
  return showStyleOptions(input, {
    templateId,
    sections: reordered,
  });
}

async function showStyleOptions(
  input: EngineInput,
  base: { templateId: string; sections: SectionConfig[] },
  preferredFamily?: PaletteFamily
): Promise<EngineResult> {
  const reserved = await getReservedDesigns(input.tenant.id);
  const result = suggestFreeDesigns(
    {
      templateId: base.templateId,
      sections: base.sections,
      count: 3,
      ...(preferredFamily ? { preferredFamily } : {}),
    },
    reserved
  );

  if (!result.ok) {
    return ownerMenuResult(
      input,
      `No pude generar estilos para tu página: ${result.message}`
    );
  }

  const options = result.options;
  const palettes = options.map((option) => option.palette);
  const adjustedSections = options[0]?.sections ?? base.sections;

  const lines = [
    "Elige un estilo para tu página:",
    "",
    ...palettes.map(
      (palette, index) =>
        `${index + 1}. ${getFamilyLabel(palette.family)} · marca ${
          palette.brand
        } · acento ${palette.accent}`
    ),
    "",
    "Escribe *otra* para ver más estilos o *0* para volver al panel.",
  ];

  const replies: string[] = [];
  if (result.layoutAdjusted) {
    replies.push(
      "Aviso: ajustaré el orden o las variantes de las secciones para no repetir el diseño de otra página."
    );
  }
  replies.push(lines.join("\n"));

  return {
    state: "OWNER_PAGE_STYLE",
    context: {
      pageTemplateId: base.templateId,
      pageSections: adjustedSections,
      pagePaletteOptions: palettes,
      ...(preferredFamily
        ? { pagePalettePreferredFamily: preferredFamily }
        : {}),
    },
    replies,
  };
}

async function styleStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (text === "0") return ownerMenuResult(input);

  const templateId = ctx.pageTemplateId;
  const sections = ctx.pageSections ?? [];
  const options = ctx.pagePaletteOptions ?? [];
  if (!templateId || sections.length === 0) return startPageWizard(input);

  if (options.length === 0) {
    return showStyleOptions(
      input,
      { templateId, sections },
      ctx.pagePalettePreferredFamily
    );
  }

  if (["otra", "otras", "mas", "mas opciones"].includes(text)) {
    const preferred = nextPreferredFamily(
      ctx.pagePalettePreferredFamily,
      options.map((palette) => palette.family)
    );
    return showStyleOptions(input, { templateId, sections }, preferred);
  }

  const index = choice(text, options.length);
  if (index === null) {
    return {
      state: "OWNER_PAGE_STYLE",
      context: ctx,
      replies: [
        `Responde con un número del 1 al ${options.length}, *otra* para ver más estilos o *0* para volver al panel.`,
      ],
    };
  }

  const palette = options[index - 1];
  const saved = await saveBusinessPageDraft(input.tenant.id, {
    templateId,
    sections,
    palette,
  });

  if (!saved.ok) {
    return {
      state: "OWNER_PAGE_STYLE",
      context: ctx,
      replies: [
        `No pude guardar el borrador: ${saved.error}\n\nElige otro estilo o escribe *otra* para ver más opciones.`,
      ],
    };
  }

  const previewUrl = previewPageUrl(input.tenant.slug, saved.previewToken);

  return {
    state: "OWNER_PAGE_CONFIRM",
    context: {
      pageTemplateId: templateId,
      pageSections: sections,
      pagePalette: palette,
      pagePaletteOptions: options,
      pagePalettePreferredFamily: ctx.pagePalettePreferredFamily,
      pagePreviewToken: saved.previewToken,
    },
    replies: [
      [
        "Listo, guardé tu borrador.",
        "",
        `Vista previa: ${previewUrl}`,
        "",
        "1. Publicar ahora",
        "2. Cambiar estilo",
        "3. Cancelar",
      ].join("\n"),
    ],
  };
}

async function confirmStep(
  input: EngineInput,
  ctx: FlowContext,
  text: string
): Promise<EngineResult> {
  if (text === "3") {
    return ownerMenuResult(
      input,
      "Listo, cancelamos la publicación. Tu borrador queda guardado."
    );
  }

  if (text === "2" || text === "cambiar estilo" || text === "estilo") {
    const templateId = ctx.pageTemplateId;
    const sections = ctx.pageSections ?? [];
    if (!templateId || sections.length === 0) {
      return startPageWizard(input);
    }
    const preferred = nextPreferredFamily(
      ctx.pagePalettePreferredFamily,
      (ctx.pagePaletteOptions ?? []).map((palette) => palette.family)
    );
    return showStyleOptions(input, { templateId, sections }, preferred);
  }

  if (["1", "publicar", "publicar ahora", "si"].includes(text)) {
    const templateId = ctx.pageTemplateId;
    const sections = ctx.pageSections;
    const palette: PagePalette | undefined = ctx.pagePalette;

    const result = await publishBusinessPageForTenant(input.tenant.id, {
      ...(templateId ? { templateId } : {}),
      ...(sections ? { sections } : {}),
      ...(palette ? { palette } : {}),
    });

    if (!result.ok) {
      const extra =
        result.code === "INACTIVE"
          ? `\n\nRevisa tu suscripción en ${appUrl()}/admin/mi-pagina`
          : "";
      return ownerMenuResult(
        input,
        `No pude publicar tu página: ${result.message}${extra}`
      );
    }

    const notes =
      result.adjustments.length > 0
        ? ["", "Notas del diseño:", ...result.adjustments.map((note) => `- ${note}`)]
        : [];

    return ownerMenuResult(
      input,
      [
        "¡Listo! Tu página ya está publicada:",
        "",
        publicPageUrl(input.tenant.slug),
        ...notes,
      ].join("\n")
    );
  }

  return {
    state: "OWNER_PAGE_CONFIRM",
    context: ctx,
    replies: [
      [
        "1. Publicar ahora",
        "2. Cambiar estilo",
        "3. Cancelar",
      ].join("\n"),
    ],
  };
}

/* ─── Opción 2: estado de la página ─── */

async function showPageStatus(input: EngineInput): Promise<EngineResult> {
  const [access, page] = await Promise.all([
    getPageAccess(input.tenant.id),
    prisma.businessPage.findUnique({
      where: { tenantId: input.tenant.id },
    }),
  ]);

  const lines = ["*Estado de tu página*", ""];
  lines.push(
    `Suscripción: ${
      access.subscription
        ? subscriptionLabel(access.subscription.status)
        : "Sin suscripción"
    }`
  );

  if (!page) {
    lines.push("Página: sin configurar todavía (no hay borrador).");
  } else {
    const config = readPageConfig(page);
    lines.push(
      `Página: ${page.status === "PUBLISHED" ? "PUBLICADA" : "BORRADOR"}`,
      `Plantilla: ${getTemplate(config.templateId).name}`,
      `Estilo: ${config.palette.name}`
    );
    if (page.status === "PUBLISHED") {
      lines.push(`URL pública: ${publicPageUrl(input.tenant.slug)}`);
    }
    if (page.previewToken) {
      lines.push(
        `Vista previa: ${previewPageUrl(input.tenant.slug, page.previewToken)}`
      );
    }
  }

  return ownerMenuResult(input, lines.join("\n"));
}

/* ─── Opción 3: publicar / despublicar ─── */

async function publishOrUnpublish(input: EngineInput): Promise<EngineResult> {
  const page = await prisma.businessPage.findUnique({
    where: { tenantId: input.tenant.id },
  });

  if (page?.status === "PUBLISHED") {
    return {
      state: "OWNER_MENU",
      context: { awaitingUnpublish: true },
      replies: [
        [
          `Tu página está publicada en ${publicPageUrl(input.tenant.slug)}.`,
          "",
          "¿Quieres despublicarla?",
          "",
          "1. Sí, despublicar",
          "2. No, volver",
        ].join("\n"),
      ],
    };
  }

  const result = await publishBusinessPageForTenant(input.tenant.id);
  if (!result.ok) {
    const extra =
      result.code === "INACTIVE"
        ? `\n\nRevisa tu suscripción en ${appUrl()}/admin/mi-pagina`
        : "";
    return ownerMenuResult(
      input,
      `No pude publicar tu página: ${result.message}${extra}`
    );
  }

  const notes =
    result.adjustments.length > 0
      ? ["", "Notas del diseño:", ...result.adjustments.map((note) => `- ${note}`)]
      : [];

  return ownerMenuResult(
    input,
    [
      "¡Listo! Tu página ya está publicada:",
      "",
      publicPageUrl(input.tenant.slug),
      ...notes,
    ].join("\n")
  );
}

async function unpublishConfirmStep(
  input: EngineInput,
  text: string
): Promise<EngineResult> {
  if (["1", "si", "despublicar", "confirmar"].includes(text)) {
    await unpublishBusinessPage(input.tenant.id);
    return ownerMenuResult(
      input,
      "Listo, tu página quedó despublicada y ahora es un borrador."
    );
  }

  if (["2", "no"].includes(text)) {
    return ownerMenuResult(input, "Listo, tu página sigue publicada.");
  }

  return {
    state: "OWNER_MENU",
    context: { awaitingUnpublish: true },
    replies: [
      "Responde *1* para despublicar tu página o *2* para cancelar.",
    ],
  };
}

/* ─── Opción 4: suscripción ─── */

async function showSubscription(input: EngineInput): Promise<EngineResult> {
  const access = await getPageAccess(input.tenant.id);
  const subscription = access.subscription;
  const lines = ["*Suscripción*", ""];

  if (!subscription) {
    lines.push("Estado: Sin suscripción");
  } else {
    lines.push(
      `Estado: ${subscriptionLabel(subscription.status)}`,
      `Plan: ${subscription.plan}`
    );
    if (subscription.currentPeriodEnd) {
      const end = formatInTimeZone(
        subscription.currentPeriodEnd,
        input.tenant.timezone,
        "d MMM yyyy",
        { locale: es }
      );
      lines.push(`Vigente hasta: ${end}`);
    } else {
      lines.push("Vigencia: sin fecha de fin");
    }
  }

  if (!access.canPublish) {
    lines.push("", access.message);
  }

  lines.push("", `Gestiona tu suscripción en: ${appUrl()}/admin/mi-pagina`);

  return ownerMenuResult(input, lines.join("\n"));
}
