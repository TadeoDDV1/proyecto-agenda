import { Fragment } from "react";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { getHeroTitle } from "@/lib/page-copy";
import { BookingTrigger } from "../BookingTrigger";
import type { BusinessHourItem, PageRenderContext, PublicService } from "../types";
import styles from "../vitrina.module.css";
import {
  DAY_NAMES,
  initialsOf,
  minutesToTime,
  timeToMinutes,
} from "./constants";

const HERO_VARIANTS = new Set([
  "auto",
  "cover",
  "typographic",
  "poster",
  "media",
  "tablero",
  "rail",
]);

function boardHours(
  rows: BusinessHourItem[],
  todayHours: BusinessHourItem | null,
  fallback: string
): string[] {
  const source =
    todayHours && !todayHours.isClosed
      ? todayHours
      : rows.find((row) => !row.isClosed);
  if (!source) return ["10:00", "11:00", "12:00", "16:00", "17:00"];
  const start = timeToMinutes(source.openTime);
  const end = timeToMinutes(source.closeTime);
  const span = end - start;
  if (span <= 0) return [source.openTime];
  const step = span >= 360 ? 60 : 30;
  const result: string[] = [];
  for (let current = start; current < end && result.length < 6; current += step) {
    result.push(minutesToTime(current));
  }
  return result.length > 0 ? result : [source.openTime || fallback];
}

function StatusBadge({
  context,
  className,
}: {
  context: PageRenderContext;
  className?: string;
}) {
  const { isOpenNow, copy } = context;
  return (
    <span
      className={`${styles.statusBadge} ${
        isOpenNow ? styles.statusOpen : styles.statusClosed
      } ${className ?? ""}`}
    >
      <i aria-hidden="true" />
      {isOpenNow ? copy.hero.openNow : copy.hero.closedNow}
    </span>
  );
}

