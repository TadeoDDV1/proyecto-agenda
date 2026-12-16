"use client";

import { Check } from "lucide-react";
import styles from "./wizard.module.css";
import type { PagePalette, TemplateDefinition } from "./types";

interface TemplatePickerProps {
  templates: TemplateDefinition[];
  templateId: string;
  palette: PagePalette;
  vertical: string;
  businessName: string;
  busy: boolean;
  onChange: (templateId: string) => void;
}

interface TemplateThumbnailProps {
  templateId: string;
  palette: PagePalette;
  businessName: string;
}

function TemplateThumbnail({
  templateId,
  palette,
  businessName,
}: TemplateThumbnailProps) {
  const sampleName = businessName.trim() || "Tu negocio";

  let content;

  if (templateId === "studio") {
    content = (
      <div className={styles.studio}>
        <div
          className={styles.studioBrandPanel}
          style={{ backgroundColor: palette.brand }}
        >
          <span
            className={styles.studioBrandLabel}
            style={{ color: palette.onBrand }}
          >
            Reserva
          </span>
        </div>
        <span
          className={styles.studioAccentDot}
          style={{ backgroundColor: palette.accent }}
        />
        <div className={styles.studioCopy}>
          <span className={styles.thumbKicker} style={{ color: palette.muted }}>
            Servicios
          </span>
          <span className={styles.thumbTitle} style={{ color: palette.ink }}>
            {sampleName}
          </span>
          <span
            className={styles.studioRule}
            style={{ backgroundColor: palette.accent }}
          />
        </div>
      </div>
    );
  } else if (templateId === "clinic") {
    const rows = [
      { width: "68%", color: palette.ink },
      { width: "52%", color: palette.muted },
      { width: "60%", color: palette.muted },
    ];
    content = (
      <div className={styles.clinic}>
        <div
          className={styles.clinicRail}
          style={{ backgroundColor: palette.brand }}
        >
          <span
            className={styles.clinicRailMark}
            style={{ backgroundColor: palette.accent }}
          />
          <span
            className={styles.clinicRailLine}
            style={{ backgroundColor: palette.onBrand }}
          />
          <span
            className={styles.clinicRailLineShort}
            style={{ backgroundColor: palette.onBrand }}
          />
        </div>
        <div className={styles.clinicMain}>
          <div className={styles.clinicHead}>
            <span
              className={styles.thumbTitleSm}
              style={{ color: palette.ink }}
            >
              {sampleName}
            </span>
            <span
              className={styles.clinicPill}
              style={{ backgroundColor: palette.accent }}
            />
          </div>
          <div className={styles.clinicTable}>
            {rows.map((row, index) => (
              <span
                key={index}
                className={styles.clinicRow}
                style={{ borderTopColor: palette.line }}
              >
                <span
                  className={styles.clinicBar}
                  style={{ backgroundColor: row.color, width: row.width }}
                />
                <span
                  className={styles.clinicValue}
                  style={{ backgroundColor: palette.accent }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (templateId === "compact") {
    const rows = [
      { labelWidth: "58%", labelColor: palette.ink, valueColor: palette.accent },
      { labelWidth: "46%", labelColor: palette.muted, valueColor: palette.muted },
      { labelWidth: "62%", labelColor: palette.muted, valueColor: palette.muted },
      { labelWidth: "40%", labelColor: palette.muted, valueColor: palette.muted },
    ];
    content = (
      <div className={styles.compact}>
        <div
          className={styles.compactSheet}
          style={{ backgroundColor: palette.surface, borderColor: palette.line }}
        >
          <span className={styles.compactName} style={{ color: palette.ink }}>
            {sampleName}
          </span>
          <span
            className={styles.compactRule}
            style={{ backgroundColor: palette.accent }}
          />
          <div className={styles.compactLedger}>
            {rows.map((row, index) => (
              <span
                key={index}
                className={styles.compactLedgerRow}
                style={{ borderTopColor: palette.line }}
              >
                <span
                  className={styles.compactLedgerLabel}
                  style={{
                    backgroundColor: row.labelColor,
                    width: row.labelWidth,
                  }}
                />
                <span
                  className={styles.compactLedgerValue}
                  style={{ backgroundColor: row.valueColor }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (templateId === "ritual") {
    const chapters = [
      { numeral: "I", width: "70%", color: palette.ink },
      { numeral: "II", width: "58%", color: palette.muted },
      { numeral: "III", width: "64%", color: palette.muted },
    ];
    content = (
      <div className={styles.ritual}>
        <div
          className={styles.ritualMedia}
          style={{
            background: `linear-gradient(150deg, ${palette.brandDeep}, ${palette.brand})`,
          }}
        >
          <span
            className={styles.ritualAccent}
            style={{ backgroundColor: palette.accent }}
          />
          <span
            className={styles.ritualMediaLine}
            style={{ backgroundColor: palette.onBrand }}
          />
        </div>
        <div className={styles.ritualBody}>
          <span className={styles.ritualName} style={{ color: palette.ink }}>
            {sampleName}
          </span>
          <div className={styles.ritualChapters}>
            {chapters.map((chapter) => (
              <span
                key={chapter.numeral}
                className={styles.ritualChapter}
                style={{ borderTopColor: palette.line }}
              >
                <span
                  className={styles.ritualNum}
                  style={{ color: palette.accent }}
                >
                  {chapter.numeral}
                </span>
                <span
                  className={styles.ritualBar}
                  style={{
                    backgroundColor: chapter.color,
                    width: chapter.width,
                  }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  } else {
    content = (
      <div className={styles.thumbFallback}>
        <span
          className={styles.fallbackTop}
          style={{ backgroundColor: palette.brand }}
        />
        <div className={styles.fallbackBody}>
          <span
            className={styles.fallbackId}
            style={{ color: palette.muted }}
          >
            {templateId}
          </span>
          <span
            className={styles.thumbTitleSm}
            style={{ color: palette.ink }}
          >
            {sampleName}
          </span>
          <div className={styles.fallbackGrid}>
            <span
              className={styles.fallbackBlock}
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.line,
              }}
            />
            <span
              className={styles.fallbackBlock}
              style={{
                backgroundColor: palette.accent,
                borderColor: palette.line,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={styles.templateThumb}
      style={{ backgroundColor: palette.paper, borderColor: palette.line }}
      aria-hidden="true"
    >
      {content}
    </div>
  );
}

export function TemplatePicker({
  templates,
  templateId,
  palette,
  vertical,
  businessName,
  busy,
  onChange,
}: TemplatePickerProps) {
  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-[19px] leading-tight text-foreground">
          Plantilla
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Elige el punto de partida. Al cambiarla se reinician las secciones
          sugeridas.
        </p>
      </div>

      {templates.length === 0 ? (
        <p className="rounded-[3px] border border-dashed border-border px-4 py-6 text-center text-xs text-muted">
          No hay plantillas disponibles para tu negocio.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {templates.map((template) => {
            const selected = template.id === templateId;
            const recommended =
              template.recommendedFor.includes(vertical);
            return (
              <label
                key={template.id}
                className={`relative flex flex-col rounded-[4px] border p-2 transition ${
                  selected
                    ? "border-accent bg-accent-soft/30"
                    : "border-border bg-base hover:border-border-strong hover:bg-surface-raised/50"
                } ${
                  busy ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                } ${styles.templateCard}`}
              >
                <input
                  type="radio"
                  name="page-template"
                  value={template.id}
                  checked={selected}
                  onChange={() => onChange(template.id)}
                  disabled={busy}
                  className="sr-only"
                />

                <TemplateThumbnail
                  templateId={template.id}
                  palette={palette}
                  businessName={businessName}
                />

                <span className="mt-2 flex items-start justify-between gap-2 px-0.5">
                  <span className="min-w-0">
                    <span className="block font-display text-[15px] leading-tight text-foreground">
                      {template.name}
                    </span>
                    {recommended && (
                      <span className="mt-1 inline-block text-[10.5px] font-medium leading-none text-accent">
                        Para tu giro
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? "border-accent bg-accent text-accent-fg"
                        : "border-border-strong bg-surface"
                    }`}
                  >
                    {selected && (
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    )}
                  </span>
                </span>

                <span className="mt-1 block px-0.5 text-[11px] leading-snug text-muted">
                  {template.description}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
