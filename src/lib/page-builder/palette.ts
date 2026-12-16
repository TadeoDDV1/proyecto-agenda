/**
 * Paletas del page builder.
 *
 * Hay 8 familias base (papel + tinta + neutros con contraste AA) y un
 * generador determinista de marca/acento por semilla. Así cada negocio puede
 * recibir una paleta distinta sin repetir colores con otros publicados.
 *
 * Módulo puro: sin Prisma ni Next (se usa en cliente, servidor y tests).
 */

import { contrastRatio } from "@/lib/vitrina/theme";
import { VITRINA_THEMES } from "@/lib/vitrina/theme";
import {
  PALETTE_FAMILIES,
  type PagePalette,
  type PaletteFamily,
} from "./types";

interface FamilyBase {
  label: string;
  paper: string;
  surface: string;
  ink: string;
  muted: string;
  dim: string;
  line: string;
  lineSoft: string;
  onBrand: string;
  baseHue: number;
}

const FAMILY_BASES: Record<PaletteFamily, FamilyBase> = {
  TERRACOTTA: {
    label: "Terracota",
    paper: "#FBF7F0",
    surface: "#FFFFFF",
    ink: "#17110F",
    muted: "#6A5F59",
    dim: "#756A64",
    line: "#E8E0D5",
    lineSoft: "#F2ECE3",
    onBrand: "#FBF7F0",
    baseHue: 10,
  },
  SAGE: {
    label: "Salvia",
    paper: "#F7F5EF",
    surface: "#FFFFFF",
    ink: "#16201A",
    muted: "#55645A",
    dim: "#657469",
    line: "#E1E4DA",
    lineSoft: "#EFF0E9",
    onBrand: "#F7F5EF",
    baseHue: 135,
  },
  NOIR: {
    label: "Negro",
    paper: "#F6F4F1",
    surface: "#FFFFFF",
    ink: "#141414",
    muted: "#5C5752",
    dim: "#6A655F",
    line: "#E4E0DA",
    lineSoft: "#F0ECE6",
    onBrand: "#F6F4F1",
    baseHue: 220,
  },
  OCEAN: {
    label: "Océano",
    paper: "#F3F6FA",
    surface: "#FFFFFF",
    ink: "#0E1A2B",
    muted: "#4A5A6E",
    dim: "#5A6A7E",
    line: "#D9E2EC",
    lineSoft: "#EAF0F6",
    onBrand: "#F5F8FC",
    baseHue: 205,
  },
  PLUM: {
    label: "Ciruela",
    paper: "#FAF4F8",
    surface: "#FFFFFF",
    ink: "#231320",
    muted: "#5F4A5C",
    dim: "#6D5A6A",
    line: "#EADDE5",
    lineSoft: "#F4EBF1",
    onBrand: "#FBF7FA",
    baseHue: 300,
  },
  OLIVE: {
    label: "Oliva",
    paper: "#F7F6EE",
    surface: "#FFFFFF",
    ink: "#1B2012",
    muted: "#545B43",
    dim: "#62694F",
    line: "#E3E2D3",
    lineSoft: "#EFEEE2",
    onBrand: "#F8F7F0",
    baseHue: 80,
  },
  ROSE: {
    label: "Rosa",
    paper: "#FCF5F4",
    surface: "#FFFFFF",
    ink: "#261414",
    muted: "#674E4C",
    dim: "#755D5B",
    line: "#EFDDDA",
    lineSoft: "#F7EBE9",
    onBrand: "#FDF8F7",
    baseHue: 350,
  },
  SAND: {
    label: "Arena",
    paper: "#F8F4EC",
    surface: "#FFFFFF",
    ink: "#1F1A12",
    muted: "#5E5442",
    dim: "#6D624E",
    line: "#E8DFCE",
    lineSoft: "#F2ECDF",
    onBrand: "#FBF8F1",
    baseHue: 35,
  },
};

