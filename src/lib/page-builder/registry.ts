/**
 * Registro curado de componentes y plantillas de la página pública.
 *
 * Cuatro plantillas con identidad propia (Páginas Pauta):
 *  - studio  → Estudio: póster editorial y gráfico.
 *  - clinic  → Clínica: claridad, tabla y riel de agenda.
 *  - compact → Ficha: hoja de directorio/ledger de una columna.
 *  - ritual  → Ritual: capítulos editoriales con serif y aire amplio.
 *
 * Módulo puro (sin Next ni Prisma): lo usan server components, actions,
 * el wizard del admin, el bot de WhatsApp y los tests.
 */

import { getVertical, type VerticalId } from "@/lib/verticals";
import type {
  ComponentDefinition,
  SectionConfig,
  TemplateDefinition,
} from "./types";

export const PAGE_COMPONENTS: ComponentDefinition[] = [
  {
    id: "hero",
    name: "Portada",
    description: "Título, historia breve, llamada a reservar y una composición visual propia.",
    variants: [
      {
        id: "poster",
        label: "Póster",
        description: "Cartel tipográfico fuerte con bloque de marca; la foto se vuelve una banda lateral.",
      },
      {
        id: "media",
        label: "Editorial con foto",
        description: "Imagen a sangre o partida con titular editorial y datos del negocio.",
      },
      {
        id: "rail",
        label: "Riel de agenda",
        description: "Riel lateral con horario, estado, dirección y contacto; titular al lado.",
      },
      {
        id: "tablero",
        label: "Tablero de agenda",
        description: "Vista de ejemplo con riel de horas, profesionales y servicios reales.",
      },
      {
        id: "auto",
        label: "Automática",
        description: "Usa la foto si existe; si no, composición tipográfica.",
      },
      {
        id: "cover",
        label: "Con foto",
        description: "Da protagonismo a la imagen de portada sobre campo de marca.",
      },
      {
        id: "typographic",
        label: "Tipográfica",
        description: "Solo tipografía y color de marca, sin foto.",
      },
    ],
    defaultVariant: "poster",
    required: true,
  },
  {
    id: "services",
    name: "Servicios / Carta",
    description: "Catálogo con precios, duración y reserva directa por servicio.",
    variants: [
      {
        id: "carta",
        label: "Carta editorial",
        description: "Encabezados por categoría, nombres grandes y precios alineados.",
      },
      {
        id: "tabla",
        label: "Tabla estructurada",
        description: "Filas con descripción, categoría, duración, precio y acción de reservar.",
      },
      {
        id: "grid",
        label: "Tarjetas",
        description: "Rejilla de tarjetas con foto opcional.",
      },
      {
        id: "list",
        label: "Lista",
        description: "Lista compacta tipo menú.",
      },
    ],
    defaultVariant: "carta",
  },
  {
    id: "team",
    name: "Equipo",
    description: "Profesionales con especialidad, bio y reserva directa.",
    variants: [
      {
        id: "retratos",
        label: "Retratos",
        description: "Columnas con retrato grande 3:4 o inicial tipográfica fuerte.",
      },
      {
        id: "fichas",
        label: "Fichas",
        description: "Tira sobria y compacta con datos y reserva.",
      },
      { id: "grid", label: "Rejilla", description: "Tarjetas breves con inicial y bio." },
    ],
    defaultVariant: "retratos",
  },
  {
    id: "reviews",
    name: "Reseñas",
    description: "Testimonio destacado y promedio de calificaciones.",
    variants: [
      {
        id: "cita",
        label: "Cita grande",
        description: "Cita a gran tamaño integrada con el promedio.",
      },
      {
        id: "muro",
        label: "Muro",
        description: "Varias reseñas en composición de columnas.",
      },
      {
        id: "sello",
        label: "Sello",
        description: "Promedio destacado y una cita breve.",
      },
      { id: "quote", label: "Cita destacada", description: "Banda oscura con cita y promedio." },
    ],
    defaultVariant: "cita",
  },
  {
    id: "space",
    name: "Espacio e historia",
    description: "Historia del negocio, contacto y enlaces a redes.",
    variants: [
      {
        id: "historia",
        label: "Historia",
        description: "Split editorial de texto, imagen y contacto.",
      },
      {
        id: "mapa",
        label: "Mapa y dirección",
        description: "Bloque práctico de dirección, horario, enlaces y contacto.",
      },
      {
        id: "manifiesto",
        label: "Manifiesto",
        description: "Declaración tipográfica grande con historia y enlaces.",
      },
      { id: "editorial", label: "Editorial", description: "Texto, enlaces y panel de horario." },
    ],
    defaultVariant: "historia",
  },
  {
    id: "hours",
    name: "Horarios y ubicación",
    description: "Horario semanal, estado abierto/cerrado y dirección.",
    variants: [
      { id: "panel", label: "Panel de horario", description: "Texto y panel semanal lado a lado." },
      {
        id: "hoy",
        label: "Hoy y semana",
        description: "Resumen de hoy y próximos días con tabla semanal.",
      },
      {
        id: "rail",
        label: "Riel de horario",
        description: "Riel lateral con estado, dirección y reserva.",
      },
    ],
    defaultVariant: "panel",
  },
  {
    id: "contact",
    name: "Contacto y WhatsApp",
    description: "Llamada final para reservar o escribir por WhatsApp.",
    variants: [
      {
        id: "cierre",
        label: "Cierre de marca",
        description: "CTA final grande sobre campo de color de marca.",
      },
      {
        id: "whatsapp",
        label: "Invitación a WhatsApp",
        description: "Muestra el número y la acción real para escribir por WhatsApp.",
      },
      {
        id: "visita",
        label: "Visita",
        description: "Dirección, teléfono y horario con botón de reservar.",
      },
      { id: "cta", label: "Llamada a la acción", description: "Cierre sobrio con botones de contacto." },
    ],
    defaultVariant: "cierre",
  },
];

