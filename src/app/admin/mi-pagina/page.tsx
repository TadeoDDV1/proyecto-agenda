import Link from "next/link";
import { Lock } from "lucide-react";
import { requireTenant } from "@/lib/auth";
import { getPageAccess } from "@/lib/billing/subscription";
import { PAGE_PLAN } from "@/lib/billing/plans";
import {
  ensureBusinessPage,
  getReservedDesigns,
  readPageConfig,
  suggestFreeDesigns,
} from "@/lib/page-builder/design";
import { getTemplatesForVertical, PAGE_COMPONENTS } from "@/lib/page-builder/registry";
import { paletteSignature } from "@/lib/page-builder/palette";
import { PageBuilderWizard } from "@/components/PageBuilderWizard";

export const dynamic = "force-dynamic";

interface AdminMiPaginaPageProps {
  searchParams: Promise<{ bienvenida?: string }>;
}

export default async function AdminMiPaginaPage({
  searchParams,
}: AdminMiPaginaPageProps) {
  const [{ session, tenant }, { bienvenida }] = await Promise.all([
    requireTenant(),
    searchParams,
  ]);
  const welcome = bienvenida === "1";

  // Solo dueño o administrador pueden configurar la página del negocio.
  if (!["OWNER", "ADMIN"].includes(session.role)) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 p-5 sm:p-8">
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <Link
            href="/admin"
            className="transition hover:text-foreground hover:underline"
          >
            Administración
          </Link>
          <span aria-hidden="true">/</span>
          <span>Mi página</span>
        </div>

        <div className="rounded-[4px] border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[3px] border border-border bg-base text-accent">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg leading-tight text-foreground">
                Acceso restringido
              </h1>
              <p className="mt-1 text-sm text-muted">
                Solo dueño o administrador puede editar la página.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const [access, page, reserved] = await Promise.all([
    getPageAccess(tenant.id),
    ensureBusinessPage(tenant.id),
    getReservedDesigns(tenant.id),
  ]);

  const config = readPageConfig(page);
  const templates = getTemplatesForVertical(tenant.vertical);

  // Paletas iniciales: conservamos la actual y sumamos sugerencias libres.
  const suggested = suggestFreeDesigns(
    {
      templateId: config.templateId,
      sections: config.sections,
      count: 3,
    },
    reserved
  );
  const suggestedPalettes = suggested.ok
    ? suggested.options.map((option) => option.palette)
    : [];
  const currentSignature = paletteSignature(config.palette);
  const initialOptions = [
    config.palette,
    ...suggestedPalettes.filter(
      (palette) => paletteSignature(palette) !== currentSignature
    ),
  ];

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <PageBuilderWizard
        tenant={{
          name: tenant.name,
          slug: tenant.slug,
          vertical: tenant.vertical,
          currency: tenant.currency,
        }}
        access={{
          canPublish: access.canPublish,
          reason: access.reason,
          message: access.message,
          subscription: access.subscription
            ? {
                status: access.subscription.status,
                plan: access.subscription.plan,
                provider: access.subscription.provider,
                currentPeriodEnd: access.subscription.currentPeriodEnd
                  ? access.subscription.currentPeriodEnd.toISOString()
                  : null,
                cancelAtPeriodEnd: access.subscription.cancelAtPeriodEnd,
              }
            : null,
        }}
        page={{
          status: page.status,
          templateId: config.templateId,
          sections: config.sections,
          palette: config.palette,
          publishedAt: page.publishedAt ? page.publishedAt.toISOString() : null,
          previewToken: page.previewToken,
        }}
        templates={templates.map((template) => ({
          id: template.id,
          name: template.name,
          description: template.description,
          recommendedFor: template.recommendedFor,
          defaultSections: template.defaultSections,
          allowedComponents: template.allowedComponents,
        }))}
        components={PAGE_COMPONENTS.map((component) => ({
          id: component.id,
          name: component.name,
          description: component.description,
          variants: component.variants,
          defaultVariant: component.defaultVariant,
          required: Boolean(component.required),
        }))}
        initialOptions={initialOptions}
        plan={PAGE_PLAN}
        welcome={welcome}
      />
    </main>
  );
}
