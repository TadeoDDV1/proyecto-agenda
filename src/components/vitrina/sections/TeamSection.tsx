import { BookingTrigger } from "../BookingTrigger";
import type { PageRenderContext, PublicStaff } from "../types";
import styles from "../vitrina.module.css";
import { firstNameOf, initialsOf } from "./constants";

const TEAM_VARIANTS = new Set(["retratos", "fichas", "grid"]);

function preferredServiceFor(
  member: PublicStaff,
  context: PageRenderContext
): string | undefined {
  return member.serviceIds.find((id) =>
    context.services.some((service) => service.id === id)
  );
}

export function TeamSection({
  context,
  variant = "retratos",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const { staff, copy } = context;
  if (staff.length === 0) return null;
  const active = TEAM_VARIANTS.has(variant) ? variant : "retratos";

  const head = (
    <div className={styles.sectionHead}>
      <div>
        <p className={styles.kicker}>{copy.team.kicker}</p>
        <h2 className={styles.sectionTitle}>{copy.team.title}</h2>
        <p className={styles.sectionNote}>{copy.team.note}</p>
      </div>
    </div>
  );

  if (active === "fichas") {
    return (
      <section
        className={`${styles.section} ${styles.teamSection} ${styles.teamFichas}`}
        id="equipo"
      >
        <div className={styles.shell}>
          {head}
          <div className={styles.fichas}>
            {staff.map((member) => (
              <article key={member.id} className={styles.ficha}>
                <span className={styles.fichaAvatar} aria-hidden="true">
                  {member.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.avatarUrl} alt="" loading="lazy" />
                  ) : (
                    initialsOf(member.displayName)
                  )}
                </span>
                <div className={styles.fichaMain}>
                  <div className={styles.fichaHead}>
                    <h3 className={styles.fichaName}>{member.displayName}</h3>
                    <span className={styles.fichaRole}>
                      {member.specialties ?? copy.team.roleFallback}
                    </span>
                  </div>
                  <p className={styles.fichaBio}>
                    {member.bio ?? copy.team.bioFallback}
                  </p>
                </div>
                <BookingTrigger
                  className={styles.fichaBook}
                  staffId={member.id}
                  serviceId={preferredServiceFor(member, context)}
                  ariaLabel={`${copy.team.bookWith} ${member.displayName}`}
                >
                  {copy.services.book}
                </BookingTrigger>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (active === "grid") {
    return (
      <section
        className={`${styles.section} ${styles.teamSection} ${styles.teamGrid}`}
        id="equipo"
      >
        <div className={styles.shell}>
          {head}
          <div className={styles.team}>
            {staff.map((member) => (
              <article key={member.id} className={styles.person}>
                <div className={styles.personTop}>
                  <span className={styles.face} aria-hidden="true">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={member.avatarUrl} alt="" loading="lazy" />
                    ) : (
                      initialsOf(member.displayName)
                    )}
                  </span>
                  <span>
                    <span className={styles.personName}>
                      {member.displayName}
                    </span>
                    <span className={styles.personRole}>
                      {member.specialties ?? copy.team.roleFallback}
                    </span>
                  </span>
                </div>
                <p className={styles.personBio}>
                  {member.bio ?? copy.team.bioFallback}
                </p>
                <BookingTrigger
                  className={styles.personLink}
                  staffId={member.id}
                  serviceId={preferredServiceFor(member, context)}
                  ariaLabel={`${copy.team.bookWith} ${member.displayName}`}
                >
                  {copy.team.bookWith} {firstNameOf(member.displayName)}{" "}
                  <span aria-hidden="true">→</span>
                </BookingTrigger>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`${styles.section} ${styles.teamSection} ${styles.teamRetratos}`}
      id="equipo"
    >
      <div className={styles.shell}>
        {head}
        <div className={styles.portraits}>
          {staff.map((member) => (
            <article key={member.id} className={styles.portrait}>
              <div className={styles.portraitFrame}>
                {member.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.avatarUrl}
                    alt={`Retrato de ${member.displayName}`}
                    loading="lazy"
                  />
                ) : (
                  <span className={styles.portraitInitial} aria-hidden="true">
                    {initialsOf(member.displayName)}
                  </span>
                )}
              </div>
              <div className={styles.portraitBody}>
                <h3 className={styles.portraitName}>{member.displayName}</h3>
                <p className={styles.portraitSpecialty}>
                  {member.specialties ?? copy.team.roleFallback}
                </p>
                {member.bio && (
                  <p className={styles.portraitBio}>{member.bio}</p>
                )}
                <BookingTrigger
                  className={styles.portraitBook}
                  staffId={member.id}
                  serviceId={preferredServiceFor(member, context)}
                  ariaLabel={`${copy.team.bookWith} ${member.displayName}`}
                >
                  {copy.team.bookWith} {firstNameOf(member.displayName)}{" "}
                  <span aria-hidden="true">→</span>
                </BookingTrigger>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
