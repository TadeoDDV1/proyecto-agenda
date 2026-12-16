"use client";

import { useState, type CSSProperties } from "react";
import { VERTICALS, VERTICAL_IDS, type VerticalId } from "@/lib/verticals";
import styles from "./VerticalsRail.module.css";

const TEMPLATE_LABELS: Record<string, string> = {
  studio: "Estudio",
  clinic: "Clínica",
  compact: "Compacta",
  ritual: "Ritual",
};

function templateLabel(value: string) {
  return (
    TEMPLATE_LABELS[value] ?? `${value.charAt(0).toUpperCase()}${value.slice(1)}`
  );
}

const SAMPLE_TIMES = ["09:00", "10:15", "11:45"];
const priceFormatter = new Intl.NumberFormat("es-MX");

function formatPrice(price: number) {
  return price === 0 ? "Gratis" : `$${priceFormatter.format(price)}`;
}

function cleanServiceName(name: string) {
  return name.replace(/\s*·\s*/g, ", ");
}

export function VerticalsRail() {
  const [activeId, setActiveId] = useState<VerticalId>("BARBERSHOP");
  const selected = VERTICALS[activeId];
  const selectedTemplate = templateLabel(String(selected.portal.template));
  const sampleServices = selected.presets.services.slice(0, 3);

  const vocabulary = [
    {
      label: "Profesional",
      value: `${selected.terms.professional} / ${selected.terms.professionals}`,
    },
    {
      label: "Servicio",
      value: `${selected.terms.service} / ${selected.terms.services}`,
    },
    {
      label: "Cliente",
      value: `${selected.terms.customer} / ${selected.terms.customers}`,
    },
    {
      label: "Recurso",
      value: selected.terms.resource,
    },
    {
      label: "Reserva",
      value: `${selected.terms.appointment} / ${selected.terms.appointments}`,
    },
  ];

  return (
    <section id="giros" className={styles.section} aria-labelledby="giros-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="giros-title" className={styles.title}>
            Elige tu oficio y mira su tablero.
          </h2>
          <p className={styles.lead}>
            Catorce giros con vocabulario, catálogo inicial y acento propios. La agenda de fondo
            es la misma para todos.
          </p>
        </div>

        <div className={styles.layout}>
          <div className={styles.railWrap}>
            <div className={styles.railList} role="group" aria-label="Giros disponibles">
              {VERTICAL_IDS.map((id) => {
                const vertical = VERTICALS[id];
                const isSelected = id === activeId;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`${styles.railItem} ${isSelected ? styles.railItemActive : ""}`}
                    aria-pressed={isSelected}
                    aria-controls="giro-detalle"
                    onClick={() => setActiveId(id)}
                    style={{ "--item-accent": vertical.accent } as CSSProperties}
                  >
                    <span
                      className={styles.tick}
                      style={{ backgroundColor: vertical.accent }}
                      aria-hidden="true"
                    />
                    <span className={styles.railLabel}>{vertical.label}</span>
                    <span className={styles.railTemplate}>
                      {templateLabel(String(vertical.portal.template))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="giro-detalle"
            className={styles.detail}
            style={
              {
                "--giro-accent": selected.accent,
                "--giro-soft": selected.accentSoft,
              } as CSSProperties
            }
            role="region"
            aria-label={`Detalle de ${selected.label}`}
          >
            <div className={styles.detailHead}>
              <p className={styles.detailMeta}>
                <span>{selected.group}</span>
                <span className={styles.detailMetaSecond}>Plantilla {selectedTemplate}</span>
              </p>
              <h3 className={styles.detailTitle}>{selected.label}</h3>
            </div>

            <p className={styles.detailText}>
              El equipo son {selected.terms.professionals.toLowerCase()}, se ofrecen{" "}
              {selected.terms.services.toLowerCase()} y cada reserva es una{" "}
              {selected.terms.appointment.toLowerCase()}.
            </p>

            <dl className={styles.vocab}>
              {vocabulary.map((item) => (
                <div key={item.label} className={styles.vocabItem}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.preview}>
              <div className={styles.previewHead}>
                <span className={styles.previewTitle}>Así se ve su agenda</span>
                <span className={styles.previewMeta}>
                  {selected.presets.services.length} servicios precargados
                </span>
              </div>
              <ul className={styles.previewList}>
                {sampleServices.map((service, index) => (
                  <li key={service.name} className={styles.previewRow}>
                    <span className={styles.rowTime}>{SAMPLE_TIMES[index]}</span>
                    <span className={styles.rowMain}>
                      <span className={styles.rowName}>{cleanServiceName(service.name)}</span>
                      <span className={styles.rowDur}>{service.durationMinutes} min</span>
                    </span>
                    <span className={styles.rowPrice}>{formatPrice(service.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