const ALL_COMPONENTS = PAGE_COMPONENTS.map((component) => component.id);

export const PAGE_TEMPLATES: TemplateDefinition[] = [
  {
    id: "studio",
    name: "Estudio",
    description:
      "Póster editorial y gráfico: portada de cartel, carta por categorías, retratos del equipo y reseñas. Para barbería, salón y tatuaje.",
    recommendedFor: ["BARBERSHOP", "HAIR_SALON", "TATTOO"],
    defaultSections: [
      { id: "hero", variant: "poster" },
      { id: "services", variant: "carta" },
      { id: "team", variant: "retratos" },
      { id: "reviews", variant: "cita" },
      { id: "space", variant: "historia" },
    ],
    allowedComponents: ALL_COMPONENTS,
  },
  {
    id: "clinic",
    name: "Clínica",
    description:
      "Claridad y agenda como argumento: portada con riel, tratamientos en tabla, fichas del equipo, sello de reseñas y horario en riel. Para salud y bienestar.",
    recommendedFor: [
      "DENTAL",
      "MEDICAL",
      "PHYSIO",
      "PSYCHOLOGY",
      "NUTRITION",
      "OPTOMETRY",
      "VETERINARY",
    ],
    defaultSections: [
      { id: "hero", variant: "rail" },
      { id: "services", variant: "tabla" },
      { id: "team", variant: "fichas" },
      { id: "reviews", variant: "sello" },
      { id: "hours", variant: "rail" },
      { id: "contact", variant: "visita" },
    ],
    allowedComponents: ALL_COMPONENTS,
  },
  {
    id: "compact",
    name: "Ficha",
    description:
      "Hoja de directorio de una columna: nombre grande, servicios y precios en tabla, horario de hoy y cierre directo. Para negocios con pocos servicios.",
    recommendedFor: ["OTHER"],
    defaultSections: [
      { id: "hero", variant: "poster" },
      { id: "services", variant: "tabla" },
      { id: "hours", variant: "hoy" },
      { id: "contact", variant: "cierre" },
    ],
    allowedComponents: ALL_COMPONENTS,
  },
  {
    id: "ritual",
    name: "Ritual",
    description:
      "Capítulos editoriales con serif, imagen grande y aire amplio: portada con foto, carta, manifiesto, retratos y cierre por WhatsApp. Para spa, masajes y uñas.",
    recommendedFor: ["SPA", "MASSAGE", "NAILS"],
    defaultSections: [
      { id: "hero", variant: "media" },
      { id: "services", variant: "carta" },
      { id: "space", variant: "manifiesto" },
      { id: "team", variant: "retratos" },
      { id: "reviews", variant: "cita" },
      { id: "contact", variant: "whatsapp" },
    ],
    allowedComponents: ALL_COMPONENTS,
  },
];

export function getComponent(id: string): ComponentDefinition | undefined {
  return PAGE_COMPONENTS.find((component) => component.id === id);
}

export function getTemplate(id: string | null | undefined): TemplateDefinition {
  return (
    PAGE_TEMPLATES.find((template) => template.id === id) ?? PAGE_TEMPLATES[0]
  );
}

export function hasTemplate(id: string): boolean {
  return PAGE_TEMPLATES.some((template) => template.id === id);
}

export function getComponentVariant(componentId: string, variantId: string) {
  return getComponent(componentId)?.variants.find((v) => v.id === variantId);
}

