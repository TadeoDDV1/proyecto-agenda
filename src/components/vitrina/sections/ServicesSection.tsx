import { BookingTrigger } from "../BookingTrigger";
import type { PageRenderContext } from "../types";
import styles from "../vitrina.module.css";
import { formatServicePrice } from "./constants";

const SERVICE_VARIANTS = new Set(["grid", "list", "carta", "tabla"]);

export function ServicesSection({
  context,
  variant = "carta",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const { tenant, services, categories, copy } = context;
  const active = SERVICE_VARIANTS.has(variant) ? variant : "carta";

  const head = (
    <div className={styles.sectionHead}>
      <div>
        <p className={styles.kicker}>{copy.services.kicker}</p>
        <h2 className={styles.sectionTitle}>{copy.services.title}</h2>
        <p className={styles.sectionNote}>{copy.services.note}</p>
      </div>
      {services.length > 0 && (
        <BookingTrigger
          className={styles.sectionLink}
          serviceId={services[0]?.id}
        >
          {copy.cta.viewAvailability}{" "}
          <span aria-hidden="true">→</span>
        </BookingTrigger>
      )}
    </div>
  );

  if (services.length === 0) {
    return (
      <section
        className={`${styles.section} ${styles.services} ${styles.servicesCarta}`}
        id="servicios"
      >
        <div className={styles.shell}>
          {head}
          <div className={styles.emptyState}>
            <p className={styles.emptyStateTitle}>{copy.services.emptyTitle}</p>
            <p className={styles.emptyStateNote}>{copy.services.emptyNote}</p>
            <BookingTrigger className={styles.cta}>
              {copy.cta.book}
            </BookingTrigger>
          </div>
        </div>
      </section>
    );
  }

  if (active === "tabla") {
    return (
      <section
        className={`${styles.section} ${styles.services} ${styles.servicesTabla}`}
        id="servicios"
      >
        <div className={styles.shell}>
          {head}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead className={styles.tableHead}>
                <tr>
                  <th scope="col">{copy.services.tableHeadService}</th>
                  <th scope="col">{copy.services.tableHeadCategory}</th>
                  <th scope="col">{copy.services.tableHeadDuration}</th>
                  <th scope="col" className={styles.tableNum}>
                    {copy.services.tableHeadPrice}
                  </th>
                  <th scope="col">
                    <span className={styles.srOnly}>
                      {copy.services.tableHeadAction}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className={styles.tableRow}>
                    <td
                      className={styles.tableService}
                      data-label={copy.services.tableHeadService}
                    >
                      <span className={styles.tableName}>{service.name}</span>
                      {service.description && (
                        <span className={styles.tableDesc}>
                          {service.description}
                        </span>
                      )}
                    </td>
                    <td
                      className={styles.tableCategory}
                      data-label={copy.services.tableHeadCategory}
                    >
                      {service.categoryName}
                    </td>
                    <td
                      className={styles.tableDuration}
                      data-label={copy.services.tableHeadDuration}
                    >
                      {service.durationMinutes} {copy.services.durationUnit}
                    </td>
                    <td
                      className={`${styles.tablePrice} ${styles.tableNum}`}
                      data-label={copy.services.tableHeadPrice}
                    >
                      {formatServicePrice(
                        service.price,
                        tenant.currency,
                        copy
                      )}
                    </td>
                    <td
                      className={styles.tableAction}
                      data-label={copy.services.tableHeadAction}
                    >
                      <BookingTrigger
                        className={styles.tableBook}
                        serviceId={service.id}
                        ariaLabel={`${copy.services.bookAriaPrefix} ${service.name}`}
                      >
                        {copy.services.book}
                      </BookingTrigger>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  if (active === "grid") {
    return (
      <section
        className={`${styles.section} ${styles.services} ${styles.servicesGrid}`}
        id="servicios"
      >
        <div className={styles.shell}>
          {head}
          <div className={styles.cards}>
            {services.map((service) => (
              <article key={service.id} className={styles.card}>
                {service.imageUrl && (
                  <div className={styles.cardMedia}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={service.imageUrl} alt="" loading="lazy" />
                  </div>
                )}
                <div className={styles.cardBody}>
                  <span className={styles.cardCategory}>
                    {service.categoryName}
                  </span>
                  <h3 className={styles.cardTitle}>{service.name}</h3>
                  <p className={styles.cardDesc}>
                    {service.description ?? copy.services.fallbackDescription}
                  </p>
                  <div className={styles.cardFoot}>
                    <span className={styles.price}>
                      {formatServicePrice(
                        service.price,
                        tenant.currency,
                        copy
                      )}
                    </span>
                    <span className={styles.duration}>
                      {service.durationMinutes} {copy.services.durationUnit}
                    </span>
                    <BookingTrigger
                      className={styles.cardLink}
                      serviceId={service.id}
                      ariaLabel={`${copy.services.bookAriaPrefix} ${service.name}`}
                    >
                      {copy.services.book}
                    </BookingTrigger>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (active === "list") {
    return (
      <section
        className={`${styles.section} ${styles.services} ${styles.servicesList}`}
        id="servicios"
      >
        <div className={styles.shell}>
          {head}
          <ul className={styles.serviceList}>
            {services.map((service) => (
              <li key={service.id} className={styles.serviceItem}>
                <div className={styles.serviceMain}>
                  <div className={styles.serviceHead}>
                    <h3 className={styles.serviceName}>{service.name}</h3>
                    <span className={styles.serviceCategory}>
                      {service.categoryName}
                    </span>
                  </div>
                  {service.description && (
                    <p className={styles.serviceDesc}>
                      {service.description}
                    </p>
                  )}
                </div>
                <div className={styles.serviceSide}>
                  <span className={styles.price}>
                    {formatServicePrice(service.price, tenant.currency, copy)}
                  </span>
                  <span className={styles.duration}>
                    {service.durationMinutes} {copy.services.durationUnit}
                  </span>
                  <BookingTrigger
                    className={styles.cardLink}
                    serviceId={service.id}
                    ariaLabel={`${copy.services.bookAriaPrefix} ${service.name}`}
                  >
                    {copy.services.book}
                  </BookingTrigger>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  /* ---------- Carta editorial: grupos por categoría ---------- */
  const grouped = categories
    .map((category) => ({
      name: category,
      items: services.filter((service) => service.categoryName === category),
    }))
    .filter((group) => group.items.length > 0);
  const knownCategories = new Set(categories);
  const uncategorized = services.filter(
    (service) => !knownCategories.has(service.categoryName)
  );
  if (uncategorized.length > 0) {
    grouped.push({ name: copy.services.tableHeadCategory, items: uncategorized });
  }

  return (
    <section
      className={`${styles.section} ${styles.services} ${styles.servicesCarta}`}
      id="servicios"
    >
      <div className={styles.shell}>
        {head}
        <div className={styles.cartaGroups}>
          {grouped.map((group, groupIndex) => (
            <div key={`${group.name}-${groupIndex}`} className={styles.cartaGroup}>
              <div className={styles.cartaGroupHead}>
                <h3 className={styles.cartaGroupTitle}>{group.name}</h3>
                <span className={styles.cartaGroupCount}>
                  {String(group.items.length).padStart(2, "0")}
                </span>
              </div>
              <ul className={styles.cartaList}>
                {group.items.map((service) => (
                  <li key={service.id} className={styles.cartaItem}>
                    <div className={styles.cartaMain}>
                      <div className={styles.cartaNameRow}>
                        <h4 className={styles.cartaName}>{service.name}</h4>
                        {service.durationMinutes > 0 && (
                          <span className={styles.cartaDuration}>
                            {service.durationMinutes} {copy.services.durationUnit}
                          </span>
                        )}
                      </div>
                      {service.description && (
                        <p className={styles.cartaDesc}>
                          {service.description}
                        </p>
                      )}
                    </div>
                    <div className={styles.cartaSide}>
                      <span className={styles.cartaPrice}>
                        {formatServicePrice(
                          service.price,
                          tenant.currency,
                          copy
                        )}
                      </span>
                      <BookingTrigger
                        className={styles.cartaBook}
                        serviceId={service.id}
                        ariaLabel={`${copy.services.bookAriaPrefix} ${service.name}`}
                      >
                        {copy.services.book}{" "}
                        <span aria-hidden="true">→</span>
                      </BookingTrigger>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
