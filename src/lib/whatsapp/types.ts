/**
 * Tipos del bot de WhatsApp.
 *
 * El motor no sabe nada de Baileys: recibe texto ya normalizado y devuelve
 * respuestas + el próximo estado. El worker se encarga de enviar y persistir.
 */

import type { ConversationState, Tenant } from "@prisma/client";
import type {
  PagePalette,
  PaletteFamily,
  SectionConfig,
} from "@/lib/page-builder/types";

export interface SlotChoice {
  time: string;
  staffId: string;
  staffName: string;
}

export interface DayChoice {
  dateKey: string;
  label: string;
  count: number;
}

export interface ServiceChoice {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
}

export interface StaffChoice {
  id: string;
  name: string;
}

export interface AppointmentChoice {
  id: string;
  label: string;
}

export interface FlowContext {
  services?: ServiceChoice[];
  serviceId?: string;
  serviceName?: string;
  serviceDuration?: number;
  servicePrice?: number;
  staffId?: string | null;
  staffName?: string;
  dateKey?: string;
  dateLabel?: string;
  time?: string;
  slots?: SlotChoice[];
  slotsPage?: number;
  days?: DayChoice[];
  customerName?: string;
  appointments?: AppointmentChoice[];
  appointmentId?: string;

  /** Flujo del dueño para armar su página pública desde WhatsApp. */
  /** El dueño está usando el bot como cliente; se mantiene hasta pedir el panel. */
  asCustomer?: boolean;
  /** El menú del dueño espera confirmación para despublicar la página. */
  awaitingUnpublish?: boolean;
  /** Plantillas mostradas en OWNER_PAGE_TEMPLATE (ids en orden). */
  pageTemplateChoices?: string[];
  /** Plantilla elegida en el asistente de página. */
  pageTemplateId?: string;
  /** Componentes permitidos mostrados en OWNER_PAGE_SECTIONS (ids en orden). */
  pageComponentChoices?: string[];
  /** Secciones elegidas/ajustadas para el borrador. */
  pageSections?: SectionConfig[];
  /** En OWNER_PAGE_ORDER: true cuando esperamos los números del nuevo orden. */
  awaitingOrder?: boolean;
  /** Paletas libres ofrecidas en OWNER_PAGE_STYLE. */
  pagePaletteOptions?: PagePalette[];
  /** Familia preferida para rotar las opciones de paleta ("otra"). */
  pagePalettePreferredFamily?: PaletteFamily;
  /** Paleta elegida para el borrador en OWNER_PAGE_CONFIRM. */
  pagePalette?: PagePalette;
  /** Token de vista previa del borrador guardado. */
  pagePreviewToken?: string;
}

export interface EngineInput {
  tenant: Tenant;
  state: ConversationState;
  context: FlowContext;
  /** Teléfono del cliente en E.164. */
  waId: string;
  text: string;
  providerMessageId: string;
  expiresAt?: Date | null;
}

export interface EngineResult {
  state: ConversationState;
  context: FlowContext;
  replies: string[];
  customerId?: string | null;
}
