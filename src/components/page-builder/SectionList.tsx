"use client";

import { useMemo, useState, type DragEvent } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  GripVertical,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import styles from "./wizard.module.css";
import type { ComponentDefinition, SectionConfig } from "./types";

interface SectionListProps {
  sections: SectionConfig[];
  components: ComponentDefinition[];
  allowedComponents: ComponentDefinition[];
  missingRequired: ComponentDefinition[];
  busy: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onVariantChange: (sectionId: string, variant: string) => void;
  onRemove: (sectionId: string) => void;
  onAdd: (component: ComponentDefinition) => void;
  onRestore: () => void;
  onReorder: (from: number, to: number) => void;
}

export function SectionList({
  sections,
  components,
  allowedComponents,
  missingRequired,
  busy,
  onMove,
  onVariantChange,
  onRemove,
  onAdd,
  onRestore,
  onReorder,
}: SectionListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const componentMap = useMemo(
    () => new Map(components.map((component) => [component.id, component])),
    [components]
  );

  const availableComponents = useMemo(
    () =>
      allowedComponents.filter(
        (component) => !sections.some((section) => section.id === component.id)
      ),
    [allowedComponents, sections]
  );

  function handleDragStart(event: DragEvent<HTMLSpanElement>, index: number) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
    setDragIndex(index);
  }

  function handleDragOver(event: DragEvent<HTMLLIElement>, index: number) {
    if (dragIndex === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) setDragOverIndex(index);
  }

  function handleDrop(event: DragEvent<HTMLLIElement>, index: number) {
    if (dragIndex === null) return;
    event.preventDefault();
    const from = dragIndex;
    setDragIndex(null);
    setDragOverIndex(null);
    if (from !== index) onReorder(from, index);
  }

  function resetDrag() {
    setDragIndex(null);
    setDragOverIndex(null);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-[19px] leading-tight text-foreground">
            Secciones
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Ordena los bloques, elige su variante y quita los que no necesites.
          </p>
        </div>
        <button
          type="button"
          onClick={onRestore}
          disabled={busy}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[3px] border border-border bg-base px-2.5 text-[11px] font-medium text-muted transition hover:border-border-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restaurar orden sugerido
        </button>
      </div>

      {missingRequired.length > 0 && (
        <div className="mb-3 flex items-start gap-2 rounded-[3px] border border-warning/30 bg-warning/5 px-3 py-2 text-[11.5px] leading-relaxed text-warning-text">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          <span>
            Falta una sección obligatoria:{" "}
            {missingRequired.map((component) => component.name).join(", ")}.
            Puedes recuperarla con «Restaurar orden sugerido».
          </span>
        </div>
      )}

      {sections.length === 0 ? (
        <div className="rounded-[3px] border border-dashed border-border px-4 py-6 text-center text-xs leading-relaxed text-muted">
          Sin secciones por ahora. Agrega componentes abajo o restaura el orden
          sugerido.
        </div>
      ) : (
        <ol className="border-y border-border">
          {sections.map((section, index) => {
            const component = componentMap.get(section.id);
            if (!component) return null;

            const selectedVariant =
              component.variants.find((variant) => variant.id === section.variant) ??
              component.variants.find((variant) => variant.id === component.defaultVariant);
            const lockedRequired =
              Boolean(component.required) || component.id === "hero";
            const isDragging = dragIndex === index;
            const isDragOver =
              dragOverIndex === index && dragIndex !== null && dragIndex !== index;

            return (
              <li
                key={section.id}
                onDragOver={(event) => handleDragOver(event, index)}
                onDrop={(event) => handleDrop(event, index)}
                onDragEnd={resetDrag}
                className={`border-b border-border-subtle px-1 py-3 transition-colors last:border-b-0 ${
                  isDragging ? "opacity-45" : ""
                } ${isDragOver ? "bg-accent-soft/30" : ""}`}
              >
                <div className="flex items-start gap-2">
                  <span
                    draggable={!busy}
                    onDragStart={(event) => handleDragStart(event, index)}
                    className={`${styles.dragHandle} mt-1 inline-flex h-6 w-4 flex-shrink-0 items-center justify-center text-dim transition hover:text-muted ${
                      busy ? "pointer-events-none opacity-40" : ""
                    }`}
                    aria-hidden="true"
                    title="Arrastrar para reordenar"
                  >
                    <GripVertical className="h-3.5 w-3.5" />
                  </span>

                  <span className="mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-[2px] border border-border-subtle bg-base font-mono text-[10px] leading-none text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[13px] font-medium leading-tight text-foreground">
                        {component.name}
                      </p>
                      {component.required && (
                        <span className="inline-flex items-center rounded-[2px] border border-accent/35 bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium leading-none text-accent">
                          Obligatoria
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] leading-snug text-muted">
                      {component.description}
                    </p>

                    {component.variants.length > 1 ? (
                      <div className="mt-2">
                        <div
                          role="group"
                          aria-label={`Variante de ${component.name}`}
                          className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-[3px] border border-border bg-base p-0.5"
                        >
                          {component.variants.map((variant) => {
                            const active = variant.id === section.variant;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() =>
                                  onVariantChange(section.id, variant.id)
                                }
                                disabled={busy}
                                aria-pressed={active}
                                className={`rounded-[2px] px-2 py-1 text-[11px] font-medium leading-none transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                  active
                                    ? "bg-accent text-accent-fg"
                                    : "text-muted hover:bg-surface-raised hover:text-foreground"
                                }`}
                              >
                                {variant.label}
                              </button>
                            );
                          })}
                        </div>
                        {selectedVariant?.description && (
                          <p className="mt-1.5 text-[11px] leading-snug text-muted">
                            {selectedVariant.description}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-2 text-[11px] leading-snug text-muted">
                        Variante:{" "}
                        <span className="text-foreground">
                          {selectedVariant?.label ?? section.variant}
                        </span>
                        {selectedVariant?.description ? (
                          <span>: {selectedVariant.description}</span>
                        ) : null}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onMove(index, -1)}
                      disabled={index === 0 || busy}
                      aria-label={`Subir ${component.name}`}
                      title="Subir sección"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-border bg-base text-muted transition hover:border-border-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(index, 1)}
                      disabled={index === sections.length - 1 || busy}
                      aria-label={`Bajar ${component.name}`}
                      title="Bajar sección"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-border bg-base text-muted transition hover:border-border-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(section.id)}
                      disabled={lockedRequired || busy}
                      aria-label={`Quitar ${component.name}`}
                      title={
                        lockedRequired
                          ? component.id === "hero"
                            ? "La portada es obligatoria"
                            : "Esta sección es obligatoria"
                          : "Quitar sección"
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-border bg-base text-muted transition hover:border-error/40 hover:text-error-text disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="font-display text-[15px] leading-tight text-foreground">
          Agregar sección
        </h3>
        <p className="mt-0.5 text-[11px] leading-snug text-muted">
          Se colocará en el orden sugerido por la plantilla sin cambiar tus
          variantes.
        </p>

        {availableComponents.length === 0 ? (
          <p className="mt-3 rounded-[3px] border border-border-subtle bg-base px-3 py-3 text-[11px] leading-relaxed text-muted">
            Todas las secciones disponibles para esta plantilla ya están
            agregadas.
          </p>
        ) : (
          <div className="mt-3 grid gap-2">
            {availableComponents.map((component) => (
              <div
                key={component.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-[3px] border border-border-subtle bg-base px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">
                    {component.name}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {component.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(component)}
                  disabled={busy}
                  aria-label={`Agregar ${component.name}`}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[2px] border border-border bg-surface px-2 text-[11px] font-medium text-foreground transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Agregar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