export function HeroSection({
  context,
  variant = "auto",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const { tenant, services, staff, averageRating, featured, copy, mapHref, phone, waHref, todayHours, businessHours } = context;
  const active = HERO_VARIANTS.has(variant) ? variant : "auto";
  const title = getHeroTitle(tenant);
  const kicker = tenant.address?.split(",")[0]?.trim() || copy.hero.kickerFallback;
  const lead = tenant.story ?? tenant.description ?? copy.hero.leadFallback;
  const primaryServiceId = services[0]?.id;
  const ratingLabel = averageRating ? averageRating.toFixed(1) : null;
  const hasCover = Boolean(tenant.coverImageUrl);
  const todayHoursLabel = todayHours
    ? todayHours.isClosed
      ? copy.hours.closed
      : `${todayHours.openTime} – ${todayHours.closeTime}`
    : copy.hours.noHours;
  const servicesCount = String(services.length).padStart(2, "0");
  const staffCount = String(staff.length).padStart(2, "0");

  const stats = (
    <dl className={styles.heroStats}>
      <div>
        <dt>{copy.terms.services}</dt>
        <dd>{servicesCount}</dd>
      </div>
      <div>
        <dt>{copy.terms.professionals}</dt>
        <dd>{staffCount}</dd>
      </div>
      {ratingLabel && (
        <div>
          <dt>{copy.reviews.averageLabel}</dt>
          <dd>
            {ratingLabel}
            <small> / 5</small>
          </dd>
        </div>
      )}
      {todayHours && (
        <div>
          <dt>{copy.hero.railToday}</dt>
          <dd>{todayHoursLabel}</dd>
        </div>
      )}
    </dl>
  );

  const primaryCtas = (
    <div className={styles.ctas}>
      <BookingTrigger className={styles.cta} serviceId={primaryServiceId}>
        {copy.cta.book}
      </BookingTrigger>
      <a className={`${styles.cta} ${styles.ctaGhost}`} href="#servicios">
        {copy.cta.viewServices}
      </a>
    </div>
  );

  const contactFacts = (
    <>
      {todayHours && (
        <div className={styles.heroFact}>
          <dt>
            <Clock size={14} aria-hidden="true" /> {copy.hero.railToday}
          </dt>
          <dd>{todayHoursLabel}</dd>
        </div>
      )}
      {tenant.address && (
        <div className={styles.heroFact}>
          <dt>
            <MapPin size={14} aria-hidden="true" /> {copy.hero.railAddress}
          </dt>
          <dd>
            <a
              href={mapHref ?? undefined}
              target={mapHref ? "_blank" : undefined}
              rel={mapHref ? "noopener noreferrer" : undefined}
            >
              {tenant.address}
            </a>
          </dd>
        </div>
      )}
      {phone && tenant.phone && (
        <div className={styles.heroFact}>
          <dt>
            <Phone size={14} aria-hidden="true" /> {copy.hero.railPhone}
          </dt>
          <dd>
            <a href={`tel:${tenant.phone}`}>{phone}</a>
          </dd>
        </div>
      )}
    </>
  );

  /* ---------- Póster: cartel tipográfico + bloque lateral de marca ---------- */
  if (active === "poster") {
    return (
      <section className={`${styles.hero} ${styles.heroPoster}`} id="inicio">
        <div className={`${styles.shell} ${styles.posterGrid}`}>
          <div className={styles.posterMain}>
            <div className={styles.posterTopline}>
              <p className={styles.eyebrow}>{kicker}</p>
              <StatusBadge context={context} />
            </div>
            <h1 className={`${styles.title} ${styles.posterTitle}`}>{title}</h1>
            <p className={styles.posterLead}>{lead}</p>
            {primaryCtas}
            {stats}
          </div>
          <aside className={styles.posterAside}>
            {tenant.coverImageUrl ? (
              <div className={styles.posterMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tenant.coverImageUrl}
                  alt={tenant.name}
                  loading="lazy"
                />
              </div>
            ) : (
              <div className={styles.posterMonogram} aria-hidden="true">
                <span>{initialsOf(tenant.name)}</span>
              </div>
            )}
            <dl className={styles.posterFacts}>{contactFacts}</dl>
            {waHref && (
              <a
                className={styles.posterWhatsapp}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={15} aria-hidden="true" />
                {copy.hero.railWhatsApp}
              </a>
            )}
          </aside>
        </div>
      </section>
    );
  }

  /* ---------- Media: foto a sangre/partida con titular editorial ---------- */
  if (active === "media") {
    return (
      <section className={`${styles.hero} ${styles.heroMedia}`} id="inicio">
        <div className={styles.mediaFrame}>
          {tenant.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tenant.coverImageUrl}
              alt={tenant.name}
              loading="lazy"
            />
          ) : (
            <div className={styles.mediaFallback} aria-hidden="true">
              <span>{initialsOf(tenant.name)}</span>
            </div>
          )}
        </div>
        <div className={`${styles.shell} ${styles.mediaBody}`}>
          <div className={styles.mediaHeadline}>
            <p className={styles.eyebrow}>{kicker}</p>
            <h1 className={`${styles.title} ${styles.mediaTitle}`}>{title}</h1>
          </div>
          <div className={styles.mediaCopy}>
            <p className={styles.lead}>{lead}</p>
            {primaryCtas}
            {stats}
          </div>
        </div>
      </section>
    );
  }

  /* ---------- Rail: riel lateral informativo + contenido ---------- */
  if (active === "rail") {
    return (
      <section className={`${styles.hero} ${styles.heroRail}`} id="inicio">
        <div className={`${styles.shell} ${styles.railLayout}`}>
          <aside className={styles.rail} aria-label={copy.hours.railTitle}>
            <div className={styles.railHead}>
              <StatusBadge context={context} />
              <span className={styles.railHeadLabel}>{copy.hero.railStatusLabel}</span>
            </div>
            <dl className={styles.railList}>{contactFacts}</dl>
            <BookingTrigger
              className={`${styles.cta} ${styles.railCta}`}
              serviceId={primaryServiceId}
            >
              {copy.cta.book}
            </BookingTrigger>
            {waHref && (
              <a
                className={styles.railLink}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={15} aria-hidden="true" />
                {copy.hero.railWhatsApp}
              </a>
            )}
          </aside>
          <div className={styles.railMain}>
            <p className={styles.eyebrow}>{kicker}</p>
            <h1 className={`${styles.title} ${styles.railTitle}`}>{title}</h1>
            <p className={styles.lead}>{lead}</p>
            {primaryCtas}
            {stats}
            {featured && (
              <p className={styles.railQuote}>
                “
                {featured.quote.length > 128
                  ? `${featured.quote.slice(0, 128)}…`
                  : featured.quote}
                ” <span>— {featured.authorName}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  /* ---------- Tablero: vista de agenda de ejemplo ---------- */
  if (active === "tablero") {
    const hours = boardHours(businessHours, todayHours, copy.hours.noHours);
    const boardColumns =
      staff.length > 0
        ? staff.slice(0, 3).map((member) => ({
            id: member.id,
            name: member.displayName,
            role: member.specialties ?? copy.team.roleFallback,
          }))
        : [
            {
              id: "any",
              name: copy.hero.agendaColumn,
              role: copy.terms.professionals,
            },
          ];
    const blocks = new Map<string, PublicService>();
    let serviceIndex = 0;
    for (let row = 0; row < hours.length; row += 1) {
      for (let col = 0; col < boardColumns.length; col += 1) {
        if ((row + col) % 2 === 0 && serviceIndex < services.length) {
          blocks.set(`${col}:${row}`, services[serviceIndex]);
          serviceIndex += 1;
        }
      }
    }
    const colsClass =
      boardColumns.length === 1
        ? styles.boardCols1
        : boardColumns.length === 2
          ? styles.boardCols2
          : styles.boardCols3;
    const boardDay = todayHours
      ? DAY_NAMES[todayHours.dayOfWeek]
      : DAY_NAMES[0];

    return (
      <section className={`${styles.hero} ${styles.heroTablero}`} id="inicio">
        <div className={`${styles.shell} ${styles.tableroLayout}`}>
          <div className={styles.tableroIntro}>
            <p className={styles.eyebrow}>{kicker}</p>
            <h1 className={`${styles.title} ${styles.tableroTitle}`}>{title}</h1>
            <p className={styles.lead}>{lead}</p>
            {primaryCtas}
            <div className={styles.tableroLegend}>
              <span className={styles.sampleTag}>{copy.hero.agendaKicker}</span>
              <p>{copy.hero.agendaNote}</p>
            </div>
          </div>

          <div
            className={styles.board}
            role="group"
            aria-label={`${copy.hero.agendaKicker}: ${copy.hero.agendaTitle}`}
          >
            <div className={styles.boardHead}>
              <span className={styles.boardBadge}>{copy.hero.agendaKicker}</span>
              <span className={styles.boardTitle}>{copy.hero.agendaTitle}</span>
              <span className={styles.boardDay}>
                {boardDay} · {todayHoursLabel}
              </span>
            </div>
            <div className={`${styles.boardGrid} ${colsClass}`}>
              <div className={styles.boardCorner} aria-hidden="true" />
              {boardColumns.map((column) => (
                <div key={column.id} className={styles.boardColHead}>
                  <b>{column.name}</b>
                  <span>{column.role}</span>
                </div>
              ))}
              {hours.map((hour, row) => (
                <Fragment key={hour}>
                  <div className={styles.boardHour}>{hour}</div>
                  {boardColumns.map((column, col) => {
                    const service = blocks.get(`${col}:${row}`);
                    return (
                      <div
                        key={`${column.id}-${hour}`}
                        className={styles.boardCell}
                      >
                        {service && (
                          <div className={styles.boardBlock}>
                            <span className={styles.boardBlockTag}>
                              {copy.hero.agendaSample}
                            </span>
                            <span className={styles.boardBlockName}>
                              {service.name}
                            </span>
                            <span className={styles.boardBlockMeta}>
                              {service.durationMinutes} {copy.services.durationUnit}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
            <div className={styles.boardFoot}>
              <p>{copy.hero.agendaNote}</p>
              <BookingTrigger
                className={styles.boardCta}
                serviceId={primaryServiceId}
              >
                {copy.hero.agendaBook}
              </BookingTrigger>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ---------- Cover (legacy): campo de marca + foto enmarcada ---------- */
  if (active === "cover" || (active === "auto" && hasCover)) {
    return (
      <section className={`${styles.hero} ${styles.heroCover}`} id="inicio">
        <div className={`${styles.shell} ${styles.coverLayout}`}>
          <div className={styles.coverCopy}>
            <p className={styles.eyebrow}>{kicker}</p>
            <h1 className={`${styles.title} ${styles.coverTitle}`}>{title}</h1>
            <p className={styles.lead}>{lead}</p>
            {primaryCtas}
            {stats}
          </div>
          <div className={styles.coverMedia}>
            {tenant.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tenant.coverImageUrl}
                alt={tenant.name}
                loading="lazy"
              />
            ) : (
              <span className={styles.coverMonogram} aria-hidden="true">
                {initialsOf(tenant.name)}
              </span>
            )}
          </div>
        </div>
      </section>
    );
  }

  /* ---------- Typographic (legacy y auto sin foto) ---------- */
  return (
    <section className={`${styles.hero} ${styles.heroTypographic}`} id="inicio">
      <div className={`${styles.shell} ${styles.typoInner}`}>
        <div className={styles.typoTopline}>
          <p className={styles.eyebrow}>{kicker}</p>
          <StatusBadge context={context} />
        </div>
        <h1 className={`${styles.title} ${styles.typoTitle}`}>{title}</h1>
        <div className={styles.typoRow}>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.typoActions}>{primaryCtas}</div>
        </div>
        {stats}
      </div>
    </section>
  );
}