interface CuratedPair {
  name: string;
  brand: string;
  accent: string;
}

/**
 * Catálogo curado por familia: combinaciones de marca y acento elegidas a ojo
 * para los primeros seeds (0..5). Todas cumplen contraste AA con los neutros
 * de su familia; a partir del seed 6 sigue el generador HSL determinista.
 */
const CURATED_PALETTES: Record<PaletteFamily, CuratedPair[]> = {
  TERRACOTTA: [
    { name: "Adoquín", brand: "#7D4A2A", accent: "#A96A72" },
    { name: "Cobre", brand: "#8A3A1F", accent: "#5F7F8C" },
    { name: "Barro", brand: "#6F3526", accent: "#B8734A" },
    { name: "Teja", brand: "#A83A24", accent: "#C98A2E" },
    { name: "Ladrillo", brand: "#972D28", accent: "#3F7578" },
    { name: "Cayena", brand: "#A12A3E", accent: "#7C8F4F" },
  ],
  SAGE: [
    { name: "Helecho", brand: "#3B6355", accent: "#C99A8B" },
    { name: "Musgo", brand: "#4F6634", accent: "#D4BC7A" },
    { name: "Eucalipto", brand: "#2E5D66", accent: "#7D6FA6" },
    { name: "Salvia", brand: "#3F5D45", accent: "#C77B58" },
    { name: "Bosque", brand: "#2B4B3D", accent: "#C9A227" },
    { name: "Pino", brand: "#183E3A", accent: "#7C97A8" },
  ],
  NOIR: [
    { name: "Tinta", brand: "#1B1B1D", accent: "#C57A4A" },
    { name: "Noche", brand: "#0F2A33", accent: "#9AA7B8" },
    { name: "Pizarra", brand: "#36414F", accent: "#D9D0BE" },
    { name: "Ceniza", brand: "#5A544E", accent: "#6E9B86" },
    { name: "Carbón", brand: "#2D2320", accent: "#B5525C" },
    { name: "Grafito", brand: "#1F2930", accent: "#C8A96A" },
  ],
  OCEAN: [
    { name: "Arrecife", brand: "#0C4A55", accent: "#E5C35A" },
    { name: "Marea", brand: "#142F52", accent: "#E07A5F" },
    { name: "Bahía", brand: "#1E4D76", accent: "#C98B9B" },
    { name: "Coral", brand: "#0A3C3E", accent: "#A9C4D4" },
    { name: "Faro", brand: "#2A3F6B", accent: "#D9A05B" },
    { name: "Puerto", brand: "#196578", accent: "#7FB8AE" },
  ],
  PLUM: [
    { name: "Vino", brand: "#4F1E2E", accent: "#86B6A2" },
    { name: "Buganvilia", brand: "#7D2C5E", accent: "#B8795A" },
    { name: "Ciruela", brand: "#5A2246", accent: "#D0A36F" },
    { name: "Berenjena", brand: "#44245C", accent: "#B79AC9" },
    { name: "Mora", brand: "#381A3D", accent: "#E08A70" },
    { name: "Malva", brand: "#7A3B66", accent: "#C77E93" },
  ],
  OLIVE: [
    { name: "Alcaparra", brand: "#5F5A16", accent: "#3F7D76" },
    { name: "Caqui", brand: "#757033", accent: "#9BAE7A" },
    { name: "Jade", brand: "#2E4A2A", accent: "#C9A84E" },
    { name: "Pistacho", brand: "#566E3C", accent: "#B98E6A" },
    { name: "Oliva", brand: "#3E431A", accent: "#C4713B" },
    { name: "Aceituna", brand: "#71663F", accent: "#D6CCAD" },
  ],
  ROSE: [
    { name: "Buganvilia", brand: "#A84563", accent: "#C99A5C" },
    { name: "Terciopelo", brand: "#6B2339", accent: "#DCC6B2" },
    { name: "Blush", brand: "#9C3E4E", accent: "#9E5F73" },
    { name: "Frambuesa", brand: "#7A2637", accent: "#7E85A6" },
    { name: "Granada", brand: "#8A3F5E", accent: "#8FA37E" },
    { name: "Rosa viejo", brand: "#5A2A3B", accent: "#B9586B" },
  ],
  SAND: [
    { name: "Umbra", brand: "#4A3B2E", accent: "#9A7450" },
    { name: "Arena", brand: "#7A5A3A", accent: "#4F8A82" },
    { name: "Cuero", brand: "#7E5528", accent: "#8E9A62" },
    { name: "Duna", brand: "#6B4A22", accent: "#C9A15B" },
    { name: "Ocre", brand: "#8E6A2E", accent: "#D2B48C" },
    { name: "Arcilla", brand: "#5C3A22", accent: "#B86A42" },
  ],
};

