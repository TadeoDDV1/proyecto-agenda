import { AtSign, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { formatLeadTime } from "@/lib/page-copy";
import type { PageRenderContext } from "../types";
import styles from "../vitrina.module.css";
import { DAY_NAMES, initialsOf } from "./constants";
import { hasSpaceContent } from "./visibility";

const SPACE_VARIANTS = new Set(["editorial", "historia", "mapa", "manifiesto"]);

export function SpaceSection({
  context,
  variant = "historia",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const {
    tenant,
    businessHours,
    isOpenNow,
    phone,
    waHref,
    instagramHref,
    instagramHandle,
    mapHref,
    copy,
  } = context;
  if (!hasSpaceContent(context)) return null;
  const active = SPACE_VARIANTS.has(variant) ? variant : "historia";
  const story = tenant.story ?? tenant.description ?? copy.space.storyFallback;
  const statusClass = isOpenNow ? styles.statusOpen : styles.statusClosed;
  const statusLabel = isOpenNow ? copy.hero.openNow : copy.hero.closedNow;
  const leadTime = `${copy.hours.leadTimeLabel} ${formatLeadTime(
    tenant.minLeadTimeMinutes
  )} ${copy.hours.leadTimeNote}`;

  const contactLinks = (
    <div className={styles.contactLinks}>
      {tenant.address && (
        <a
          className={styles.contactLink}
          href={mapHref ?? undefined}
          target={mapHref ? "_blank" : undefined}
          rel={mapHref ? "noopener noreferrer" : undefined}
        >
          <MapPin size={15} aria-hidden="true" />
          {tenant.address}
        </a>
      )}
      {phone && tenant.phone && (
        <a className={styles.contactLink} href={`tel:${tenant.phone}`}>
          <Phone size={15} aria-hidden="true" />
          {phone}
        </a>
      )}
      {instagramHref && (
        <a
          className={styles.contactLink}
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <AtSign size={15} aria-hidden="true" />
          {instagramHandle}
        </a>
      )}
      {waHref && (
        <a
          className={styles.contactLink}
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={15} aria-hidden="true" />
          {copy.hero.railWhatsApp}
        </a>
      )}
    </div>
  );

  const hoursList = (className: string, rowClassName: string) => (
    <ul className={className}>
      {businessHours.map((row) => (
        <li key={row.dayOfWeek} className={rowClassName}>
          <span>{DAY_NAMES[row.dayOfWeek]}</span>
          <span className={row.isClosed ? styles.hoursClosed : styles.hoursTime}>
            {row.isClosed
              ? copy.hours.closed
              : `${row.openTime} – ${row.closeTime}`}
          </span>
        </li>
      ))}
    </ul>
  );

  if (active === "mapa") {
    return (
      <section
        className={`${styles.section} ${styles.space} ${styles.spaceMapa}`}
        id="espacio"
      >
        <div className={`${styles.shell} ${styles.mapaGrid}`}>
          <div className={styles.mapaMain}>
            <p className={styles.kicker}>{copy.space.kicker}</p>
            <h2 className={styles.sectionTitle}>{copy.space.mapTitle}</h2>
            <p className={styles.sectionNote}>{copy.space.mapNote}</p>
            {tenant.address ? (
              <div className={styles.mapaAddress}>
                <span className={styles.mapaPin} aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <div className={styles.mapaAddressBody}>
                  <p>{tenant.address}</p>
                  {mapHref && (
                    <a
                      className={styles.mapaLink}
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {copy.cta.directions}{" "}
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className={styles.story}>{story}</p>
            )}
            {contactLinks}
          </div>
          <aside
            className={styles.mapaHours}
            aria-label={copy.space.hoursTitle}
          >
            <div className={styles.mapaHoursHead}>
              <span className={styles.hoursTitle}>{copy.space.hoursTitle}</span>
              <span className={`${styles.statusBadge} ${statusClass}`}>
                <i aria-hidden="true" />
                {statusLabel}
              </span>
            </div>
            {businessHours.length > 0 ? (
              hoursList(styles.mapaHoursList, styles.mapaHoursRow)
            ) : (
              <p className={styles.sectionNote}>{copy.hours.noHours}</p>
            )}
          </aside>
        </div>
      </section>
    );
  }

  if (active === "manifiesto") {
    return (
      <section
        className={`${styles.section} ${styles.space} ${styles.spaceManifiesto}`}
        id="espacio"
      >
        <div className={`${styles.shell} ${styles.manifiestoInner}`}>
          <p className={styles.kicker}>
            {copy.space.kicker} · {tenant.name}
          </p>
          <h2 className={styles.manifiestoTitle}>
            {copy.space.manifestoTitle}
          </h2>
          <div className={styles.manifiestoGrid}>
            <div className={styles.manifiestoStory}>
              <p className={styles.story}>{story}</p>
              <p className={styles.manifestoNote}>{copy.space.manifestoNote}</p>
              <ul className={styles.manifiestoPoints}>
                {copy.space.manifestoPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div className={styles.manifiestoAside}>
              {tenant.coverImageUrl && (
                <figure className={styles.manifiestoMedia}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tenant.coverImageUrl}
                    alt={tenant.name}
                    loading="lazy"
                  />
                </figure>
              )}
              {contactLinks}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (active === "editorial") {
    return (
      <section
        className={`${styles.section} ${styles.space} ${styles.spaceEditorial}`}
        id="espacio"
      >
        <div className={`${styles.shell} ${styles.spot}`}>
          <div className={styles.spotMain}>
            <p className={styles.kicker}>{copy.space.kicker}</p>
            <h2 className={styles.sectionTitle}>{copy.space.title}</h2>
            <p className={styles.story}>{story}</p>
            {contactLinks}
          </div>
          <aside className={styles.hours} aria-label={copy.space.hoursTitle}>
            <span className={`${styles.statusBadge} ${statusClass}`}>
              <i aria-hidden="true" />
              {statusLabel}
            </span>
            <p className={styles.hoursTitle}>{copy.space.hoursTitle}</p>
            {businessHours.length > 0 ? (
              <div className={styles.hoursRows}>
                {businessHours.map((row) => (
                  <div key={row.dayOfWeek} className={styles.hoursRow}>
                    <span>{DAY_NAMES[row.dayOfWeek]}</span>
                    <span
                      className={
                        row.isClosed ? styles.hoursClosed : undefined
                      }
                    >
                      {row.isClosed
                        ? copy.hours.closed
                        : `${row.openTime} – ${row.closeTime}`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.sectionNote}>{copy.hours.noHours}</p>
            )}
            <div className={`${styles.hoursRow} ${styles.hoursLead}`}>
              <span>
                <Clock size={13} aria-hidden="true" /> {copy.hours.leadTimeLabel}
              </span>
              <span>{formatLeadTime(tenant.minLeadTimeMinutes)}</span>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  /* ---------- Historia: split editorial texto / imagen / contacto ---------- */
  return (
    <section
      className={`${styles.section} ${styles.space} ${styles.spaceHistoria}`}
      id="espacio"
    >
      <div className={`${styles.shell} ${styles.historiaGrid}`}>
        <div className={styles.historiaText}>
          <p className={styles.kicker}>{copy.space.kicker}</p>
          <h2 className={styles.sectionTitle}>{copy.space.title}</h2>
          <p className={styles.story}>{story}</p>
          {contactLinks}
        </div>
        <aside className={styles.historiaAside}>
          {tenant.coverImageUrl ? (
            <figure className={styles.historiaMedia}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tenant.coverImageUrl}
                alt={tenant.name}
                loading="lazy"
              />
            </figure>
          ) : (
            <div className={styles.historiaMonogram} aria-hidden="true">
              <span>{initialsOf(tenant.name)}</span>
            </div>
          )}
          <div className={styles.historiaStatus}>
            <span className={`${styles.statusBadge} ${statusClass}`}>
              <i aria-hidden="true" />
              {statusLabel}
            </span>
            <p>{leadTime}.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
