/**
 * Planes y etiquetas de suscripción (módulo seguro para cliente).
 *
 * La página pública del negocio es un producto por suscripción. En v1 la
 * activación se hace desde superadmin (proveedor MANUAL); los campos de
 * proveedor ya están listos para conectar Stripe / Mercado Pago después.
 */

export const PAGE_PLAN = {
  code: "PAGE",
  name: "Página de negocio",
  priceLabel: "$299 MXN / mes",
  description:
    "Vitrina pública con reservas en línea, diseñada a tu medida y sin repetir diseño con otros negocios.",
  trialDays: 14,
} as const;

export const SUBSCRIPTION_PROVIDERS = ["MANUAL", "STRIPE", "MERCADOPAGO"] as const;
export type SubscriptionProvider = (typeof SUBSCRIPTION_PROVIDERS)[number];

export const SUBSCRIPTION_STATUSES = [
  "PENDING",
  "TRIAL",
  "ACTIVE",
  "PAST_DUE",
  "CANCELED",
] as const;

export type SubscriptionStatusValue = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatusValue, string> = {
  PENDING: "Pendiente de activación",
  TRIAL: "Prueba",
  ACTIVE: "Activa",
  PAST_DUE: "Pago pendiente",
  CANCELED: "Cancelada",
};

export const SUBSCRIPTION_PROVIDER_LABELS: Record<SubscriptionProvider, string> = {
  MANUAL: "Manual (plataforma)",
  STRIPE: "Stripe",
  MERCADOPAGO: "Mercado Pago",
};
