/**
 * Tipos del page builder de la página pública (seguros para cliente).
 */

export const PALETTE_FAMILIES = [
  "TERRACOTTA",
  "SAGE",
  "NOIR",
  "OCEAN",
  "PLUM",
  "OLIVE",
  "ROSE",
  "SAND",
] as const;

export type PaletteFamily = (typeof PALETTE_FAMILIES)[number];

export interface PagePalette {
  family: PaletteFamily;
  /** Nombre visible de la paleta (ej. "Terracota · #B3402C"). */
  name: string;
  paper: string;
  surface: string;
  ink: string;
  muted: string;
  dim: string;
  line: string;
  lineSoft: string;
  brand: string;
  brandDeep: string;
  brandMid: string;
  accent: string;
  onBrand: string;
}

export interface SectionConfig {
  id: string;
  variant: string;
}

export interface PageConfigData {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
}

export interface ComponentVariant {
  id: string;
  label: string;
  description?: string;
}

export interface ComponentDefinition {
  id: string;
  name: string;
  description: string;
  variants: ComponentVariant[];
  defaultVariant: string;
  /** Si es true, la sección no puede faltar en una página publicada. */
  required?: boolean;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  /** Giros para los que se recomienda esta plantilla (vacío = cualquiera). */
  recommendedFor: string[];
  defaultSections: SectionConfig[];
  allowedComponents: string[];
}

export interface ReservedDesign {
  tenantId: string;
  layoutSignature: string;
  colorSignature: string;
  palette: PagePalette | null;
}

export interface FreeDesign {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
  layoutSignature: string;
  colorSignature: string;
  designSignature: string;
  layoutAdjusted: boolean;
  paletteAdjusted: boolean;
  notes: string[];
}

export type DesignResult =
  | { ok: true; design: FreeDesign }
  | { ok: false; code: "INVALID" | "DESIGN_TAKEN" | "NO_PALETTE"; message: string };

export type PublishPageResult =
  | { ok: true; design: FreeDesign; pageId: string; adjustments: string[] }
  | {
      ok: false;
      code: "INACTIVE" | "INVALID" | "DESIGN_TAKEN" | "UNKNOWN";
      message: string;
    };
