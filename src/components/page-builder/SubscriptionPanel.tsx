"use client";

import Link from "next/link";
import { CheckCircle2, Info, Loader2, MessageCircle } from "lucide-react";
import type { PagePlan, SubscriptionInfo, Tone } from "./types";

interface SubscriptionPanelProps {
  access: {
    canPublish: boolean;
    reason: string;
    message: string;
    subscription: SubscriptionInfo | null;
  };
  plan: PagePlan;
  subscriptionLabel: string;
  subscriptionTone: Tone;
  providerLabel: string | null;
  periodEndLabel: string | null;
  busy: boolean;
  loadingRequest: boolean;
  onRequestActivation: () => void;
}

const TONE_CHIP: Record<Tone, string> = {
  default: "border-border bg-surface text-muted",
  accent: "border-accent/35 bg-accent-soft text-accent",
  success: "border-success/30 bg-success/10 text-success-text",
  warning: "border-warning/30 bg-warning/10 text-warning-text",
  error: "border-error/30 bg-error/10 text-error-text",
  info: "border-info/30 bg-info/10 text-info-text",
};

const TONE_DOT: Record<Tone, string> = {
  default: "bg-dim",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
};

export function SubscriptionPanel({
  access,
  plan,
  subscriptionLabel,
  subscriptionTone,
  providerLabel,
  periodEndLabel,
  busy,
  loadingRequest,
  onRequestActivation,
}: SubscriptionPanelProps) {
  const subscription = access.subscription;

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-[19px] leading-tight text-foreground">
          Suscripción
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Plan de tu página pública y estado de activación.
        </p>
      </div>

      <div className="rounded-[3px] border border-border bg-base p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-display text-[17px] leading-tight text-foreground">
              {plan.name}
            </span>
            <span className="text-xs font-medium text-accent">
              {plan.priceLabel}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-medium leading-none ${TONE_CHIP[subscriptionTone]}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${TONE_DOT[subscriptionTone]}`}
            />
            {subscriptionLabel}
          </span>
        </div>

        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
          {plan.description}
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border-subtle pt-3 text-[11px]">
          <div>
            <dt className="text-muted">Plan contratado</dt>
            <dd className="mt-0.5 font-mono text-[11px] text-foreground">
              {subscription?.plan ?? "—"}
            </dd>
          </div>
          {providerLabel && (
            <div>
              <dt className="text-muted">Proveedor</dt>
              <dd className="mt-0.5 text-foreground">{providerLabel}</dd>
            </div>
          )}
          {periodEndLabel && (
            <div>
              <dt className="text-muted">Fin del periodo</dt>
              <dd className="mt-0.5 font-mono text-[11px] text-foreground">
                {periodEndLabel}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-muted">Prueba</dt>
            <dd className="mt-0.5 text-foreground">{plan.trialDays} días</dd>
          </div>
        </dl>

        {subscription?.cancelAtPeriodEnd && (
          <p className="mt-2 text-[11px] leading-snug text-warning-text">
            Se cancelará al final del periodo.
          </p>
        )}

        {!subscription && (
          <p className="mt-2 text-[11px] leading-snug text-muted">
            Este negocio aún no tiene una suscripción registrada.
          </p>
        )}
      </div>

      <p
        className={`mt-3 flex items-start gap-2 rounded-[3px] border px-3 py-2.5 text-[11.5px] leading-relaxed ${
          access.canPublish
            ? "border-success/25 bg-success/5 text-success-text"
            : "border-warning/30 bg-warning/5 text-warning-text"
        }`}
      >
        {access.canPublish ? (
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
        ) : (
          <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
        )}
        <span>{access.message}</span>
      </p>

      {!access.canPublish ? (
        <div className="mt-3 rounded-[3px] border border-border bg-base p-3.5">
          <p className="text-xs font-medium text-foreground">
            Activa tu página para publicarla
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
            Al solicitar la activación, un administrador de la plataforma
            revisará tu suscripción y la activará. Mientras tanto puedes armar
            tu página, guardar el borrador y probar el diseño.
          </p>
          <button
            type="button"
            onClick={onRequestActivation}
            disabled={busy}
            className="mt-3 inline-flex h-8 items-center justify-center gap-1.5 rounded-[3px] border border-accent bg-accent px-3 text-xs font-semibold text-accent-fg transition hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loadingRequest ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Solicitar activación
          </button>
        </div>
      ) : (
        <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
          Tu suscripción está activa: puedes publicar y actualizar tu página
          cuando quieras.
        </p>
      )}

      <p className="mt-4 flex items-start gap-1.5 border-t border-border-subtle pt-3 text-[11px] leading-relaxed text-muted">
        <MessageCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-accent" aria-hidden="true" />
        <span>
          También puedes armar tu página desde WhatsApp vinculando tu número en{" "}
          <Link
            href="/admin/whatsapp"
            className="font-medium text-accent underline-offset-2 hover:underline"
          >
            /admin/whatsapp
          </Link>
          .
        </span>
      </p>
    </div>
  );
}
