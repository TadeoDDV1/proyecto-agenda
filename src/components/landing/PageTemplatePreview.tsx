import styles from "./PageTemplatePreview.module.css";

/**
 * Tres micrositios de ejemplo construidos con HTML/CSS reales para mostrar
 * las plantillas de página: Estudio (póster), Clínica (riel) y Ritual (editorial).
 */
export function PageTemplatePreview() {
  return (
    <div className={styles.wall}>
      <figure className={`${styles.fig} ${styles.figStudio}`}>
        <div className={styles.frame}>
          <div
            className={styles.studio}
            role="img"
            aria-label="Plantilla Estudio: portada tipo póster de la barbería Casa Tijera, con titular grande, precio de corte y barba y botón para agendar hoy."
          >
            <div className={styles.studioNav}>
              <span className={styles.studioBrand}>Casa Tijera</span>
              <span className={styles.studioNavLink}>Reservar</span>
            </div>
            <div className={styles.studioMain}>
              <div className={styles.studioCopy}>
                <p className={styles.studioTag}>Barbería en Roma Norte</p>
                <p className={styles.studioTitle}>
                  Casa
                  <br />
                  Tijera
                </p>
                <p className={styles.studioLine}>
                  Corte, barba y buena conversación. Agenda en línea sin esperar al teléfono.
                </p>
              </div>
              <div className={styles.studioPoster}>
                <span className={styles.studioPosterLabel}>Corte + barba</span>
                <span className={styles.studioPosterPrice}>$450</span>
                <span className={styles.studioPosterCta}>Agendar hoy</span>
              </div>
            </div>
            <div className={styles.studioFoot}>
              <span>Mar a sáb</span>
              <span>10:00 a 20:00</span>
              <span>Roma Norte</span>
            </div>
          </div>
        </div>
        <figcaption className={styles.caption}>
          <span className={styles.captionName}>Estudio</span>
          <span className={styles.captionDesc}>Póster, contraste fuerte y reserva a la vista</span>
        </figcaption>
      </figure>

      <figure className={`${styles.fig} ${styles.figClinic}`}>
        <div className={styles.frame}>
          <div
            className={styles.clinic}
            role="img"
            aria-label="Plantilla Clínica: página de Clínica Dental Norte con titular claro, riel de horarios disponibles con doctores y botón para reservar la primera visita."
          >
            <div className={styles.clinicNav}>
              <span className={styles.clinicBrand}>Clínica Dental Norte</span>
              <span className={styles.clinicNavBtn}>Pedir cita</span>
            </div>
            <div className={styles.clinicMain}>
              <div className={styles.clinicCopy}>
                <p className={styles.clinicTag}>Odontología general y ortodoncia</p>
                <p className={styles.clinicTitle}>Cuidar tus dientes, sin vueltas.</p>
                <p className={styles.clinicText}>
                  Primera visita con diagnóstico y plan de tratamiento. Horarios reales, sin
                  llamadas.
                </p>
                <span className={styles.clinicCta}>Reservar primera visita</span>
              </div>
              <div className={styles.clinicRail}>
                <p className={styles.clinicRailTitle}>Hoy</p>
                <ul>
                  <li>
                    <span className={styles.clinicTime}>09:00</span>
                    <span className={styles.clinicDoc}>Dra. Ríos</span>
                    <span className={styles.clinicService}>Primera visita</span>
                  </li>
                  <li>
                    <span className={styles.clinicTime}>10:30</span>
                    <span className={styles.clinicDoc}>Dr. Mena</span>
                    <span className={styles.clinicService}>Ortodoncia</span>
                  </li>
                  <li>
                    <span className={styles.clinicTime}>12:00</span>
                    <span className={styles.clinicDoc}>Dra. Lozano</span>
                    <span className={styles.clinicService}>Blanqueamiento</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className={styles.clinicFoot}>
              <span>Primera visita $500</span>
              <span>Limpieza $850</span>
              <span>Ortodoncia $700</span>
            </div>
          </div>
        </div>
        <figcaption className={styles.caption}>
          <span className={styles.captionName}>Clínica</span>
          <span className={styles.captionDesc}>Riel de horarios, confianza y primera visita</span>
        </figcaption>
      </figure>

      <figure className={`${styles.fig} ${styles.figRitual}`}>
        <div className={styles.frame}>
          <div
            className={styles.ritual}
            role="img"
            aria-label="Plantilla Ritual: página editorial del Spa Akasha con tipografía serif, lista de rituales con precios y botón para reservar un ritual."
          >
            <div className={styles.ritualNav}>
              <span className={styles.ritualBrand}>Spa Akasha</span>
              <span className={styles.ritualNavLink}>Reservar</span>
            </div>
            <div className={styles.ritualMain}>
              <div className={styles.ritualHeadline}>
                <p className={styles.ritualTag}>Masajes, faciales y rituales</p>
                <p className={styles.ritualTitle}>Una tarde para bajar el ritmo.</p>
              </div>
              <div className={styles.ritualList}>
                <div className={styles.ritualItem}>
                  <span>Masaje relajante</span>
                  <span className={styles.ritualDots} aria-hidden="true" />
                  <span>60 min, $900</span>
                </div>
                <div className={styles.ritualItem}>
                  <span>Facial hidratante</span>
                  <span className={styles.ritualDots} aria-hidden="true" />
                  <span>60 min, $850</span>
                </div>
                <div className={styles.ritualItem}>
                  <span>Ritual de spa</span>
                  <span className={styles.ritualDots} aria-hidden="true" />
                  <span>90 min, $1,400</span>
                </div>
                <span className={styles.ritualCta}>Reservar ritual</span>
              </div>
            </div>
          </div>
        </div>
        <figcaption className={styles.caption}>
          <span className={styles.captionName}>Ritual</span>
          <span className={styles.captionDesc}>Editorial serif, paleta calma y rituales</span>
        </figcaption>
      </figure>
    </div>
  );
}
