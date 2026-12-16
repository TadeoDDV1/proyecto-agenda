import type { PageRenderContext } from "../types";
import styles from "../vitrina.module.css";
import { initialsOf } from "./constants";
import { hasReviewsContent } from "./visibility";

const REVIEW_VARIANTS = new Set(["quote", "cita", "muro", "sello"]);

export function ReviewsSection({
  context,
  variant = "cita",
}: {
  context: PageRenderContext;
  variant?: string;
}) {
  const { featured, averageRating, testimonials, copy } = context;
  if (!hasReviewsContent(context) || !featured || averageRating === null) {
    return null;
  }
  const active = REVIEW_VARIANTS.has(variant) ? variant : "cita";
  const countLabel =
    testimonials.length === 1
      ? copy.hero.reviewsSingular
      : copy.hero.reviewsPlural;
  const score = averageRating.toFixed(1);

  if (active === "muro") {
    return (
      <section
        className={`${styles.section} ${styles.reviews} ${styles.reviewsMuro}`}
        id="resenas"
      >
        <div className={styles.shell}>
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>{copy.reviews.kicker}</p>
              <h2 className={styles.sectionTitle}>{copy.reviews.title}</h2>
              <p className={styles.sectionNote}>{copy.reviews.note}</p>
            </div>
            <div className={styles.muroAverage}>
              <b>{score}</b>
              <span>
                {copy.reviews.averageLabel} · {testimonials.length} {countLabel}
              </span>
            </div>
          </div>
          <div className={styles.muroGrid}>
            {testimonials.slice(0, 6).map((testimonial, index) => (
              <figure
                key={testimonial.id}
                className={`${styles.muroCard} ${
                  index === 0 ? styles.muroFeature : ""
                }`}
              >
                <blockquote className={styles.muroQuote}>
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className={styles.muroBy}>
                  <span className={styles.muroInitial} aria-hidden="true">
                    {initialsOf(testimonial.authorName)}
                  </span>
                  <span className={styles.muroAuthor}>
                    <b>{testimonial.authorName}</b>
                    <small>
                      {copy.reviews.authorRole} ·{" "}
                      {testimonial.rating.toFixed(1)} {copy.reviews.ratingUnit}
                    </small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (active === "sello") {
    return (
      <section
        className={`${styles.section} ${styles.reviews} ${styles.reviewsSello}`}
        id="resenas"
      >
        <div className={`${styles.shell} ${styles.selloInner}`}>
          <div className={styles.selloScore}>
            <span className={styles.selloKicker}>{copy.reviews.kicker}</span>
            <span className={styles.selloNum}>{score}</span>
            <span className={styles.selloUnit}>{copy.reviews.ratingUnit}</span>
            <span className={styles.selloCount}>
              {copy.reviews.averageLabel} · {testimonials.length} {countLabel}
            </span>
          </div>
          <div className={styles.selloQuoteWrap}>
            <p className={styles.kicker}>{copy.reviews.title}</p>
            <blockquote className={styles.selloQuote}>
              “{featured.quote}”
            </blockquote>
            <p className={styles.selloBy}>
              — {featured.authorName}, {copy.reviews.authorRole}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (active === "quote") {
    return (
      <section
        className={`${styles.reviews} ${styles.reviewsQuote} ${styles.quote}`}
        id="resenas"
      >
        <div className={`${styles.shell} ${styles.quoteInner}`}>
          <div>
            <p className={styles.quoteKicker}>
              {copy.reviews.kicker} · {copy.reviews.title}
            </p>
            <blockquote className={styles.blockquote}>
              “{featured.quote}”
            </blockquote>
            <div className={styles.byline}>
              <i aria-hidden="true">{initialsOf(featured.authorName)}</i>
              <span>
                {featured.authorName} · {copy.reviews.authorRole}
              </span>
            </div>
          </div>
          <div className={styles.quoteMeta}>
            <b>{score}</b>
            <span>
              {copy.reviews.averageLabel} · {testimonials.length} {countLabel}
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`${styles.reviews} ${styles.reviewsCita}`}
      id="resenas"
    >
      <div className={`${styles.shell} ${styles.citaInner}`}>
        <div className={styles.citaMain}>
          <p className={styles.kicker}>{copy.reviews.kicker}</p>
          <h2 className={styles.sectionTitle}>{copy.reviews.title}</h2>
          <blockquote className={styles.citaQuote}>
            “{featured.quote}”
          </blockquote>
          <footer className={styles.citaBy}>
            <span className={styles.citaAvatar} aria-hidden="true">
              {initialsOf(featured.authorName)}
            </span>
            <span className={styles.citaAuthor}>
              <b>{featured.authorName}</b>
              <small>{copy.reviews.authorRole}</small>
            </span>
          </footer>
        </div>
        <aside
          className={styles.citaScore}
          aria-label={copy.reviews.averageLabel}
        >
          <span className={styles.citaScoreValue}>{score}</span>
          <span className={styles.citaScoreUnit}>{copy.reviews.ratingUnit}</span>
          <span className={styles.citaScoreLabel}>
            {copy.reviews.averageLabel}
          </span>
          <span className={styles.citaScoreCount}>
            {copy.reviews.basedOn} {testimonials.length} {countLabel}
          </span>
        </aside>
      </div>
    </section>
  );
}
