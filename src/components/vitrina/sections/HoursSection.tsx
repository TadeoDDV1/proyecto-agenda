import { Clock, MapPin, Phone } from "lucide-react";
import { formatLeadTime } from "@/lib/page-copy";
import { BookingTrigger } from "../BookingTrigger";
import type { BusinessHourItem, PageRenderContext } from "../types";
import styles from "../vitrina.module.css";
import { DAY_NAMES, DAY_NAMES_FULL } from "./constants";
import { hasHoursContent } from "./visibility";

const HOURS_VARIANTS = new Set(["panel", "hoy", "rail"]);

function upcomingDays(
  rows: BusinessHourItem[],
  todayDow: number
): { day: number; row: BusinessHourItem | undefined }[] {
  if (todayDow < 0 || rows.length === 0) return [];
  const byDay = new Map(rows.map((row) => [row.dayOfWeek, row]));
  return [1, 2, 3].map((offset) => {
    const day = (todayDow + offset) % 7;
    return { day, row: byDay.get(day) };
  });
}

export function HoursSection({
  context,
  variant = "panel",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const {
    tenant,
    businessHours,
    todayHours,
    isOpenNow,
    mapHref,
    phone,
    services,
    copy,
  } = context;
  if (!hasHoursContent(context)) return null;
  const active = HOURS_VARIANTS.has(variant) ? variant : "panel";
  const todayDow = todayHours?.dayOfWeek ?? -1;
  const todayRange =
    todayHours && !todayHours.isClosed
      ? `${todayHours.openTime} – ${todayHours.closeTime}`
      : copy.hours.closed;
  const statusLabel = isOpenNow ? copy.hero.openNow : copy.hero.closedNow;
  const statusClass = isOpenNow ? styles.statusOpen : styles.statusClosed;
  const leadTime = `${copy.hours.leadTimeLabel} ${formatLeadTime(
    tenant.minLeadTimeMinutes
  )} ${copy.hours.leadTimeNote}`;
  const note = tenant.address
    ? `${copy.hours.note} Estamos en ${tenant.address}.`
    : copy.hours.note;

  if (active === "hoy") {
    const next = upcomingDays(businessHours, todayDow);
    return (
      <section
        className={`${styles.section} ${styles.hoursSection} ${styles.hoursHoy}`}
        id="horarios"
      >
        <div className={`${styles.shell} ${styles.hoyGrid}`}>
          <div className={styles.hoySummary}>
            <p className={styles.kicker}>{copy.hours.kicker}</p>
            <h2 className={styles.sectionTitle}>{copy.hours.todayTitle}</h2>
            <div className={styles.hoyStatusRow}>
              <span className={`${styles.statusBadge} ${statusClass}`}>
                <i aria-hidden="true" />
                {statusLabel}
              </span>
              <span className={styles.hoyRange}>{todayRange}</span>
            </div>
            {todayHours && (
              <p className={styles.hoyDayLabel}>
                {copy.hours.today} · {DAY_NAMES_FULL[todayHours.dayOfWeek]}
              </p>
            )}
            {next.length > 0 && (
              <div className={styles.hoyNext}>
                <p className={styles.hoursTitle}>{copy.hours.nextTitle}</p>
                <ul className={styles.hoyNextList}>
                  {next.map(({ day, row }) => (
                    <li key={day} className={styles.hoyNextItem}>
                      <span>{DAY_NAMES[day]}</span>
                      <span>
                        {!row || row.isClosed
                          ? copy.hours.closed
                          : `${row.openTime} – ${row.closeTime}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className={styles.hoyLead}>{leadTime}.</p>
            {tenant.address && (
              <a
                className={styles.hoyAddress}
                href={mapHref ?? undefined}
                target={mapHref ? "_blank" : undefined}
                rel={mapHref ? "noopener noreferrer" : undefined}
              >
                <MapPin size={15} aria-hidden="true" />
                {tenant.address}
              </a>
            )}
          </div>
          <div className={styles.hoyTableWrap}>
            <p className={styles.hoursTitle}>{copy.hours.weeklyTitle}</p>
            {businessHours.length > 0 ? (
              <ul className={styles.hoyWeek}>
                {businessHours.map((row) => (
                  <li
                    key={row.dayOfWeek}
                    className={`${styles.hoyRow} ${
                      row.dayOfWeek === todayDow ? styles.hoyRowToday : ""
                    }`}
                  >
                    <span className={styles.hoyRowDay}>
                      {DAY_NAMES[row.dayOfWeek]}
                      {row.dayOfWeek === todayDow && (
                        <small>{copy.hours.today}</small>
                      )}
                    </span>
                    <span
                      className={
                        row.isClosed ? styles.hoursClosed : styles.hoyRowTime
                      }
                    >
                      {row.isClosed
                        ? copy.hours.closed
                        : `${row.openTime} – ${row.closeTime}`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.hoyEmpty}>{copy.hours.noHours}</p>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (active === "rail") {
    return (
      <section
        className={`${styles.section} ${styles.hoursSection} ${styles.hoursRail}`}
        id="horarios"
      >
        <div className={`${styles.shell} ${styles.hoursRailGrid}`}>
          <div className={styles.hoursRailMain}>
            <p className={styles.kicker}>{copy.hours.kicker}</p>
            <h2 className={styles.sectionTitle}>{copy.hours.title}</h2>
            <p className={styles.sectionNote}>{note}</p>
            <div className={styles.hoursRailContact}>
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
                <a
                  className={styles.contactLink}
                  href={`tel:${tenant.phone}`}
                >
                  <Phone size={15} aria-hidden="true" />
                  {phone}
                </a>
              )}
            </div>
            <div className={styles.ctas}>
              <BookingTrigger
                className={styles.cta}
                serviceId={services[0]?.id}
              >
                {copy.cta.book}
              </BookingTrigger>
            </div>
          </div>
          <aside
            className={styles.hoursRailAside}
            aria-label={copy.hours.railTitle}
          >
            <div className={styles.hoursRailHead}>
              <span className={styles.hoursRailTitle}>
                {copy.hours.railTitle}
              </span>
              <span className={`${styles.statusBadge} ${statusClass}`}>
                <i aria-hidden="true" />
                {statusLabel}
              </span>
            </div>
            {businessHours.length > 0 ? (
              <ul className={styles.hoursRailList}>
                {businessHours.map((row) => (
                  <li
                    key={row.dayOfWeek}
                    className={`${styles.hoursRailRow} ${
                      row.dayOfWeek === todayDow ? styles.hoursRailRowToday : ""
                    }`}
                  >
                    <span>
                      {DAY_NAMES[row.dayOfWeek]}
                      {row.dayOfWeek === todayDow && (
                        <small>{copy.hours.today}</small>
                      )}
                    </span>
                    <span
                      className={
                        row.isClosed ? styles.hoursClosed : styles.hoursTime
                      }
                    >
                      {row.isClosed
                        ? copy.hours.closed
                        : `${row.openTime} – ${row.closeTime}`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.sectionNote}>{copy.hours.noHours}</p>
            )}
            <p className={styles.hoursRailFoot}>
              <Clock size={14} aria-hidden="true" />
              {leadTime}
            </p>
          </aside>
        </div>
      </section>
    );
  }

  /* ---------- Panel (legacy): texto + panel semanal ---------- */
  return (
    <section
      className={`${styles.section} ${styles.hoursSection} ${styles.hoursPanel}`}
      id="horarios"
    >
      <div className={`${styles.shell} ${styles.spot}`}>
        <div className={styles.spotMain}>
          <p className={styles.kicker}>{copy.hours.kicker}</p>
          <h2 className={styles.sectionTitle}>{copy.hours.title}</h2>
          <p className={styles.story}>{note}</p>
          {tenant.address && (
            <div className={styles.contactLinks}>
              <a
                className={styles.contactLink}
                href={mapHref ?? undefined}
                target={mapHref ? "_blank" : undefined}
                rel={mapHref ? "noopener noreferrer" : undefined}
              >
                <MapPin size={15} aria-hidden="true" />
                {tenant.address}
              </a>
            </div>
          )}
        </div>
        <aside className={styles.hours} aria-label={copy.hours.weeklyTitle}>
          <span className={`${styles.statusBadge} ${statusClass}`}>
            <i aria-hidden="true" />
            {statusLabel}
          </span>
          <p className={styles.hoursTitle}>{copy.hours.weeklyTitle}</p>
          {businessHours.length > 0 ? (
            <div className={styles.hoursRows}>
              {businessHours.map((row) => (
                <div key={row.dayOfWeek} className={styles.hoursRow}>
                  <span>{DAY_NAMES[row.dayOfWeek]}</span>
                  <span
                    className={row.isClosed ? styles.hoursClosed : undefined}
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
