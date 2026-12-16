/**
 * Smoke test de suscripción y page builder contra la base real.
 *
 *   npm run page:smoke
 *   npx tsx scripts/smoke-page.ts
 *
 * Crea tres negocios temporales (A y B con suscripción ACTIVA, C con PENDING),
 * publica simultáneamente el mismo diseño en A y B para verificar que el
 * dominio ajusta y reserva firmas únicas, y comprueba que C queda bloqueado.
 * Limpia los datos temporales al final (el borrado del tenant hace cascade).
 *
 * No forma parte del build.
 */

import { prisma } from "../src/lib/prisma";
import { ensureSubscription } from "../src/lib/billing/subscription";
import { publishBusinessPageForTenant } from "../src/lib/page-builder/design";
import { defaultSectionsFor } from "../src/lib/page-builder/registry";
import { paletteFromLegacyTheme } from "../src/lib/page-builder/palette";

const SIG_KEYS = ["layoutSignature", "colorSignature", "designSignature"] as const;

function sameDesignInput() {
  return {
    templateId: "studio",
    sections: defaultSectionsFor("studio"),
    palette: paletteFromLegacyTheme("TERRACOTTA"),
  };
}

async function main() {
  const stamp = Date.now();
  const ids: string[] = [];

  try {
    // Reservas existentes antes de crear/publicar los negocios temporales.
    const previousPublished = await prisma.businessPage.findMany({
      where: { status: "PUBLISHED" },
      select: {
        tenantId: true,
        layoutSignature: true,
        colorSignature: true,
        designSignature: true,
        tenant: { select: { slug: true } },
      },
    });
    console.log(`\n▸ Páginas PUBLICADAS previas: ${previousPublished.length}`);

    const [a, b, c] = await Promise.all([
      prisma.tenant.create({
        data: {
          name: `Smoke Página A ${stamp}`,
          slug: `smoke-pagina-${stamp}-a`,
          currency: "MXN",
          isActive: true,
          vertical: "BARBERSHOP",
        },
      }),
      prisma.tenant.create({
        data: {
          name: `Smoke Página B ${stamp}`,
          slug: `smoke-pagina-${stamp}-b`,
          currency: "MXN",
          isActive: true,
          vertical: "BARBERSHOP",
        },
      }),
      prisma.tenant.create({
        data: {
          name: `Smoke Página C ${stamp}`,
          slug: `smoke-pagina-${stamp}-c`,
          currency: "MXN",
          isActive: true,
          vertical: "BARBERSHOP",
        },
      }),
    ]);
    ids.push(a.id, b.id, c.id);

    await Promise.all([
      ensureSubscription(a.id, { status: "ACTIVE" }),
      ensureSubscription(b.id, { status: "ACTIVE" }),
      ensureSubscription(c.id, { status: "PENDING" }),
    ]);

    // Mismo diseño exacto y en paralelo: el dominio debe desempatar solo.
    const [resA, resB] = await Promise.all([
      publishBusinessPageForTenant(a.id, sameDesignInput()),
      publishBusinessPageForTenant(b.id, sameDesignInput()),
    ]);

    if (!resA.ok) {
      throw new Error(`No se pudo publicar en A: ${resA.code} — ${resA.message}`);
    }
    if (!resB.ok) {
      throw new Error(`No se pudo publicar en B: ${resB.code} — ${resB.message}`);
    }

    const designA = resA.design;
    const designB = resB.design;

    console.log(
      `▸ A: plantilla ${designA.templateId} | layout ${designA.layoutSignature.slice(0, 12)} | color ${designA.colorSignature.slice(0, 12)} | diseño ${designA.designSignature.slice(0, 12)}`
    );
    console.log(
      `▸ B: plantilla ${designB.templateId} | layout ${designB.layoutSignature.slice(0, 12)} | color ${designB.colorSignature.slice(0, 12)} | diseño ${designB.designSignature.slice(0, 12)}`
    );
    if (resA.adjustments.length > 0) {
      console.log("   Ajustes A:", resA.adjustments.join(" | "));
    }
    if (resB.adjustments.length > 0) {
      console.log("   Ajustes B:", resB.adjustments.join(" | "));
    }

    // A y B deben tener firmas distintas entre sí.
    for (const key of SIG_KEYS) {
      if (designA[key] === designB[key]) {
        throw new Error(`A y B comparten la misma ${key}.`);
      }
    }

    // Ninguna firma de A/B puede repetir una página PUBLICADA previa.
    for (const key of SIG_KEYS) {
      const clash = previousPublished.find(
        (row) => row[key] !== null && (row[key] === designA[key] || row[key] === designB[key])
      );
      if (clash) {
        throw new Error(
          `La ${key} de A/B choca con la página previa de "${clash.tenant.slug}".`
        );
      }
    }

    // En toda la tabla no puede haber dos páginas PUBLICADAS con igual firma.
    const publishedRows = await prisma.businessPage.findMany({
      where: { status: "PUBLISHED" },
      select: {
        tenantId: true,
        layoutSignature: true,
        colorSignature: true,
        designSignature: true,
      },
    });
    for (const key of SIG_KEYS) {
      const seen = new Map<string, string>();
      for (const row of publishedRows) {
        const value = row[key];
        if (!value) continue;
        const otherTenant = seen.get(value);
        if (otherTenant) {
          throw new Error(
            `Hay dos páginas PUBLICADAS con la misma ${key} (${otherTenant} y ${row.tenantId}).`
          );
        }
        seen.set(value, row.tenantId);
      }
    }
    console.log(
      `✔ A y B publicadas con firmas únicas; ${publishedRows.length} páginas PUBLICADAS sin duplicados.`
    );

    // C tiene suscripción PENDING: debe quedar bloqueado.
    const resC = await publishBusinessPageForTenant(c.id);
    if (resC.ok) {
      throw new Error("La publicación en C debió bloquearse por suscripción PENDING.");
    }
    if (resC.code !== "INACTIVE") {
      throw new Error(
        `C devolvió "${resC.code}" en lugar de "INACTIVE": ${resC.message}`
      );
    }
    console.log("✔ C bloqueada correctamente (INACTIVE) por suscripción PENDING.");
  } finally {
    if (ids.length > 0) {
      const deleted = await prisma.tenant.deleteMany({
        where: { id: { in: ids } },
      });
      console.log(
        `✔ Limpieza: ${deleted.count} negocio(s) temporal(es) eliminado(s).`
      );
    }
  }
}

main()
  .catch((error) => {
    console.error("\n❌ Smoke test de página falló:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
