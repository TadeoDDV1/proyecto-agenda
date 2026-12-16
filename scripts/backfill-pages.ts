/**
 * Backfill de suscripciones y páginas públicas de negocios existentes.
 *
 *   npm run page:backfill
 *   npx tsx scripts/backfill-pages.ts
 *
 * - Activa la suscripción (sin fecha de fin) de negocios activos sin suscripción.
 * - Publica la página de negocios que aún no tienen una.
 * - Republica borradores o páginas publicadas sin firmas usando su configuración.
 * - No toca páginas ya publicadas con firmas de diseño y color.
 *
 * No forma parte del build.
 */

import { prisma } from "../src/lib/prisma";
import { ensureSubscription } from "../src/lib/billing/subscription";
import {
  ensureBusinessPage,
  publishBusinessPageForTenant,
  readPageConfig,
} from "../src/lib/page-builder/design";
import {
  defaultSectionsFor,
  defaultTemplateForVertical,
} from "../src/lib/page-builder/registry";
import { paletteFromLegacyTheme } from "../src/lib/page-builder/palette";

async function main() {
  const tenants = await prisma.tenant.findMany({
    where: { isPlatform: false },
    include: { subscription: true, businessPage: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(
    `\n🏷️  Backfill de páginas: ${tenants.length} negocio(s) no plataforma.\n`
  );

  let published = 0;
  let adjusted = 0;
  let skipped = 0;
  let untouched = 0;
  let activated = 0;

  for (const tenant of tenants) {
    const label = `${tenant.name} (${tenant.slug})`;

    if (!tenant.subscription) {
      if (tenant.isActive) {
        await ensureSubscription(tenant.id, { status: "ACTIVE" });
        activated += 1;
        console.log(`   ↳ Suscripción ACTIVA creada para ${label}.`);
      } else {
        console.log(`   ↳ ${label} está inactivo y sin suscripción; no se activa.`);
      }
    }

    // Guardamos la página previa antes de ensureBusinessPage, que crea un
    // borrador si el negocio todavía no tiene una página.
    const existingPage = tenant.businessPage;
    await ensureBusinessPage(tenant.id);

    if (
      existingPage &&
      existingPage.status === "PUBLISHED" &&
      existingPage.layoutSignature &&
      existingPage.colorSignature &&
      existingPage.designSignature
    ) {
      untouched += 1;
      console.log(`⏭️  ${label}: ya publicada con firmas; omitida.`);
      continue;
    }

    if (!existingPage) {
      const templateId = defaultTemplateForVertical(tenant.vertical);
      const result = await publishBusinessPageForTenant(tenant.id, {
        templateId,
        sections: defaultSectionsFor(templateId),
        palette: paletteFromLegacyTheme(tenant.brandTheme),
      });
      if (!result.ok) {
        skipped += 1;
        console.log(`⚠️  ${label}: omitida (${result.code}) — ${result.message}`);
        continue;
      }
      published += 1;
      console.log(
        `✅ ${label}: publicada con plantilla "${result.design.templateId}" y paleta ${result.design.palette.family}.`
      );
      for (const note of result.adjustments) {
        console.log(`   · ${note}`);
      }
      continue;
    }

    const config = readPageConfig(existingPage);
    const result = await publishBusinessPageForTenant(tenant.id, {
      templateId: existingPage.templateId,
      sections: config.sections,
      palette: config.palette,
    });
    if (!result.ok) {
      skipped += 1;
      console.log(`⚠️  ${label}: omitida (${result.code}) — ${result.message}`);
      continue;
    }
    adjusted += 1;
    console.log(
      `♻️  ${label}: ajustada y publicada con plantilla "${result.design.templateId}" (antes ${existingPage.status}).`
    );
    for (const note of result.adjustments) {
      console.log(`   · ${note}`);
    }
  }

  console.log("\n────────────────────────────────────────────");
  console.log(
    `Resumen: ${tenants.length} negocio(s) | publicadas: ${published} | ajustadas: ${adjusted} | ya publicadas: ${untouched} | omitidas: ${skipped} | suscripciones activadas: ${activated}`
  );
}

main()
  .catch((error) => {
    console.error("\n❌ Backfill falló:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
