import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/prisma";
import { dayOfWeekFromDateKey, formatDateKeyInZone } from "@/lib/booking/time";
import {
  formatPhoneForDisplay,
  whatsappUrl,
} from "@/lib/booking/phone";
import {
  pagePaletteToCssVars,
  resolveTheme,
} from "@/lib/vitrina/theme";
import { getPageAccess } from "@/lib/billing/subscription";
import { getSession } from "@/lib/auth";
import { parsePagePalette, readPageConfig } from "@/lib/page-builder/design";
import {
  defaultSectionsFor,
  defaultTemplateForVertical,
} from "@/lib/page-builder/registry";
import {
  isPagePalette,
  paletteFromLegacyTheme,
} from "@/lib/page-builder/palette";
import type { PagePalette, SectionConfig } from "@/lib/page-builder/types";
import { getPageCopy } from "@/lib/page-copy";
import { BookingDock } from "@/components/vitrina/BookingDock";
import { BookingTrigger } from "@/components/vitrina/BookingTrigger";
import { PageRenderer } from "@/components/vitrina/sections/PageRenderer";
import {
  hasHoursContent,
  hasReviewsContent,
  hasServicesNav,
  hasSpaceContent,
  hasTeamContent,
} from "@/components/vitrina/sections/visibility";
import type {
  PageRenderContext,
  PublicService,
  PublicStaff,
  PublicTestimonial,
} from "@/components/vitrina/types";
import styles from "@/components/vitrina/vitrina.module.css";

export const dynamic = "force-dynamic";

const SCHEMA_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const getTenant = cache(async (slug: string) => {
  return prisma.tenant.findUnique({
    where: { slug },
    include: {
      businessPage: true,
      services: {
        where: { isActive: true },
        include: { category: true },
        orderBy: { price: "asc" },
      },
      staff: {
        where: { isActive: true },
        include: { services: { select: { serviceId: true } } },
        orderBy: { displayName: "asc" },
      },
      testimonials: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
      businessHours: { orderBy: { dayOfWeek: "asc" } },
    },
  });
});

type TenantWithPage = NonNullable<Awaited<ReturnType<typeof getTenant>>>;

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

function resolvePalette(
  tenant: Pick<TenantWithPage, "brandTheme" | "businessPage">
): PagePalette {
  if (tenant.businessPage) {
    return isPagePalette(tenant.businessPage.palette)
      ? tenant.businessPage.palette
      : parsePagePalette(tenant.businessPage.palette, tenant.brandTheme);
  }
  return paletteFromLegacyTheme(tenant.brandTheme);
}

function resolvePageConfig(tenant: TenantWithPage): {
  templateId: string;
  sections: SectionConfig[];
  palette: PagePalette;
} {
  const palette = resolvePalette(tenant);
  if (tenant.businessPage) {
    const config = readPageConfig(tenant.businessPage);
    return {
      templateId: config.templateId,
      sections: config.sections,
      palette,
    };
  }
  // Compatibilidad legacy: negocios sin fila BusinessPage usan la plantilla
  // recomendada para su giro y su tema de marca histórico.
  const templateId = defaultTemplateForVertical(tenant.vertical);
  return {
    templateId,
    sections: defaultSectionsFor(templateId),
    palette,
  };
}

