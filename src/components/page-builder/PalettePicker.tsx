"use client";

import { useMemo } from "react";
import { Check, Eye, Info, Loader2, Sparkles } from "lucide-react";
import {
  PALETTE_FAMILY_OPTIONS,
  getFamilyLabel,
  paletteSignature,
} from "@/lib/page-builder/palette";
import type {
  ComponentDefinition,
  FreeDesign,
  PagePalette,
  PaletteFamily,
} from "./types";

interface PalettePickerProps {
  palette: PagePalette;
  options: PagePalette[];
  preferredFamily: PaletteFamily;
  suggestNotice: string | null;
  previewDesign: FreeDesign | null;
  components: ComponentDefinition[];
  businessName: string;
  busy: boolean;
  loadingSuggest: boolean;
  loadingPreview: boolean;
  onPreferredFamilyChange: (family: PaletteFamily) => void;
  onSuggest: () => void;
  onPreviewDesign: () => void;
  onSelectPalette: (palette: PagePalette) => void;
}

function PaletteThumbnail({
  palette,
  businessName,
}: {
  palette: PagePalette;
  businessName: string;
}) {
  const sampleName = businessName.trim() || "Tu negocio";

  return (
    <div
      className="relative h-[76px] w-full overflow-hidden rounded-[2px] border"
      style={{ backgroundColor: palette.paper, borderColor: palette.line }}
      aria-hidden="true"
    >
      <div
        className="flex h-[15px] items-center justify-between px-2"
        style={{ backgroundColor: palette.brand }}
      >
        <span
          className="block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: palette.accent }}
        />
        <span
          className="block h-[2px] w-6 rounded-full opacity-85"
          style={{ backgroundColor: palette.onBrand }}
        />
      </div>

      <div className="px-2 pt-1.5">
        <span
          className="block truncate font-display text-[10px] leading-tight"
          style={{ color: palette.ink }}
        >
          {sampleName}
        </span>
        <span
          className="mt-0.5 block truncate text-[7.5px] leading-none"
          style={{ color: palette.ink, opacity: 0.72 }}
        >
          Servicios y reservas
        </span>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span
            className="block h-[7px] w-9 rounded-[1px]"
            style={{ backgroundColor: palette.accent }}
          />
          <span
            className="block h-[7px] w-5 rounded-[1px] border"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.line,
            }}
          />
          <span
            className="block h-[2px] w-7 rounded-full"
            style={{ backgroundColor: palette.brand }}
          />
        </div>

        <div className="mt-1.5 space-y-1">
          <span
            className="block h-[2px] w-4/5 rounded-full"
            style={{ backgroundColor: palette.line }}
          />
          <span
            className="block h-[2px] w-3/5 rounded-full"
            style={{ backgroundColor: palette.line }}
          />
        </div>
      </div>
    </div>
  );
}

export function PalettePicker({
  palette,
  options,
  preferredFamily,
  suggestNotice,
  previewDesign,
  components,
  businessName,
  busy,
  loadingSuggest,
  loadingPreview,
  onPreferredFamilyChange,
  onSuggest,
  onPreviewDesign,
  onSelectPalette,
}: PalettePickerProps) {
  const currentSignature = paletteSignature(palette);

  const componentMap = useMemo(
    () => new Map(components.map((component) => [component.id, component])),
    [components]
  );

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-[19px] leading-tight text-foreground">
          Estilo
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Elige una familia y busca paletas libres para no repetir colores con
          otras páginas publicadas.
        </p>
      </div>

      <div>
        <label
          htmlFor="preferred-family"
          className="mb-1.5 block text-xs font-medium text-foreground"
        >
          Familia de color
        </label>
        <div className="flex flex-wrap gap-2">
          <select
            id="preferred-family"
            value={preferredFamily}
            onChange={(event) =>
              onPreferredFamilyChange(event.target.value as PaletteFamily)
            }
            disabled={busy}
            className="h-9 min-w-[140px] flex-1 rounded-[3px] border border-border bg-base px-2.5 text-sm text-foreground transition focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {PALETTE_FAMILY_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onSuggest}
            disabled={busy}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[3px] border border-border bg-base px-3 text-xs font-medium text-foreground transition hover:border-border-strong hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loadingSuggest ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            )}
            Buscar combinaciones libres
          </button>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-muted">
          La paleta visible ahora es{" "}
          <strong className="font-medium text-foreground">{palette.name}</strong>{" "}
          ({getFamilyLabel(palette.family)}).
        </p>
      </div>

      {suggestNotice && (
        <div className="mt-3 flex items-start gap-2 rounded-[3px] border border-warning/30 bg-warning/5 px-3 py-2 text-[11px] leading-relaxed text-warning-text">
          <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          <span>{suggestNotice}</span>
        </div>
      )}

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-[15px] leading-tight text-foreground">
            Paletas disponibles
          </h3>
          <button
            type="button"
            onClick={onPreviewDesign}
            disabled={busy}
            className="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-border bg-base px-2 text-[11px] font-medium text-muted transition hover:border-border-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loadingPreview ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Probar diseño actual
          </button>
        </div>

        {options.length === 0 ? (
          <p className="mt-3 rounded-[3px] border border-dashed border-border px-3 py-4 text-center text-[11px] leading-relaxed text-muted">
            No hay paletas sugeridas todavía. Usa «Buscar combinaciones libres».
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {options.map((option) => {
              const selected = paletteSignature(option) === currentSignature;
              return (
                <button
                  key={`${option.name}-${paletteSignature(option)}`}
                  type="button"
                  onClick={() => onSelectPalette(option)}
                  disabled={busy}
                  aria-pressed={selected}
                  className={`rounded-[4px] border p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    selected
                      ? "border-accent bg-accent-soft/35"
                      : "border-border bg-base hover:border-border-strong hover:bg-surface-raised/50"
                  }`}
                >
                  <PaletteThumbnail
                    palette={option}
                    businessName={businessName}
                  />
                  <span className="mt-2 flex items-start justify-between gap-1.5">
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-foreground">
                        {option.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-none text-muted">
                        {getFamilyLabel(option.family)}
                      </span>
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
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          La tira muestra papel, marca, acento y tinta. Al publicar se evitan
          paletas repetidas o muy parecidas a otras páginas publicadas.
        </p>
      </div>

      {previewDesign && (
        <div className="mt-4 rounded-[3px] border border-border bg-base px-3.5 py-3 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Resultado de «Probar diseño»
          </p>
          {previewDesign.notes.length > 0 ? (
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-snug text-muted">
              {previewDesign.notes.map((note, index) => (
                <li key={`${index}-${note}`}>{note}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-[11px] leading-snug text-muted">
              La combinación actual está libre: se publicará sin ajustes.
            </p>
          )}
          {(previewDesign.layoutAdjusted || previewDesign.paletteAdjusted) && (
            <div className="mt-2 space-y-1 border-t border-border-subtle pt-2 text-[11px] leading-snug text-muted">
              {previewDesign.layoutAdjusted && (
                <p>
                  Orden y variantes finales:{" "}
                  <span className="text-foreground">
                    {previewDesign.sections
                      .map(
                        (section) =>
                          `${componentMap.get(section.id)?.name ?? section.id} (${section.variant})`
                      )
                      .join(" → ")}
                  </span>
                </p>
              )}
              {previewDesign.paletteAdjusted && (
                <p>
                  Paleta final asignada:{" "}
                  <span className="text-foreground">
                    {previewDesign.palette.name}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
