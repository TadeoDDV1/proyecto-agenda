import { PAGE_PLAN } from "@/lib/billing/plans";
import type {
  ComponentDefinition,
  FreeDesign,
  PagePalette,
  PaletteFamily,
  SectionConfig,
  TemplateDefinition,
} from "@/lib/page-builder/types";

export type WizardTab = "plantilla" | "secciones" | "estilo" | "suscripcion";
export type DeviceMode = "desktop" | "mobile";
export type LoadingAction =
  | "suggest"
  | "preview"
  | "publish"
  | "unpublish"
  | "save-draft"
  | "request"
  | null;

export type Tone = "default" | "accent" | "success" | "warning" | "error" | "info";

export interface SubscriptionInfo {
  status: string;
  plan: string;
  provider: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

export interface WizardFeedback {
  tone: "success" | "info";
  text: string;
}

export type PagePlan = typeof PAGE_PLAN;

export interface PageBuilderWizardProps {
  tenant: {
    name: string;
    slug: string;
    vertical: string;
    currency: string;
  };
  access: {
    canPublish: boolean;
    reason: string;
    message: string;
    subscription: SubscriptionInfo | null;
  };
  page: {
    status: string;
    templateId: string;
    sections: SectionConfig[];
    palette: PagePalette;
    publishedAt: string | null;
    previewToken: string | null;
  };
  templates: TemplateDefinition[];
  components: ComponentDefinition[];
  initialOptions: PagePalette[];
  plan: PagePlan;
  welcome?: boolean;
}

export type { ComponentDefinition, FreeDesign, PagePalette, PaletteFamily, SectionConfig, TemplateDefinition };