/** Componentes permitidos por la plantilla, en el orden del catálogo. */
export function getAllowedComponents(templateId: string): ComponentDefinition[] {
  const template = getTemplate(templateId);
  const allowed = new Set(template.allowedComponents);
  return PAGE_COMPONENTS.filter((component) => allowed.has(component.id));
}

export function defaultSectionsFor(templateId: string): SectionConfig[] {
  return getTemplate(templateId).defaultSections.map((section) => ({ ...section }));
}

/** Plantilla recomendada por defecto según el giro del negocio. */
export function defaultTemplateForVertical(vertical: string | null | undefined): string {
  const config = getVertical((vertical ?? "OTHER") as VerticalId);
  const fromVertical = config?.portal.template;
  if (fromVertical && hasTemplate(fromVertical)) return fromVertical;
  return "studio";
}

/** Plantillas ordenadas: primero las recomendadas para el giro. */
export function getTemplatesForVertical(vertical: string | null | undefined): TemplateDefinition[] {
  const config = getVertical((vertical ?? "OTHER") as VerticalId);
  const preferred = new Set([
    config?.portal.template ?? "studio",
    defaultTemplateForVertical(vertical),
  ]);
  return [...PAGE_TEMPLATES].sort((a, b) => {
    const scoreA = a.recommendedFor.includes(vertical ?? "") ? 0 : preferred.has(a.id) ? 1 : 2;
    const scoreB = b.recommendedFor.includes(vertical ?? "") ? 0 : preferred.has(b.id) ? 1 : 2;
    return scoreA - scoreB;
  });
}

/**
 * Valida y normaliza un arreglo de secciones contra la plantilla.
 * - Rechaza componentes desconocidos o no permitidos por la plantilla.
 * - Normaliza variantes desconocidas a la variante predeterminada del componente.
 * - Rechaza secciones duplicadas y exige los componentes `required` (hero).
 */
export function validateSections(
  templateId: string,
  raw: unknown
): { ok: true; sections: SectionConfig[] } | { ok: false; error: string } {
  if (!hasTemplate(templateId)) {
    return { ok: false, error: `La plantilla «${templateId}» no existe.` };
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "La página necesita al menos una sección." };
  }

  const template = getTemplate(templateId);
  const allowed = new Set(template.allowedComponents);
  const seen = new Set<string>();
  const sections: SectionConfig[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Sección inválida." };
    }
    const id = (item as { id?: unknown }).id;
    const variantRaw = (item as { variant?: unknown }).variant;
    if (typeof id !== "string" || !getComponent(id)) {
      return { ok: false, error: `El componente «${String(id)}» no existe.` };
    }
    if (!allowed.has(id)) {
      return { ok: false, error: `El componente «${id}» no está permitido en esta plantilla.` };
    }
    if (seen.has(id)) {
      return { ok: false, error: `La sección «${id}» está repetida.` };
    }
    const component = getComponent(id)!;
    if (variantRaw !== undefined && typeof variantRaw !== "string") {
      return { ok: false, error: `Variante inválida en la sección «${id}».` };
    }
    const variant =
      typeof variantRaw === "string" && getComponentVariant(id, variantRaw)
        ? variantRaw
        : component.defaultVariant;
    seen.add(id);
    sections.push({ id, variant });
  }

  for (const component of getAllowedComponents(templateId)) {
    if (component.required && !seen.has(component.id)) {
      return { ok: false, error: `La sección «${component.name}» es obligatoria.` };
    }
  }

  return { ok: true, sections };
}

/**
 * Arma las secciones elegidas en el orden sugerido por la plantilla.
 * Agrega automáticamente los componentes obligatorios (hero).
 */
export function orderSectionsByTemplate(
  templateId: string,
  chosenIds: string[]
): SectionConfig[] {
  const template = getTemplate(templateId);
  const allowed = new Set(template.allowedComponents);
  const chosen = new Set(chosenIds);

  for (const component of getAllowedComponents(templateId)) {
    if (component.required) chosen.add(component.id);
  }

  const ordered: SectionConfig[] = [];
  const used = new Set<string>();

  for (const section of template.defaultSections) {
    if (chosen.has(section.id) && allowed.has(section.id) && !used.has(section.id)) {
      ordered.push({ ...section });
      used.add(section.id);
    }
  }
  for (const component of getAllowedComponents(templateId)) {
    if (chosen.has(component.id) && !used.has(component.id)) {
      ordered.push({ id: component.id, variant: component.defaultVariant });
      used.add(component.id);
    }
  }

  return ordered;
}

/** Completa la variante por defecto cuando falta o es inválida. */
export function normalizeSections(templateId: string, raw: unknown): SectionConfig[] {
  const result = validateSections(templateId, raw);
  if (result.ok) return result.sections;
  return defaultSectionsFor(templateId);
}