export const PALETTE_FAMILY_OPTIONS = PALETTE_FAMILIES.map((id) => ({
  id,
  label: FAMILY_BASES[id].label,
}));

export function getFamilyLabel(family: PaletteFamily): string {
  return FAMILY_BASES[family]?.label ?? family;
}

/* ─── Conversión de color ─── */

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (value: number) =>
    clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: (r + m) * 255,
    g: (g + m) * 255,
    b: (b + m) * 255,
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  return rgbToHex(hslToRgb({ h, s, l }));
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/* ─── Distancia perceptual (CIE76 sobre CIELAB, iluminante D65) ─── */

function rgbToLab(rgb: RGB): { L: number; a: number; b: number } {
  const linear = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const [r, g, b] = linear;

  // sRGB → XYZ (D65)
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

/** Distancia perceptual entre dos colores hex (0 = idénticos). */
export function deltaE(hexA: string, hexB: string): number {
  const a = rgbToLab(hexToRgb(hexA));
  const b = rgbToLab(hexToRgb(hexB));
  return Math.sqrt((a.L - b.L) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2);
}

/**
 * Distancia entre paletas: exige que marca y acento sean distintos a la vez.
 * Se usa para evitar paletas casi iguales entre páginas publicadas.
 */
export function paletteDistance(a: PagePalette, b: PagePalette): number {
  return Math.min(deltaE(a.brand, b.brand), deltaE(a.accent, b.accent));
}

/* ─── Generación y validación ─── */

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const COLOR_KEYS = [
  "paper",
  "surface",
  "ink",
  "muted",
  "dim",
  "line",
  "lineSoft",
  "brand",
  "brandDeep",
  "brandMid",
  "accent",
  "onBrand",
] as const;

export function isPagePalette(raw: unknown): raw is PagePalette {
  if (!raw || typeof raw !== "object") return false;
  const palette = raw as Record<string, unknown>;
  if (
    typeof palette.family !== "string" ||
    !PALETTE_FAMILIES.includes(palette.family as PaletteFamily)
  ) {
    return false;
  }
  if (typeof palette.name !== "string" || !palette.name.trim()) return false;
  return COLOR_KEYS.every(
    (key) => typeof palette[key] === "string" && HEX_RE.test(palette[key] as string)
  );
}

export function validatePalette(palette: PagePalette): boolean {
  if (!isPagePalette(palette)) return false;
  return (
    contrastRatio(palette.ink, palette.paper) >= 7 &&
    contrastRatio(palette.muted, palette.paper) >= 4.5 &&
    contrastRatio(palette.dim, palette.paper) >= 4.5 &&
    contrastRatio(palette.brand, palette.paper) >= 3 &&
    contrastRatio(palette.onBrand, palette.brand) >= 4.5 &&
    contrastRatio(palette.ink, palette.surface) >= 7 &&
    contrastRatio(palette.muted, palette.surface) >= 4.5
  );
}

/**
 * Genera una paleta determinista para una familia y semilla.
 * La marca se oscurece hasta cumplir contraste AA con `onBrand` y con `paper`.
 */
export function generatePalette(family: PaletteFamily, seed: number): PagePalette {
  const base = FAMILY_BASES[family];
  const index = Math.abs(Math.floor(seed));

  const curated = CURATED_PALETTES[family][index];
  if (curated) {
    const { h, s, l } = hexToHsl(curated.brand);
    return {
      family,
      name: `${base.label} · ${curated.name}`,
      paper: base.paper,
      surface: base.surface,
      ink: base.ink,
      muted: base.muted,
      dim: base.dim,
      line: base.line,
      lineSoft: base.lineSoft,
      brand: curated.brand,
      brandDeep: hslToHex(h, Math.min(100, s + 8), Math.max(12, l - 14)),
      brandMid: hslToHex(h, s, Math.min(78, l + 16)),
      accent: curated.accent,
      onBrand: base.onBrand,
    };
  }

  const brandHue = (base.baseHue + index * 47) % 360;
  const brandSat = 46 + ((index * 17) % 27);
  let brandL = 42 - (index % 3) * 2;
  let brand = hslToHex(brandHue, brandSat, brandL);

  for (; brandL >= 12; brandL -= 2) {
    const candidate = hslToHex(brandHue, brandSat, brandL);
    if (
      contrastRatio(base.onBrand, candidate) >= 4.5 &&
      contrastRatio(candidate, base.paper) >= 3
    ) {
      brand = candidate;
      break;
    }
  }

  const accentHue = (brandHue + 152 + index * 31) % 360;
  const accentSat = 60 + ((index * 7) % 26);
  const accentL = 50 + ((index * 5) % 10);

  return {
    family,
    name: `${base.label} ${index + 1}`,
    paper: base.paper,
    surface: base.surface,
    ink: base.ink,
    muted: base.muted,
    dim: base.dim,
    line: base.line,
    lineSoft: base.lineSoft,
    brand,
    brandDeep: hslToHex(brandHue, Math.min(100, brandSat + 8), Math.max(12, brandL - 14)),
    brandMid: hslToHex(brandHue, brandSat, Math.min(78, brandL + 16)),
    accent: hslToHex(accentHue, accentSat, accentL),
    onBrand: base.onBrand,
  };
}

/** Firma canónica de color (string determinista para el índice único). */
export function paletteSignature(palette: PagePalette): string {
  return [
    palette.family,
    ...COLOR_KEYS.map((key) => palette[key].toUpperCase()),
  ].join("|");
}

const LEGACY_FAMILY: Record<string, PaletteFamily> = {
  TERRACOTTA: "TERRACOTTA",
  SAGE: "SAGE",
  NOIR: "NOIR",
};

/**
 * Paleta equivalente a los temas curados históricos de Vitrina (los 3 que ya
 * existían). Se usa para migrar/backfill de tenants publicados.
 */
export function paletteFromLegacyTheme(name: string | null | undefined): PagePalette {
  const key = name && name in VITRINA_THEMES ? name : "TERRACOTTA";
  const theme = VITRINA_THEMES[key as keyof typeof VITRINA_THEMES];
  const family = LEGACY_FAMILY[key] ?? "TERRACOTTA";
  return {
    family,
    name: getFamilyLabel(family),
    paper: theme.paper,
    surface: theme.surface,
    ink: theme.ink,
    muted: theme.muted,
    // El tema histórico tenía `dim` justo por debajo de AA (4.49 / 4.02);
    // usamos el neutro ajustado de la familia para cumplir contraste.
    dim: FAMILY_BASES[family].dim,
    line: theme.line,
    lineSoft: theme.lineSoft,
    brand: theme.brand,
    brandDeep: theme.brandDeep,
    brandMid: theme.brandMid,
    accent: theme.accent,
    onBrand: theme.onBrand,
  };
}

export function legacyFamilyFromTheme(name: string | null | undefined): PaletteFamily {
  if (name && name in LEGACY_FAMILY) return LEGACY_FAMILY[name];
  return "TERRACOTTA";
}
