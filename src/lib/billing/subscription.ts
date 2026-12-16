/**
 * Dominio de suscripción y acceso a la página pública (server-side).
 *
 * Regla central: una página solo puede publicarse/verse si el negocio está
 * activo, tiene la feature `publicPage` y su suscripción está ACTIVE o TRIAL
 * dentro de su periodo vigente.
 */

import { prisma } from "@/lib/prisma";
import { parseFeatures } from "@/lib/tenant-config";
import type { SubscriptionStatus } from "@prisma/client";

export type PageAccessReason =
  | "OK"
  | "NO_SUBSCRIPTION"
  | "INACTIVE"
  | "EXPIRED"
  | "SUSPENDED"
  | "FEATURE_DISABLED";

export interface SubscriptionSummary {
  id: string;
  tenantId: string;
  plan: string;
  status: SubscriptionStatus;
  provider: string;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
}

export interface PageAccess {
  canPublish: boolean;
  reason: PageAccessReason;
  message: string;
  subscription: SubscriptionSummary | null;
}

export function toSubscriptionSummary(sub: {
  id: string;
  tenantId: string;
  plan: string;
  status: SubscriptionStatus;
  provider: string;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
}): SubscriptionSummary {
  return {
    id: sub.id,
    tenantId: sub.tenantId,
    plan: sub.plan,
    status: sub.status,
    provider: sub.provider,
    currentPeriodEnd: sub.currentPeriodEnd,
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
  };
}

export function isSubscriptionActive(
  sub: { status: SubscriptionStatus | string; currentPeriodEnd?: Date | null } | null | undefined,
  now: Date = new Date()
): boolean {
  if (!sub) return false;
  if (sub.status !== "ACTIVE" && sub.status !== "TRIAL") return false;
  if (sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() <= now.getTime()) {
    return false;
  }
  return true;
}

export async function getSubscription(tenantId: string) {
  return prisma.subscription.findUnique({ where: { tenantId } });
}

/**
 * Crea la suscripción PENDING si el negocio todavía no tiene una.
 * Idempotente: se usa al registrar un negocio, en seeds y en backfill.
 */
export async function ensureSubscription(
  tenantId: string,
  init: {
    plan?: string;
    status?: SubscriptionStatus;
    provider?: string;
    currentPeriodEnd?: Date | null;
  } = {}
) {
  const existing = await prisma.subscription.findUnique({ where: { tenantId } });
  if (existing) return existing;

  return prisma.subscription.create({
    data: {
      tenantId,
      plan: init.plan ?? "PAGE",
      status: init.status ?? "PENDING",
      provider: init.provider ?? "MANUAL",
      currentPeriodEnd: init.currentPeriodEnd ?? null,
    },
  });
}

/** Pasa una suscripción inexistente o cancelada a PENDING (solicitud de alta). */
export async function requestSubscription(tenantId: string) {
  const existing = await getSubscription(tenantId);
  if (!existing) {
    return ensureSubscription(tenantId, { status: "PENDING" });
  }
  if (existing.status === "ACTIVE" || existing.status === "TRIAL") {
    return existing;
  }
  if (existing.status === "PENDING") return existing;

  return prisma.subscription.update({
    where: { tenantId },
    data: { status: "PENDING" },
  });
}

export async function getPageAccess(tenantId: string): Promise<PageAccess> {
  const [tenant, subscription] = await Promise.all([
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { isActive: true, isPlatform: true, features: true },
    }),
    prisma.subscription.findUnique({ where: { tenantId } }),
  ]);

  const summary = subscription ? toSubscriptionSummary(subscription) : null;

  if (!tenant || !tenant.isActive || tenant.isPlatform) {
    return {
      canPublish: false,
      reason: "SUSPENDED",
      message: "El negocio está suspendido o no existe.",
      subscription: summary,
    };
  }

  if (!parseFeatures(tenant.features).publicPage) {
    return {
      canPublish: false,
      reason: "FEATURE_DISABLED",
      message: "La página pública está desactivada para este negocio.",
      subscription: summary,
    };
  }

  if (!subscription) {
    return {
      canPublish: false,
      reason: "NO_SUBSCRIPTION",
      message: "Este negocio todavía no tiene una suscripción de página.",
      subscription: null,
    };
  }

  if (
    (subscription.status === "ACTIVE" || subscription.status === "TRIAL") &&
    subscription.currentPeriodEnd &&
    subscription.currentPeriodEnd.getTime() <= Date.now()
  ) {
    return {
      canPublish: false,
      reason: "EXPIRED",
      message: "La suscripción venció. Renuévala para volver a publicar tu página.",
      subscription: summary,
    };
  }

  if (!isSubscriptionActive(subscription)) {
    return {
      canPublish: false,
      reason: "INACTIVE",
      message:
        subscription.status === "PENDING"
          ? "Tu suscripción está pendiente de activación."
          : "La suscripción no está activa.",
      subscription: summary,
    };
  }

  return {
    canPublish: true,
    reason: "OK",
    message: "Suscripción activa.",
    subscription: summary,
  };
}
