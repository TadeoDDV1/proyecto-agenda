"use client";

import { useEffect, useRef } from "react";
import {
  AlertCircle,
  ExternalLink,
  EyeOff,
  Globe,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import type { DeviceMode, Tone } from "./types";

export interface PrimaryPublishAction {
  label: string;
  onClick: () => void;
  loading: boolean;
  disabled: boolean;
  kind: "publish" | "unpublish";
  title?: string;
}

interface PublishBarProps {
  isPublished: boolean;
  dirty: boolean;
  autosaving: boolean;
  saveFailed: boolean;
  invalid: boolean;
  subscriptionLabel: string;
  subscriptionTone: Tone;
  device: DeviceMode;
  onDeviceChange: (device: DeviceMode) => void;
  openUrl: string | null;
  onOpenSubscription: () => void;
  onRetrySave: () => void;
  primaryAction: PrimaryPublishAction;
  onBarHeightChange: (height: number) => void;
}

const CHIP_TONE: Record<Tone, string> = {
  default: "border-border bg-surface text-muted",
  accent: "border-accent/35 bg-accent-soft text-accent",
  success: "border-success/30 bg-success/10 text-success-text",
  warning: "border-warning/30 bg-warning/10 text-warning-text",
  error: "border-error/30 bg-error/10 text-error-text",
  info: "border-info/30 bg-info/10 text-info-text",
};

const DOT_TONE: Record<Tone, string> = {
  default: "bg-dim",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
};

export function PublishBar({
  isPublished,
  dirty,
  autosaving,
  saveFailed,
  invalid,
  subscriptionLabel,
  subscriptionTone,
  device,
  onDeviceChange,
  openUrl,
  onOpenSubscription,
  onRetrySave,
  primaryAction,
  onBarHeightChange,
}: PublishBarProps) {
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;

    const measure = () => {
      onBarHeightChange(Math.ceil(element.getBoundingClientRect().height));
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      window.addEventListener("resize", measure);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", measure);
      };
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [onBarHeightChange]);

  let saveLabel: string;
  let saveToneClass = "text-muted";
  let showSpinner = false;
  let showError = false;

  if (isPublished) {
    if (dirty) {
      saveLabel = "Cambios sin guardar";
      saveToneClass = "text-warning-text";
    } else {
      saveLabel = "Sin cambios";
    }
  } else if (saveFailed) {
    saveLabel = "No se guardó";
    saveToneClass = "text-error-text";
    showError = true;
  } else if (invalid) {
    saveLabel = "Cambios sin guardar";
    saveToneClass = "text-warning-text";
  } else if (dirty || autosaving) {
    saveLabel = "Guardando…";
    showSpinner = true;
  } else {
    saveLabel = "Borrador guardado";
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-14 z-40 border-b border-border bg-base/95 backdrop-blur lg:top-0"
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-[1_1_260px] flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <h1 className="font-display text-[21px] leading-none text-foreground">
            Mi página
          </h1>

          <span
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium leading-none ${
              isPublished
                ? "border-success/30 bg-success/10 text-success-text"
                : "border-border bg-surface text-muted"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isPublished ? "bg-success" : "bg-dim"
              }`}
            />
            {isPublished ? "Publicada" : "Borrador"}
          </span>

          <span
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] leading-none ${saveToneClass}`}
          >
            {showSpinner ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : showError ? (
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-current opacity-70"
              />
            )}
            {saveLabel}
          </span>

          {!isPublished && saveFailed && (
            <button
              type="button"
              onClick={onRetrySave}
              disabled={autosaving}
              className="inline-flex items-center gap-1 rounded-[2px] font-sans text-[10.5px] font-medium text-error-text underline underline-offset-2 transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Reintentar
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSubscription}
            title="Ver detalles de la suscripción"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium leading-none transition hover:border-border-strong ${CHIP_TONE[subscriptionTone]}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${DOT_TONE[subscriptionTone]}`}
            />
            {subscriptionLabel}
          </button>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Tamaño de la vista previa"
            className="inline-flex items-center rounded-[3px] border border-border bg-surface p-0.5"
          >
            <button
              type="button"
              onClick={() => onDeviceChange("desktop")}
              aria-pressed={device === "desktop"}
              title="Vista previa de escritorio"
              className={`inline-flex h-7 items-center gap-1.5 rounded-[2px] px-2 text-[11px] font-medium transition ${
                device === "desktop"
                  ? "bg-accent text-accent-fg"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              Escritorio
            </button>
            <button
              type="button"
              onClick={() => onDeviceChange("mobile")}
              aria-pressed={device === "mobile"}
              title="Vista previa móvil"
              className={`inline-flex h-7 items-center gap-1.5 rounded-[2px] px-2 text-[11px] font-medium transition ${
                device === "mobile"
                  ? "bg-accent text-accent-fg"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Móvil
            </button>
          </div>

          {openUrl && (
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir en nueva pestaña"
              title="Abrir en nueva pestaña"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[3px] border border-border bg-surface px-2.5 text-xs font-medium text-muted transition hover:border-border-strong hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Abrir en nueva pestaña</span>
            </a>
          )}

          <button
            type="button"
            onClick={primaryAction.onClick}
            disabled={primaryAction.disabled || primaryAction.loading}
            title={primaryAction.title}
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-[3px] border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
              primaryAction.kind === "unpublish"
                ? "border-error/35 bg-error/10 text-error-text hover:bg-error/20"
                : "border-accent bg-accent text-accent-fg hover:border-accent-hover hover:bg-accent-hover"
            }`}
          >
            {primaryAction.loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : primaryAction.kind === "unpublish" ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {primaryAction.label}
          </button>
        </div>
      </div>
    </header>
  );
}
