"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateSubscriptionByAdminAction } from "@/app/actions/superadmin";
import {
  SUBSCRIPTION_PROVIDER_LABELS,
  SUBSCRIPTION_PROVIDERS,
  SUBSCRIPTION_STATUSES,
  SUBSCRIPTION_STATUS_LABELS,
  type SubscriptionProvider,
  type SubscriptionStatusValue,
} from "@/lib/billing/plans";

export interface SubscriptionFormValues {
  plan: string;
  status: string;
  provider: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

interface SubscriptionFormProps {
  tenantId: string;
  subscription: SubscriptionFormValues | null;
}

const PLAN_OPTIONS = ["PAGE", "BASIC", "PRO", "ENTERPRISE"];
const inputCls = "w-full rounded-lg border border-border bg-base px-3 py-2 text-sm";
const labelCls = "block text-[11px] uppercase tracking-wider text-dim mb-1";

/** Convierte un ISO a `YYYY-MM-DDTHH:mm` en hora local para datetime-local. */
function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function SubscriptionForm({ tenantId, subscription }: SubscriptionFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const planOptions = PLAN_OPTIONS.includes(subscription?.plan ?? "")
    ? PLAN_OPTIONS
    : subscription?.plan
      ? [subscription.plan, ...PLAN_OPTIONS]
      : PLAN_OPTIONS;

  const statusOptions: Array<{ value: string; label: string }> = SUBSCRIPTION_STATUSES.map(
    (status) => ({
      value: status,
      label: SUBSCRIPTION_STATUS_LABELS[status],
    })
  );
  if (
    subscription?.status &&
    !SUBSCRIPTION_STATUSES.includes(subscription.status as SubscriptionStatusValue)
  ) {
    statusOptions.unshift({ value: subscription.status, label: subscription.status });
  }

  const providerOptions: Array<{ value: string; label: string }> = SUBSCRIPTION_PROVIDERS.map(
    (provider) => ({
      value: provider,
      label: SUBSCRIPTION_PROVIDER_LABELS[provider],
    })
  );
  if (
    subscription?.provider &&
    !SUBSCRIPTION_PROVIDERS.includes(subscription.provider as SubscriptionProvider)
  ) {
    providerOptions.unshift({
      value: subscription.provider,
      label: subscription.provider,
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await updateSubscriptionByAdminAction(new FormData(e.currentTarget));
      if (res.success) {
        setMsg({ ok: true, text: "Suscripción guardada." });
        router.refresh();
      } else {
        setMsg({ ok: false, text: res.error ?? "Error" });
      }
    } catch (err) {
      console.error("Error al guardar suscripción:", err);
      setMsg({ ok: false, text: "No se pudo guardar la suscripción." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-border bg-base p-4 space-y-4"
    >
      <input type="hidden" name="tenantId" value={tenantId} />

      {msg && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            msg.ok
              ? "border-success/30 bg-success/10 text-success"
              : "border-error/30 bg-error/10 text-error"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls} htmlFor="subscription-plan">
            Plan
          </label>
          <select
            id="subscription-plan"
            name="plan"
            defaultValue={subscription?.plan ?? "PAGE"}
            className={inputCls}
          >
            {planOptions.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="subscription-status">
            Estado
          </label>
          <select
            id="subscription-status"
            name="status"
            defaultValue={subscription?.status ?? "PENDING"}
            className={inputCls}
          >
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="subscription-provider">
            Proveedor
          </label>
          <select
            id="subscription-provider"
            name="provider"
            defaultValue={subscription?.provider ?? "MANUAL"}
            className={inputCls}
          >
            {providerOptions.map((provider) => (
              <option key={provider.value} value={provider.value}>
                {provider.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="subscription-period-end">
            Fin del periodo
          </label>
          <input
            id="subscription-period-end"
            type="datetime-local"
            name="currentPeriodEnd"
            defaultValue={toDateTimeLocal(subscription?.currentPeriodEnd)}
            className={inputCls}
          />
          <p className="text-[10px] text-dim mt-1">
            Déjalo vacío para no fijar vencimiento.
          </p>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="cancelAtPeriodEnd"
          defaultChecked={subscription?.cancelAtPeriodEnd ?? false}
        />
        Cancelar al final del periodo
      </label>

      <div className="flex justify-end pt-3 border-t border-border">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-accent text-accent-fg text-sm disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar suscripción"}
        </button>
      </div>
    </form>
  );
}
