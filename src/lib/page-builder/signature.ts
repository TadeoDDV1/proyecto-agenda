/**
 * Firmas canónicas del diseño de página.
 * Módulo puro con `node:crypto` (sirve en servidor y en Vitest).
 */

import { createHash } from "node:crypto";
import { paletteSignature } from "./palette";
import type { PagePalette, SectionConfig } from "./types";

function sha256(parts: string[]): string {
  return createHash("sha256").update(parts.join("|")).digest("hex");
}

/** Huella de la estructura: plantilla + secciones ordenadas con variantes. */
export function layoutSignature(templateId: string, sections: SectionConfig[]): string {
  return sha256([
    "layout",
    templateId,
    ...sections.map((section) => `${section.id}:${section.variant}`),
  ]);
}

/** Huella de los colores: familia + todos los tokens. */
export function colorSignature(palette: PagePalette): string {
  return sha256(["color", paletteSignature(palette)]);
}

/** Huella combinada (estructura + colores). */
export function designSignature(layoutSig: string, colorSig: string): string {
  return sha256(["design", layoutSig, colorSig]);
}
