"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
} from "lucide-react";
import styles from "./wizard.module.css";
import type { DeviceMode } from "./types";

/** Anchos virtuales de la página dentro del iframe. */
const DESKTOP_VIEWPORT_WIDTH = 1280;
const MOBILE_VIEWPORT_WIDTH = 390;
const SCALE_EPSILON = 0.5;

interface PreviewPaneProps {
  slug: string;
  previewToken: string | null;
  previewNonce: number;
  device: DeviceMode;
  isPublished: boolean;
  copied: boolean;
  onCopyLink: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

export function PreviewPane({
  slug,
  previewToken,
  previewNonce,
  device,
  isPublished,
  copied,
  onCopyLink,
  mobileOpen,
  onToggleMobile,
}: PreviewPaneProps) {
  const previewPath = previewToken
    ? `/b/${slug}?preview=${encodeURIComponent(previewToken)}`
    : null;
  const iframeSrc = previewPath ? `${previewPath}&_=${previewNonce}` : null;
  const openHref = isPublished ? `/b/${slug}` : previewPath ?? `/b/${slug}`;

  // El iframe se renderiza a ancho real de escritorio (1280px) o móvil (390px)
  // y se escala para caber en el panel: así la vista previa de escritorio usa
  // de verdad las media queries de escritorio dentro del iframe.
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      setBox((previous) =>
        Math.abs(previous.width - rect.width) < SCALE_EPSILON &&
        Math.abs(previous.height - rect.height) < SCALE_EPSILON
          ? previous
          : { width: rect.width, height: rect.height }
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const virtualWidth =
    device === "mobile" ? MOBILE_VIEWPORT_WIDTH : DESKTOP_VIEWPORT_WIDTH;
  const scale =
    box.width > 0 ? Math.min(1, box.width / virtualWidth) : 1;
  const virtualHeight =
    box.height > 0 ? Math.max(200, box.height / scale) : null;

  return (
    <section
      aria-label="Vista previa"
      className={`${styles.previewSticky} min-w-0 lg:flex lg:flex-col`}
    >
      <button
        type="button"
        onClick={onToggleMobile}
        aria-expanded={mobileOpen}
        aria-controls="preview-panel-body"
        className="mb-2 flex w-full items-center justify-between gap-2 rounded-[4px] border border-border bg-surface px-3 py-2.5 text-left transition hover:border-border-strong lg:hidden"
      >
        <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
          <Eye className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Vista previa
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
          {mobileOpen ? "Ocultar" : "Mostrar"}
          {mobileOpen ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
      </button>

      <div
        id="preview-panel-body"
        className={`${
          mobileOpen ? "flex" : "hidden"
        } min-h-0 flex-col lg:flex lg:flex-1`}
      >
        <div className="flex shrink-0 items-center gap-1.5 rounded-t-[5px] border border-border bg-surface px-2 py-1.5 sm:gap-2 sm:px-2.5 sm:py-2">
          <span
            className="hidden shrink-0 items-center gap-1 sm:flex"
            aria-hidden="true"
          >
            <span className="h-1.5 w-1.5 rounded-full border border-border-strong/70 bg-base" />
            <span className="h-1.5 w-1.5 rounded-full border border-border-strong/70 bg-base" />
            <span className="h-1.5 w-1.5 rounded-full border border-border-strong/70 bg-base" />
          </span>

          <span className="min-w-0 flex-1 truncate rounded-[2px] border border-border-subtle bg-base px-2 py-1 font-mono text-[11px] leading-none text-muted">
            /b/{slug}
          </span>

          <button
            type="button"
            onClick={onCopyLink}
            title="Copiar enlace público"
            className="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-border bg-base px-2 text-[11px] font-medium text-foreground transition hover:border-border-strong hover:bg-surface-raised"
          >
            {copied ? (
              <Check className="h-3 w-3 text-success-text" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            <span aria-live="polite">{copied ? "Copiado" : "Copiar"}</span>
          </button>

          <a
            href={openHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir vista previa en nueva pestaña"
            title="Abrir en nueva pestaña"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-border bg-base text-muted transition hover:border-border-strong hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="flex h-[68dvh] min-h-[440px] overflow-hidden rounded-b-[5px] border border-t-0 border-border bg-surface p-2 sm:p-3 lg:h-auto lg:min-h-0 lg:flex-1">
          <div
            ref={boxRef}
            className="relative flex h-full w-full justify-center overflow-hidden"
          >
            <div
              className={`${styles.deviceFrame} relative shrink-0 overflow-hidden border bg-base ${
                device === "mobile"
                  ? "rounded-[14px] border-2 border-border-strong/70"
                  : "rounded-[3px] border-border-strong/60"
              }`}
              style={{
                width: `${virtualWidth}px`,
                height: virtualHeight ? `${virtualHeight}px` : "100%",
                transform: `scale(${scale})`,
                transformOrigin: "top center",
              }}
            >
              {iframeSrc ? (
                <iframe
                  src={iframeSrc}
                  title="Vista previa de mi página"
                  className="h-full w-full border-0 bg-base"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-base px-6 text-center">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-border bg-surface text-muted">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-xs font-medium text-foreground">
                    Preparando la vista previa
                  </p>
                  <p className="max-w-xs text-[11px] leading-relaxed text-muted">
                    En cuanto se guarde tu borrador aparecerá aquí la página real
                    de tu negocio.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