async function isPreviewRequest(
  tenant: Pick<TenantWithPage, "id" | "businessPage">,
  previewParam: string | undefined
): Promise<boolean> {
  const token = tenant.businessPage?.previewToken;
  if (token && previewParam && previewParam === token) return true;
  const session = await getSession();
  return Boolean(session && session.tenantId === tenant.id);
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const search = await searchParams;
  const tenant = await getTenant(slug);
  if (!tenant || !tenant.isActive || tenant.isPlatform) {
    return { title: "Negocio no encontrado" };
  }

  const isPreview = await isPreviewRequest(tenant, search.preview);
  const copy = getPageCopy(tenant.vertical, tenant.name, tenant.currency);
  const description =
    tenant.tagline ?? tenant.description ?? `${copy.cta.book} en ${tenant.name}.`;

  return {
    title: `${tenant.name} — ${copy.cta.book}`,
    description,
    alternates: { canonical: `/b/${tenant.slug}` },
    openGraph: {
      title: tenant.name,
      description,
      type: "website",
      url: `/b/${tenant.slug}`,
      images: tenant.coverImageUrl ? [{ url: tenant.coverImageUrl }] : undefined,
    },
    robots: isPreview
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export async function generateViewport({ params }: PageProps) {
  const { slug } = await params;
  const tenant = await getTenant(slug);
  const paper = tenant
    ? resolvePalette(tenant).paper
    : resolveTheme(undefined).paper;
  return { themeColor: paper };
}

export default async function VitrinaPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const search = await searchParams;
  const tenant = await getTenant(slug);

  if (!tenant || !tenant.isActive || tenant.isPlatform) notFound();

  const isPreview = await isPreviewRequest(tenant, search.preview);
  const pageStatus = tenant.businessPage?.status ?? null;

  if (!isPreview) {
    const access = await getPageAccess(tenant.id);
    const isPubliclyVisible =
      access.canPublish &&
      (!tenant.businessPage || pageStatus === "PUBLISHED");
    if (!isPubliclyVisible) notFound();
  }

  const config = resolvePageConfig(tenant);
  const cssVars = pagePaletteToCssVars(config.palette);

  const staff: PublicStaff[] = tenant.staff.map((member) => ({
    id: member.id,
    displayName: member.displayName,
    avatarUrl: member.avatarUrl,
    colorCode: member.colorCode,
    bio: member.bio,
    specialties: member.specialties,
    serviceIds: member.services.map((item) => item.serviceId),
  }));

  const services: PublicService[] = tenant.services.map((service) => ({
    id: service.id,
    name: service.name,
    description: service.description,
    durationMinutes: service.durationMinutes,
    price: Number(service.price),
    categoryName: service.category?.name ?? "General",
    imageUrl: service.imageUrl,
    staffIds: staff
      .filter((member) => member.serviceIds.includes(service.id))
      .map((member) => member.id),
  }));

  const categories = [
    ...new Map(
      services.map((service) => [service.categoryName, service.categoryName])
    ).values(),
  ];

  const testimonials: PublicTestimonial[] = tenant.testimonials.map((item) => ({
    id: item.id,
    authorName: item.authorName,
    quote: item.quote,
    rating: item.rating,
  }));

  const ratings = testimonials.map((item) => item.rating);
  const averageRating =
    ratings.length > 0
      ? Math.round(
          (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) *
            10
        ) / 10
      : null;
  const featured = testimonials[0] ?? null;

  const now = new Date();
  const todayKey = formatDateKeyInZone(now, tenant.timezone);
  const todayDow = dayOfWeekFromDateKey(todayKey);
  const currentMinutes =
    Number(formatInTimeZone(now, tenant.timezone, "HH")) * 60 +
    Number(formatInTimeZone(now, tenant.timezone, "mm"));
  const todayHours = tenant.businessHours.find((row) => row.dayOfWeek === todayDow);
  const isOpenNow = Boolean(
    todayHours &&
      !todayHours.isClosed &&
      currentMinutes >=
        Number(todayHours.openTime.slice(0, 2)) * 60 +
          Number(todayHours.openTime.slice(3, 5)) &&
      currentMinutes <
        Number(todayHours.closeTime.slice(0, 2)) * 60 +
          Number(todayHours.closeTime.slice(3, 5))
  );

  const phone = tenant.phone ? formatPhoneForDisplay(tenant.phone) : null;
  const waHref = tenant.whatsappNumber
    ? whatsappUrl(
        tenant.whatsappNumber,
        `Hola, quiero reservar una cita en ${tenant.name}.`
      )
    : null;
  const instagramHandle = tenant.instagram
    ? tenant.instagram.replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "")
    : null;
  const instagramHref = tenant.instagram
    ? tenant.instagram.startsWith("http")
      ? tenant.instagram
      : `https://instagram.com/${instagramHandle}`
    : null;
  const mapHref = tenant.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tenant.address)}`
    : null;

  const copy = getPageCopy(tenant.vertical, tenant.name, tenant.currency);

  const context: PageRenderContext = {
    vertical: tenant.vertical,
    copy,
    tenant: {
      slug: tenant.slug,
      name: tenant.name,
      tagline: tenant.tagline,
      story: tenant.story,
      description: tenant.description,
      address: tenant.address,
      phone: tenant.phone,
      currency: tenant.currency,
      timezone: tenant.timezone,
      logoUrl: tenant.logoUrl,
      coverImageUrl: tenant.coverImageUrl,
      instagram: tenant.instagram,
      whatsappNumber: tenant.whatsappNumber,
      minLeadTimeMinutes: tenant.minLeadTimeMinutes,
    },
    services,
    staff,
    testimonials,
    categories,
    averageRating,
    featured,
    businessHours: tenant.businessHours,
    todayHours: todayHours ?? null,
    isOpenNow,
    waHref,
    phone,
    instagramHref,
    instagramHandle,
    mapHref,
    isPreview,
  };

  // El header solo enlaza secciones que realmente se van a renderizar.
  const presentSections = new Set(config.sections.map((section) => section.id));
  const navItems: { href: string; label: string }[] = [];
  if (presentSections.has("services") && hasServicesNav(context)) {
    navItems.push({ href: "#servicios", label: copy.nav.services });
  }
  if (presentSections.has("team") && hasTeamContent(context)) {
    navItems.push({ href: "#equipo", label: copy.nav.team });
  }
  if (presentSections.has("space") && hasSpaceContent(context)) {
    navItems.push({ href: "#espacio", label: copy.nav.space });
  }
  if (presentSections.has("reviews") && hasReviewsContent(context)) {
    navItems.push({ href: "#resenas", label: copy.nav.reviews });
  }
  if (presentSections.has("hours") && hasHoursContent(context)) {
    navItems.push({ href: "#horarios", label: copy.nav.hours });
  }
  if (presentSections.has("contact")) {
    navItems.push({ href: "#contacto", label: copy.nav.contact });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: tenant.name,
    description: tenant.tagline ?? tenant.description ?? undefined,
    image: tenant.coverImageUrl ?? tenant.logoUrl ?? undefined,
    telephone: tenant.phone ?? undefined,
    address: tenant.address
      ? { "@type": "PostalAddress", streetAddress: tenant.address }
      : undefined,
    priceRange: "$$",
    url: `/b/${tenant.slug}`,
    openingHoursSpecification: tenant.businessHours
      .filter((row) => !row.isClosed)
      .map((row) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: SCHEMA_DAYS[row.dayOfWeek],
        opens: row.openTime,
        closes: row.closeTime,
      })),
    ...(averageRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: averageRating,
            reviewCount: testimonials.length,
          },
        }
      : {}),
  };

  return (
    <div
      className={styles.vitrina}
      data-template={config.templateId}
      style={cssVars as React.CSSProperties}
    >
      {isPreview && (
        <div className={styles.previewBar} role="status">
          {pageStatus === "PUBLISHED"
            ? "Vista previa · página publicada"
            : "Vista previa · página no publicada"}
        </div>
      )}

      <a className={styles.skip} href="#contenido">
        Saltar al contenido
      </a>

      <header className={styles.bar}>
        <div className={`${styles.shell} ${styles.barInner}`}>
          <a className={styles.logo} href="#inicio" aria-label={tenant.name}>
            <span className={styles.logoMark}>
              {tenant.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={tenant.logoUrl} alt="" loading="lazy" />
              ) : (
                tenant.name.charAt(0).toUpperCase()
              )}
            </span>
            <span className={styles.logoText}>
              <span className={styles.logoName}>{tenant.name}</span>
              <span className={styles.logoTag}>
                {tenant.tagline ?? copy.hero.kickerFallback}
              </span>
            </span>
          </a>

          {navItems.length > 0 && (
            <nav className={styles.nav} aria-label="Secciones">
              {navItems.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          )}

          <div className={styles.barRight}>
            <span className={styles.powered}>
              con <b>Pauta</b>
            </span>
            <BookingTrigger className={styles.bookPill} serviceId={services[0]?.id}>
              {copy.cta.bookShort}
            </BookingTrigger>
          </div>
        </div>
      </header>

      <main id="contenido">
        <PageRenderer
          templateId={config.templateId}
          sections={config.sections}
          context={context}
        />
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.shell} ${styles.footerInner}`}>
          <span>
            © {new Date().getFullYear()} {tenant.name}
          </span>
          <span>
            Reservas con <Link href="/">Pauta</Link>
          </span>
        </div>
      </footer>

      <BookingDock
        tenant={{
          slug: tenant.slug,
          name: tenant.name,
          currency: tenant.currency,
          timezone: tenant.timezone,
          address: tenant.address,
          whatsappNumber: tenant.whatsappNumber,
        }}
        services={services}
        staff={staff}
        todayKey={todayKey}
        templateId={config.templateId}
        vertical={tenant.vertical}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
