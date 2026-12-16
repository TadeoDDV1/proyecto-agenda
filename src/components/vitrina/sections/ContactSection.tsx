import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { formatPhoneForDisplay } from "@/lib/booking/phone";
import { BookingTrigger } from "../BookingTrigger";
import type { PageRenderContext } from "../types";
import styles from "../vitrina.module.css";
import { DAY_NAMES_FULL } from "./constants";

const CONTACT_VARIANTS = new Set(["cta", "cierre", "whatsapp", "visita"]);

export function ContactSection({
  context,
  variant = "cierre",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const { tenant, services, waHref, phone, mapHref, todayHours, copy } = context;
  const active = CONTACT_VARIANTS.has(variant) ? variant : "cierre";
  const primaryServiceId = services[0]?.id;
  const waDisplay = tenant.whatsappNumber
    ? formatPhoneForDisplay(tenant.whatsappNumber)
    : null;

  if (active === "whatsapp") {
    return (
      <section
        className={`${styles.section} ${styles.contact} ${styles.contactWhatsapp}`}
        id="contacto"
      >
        <div className={`${styles.shell} ${styles.whatsappInner}`}>
          <div className={styles.whatsappText}>
            <p className={styles.kicker}>{copy.contact.kicker}</p>
            <h2 className={styles.sectionTitle}>
              {copy.contact.whatsappTitle}
            </h2>
            <p className={styles.story}>
              {waHref
                ? copy.contact.whatsappNote
                : copy.contact.whatsappMissing}
            </p>
            {waDisplay && (
              <p className={styles.whatsappNumber}>
                <MessageCircle size={16} aria-hidden="true" />
                {waDisplay}
              </p>
            )}
          </div>
          <div className={styles.whatsappActions}>
            {waHref && (
              <a
                className={styles.whatsappCta}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} aria-hidden="true" />
                {copy.contact.whatsappCta}
              </a>
            )}
            <BookingTrigger
              className={styles.cta}
              serviceId={primaryServiceId}
            >
              {copy.cta.book}
            </BookingTrigger>
            {phone && tenant.phone && (
              <a
                className={styles.whatsappPhone}
                href={`tel:${tenant.phone}`}
              >
                <Phone size={15} aria-hidden="true" />
                {phone}
              </a>
            )}
            {tenant.address && (
              <a
                className={styles.whatsappPhone}
                href={mapHref ?? undefined}
                target={mapHref ? "_blank" : undefined}
                rel={mapHref ? "noopener noreferrer" : undefined}
              >
                <MapPin size={15} aria-hidden="true" />
                {tenant.address}
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (active === "visita") {
    const todayRange =
      todayHours && !todayHours.isClosed
        ? `${todayHours.openTime} – ${todayHours.closeTime}`
        : copy.hours.closed;
    return (
      <section
        className={`${styles.section} ${styles.contact} ${styles.contactVisita}`}
        id="contacto"
      >
        <div className={`${styles.shell} ${styles.visitaGrid}`}>
          <div className={styles.visitaHead}>
            <p className={styles.kicker}>{copy.contact.kicker}</p>
            <h2 className={styles.sectionTitle}>{copy.contact.visitTitle}</h2>
            <p className={styles.sectionNote}>{copy.contact.title}</p>
            <div className={styles.ctas}>
              <BookingTrigger
                className={styles.cta}
                serviceId={primaryServiceId}
              >
                {copy.cta.book}
              </BookingTrigger>
              {waHref && (
                <a
                  className={`${styles.cta} ${styles.ctaGhost}`}
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  {copy.cta.whatsapp}
                </a>
              )}
            </div>
          </div>
          <dl className={styles.visitaFacts}>
            {tenant.address && (
              <div className={styles.visitaFact}>
                <dt>
                  <MapPin size={15} aria-hidden="true" />
                  {copy.contact.addressLabel}
                </dt>
                <dd>
                  <a
                    href={mapHref ?? undefined}
                    target={mapHref ? "_blank" : undefined}
                    rel={mapHref ? "noopener noreferrer" : undefined}
                  >
                    {tenant.address}
                  </a>
                  {mapHref && (
                    <a
                      className={styles.visitaLink}
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {copy.cta.directions}{" "}
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </dd>
              </div>
            )}
            {phone && tenant.phone && (
              <div className={styles.visitaFact}>
                <dt>
                  <Phone size={15} aria-hidden="true" />
                  {copy.contact.phoneLabel}
                </dt>
                <dd>
                  <a href={`tel:${tenant.phone}`}>{phone}</a>
                </dd>
              </div>
            )}
            <div className={styles.visitaFact}>
              <dt>
                <Clock size={15} aria-hidden="true" />
                {copy.contact.scheduleLabel}
              </dt>
              <dd>
                {todayHours ? (
                  <>
                    {copy.hours.today} · {DAY_NAMES_FULL[todayHours.dayOfWeek]},{" "}
                    {todayRange}
                  </>
                ) : (
                  copy.hours.noHours
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    );
  }

  if (active === "cta") {
    return (
      <section
        className={`${styles.contact} ${styles.contactCta}`}
        id="contacto"
      >
        <div className={`${styles.shell} ${styles.contactCtaInner}`}>
          <div>
            <p className={styles.contactKicker}>{copy.contact.kicker}</p>
            <h2 className={styles.contactCtaTitle}>{copy.contact.title}</h2>
            {tenant.tagline && (
              <p className={styles.contactNote}>{tenant.tagline}</p>
            )}
            <div className={styles.ctas}>
              <BookingTrigger
                className={styles.cta}
                serviceId={primaryServiceId}
              >
                {copy.cta.book}
              </BookingTrigger>
              {waHref && (
                <a
                  className={`${styles.cta} ${styles.ctaGhost}`}
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  {copy.cta.whatsapp}
                </a>
              )}
              {phone && tenant.phone && (
                <a
                  className={`${styles.cta} ${styles.ctaGhost}`}
                  href={`tel:${tenant.phone}`}
                >
                  <Phone size={15} aria-hidden="true" />
                  {phone}
                </a>
              )}
            </div>
          </div>
          {tenant.address && (
            <div className={styles.contactMeta}>
              <a
                href={mapHref ?? undefined}
                target={mapHref ? "_blank" : undefined}
                rel={mapHref ? "noopener noreferrer" : undefined}
              >
                <MapPin size={14} aria-hidden="true" />
                {tenant.address}
              </a>
            </div>
          )}
        </div>
      </section>
    );
  }

  /* ---------- Cierre: CTA final grande de marca ---------- */
  return (
    <section
      className={`${styles.contact} ${styles.contactCierre}`}
      id="contacto"
    >
      <div className={`${styles.shell} ${styles.cierreInner}`}>
        <p className={styles.contactKicker}>{copy.contact.kicker}</p>
        <h2 className={styles.cierreTitle}>{copy.contact.closeTitle}</h2>
        <p className={styles.cierreNote}>{copy.contact.closeNote}</p>
        <div className={styles.ctas}>
          <BookingTrigger className={styles.cta} serviceId={primaryServiceId}>
            {copy.cta.book}
          </BookingTrigger>
          {waHref && (
            <a
              className={`${styles.cta} ${styles.ctaGhost}`}
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} aria-hidden="true" />
              {copy.cta.whatsapp}
            </a>
          )}
          {phone && tenant.phone && (
            <a
              className={`${styles.cta} ${styles.ctaGhost}`}
              href={`tel:${tenant.phone}`}
            >
              <Phone size={15} aria-hidden="true" />
              {phone}
            </a>
          )}
        </div>
        {tenant.address && (
          <p className={styles.cierreAddress}>
            <MapPin size={14} aria-hidden="true" />
            <a
              href={mapHref ?? undefined}
              target={mapHref ? "_blank" : undefined}
              rel={mapHref ? "noopener noreferrer" : undefined}
            >
              {tenant.address}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
