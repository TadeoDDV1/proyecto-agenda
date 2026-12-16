import { describe, expect, it } from "vitest";
import {
  PAGE_COMPONENTS,
  PAGE_TEMPLATES,
  defaultSectionsFor,
  defaultTemplateForVertical,
  getComponent,
  getTemplatesForVertical,
  hasTemplate,
  orderSectionsByTemplate,
  validateSections,
} from "@/lib/page-builder/registry";
import { PALETTE_FAMILIES, type PagePalette, type ReservedDesign } from "@/lib/page-builder/types";
import {
  deltaE,
  generatePalette,
  paletteDistance,
  paletteFromLegacyTheme,
  paletteSignature,
  validatePalette,
} from "@/lib/page-builder/palette";
import {
  colorSignature,
  designSignature,
  layoutSignature,
} from "@/lib/page-builder/signature";
import {
  findFreePalettes,
  planFreeDesign,
  suggestFreeDesigns,
} from "@/lib/page-builder/design";
import { getHeroTitle, getPageCopy } from "@/lib/page-copy";

describe("registro de componentes y plantillas", () => {
  it("validateSections rechaza una plantilla inválida", () => {
    const result = validateSections("inexistente", defaultSectionsFor("studio"));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("no existe");
  });

  it("validateSections rechaza secciones vacías o que no sean un arreglo", () => {
    expect(validateSections("studio", []).ok).toBe(false);
    expect(validateSections("studio", "hero").ok).toBe(false);
    expect(validateSections("studio", null).ok).toBe(false);
  });

  it("validateSections rechaza un componente desconocido", () => {
    const result = validateSections("studio", [
      { id: "hero", variant: "auto" },
      { id: "desconocido", variant: "x" },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("desconocido");
  });

  it("validateSections rechaza secciones duplicadas", () => {
    const result = validateSections("studio", [
      { id: "hero", variant: "auto" },
      { id: "services", variant: "grid" },
      { id: "services", variant: "list" },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("repetida");
  });

  it("validateSections exige la sección hero", () => {
    const result = validateSections("studio", [
      { id: "services", variant: "grid" },
      { id: "team", variant: "grid" },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Portada");
  });

  it("validateSections normaliza una variante desconocida a la predeterminada", () => {
    const result = validateSections("studio", [
      { id: "hero", variant: "variante-que-no-existe" },
      { id: "services", variant: "list" },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.sections).toEqual([
        { id: "hero", variant: "poster" },
        { id: "services", variant: "list" },
      ]);
    }
  });

  it("orderSectionsByTemplate agrega hero y respeta el orden de la plantilla", () => {
    const ordered = orderSectionsByTemplate("studio", ["contact", "services"]);
    expect(ordered.map((section) => section.id)).toEqual(["hero", "services", "contact"]);
    expect(ordered[0]).toEqual({ id: "hero", variant: "poster" });
    expect(ordered[1]).toEqual({ id: "services", variant: "carta" });
    expect(ordered[2]).toEqual({ id: "contact", variant: "cierre" });
  });

  it("elige la plantilla por defecto según el giro", () => {
    expect(defaultTemplateForVertical("DENTAL")).toBe("clinic");
    expect(defaultTemplateForVertical("BARBERSHOP")).toBe("studio");
    expect(defaultTemplateForVertical("SPA")).toBe("ritual");
    expect(defaultTemplateForVertical("NAILS")).toBe("ritual");
    expect(defaultTemplateForVertical("OTHER")).toBe("compact");
  });

  it("incluye la plantilla ritual con secciones por defecto válidas", () => {
    expect(hasTemplate("ritual")).toBe(true);
    expect(PAGE_TEMPLATES.map((template) => template.id)).toEqual([
      "studio",
      "clinic",
      "compact",
      "ritual",
    ]);
    const sections = defaultSectionsFor("ritual");
    expect(sections.length).toBeGreaterThanOrEqual(5);
    expect(validateSections("ritual", sections).ok).toBe(true);
    const verified = validateSections("ritual", sections);
    if (verified.ok) expect(verified.sections).toEqual(sections);
  });

  it("todas las plantillas tienen secciones por defecto válidas y permiten todos los componentes", () => {
    const componentIds = PAGE_COMPONENTS.map((component) => component.id);
    for (const template of PAGE_TEMPLATES) {
      expect(template.allowedComponents).toEqual(componentIds);
      const result = validateSections(template.id, defaultSectionsFor(template.id));
      expect(result.ok, `${template.id}`).toBe(true);
    }
    const preferred = getTemplatesForVertical("SPA");
    expect(preferred[0].id).toBe("ritual");
    expect(getTemplatesForVertical("DENTAL")[0].id).toBe("clinic");
    expect(getTemplatesForVertical("OTHER")[0].id).toBe("compact");
  });

  it("acepta las nuevas variantes en cada componente", () => {
    const combinations: Record<string, string[]> = {
      hero: ["poster", "media", "tablero", "rail", "auto", "cover", "typographic"],
      services: ["carta", "tabla", "grid", "list"],
      team: ["retratos", "fichas", "grid"],
      reviews: ["cita", "muro", "sello", "quote"],
      space: ["historia", "mapa", "manifiesto", "editorial"],
      hours: ["panel", "hoy", "rail"],
      contact: ["cierre", "whatsapp", "visita", "cta"],
    };

    for (const [componentId, variants] of Object.entries(combinations)) {
      const component = getComponent(componentId);
      expect(component, componentId).toBeDefined();
      expect(component!.variants.map((variant) => variant.id)).toEqual(
        expect.arrayContaining(variants)
      );
      expect(variants).toContain(component!.defaultVariant);
    }

    const result = validateSections("clinic", [
      { id: "hero", variant: "rail" },
      { id: "services", variant: "tabla" },
      { id: "team", variant: "fichas" },
      { id: "reviews", variant: "sello" },
      { id: "hours", variant: "rail" },
      { id: "contact", variant: "visita" },
    ]);
    expect(result.ok).toBe(true);
  });
});

describe("copy por giro", () => {
  it("deriva el vocabulario de cada giro sin copy fijo de barbería", () => {
    const dental = getPageCopy("DENTAL", "Clínica Sonrisa", "MXN");
    expect(dental.services.title).toContain("Tratamientos");
    expect(dental.team.title).toContain("Doctores");
    expect(dental.reviews.title).toContain("pacientes");
    expect(dental.cta.book).toBe("Reservar consulta");
    expect(dental.contact.title).toContain("consulta");

    const barber = getPageCopy("BARBERSHOP", "Casa Bigote", "MXN");
    expect(barber.services.title).toContain("Servicios");
    expect(barber.team.title).toContain("Barberos");
    expect(barber.reviews.title).toContain("clientes");
    expect(barber.cta.book).toBe("Reservar cita");

    const allText = JSON.stringify([dental, barber]);
    expect(allText).not.toMatch(/Reservá|Elegí|Probá|La carta|Quién te va a escuchar|clientes del salón/);
  });

  it("getHeroTitle prefiere el tagline y no parte la última palabra", () => {
    expect(getHeroTitle({ name: "Casa Bigote", tagline: "Corte y barba" })).toBe(
      "Corte y barba"
    );
    expect(getHeroTitle({ name: "Casa Bigote", tagline: null })).toBe("Casa Bigote");
  });
});

describe("paletas", () => {
  it("generatePalette es válida para las 8 familias y las semillas 0..19", () => {
    expect(PALETTE_FAMILIES).toHaveLength(8);
    const signatures = new Set<string>();

    for (const family of PALETTE_FAMILIES) {
      for (let seed = 0; seed < 20; seed += 1) {
        const palette = generatePalette(family, seed);
        expect(validatePalette(palette), `${family} seed ${seed}`).toBe(true);
        signatures.add(paletteSignature(palette));
      }
    }

    expect(signatures.size).toBe(PALETTE_FAMILIES.length * 20);
  });

  it("las paletas curadas de los primeros seeds son válidas y únicas", () => {
    const signatures = new Set<string>();
    for (const family of PALETTE_FAMILIES) {
      for (let seed = 0; seed < 6; seed += 1) {
        const palette = generatePalette(family, seed);
        expect(validatePalette(palette), `${family} curada ${seed}`).toBe(true);
        expect(palette.name.length).toBeGreaterThan(0);
        signatures.add(paletteSignature(palette));
      }
    }
    expect(signatures.size).toBe(PALETTE_FAMILIES.length * 6);
  });

  it("paletas curadas del mismo seed se distinguen entre familias", () => {
    for (const seed of [0, 1, 2, 3, 4, 5] as const) {
      for (let i = 0; i < PALETTE_FAMILIES.length; i += 1) {
        for (let j = i + 1; j < PALETTE_FAMILIES.length; j += 1) {
          const distance = paletteDistance(
            generatePalette(PALETTE_FAMILIES[i], seed),
            generatePalette(PALETTE_FAMILIES[j], seed)
          );
          expect(
            distance,
            `${PALETTE_FAMILIES[i]} vs ${PALETTE_FAMILIES[j]} seed ${seed}`
          ).toBeGreaterThanOrEqual(12);
        }
      }
    }
  });

  it("paletas de familias o semillas distintas tienen paletteSignature distinta", () => {
    const a = generatePalette("TERRACOTTA", 0);
    const b = generatePalette("TERRACOTTA", 1);
    const c = generatePalette("SAGE", 0);
    expect(paletteSignature(a)).not.toBe(paletteSignature(b));
    expect(paletteSignature(a)).not.toBe(paletteSignature(c));
    expect(paletteSignature(b)).not.toBe(paletteSignature(c));
  });

  it("paletteDistance de una paleta consigo misma es 0", () => {
    const palette = generatePalette("OCEAN", 3);
    expect(paletteDistance(palette, palette)).toBe(0);
  });

  it("las paletas legacy TERRACOTTA, SAGE y NOIR validan", () => {
    for (const theme of ["TERRACOTTA", "SAGE", "NOIR"]) {
      const palette = paletteFromLegacyTheme(theme);
      expect(validatePalette(palette), theme).toBe(true);
    }
  });

  it("deltaE entre negro y blanco supera 90", () => {
    expect(deltaE("#000000", "#FFFFFF")).toBeGreaterThan(90);
  });
});

describe("firmas de diseño", () => {
  const sections = defaultSectionsFor("studio");

  it("layoutSignature es estable para la misma estructura", () => {
    const first = layoutSignature("studio", sections);
    const second = layoutSignature(
      "studio",
      sections.map((section) => ({ variant: section.variant, id: section.id }))
    );
    expect(first).toBe(second);
    expect(first).toMatch(/^[a-f0-9]{64}$/);
  });

  it("layoutSignature cambia si cambia el orden, una variante o la plantilla", () => {
    const base = layoutSignature("studio", sections);
    const reversed = layoutSignature("studio", [...sections].reverse());
    const variantChanged = layoutSignature(
      "studio",
      sections.map((section, index) =>
        index === 0 ? { ...section, variant: "cover" } : section
      )
    );
    const otherTemplate = layoutSignature("clinic", sections);

    expect(reversed).not.toBe(base);
    expect(variantChanged).not.toBe(base);
    expect(otherTemplate).not.toBe(base);
  });

  it("colorSignature cambia si cambia un token de la paleta", () => {
    const palette = generatePalette("PLUM", 2);
    const base = colorSignature(palette);
    const brandChanged: PagePalette = { ...palette, brand: "#123456" };
    const accentChanged: PagePalette = { ...palette, accent: "#654321" };

    expect(colorSignature(palette)).toBe(base);
    expect(colorSignature(brandChanged)).not.toBe(base);
    expect(colorSignature(accentChanged)).not.toBe(base);
  });

  it("designSignature combina layout y color", () => {
    const layoutA = layoutSignature("studio", sections);
    const layoutB = layoutSignature("studio", [...sections].reverse());
    const colorA = colorSignature(generatePalette("TERRACOTTA", 0));
    const colorB = colorSignature(generatePalette("SAGE", 0));

    expect(designSignature(layoutA, colorA)).toBe(designSignature(layoutA, colorA));
    expect(designSignature(layoutA, colorA)).not.toBe(designSignature(layoutB, colorA));
    expect(designSignature(layoutA, colorA)).not.toBe(designSignature(layoutA, colorB));
    expect(designSignature(layoutA, colorA)).not.toBe(designSignature(colorA, layoutA));
  });
});

describe("unicidad de diseño y color (funciones puras)", () => {
  const baseInput = () => ({
    templateId: "studio",
    sections: defaultSectionsFor("studio"),
    preferredPalette: paletteFromLegacyTheme("TERRACOTTA"),
  });

  it("el primer negocio obtiene exactamente su paleta legacy preferida", () => {
    const preferred = paletteFromLegacyTheme("TERRACOTTA");
    const result = planFreeDesign(
      {
        templateId: "studio",
        sections: defaultSectionsFor("studio"),
        preferredPalette: preferred,
      },
      []
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { design } = result;

    expect(design.layoutAdjusted).toBe(false);
    expect(design.paletteAdjusted).toBe(false);
    expect(design.palette).toEqual(preferred);
    expect(paletteSignature(design.palette)).toBe(paletteSignature(preferred));
    expect(design.sections).toEqual(defaultSectionsFor("studio"));
    expect(design.layoutSignature).toBe(
      layoutSignature("studio", defaultSectionsFor("studio"))
    );
    expect(design.colorSignature).toBe(colorSignature(preferred));
    expect(design.designSignature).toBe(
      designSignature(design.layoutSignature, design.colorSignature)
    );
  });

  it("el segundo negocio con la misma entrada recibe diseño y paleta distintos", () => {
    const first = planFreeDesign(baseInput(), []);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const reserved: ReservedDesign[] = [
      {
        tenantId: "tenant-1",
        layoutSignature: first.design.layoutSignature,
        colorSignature: first.design.colorSignature,
        palette: first.design.palette,
      },
    ];
    const second = planFreeDesign(baseInput(), reserved);

    expect(second.ok).toBe(true);
    if (!second.ok) return;

    expect(second.design.layoutAdjusted).toBe(true);
    expect(second.design.paletteAdjusted).toBe(true);
    expect(second.design.layoutSignature).not.toBe(first.design.layoutSignature);
    expect(second.design.colorSignature).not.toBe(first.design.colorSignature);
    expect(second.design.designSignature).not.toBe(first.design.designSignature);
    expect(second.design.layoutSignature).not.toBe(reserved[0].layoutSignature);
    expect(second.design.colorSignature).not.toBe(reserved[0].colorSignature);
    expect(paletteSignature(second.design.palette)).not.toBe(
      paletteSignature(paletteFromLegacyTheme("TERRACOTTA"))
    );
  });

  it("publica secuencialmente 25 diseños simulados idénticos sin repetir firmas", () => {
    // La plantilla clinic tiene suficientes combinaciones de layout y variantes
    // para 25 publicaciones secuenciales sin repetir firmas.
    const clinicInput = () => ({
      templateId: "clinic",
      sections: defaultSectionsFor("clinic"),
      preferredPalette: paletteFromLegacyTheme("TERRACOTTA"),
    });
    const reserved: ReservedDesign[] = [];
    const layoutSignatures = new Set<string>();
    const colorSignatures = new Set<string>();
    const designSignatures = new Set<string>();

    for (let i = 0; i < 25; i += 1) {
      const result = planFreeDesign(clinicInput(), reserved);
      expect(result.ok, `diseño #${i + 1}`).toBe(true);
      if (!result.ok) return;
      const { design } = result;

      expect(validatePalette(design.palette)).toBe(true);
      expect(layoutSignatures.has(design.layoutSignature)).toBe(false);
      expect(colorSignatures.has(design.colorSignature)).toBe(false);
      expect(designSignatures.has(design.designSignature)).toBe(false);

      layoutSignatures.add(design.layoutSignature);
      colorSignatures.add(design.colorSignature);
      designSignatures.add(design.designSignature);
      reserved.push({
        tenantId: `sim-${i + 1}`,
        layoutSignature: design.layoutSignature,
        colorSignature: design.colorSignature,
        palette: design.palette,
      });
    }

    expect(reserved).toHaveLength(25);
    expect(layoutSignatures.size).toBe(25);
    expect(colorSignatures.size).toBe(25);
    expect(designSignatures.size).toBe(25);
  });

  it("findFreePalettes evita las paletas reservadas y devuelve paletas distintas", () => {
    const reservedPalette = paletteFromLegacyTheme("TERRACOTTA");
    const reserved: ReservedDesign[] = [
      {
        tenantId: "tenant-previo",
        layoutSignature: "layout-previo",
        colorSignature: colorSignature(reservedPalette),
        palette: reservedPalette,
      },
    ];
    const palettes = findFreePalettes(reserved, {
      count: 4,
      preferredFamily: "SAGE",
    });

    expect(palettes).toHaveLength(4);
    const signatures = new Set(palettes.map(paletteSignature));
    expect(signatures.size).toBe(4);
    for (const palette of palettes) {
      expect(validatePalette(palette)).toBe(true);
      expect(colorSignature(palette)).not.toBe(reserved[0].colorSignature);
      expect(paletteDistance(palette, reservedPalette)).toBeGreaterThan(0);
    }
  });

  it("suggestFreeDesigns con count 3 devuelve 3 opciones con paletas distintas y libres", () => {
    const reserved: ReservedDesign[] = [];
    for (let i = 0; i < 5; i += 1) {
      const planned = planFreeDesign(baseInput(), reserved);
      expect(planned.ok).toBe(true);
      if (!planned.ok) return;
      reserved.push({
        tenantId: `reserved-${i + 1}`,
        layoutSignature: planned.design.layoutSignature,
        colorSignature: planned.design.colorSignature,
        palette: planned.design.palette,
      });
    }

    const suggestion = suggestFreeDesigns({ ...baseInput(), count: 3 }, reserved);
    expect(suggestion.ok).toBe(true);
    if (!suggestion.ok) return;
    expect(suggestion.options).toHaveLength(3);

    const reservedLayouts = new Set(reserved.map((item) => item.layoutSignature));
    const reservedColors = new Set(reserved.map((item) => item.colorSignature));
    const paletteSigs = new Set<string>();
    const colorSigs = new Set<string>();
    const designSigs = new Set<string>();
    const sharedLayout = suggestion.options[0].layoutSignature;

    for (const option of suggestion.options) {
      expect(validatePalette(option.palette)).toBe(true);
      expect(reservedLayouts.has(option.layoutSignature)).toBe(false);
      expect(reservedColors.has(option.colorSignature)).toBe(false);
      expect(reservedColors.has(colorSignature(option.palette))).toBe(false);
      expect(paletteSigs.has(paletteSignature(option.palette))).toBe(false);
      expect(colorSigs.has(option.colorSignature)).toBe(false);
      expect(designSigs.has(option.designSignature)).toBe(false);
      expect(option.layoutSignature).toBe(sharedLayout);

      paletteSigs.add(paletteSignature(option.palette));
      colorSigs.add(option.colorSignature);
      designSigs.add(option.designSignature);
    }

    expect(paletteSigs.size).toBe(3);
    expect(colorSigs.size).toBe(3);
    expect(designSigs.size).toBe(3);
  });
});
