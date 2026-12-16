"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  MessageCircle,
} from "lucide-react";
import {
  previewDesignAction,
  publishPageAction,
  requestSubscriptionAction,
  savePageDraftAction,
  suggestDesignAction,
  unpublishPageAction,
} from "@/app/actions/page-builder";
import {
  SUBSCRIPTION_PROVIDER_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  type SubscriptionProvider,
  type SubscriptionStatusValue,
} from "@/lib/billing/plans";
import {
  defaultSectionsFor,
  orderSectionsByTemplate,
} from "@/lib/page-builder/registry";
import { paletteSignature } from "@/lib/page-builder/palette";
import { ConfirmDialog } from "./page-builder/ConfirmDialog";
import { PalettePicker } from "./page-builder/PalettePicker";
import { PreviewPane } from "./page-builder/PreviewPane";
import { PublishBar, type PrimaryPublishAction } from "./page-builder/PublishBar";
import { SectionList } from "./page-builder/SectionList";
import { SubscriptionPanel } from "./page-builder/SubscriptionPanel";
import { TemplatePicker } from "./page-builder/TemplatePicker";
import { WelcomeBand } from "./page-builder/WelcomeBand";
import type {
  ComponentDefinition,
  DeviceMode,
  FreeDesign,
  LoadingAction,
  PageBuilderWizardProps,
  PagePalette,
  PaletteFamily,
  SectionConfig,
  Tone,
  WizardFeedback,
  WizardTab,
} from "./page-builder/types";

export type { PageBuilderWizardProps };

const TABS: Array<{ id: WizardTab; label: string; step?: string }> = [
  { id: "plantilla", label: "Plantilla", step: "1" },
  { id: "secciones", label: "Secciones", step: "2" },
  { id: "estilo", label: "Estilo", step: "3" },
  { id: "suscripcion", label: "Suscripción" },
];

function formatDateOnly(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatDateTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

function statusTone(status: string | undefined): Tone {
  if (status === "ACTIVE" || status === "TRIAL") return "success";
  if (status === "PENDING") return "warning";
  if (status === "PAST_DUE" || status === "CANCELED") return "error";
  return "default";
}

export function PageBuilderWizard({
  tenant,
  access,
  page,
  templates,
  components,
  initialOptions,
  plan,
  welcome = false,
}: PageBuilderWizardProps) {
  const router = useRouter();

  const [templateId, setTemplateId] = useState(page.templateId);
  const [sections, setSections] = useState<SectionConfig[]>(page.sections);
  const [palette, setPalette] = useState<PagePalette>(page.palette);
  const [options, setOptions] = useState<PagePalette[]>(initialOptions);
  const [preferredFamily, setPreferredFamily] = useState<PaletteFamily>(
    page.palette.family
  );
  const [publishedStatus, setPublishedStatus] = useState(page.status);
  const [publishedAt, setPublishedAt] = useState<string | null>(page.publishedAt);
  const [previewToken, setPreviewToken] = useState<string | null>(
    page.previewToken
  );
  const [previewNonce, setPreviewNonce] = useState(0);
  const [loading, setLoading] = useState<LoadingAction>(null);
  const [message, setMessage] = useState<WizardFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adjustments, setAdjustments] = useState<string[]>([]);
  const [suggestNotice, setSuggestNotice] = useState<string | null>(null);
  const [previewDesign, setPreviewDesign] = useState<FreeDesign | null>(null);
  const [needsActivation, setNeedsActivation] = useState(false);

  const [activeTab, setActiveTab] = useState<WizardTab>("plantilla");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [dirty, setDirty] = useState(false);
  const [autosaving, setAutosaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<
    "unpublish" | "save-draft" | null
  >(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(true);
  const [barHeight, setBarHeight] = useState(64);
  const [copied, setCopied] = useState(false);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copiedTimerRef = useRef<number | null>(null);
  const autosavingRef = useRef(false);
  const autosaveErrorRef = useRef<string | null>(null);

  const busy = loading !== null;
  const isPublished = publishedStatus === "PUBLISHED";

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === templateId) ?? templates[0],
    [templates, templateId]
  );

  const componentMap = useMemo(
    () => new Map(components.map((component) => [component.id, component])),
    [components]
  );

  const allowedComponents = useMemo(() => {
    if (!selectedTemplate) return components;
    const allowed = new Set(selectedTemplate.allowedComponents);
    return components.filter((component) => allowed.has(component.id));
  }, [components, selectedTemplate]);

  const missingRequired = useMemo(
    () =>
      allowedComponents.filter(
        (component) =>
          component.required &&
          !sections.some((section) => section.id === component.id)
      ),
    [allowedComponents, sections]
  );

  const validationError = useMemo(() => {
    if (!selectedTemplate) return "No hay plantillas disponibles.";
    if (sections.length === 0) return "La página necesita al menos una sección.";
    if (missingRequired.length > 0) {
      return `Falta una sección obligatoria: ${missingRequired
        .map((component) => component.name)
        .join(", ")}.`;
    }
    return null;
  }, [selectedTemplate, sections, missingRequired]);

  function validateCurrent(): string | null {
    return validationError;
  }

  const configKey = useMemo(
    () => JSON.stringify({ templateId, sections, palette }),
    [templateId, sections, palette]
  );
  const configKeyRef = useRef(configKey);

  const subscription = access.subscription;
  const statusLabel = subscription
    ? SUBSCRIPTION_STATUS_LABELS[subscription.status as SubscriptionStatusValue] ??
      subscription.status
    : "Sin suscripción";
  const subscriptionTone = statusTone(subscription?.status);
  const providerLabel = subscription
    ? SUBSCRIPTION_PROVIDER_LABELS[subscription.provider as SubscriptionProvider] ??
      subscription.provider
    : null;
  const periodEndLabel = formatDateOnly(subscription?.currentPeriodEnd);

  const previewPath = previewToken
    ? `/b/${tenant.slug}?preview=${encodeURIComponent(previewToken)}`
    : null;
  const openUrl = isPublished ? `/b/${tenant.slug}` : previewPath;
  const showPublishSuccess =
    isPublished && !dirty && message?.tone === "success";
  const displayedError =
    error ??
    (dirty && !isPublished && !saveFailed && validationError
      ? validationError
      : null);

  useEffect(() => {
    configKeyRef.current = configKey;
  }, [configKey]);

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    },
    []
  );

  const performAutosave = useCallback(
    async (snapshot: {
      templateId: string;
      sections: SectionConfig[];
      palette: PagePalette;
      key: string;
    }) => {
      if (autosavingRef.current) return;
      autosavingRef.current = true;
      setAutosaving(true);
      setSaveFailed(false);

      try {
        const res = await savePageDraftAction({
          templateId: snapshot.templateId,
          sections: snapshot.sections,
          palette: snapshot.palette,
        });

        if (!res.success) {
          setError(res.error);
          autosaveErrorRef.current = res.error;
          setSaveFailed(true);
          return;
        }

        const previousAutosaveError = autosaveErrorRef.current;
        if (previousAutosaveError) {
          setError((prev) =>
            prev === previousAutosaveError ? null : prev
          );
          autosaveErrorRef.current = null;
        }

        setPreviewToken(res.previewToken);
        setPreviewNonce((nonce) => nonce + 1);

        if (configKeyRef.current === snapshot.key) {
          setDirty(false);
        }
      } catch (err) {
        console.error("Error al guardar borrador automáticamente:", err);
        const failureMessage =
          "No se pudo guardar el borrador. Intenta nuevamente.";
        setError(failureMessage);
        autosaveErrorRef.current = failureMessage;
        setSaveFailed(true);
      } finally {
        autosavingRef.current = false;
        setAutosaving(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!dirty || isPublished) return;
    if (loading !== null || autosaving || saveFailed) return;
    if (validationError) return;

    const snapshot = { templateId, sections, palette, key: configKey };
    const timeoutId = window.setTimeout(() => {
      void performAutosave(snapshot);
    }, 900);

    return () => window.clearTimeout(timeoutId);
  }, [
    dirty,
    isPublished,
    loading,
    autosaving,
    saveFailed,
    validationError,
    templateId,
    sections,
    palette,
    configKey,
    performAutosave,
  ]);

  function clearFeedback() {
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setSuggestNotice(null);
    setPreviewDesign(null);
    setNeedsActivation(false);
  }

  function markDirty() {
    setDirty(true);
    setSaveFailed(false);
  }

  function handleTemplateChange(nextTemplateId: string) {
    if (nextTemplateId === templateId) return;
    setTemplateId(nextTemplateId);
    setSections(defaultSectionsFor(nextTemplateId));
    clearFeedback();
    markDirty();
  }

  function handleMoveSection(index: number, direction: -1 | 1) {
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const moved = next[index];
    const displaced = next[target];
    if (!moved || !displaced) return;
    next[index] = displaced;
    next[target] = moved;
    setSections(next);
    clearFeedback();
    markDirty();
  }

  function handleUpdateVariant(sectionId: string, variant: string) {
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? { ...section, variant } : section
      )
    );
    clearFeedback();
    markDirty();
  }

  function handleRemoveSection(sectionId: string) {
    const component = componentMap.get(sectionId);
    if (component?.required || sectionId === "hero") return;
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    const next = sections.filter((section) => section.id !== sectionId);
    if (next.length === 0) {
      setError("La página necesita al menos una sección.");
      return;
    }
    setSections(next);
    clearFeedback();
    markDirty();
  }

  function handleAddSection(component: ComponentDefinition) {
    if (!selectedTemplate?.allowedComponents.includes(component.id)) return;
    if (sections.some((section) => section.id === component.id)) return;
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }

    const existingVariants = new Map(
      sections.map((section) => [section.id, section.variant])
    );
    const ordered = orderSectionsByTemplate(templateId, [
      ...sections.map((section) => section.id),
      component.id,
    ]);
    const next = ordered.map((section) => ({
      id: section.id,
      variant:
        existingVariants.get(section.id) ??
        (section.id === component.id ? component.defaultVariant : section.variant),
    }));
    setSections(next);
    clearFeedback();
    markDirty();
  }

  function handleRestoreSections() {
    const existingVariants = new Map(
      sections.map((section) => [section.id, section.variant])
    );
    const ordered = orderSectionsByTemplate(
      templateId,
      sections.map((section) => section.id)
    );
    const next = ordered.map((section) => ({
      id: section.id,
      variant: existingVariants.get(section.id) ?? section.variant,
    }));
    setSections(next);
    clearFeedback();
    markDirty();
  }

  function handleReorderSections(from: number, to: number) {
    if (from === to) return;
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    if (from < 0 || from >= sections.length || to < 0 || to >= sections.length) {
      return;
    }
    const next = [...sections];
    const moved = next[from];
    if (!moved) return;
    next.splice(from, 1);
    next.splice(to, 0, moved);
    setSections(next);
    clearFeedback();
    markDirty();
  }

  function selectPalette(nextPalette: PagePalette) {
    setPalette(nextPalette);
    setPreferredFamily(nextPalette.family);
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setPreviewDesign(null);
    setNeedsActivation(false);
    markDirty();
  }

  function handlePreferredFamilyChange(nextFamily: PaletteFamily) {
    setPreferredFamily(nextFamily);
    setSuggestNotice(null);
  }

  async function handleSuggest() {
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    setLoading("suggest");
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setSuggestNotice(null);
    setPreviewDesign(null);
    setNeedsActivation(false);
    try {
      const res = await suggestDesignAction({
        templateId,
        sections,
        preferredFamily,
        count: 3,
      });
      if (!res.success) {
        setError(res.error);
        return;
      }
      if (res.options.length === 0) {
        setError(
          "No se encontraron combinaciones libres para esta estructura. Prueba otra plantilla o cambia las secciones."
        );
        return;
      }

      const suggestedPalettes = res.options.map((option) => option.palette);
      setOptions((prev) => {
        const merged: PagePalette[] = [];
        if (
          !suggestedPalettes.some(
            (item) => paletteSignature(item) === paletteSignature(palette)
          )
        ) {
          merged.push(palette);
        }
        merged.push(...suggestedPalettes, ...prev);
        const seen = new Set<string>();
        return merged.filter((item) => {
          const signature = paletteSignature(item);
          if (seen.has(signature)) return false;
          seen.add(signature);
          return true;
        });
      });

      const suggestionNotes = res.options[0]?.notes ?? [];
      if (res.layoutAdjusted || suggestionNotes.length > 0) {
        setSuggestNotice(
          suggestionNotes.length > 0
            ? suggestionNotes.join(" ")
            : "Se ajustará automáticamente el orden o las variantes de las secciones para no repetir el diseño de otra página publicada."
        );
      }
      setMessage({
        tone: "info",
        text:
          res.options.length === 1
            ? "1 combinación libre encontrada. Haz clic en una tarjeta de paleta para elegirla."
            : `${res.options.length} combinaciones libres encontradas. Haz clic en una tarjeta de paleta para elegirla.`,
      });
    } catch (err) {
      console.error("Error al sugerir diseños:", err);
      setError("No se pudieron buscar combinaciones libres. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handlePreviewDesign() {
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    setLoading("preview");
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setPreviewDesign(null);
    try {
      const res = await previewDesignAction({ templateId, sections, palette });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setPreviewDesign(res.design);
      setMessage({
        tone: "info",
        text:
          res.design.notes.length > 0
            ? "Esta combinación necesita ajustes para publicarse. Revisa el detalle abajo."
            : "Tu combinación actual está libre: se publicará tal cual, sin ajustes.",
      });
    } catch (err) {
      console.error("Error al probar diseño:", err);
      setError("No se pudo probar el diseño. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handleSaveAsDraft() {
    setConfirmDialog(null);
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    setLoading("save-draft");
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setPreviewDesign(null);
    setNeedsActivation(false);
    try {
      const res = await savePageDraftAction({ templateId, sections, palette });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setPreviewToken(res.previewToken);
      setPreviewNonce((nonce) => nonce + 1);
      setPublishedStatus("DRAFT");
      setPublishedAt(null);
      setDirty(false);
      setSaveFailed(false);
      setSuggestNotice(null);
      setMessage({
        tone: "success",
        text: "Borrador guardado. La página dejó de estar publicada; puedes volver a publicarla cuando quieras.",
      });
      router.refresh();
    } catch (err) {
      console.error("Error al guardar borrador:", err);
      setError("No se pudo guardar el borrador. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handlePublish() {
    if (autosavingRef.current) return;
    const currentError = validateCurrent();
    if (currentError) {
      setError(currentError);
      return;
    }
    setLoading("publish");
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setSuggestNotice(null);
    setPreviewDesign(null);
    setNeedsActivation(false);
    try {
      const res = await publishPageAction({ templateId, sections, palette });
      if (!res.success) {
        setError(res.error);
        if (res.code === "INACTIVE") setNeedsActivation(true);
        return;
      }

      setTemplateId(res.design.templateId);
      setSections(res.design.sections);
      setPalette(res.design.palette);
      setPreferredFamily(res.design.palette.family);
      setOptions((prev) => {
        const seen = new Set<string>();
        return [res.design.palette, ...prev].filter((item) => {
          const signature = paletteSignature(item);
          if (seen.has(signature)) return false;
          seen.add(signature);
          return true;
        });
      });
      setPublishedStatus("PUBLISHED");
      setPublishedAt(new Date().toISOString());
      setDirty(false);
      setSaveFailed(false);
      setPreviewNonce((nonce) => nonce + 1);
      setWelcomeDismissed(true);
      setAdjustments(res.adjustments);
      setMessage({
        tone: "success",
        text:
          res.adjustments.length > 0
            ? "Tu página está publicada. Revisa los ajustes automáticos aplicados."
            : "Tu página está publicada y visible para tus clientes.",
      });
      router.refresh();
    } catch (err) {
      console.error("Error al publicar página:", err);
      setError("No se pudo publicar la página. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handleUnpublishConfirmed() {
    setConfirmDialog(null);
    setLoading("unpublish");
    setError(null);
    setMessage(null);
    setAdjustments([]);
    setPreviewDesign(null);
    setNeedsActivation(false);
    try {
      const res = await unpublishPageAction();
      if (!res.success) {
        setError(res.error);
        return;
      }
      setPublishedStatus("DRAFT");
      setPublishedAt(null);
      setDirty(false);
      setSaveFailed(false);
      setPreviewNonce((nonce) => nonce + 1);
      setSuggestNotice(null);
      setMessage({
        tone: "success",
        text: "La página se despublicó. Tu borrador se conserva.",
      });
      router.refresh();
    } catch (err) {
      console.error("Error al despublicar página:", err);
      setError("No se pudo despublicar la página. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handleRequestSubscription() {
    setLoading("request");
    setError(null);
    setMessage(null);
    try {
      const res = await requestSubscriptionAction();
      if (!res.success) {
        setError(res.error);
        return;
      }
      setNeedsActivation(false);
      setMessage({ tone: "info", text: res.message });
      router.refresh();
    } catch (err) {
      console.error("Error al solicitar activación:", err);
      setError("No se pudo registrar la solicitud. Intenta nuevamente.");
    } finally {
      setLoading(null);
    }
  }

  function handleRetryAutosave() {
    if (isPublished || !dirty || autosaving) return;
    if (validationError) {
      setError(validationError);
      return;
    }
    void performAutosave({ templateId, sections, palette, key: configKey });
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/b/${tenant.slug}`
      );
      setCopied(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 1800);
    } catch (err) {
      console.error("No se pudo copiar el enlace:", err);
      setError(
        "No se pudo copiar el enlace. Copia la dirección desde la barra del navegador."
      );
    }
  }

  const closeConfirmDialog = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  const handleBarHeight = useCallback((height: number) => {
    setBarHeight((prev) => (Math.abs(prev - height) > 0.5 ? height : prev));
  }, []);

  function focusTab(tab: WizardTab) {
    setActiveTab(tab);
    window.requestAnimationFrame(() => {
      const index = TABS.findIndex((item) => item.id === tab);
      const element =
        tabRefs.current[index] ?? document.getElementById(`wizard-tab-${tab}`);
      if (element instanceof HTMLElement) element.focus();
    });
  }

  function handleTabKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else nextIndex = TABS.length - 1;
    const nextTab = TABS[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  }

  let primaryAction: PrimaryPublishAction;
  if (!isPublished) {
    primaryAction = {
      label: "Publicar",
      onClick: handlePublish,
      loading: loading === "publish",
      disabled: busy || autosaving || !access.canPublish,
      kind: "publish",
      title: !access.canPublish
        ? "Activa tu suscripción para publicar tu página."
        : autosaving
          ? "Espera a que termine de guardarse el borrador."
          : undefined,
    };
  } else if (dirty) {
    primaryAction = {
      label: "Publicar cambios",
      onClick: handlePublish,
      loading: loading === "publish",
      disabled: busy,
      kind: "publish",
      title: "Publica los cambios actuales directamente.",
    };
  } else {
    primaryAction = {
      label: "Despublicar",
      onClick: () => setConfirmDialog("unpublish"),
      loading: loading === "unpublish",
      disabled: busy,
      kind: "unpublish",
      title: "Ocultar la página pública y conservarla como borrador.",
    };
  }

  const rootStyle = {
    "--wizard-bar-h": `${barHeight}px`,
  } as CSSProperties;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-base" style={rootStyle}>
      <PublishBar
        isPublished={isPublished}
        dirty={dirty}
        autosaving={autosaving}
        saveFailed={saveFailed}
        invalid={Boolean(validationError)}
        subscriptionLabel={statusLabel}
        subscriptionTone={subscriptionTone}
        device={device}
        onDeviceChange={setDevice}
        openUrl={openUrl}
        onOpenSubscription={() => focusTab("suscripcion")}
        onRetrySave={handleRetryAutosave}
        primaryAction={primaryAction}
        onBarHeightChange={handleBarHeight}
      />

      {welcome && !welcomeDismissed && (
        <WelcomeBand
          onStartTemplate={() => focusTab("plantilla")}
          onHide={() => setWelcomeDismissed(true)}
        />
      )}

      <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pt-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(390px,430px)_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-8">
          <section
            aria-label="Configuración de la página"
            id="wizard-config"
            className="min-w-0"
          >
            {isPublished && (
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2.5 rounded-[3px] border border-border bg-surface px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    {dirty
                      ? "Tienes cambios sin guardar"
                      : "Tu página está publicada"}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    {dirty ? (
                      "«Publicar cambios» los aplica de inmediato. «Guardar como borrador» los guarda y despublica la página."
                    ) : publishedAt ? (
                      <>
                        Publicada el{" "}
                        <span className="font-mono text-[10.5px]">
                          {formatDateTime(publishedAt) ?? publishedAt}
                        </span>
                        .
                      </>
                    ) : (
                      "Visible para tus clientes."
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDialog("save-draft")}
                  disabled={busy}
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[3px] border border-border bg-base px-2.5 text-[11px] font-medium text-foreground transition hover:border-border-strong hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {loading === "save-draft" && (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  Guardar como borrador
                </button>
              </div>
            )}

            {displayedError && (
              <div
                role="alert"
                className="mb-3 rounded-[3px] border border-error/30 bg-error/10 px-3.5 py-3 text-xs text-error-text"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="leading-relaxed">{displayedError}</p>
                    {needsActivation && (
                      <button
                        type="button"
                        onClick={handleRequestSubscription}
                        disabled={busy}
                        className="inline-flex h-7 items-center gap-1.5 rounded-[2px] border border-warning/40 bg-warning/10 px-2.5 text-[11px] font-medium text-warning-text transition hover:bg-warning/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {loading === "request" ? (
                          <Loader2
                            className="h-3 w-3 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                        )}
                        Solicitar activación
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {showPublishSuccess && message && (
              <div
                role="status"
                className="mb-3 rounded-[3px] border border-success/30 bg-success/10 px-3.5 py-3 text-xs"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success-text"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-relaxed text-success-text">
                      {message.text}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <a
                        href={`/b/${tenant.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-7 items-center gap-1.5 rounded-[2px] border border-success/35 bg-surface px-2.5 text-[11px] font-medium text-success-text transition hover:bg-success/10"
                      >
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        Ver página
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex h-7 items-center gap-1.5 rounded-[2px] border border-border bg-surface px-2.5 text-[11px] font-medium text-foreground transition hover:border-border-strong"
                      >
                        {copied ? (
                          <Check
                            className="h-3 w-3 text-success-text"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        {copied ? "Copiado" : "Copiar enlace"}
                      </button>
                    </div>
                    {adjustments.length > 0 && (
                      <div className="mt-2.5 border-t border-success/20 pt-2 text-muted">
                        <p className="font-medium text-foreground">
                          Se ajustó automáticamente para no repetir el diseño:
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-snug">
                          {adjustments.map((note, index) => (
                            <li key={`${index}-${note}`}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {message && !showPublishSuccess && (
              <div
                role="status"
                className={`mb-3 flex items-start gap-2 rounded-[3px] border px-3.5 py-3 text-xs ${
                  message.tone === "success"
                    ? "border-success/30 bg-success/10 text-success-text"
                    : "border-info/30 bg-info/10 text-info-text"
                }`}
              >
                {message.tone === "success" ? (
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Info
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="leading-relaxed">{message.text}</span>
              </div>
            )}

            {adjustments.length > 0 && !showPublishSuccess && (
              <div className="mb-3 rounded-[3px] border border-warning/30 bg-warning/5 px-3.5 py-3 text-xs text-muted">
                <p className="font-medium text-foreground">
                  Se ajustó automáticamente para no repetir el diseño:
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {adjustments.map((note, index) => (
                    <li key={`${index}-${note}`}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="overflow-hidden rounded-[4px] border border-border bg-surface">
              <div
                role="tablist"
                aria-label="Configuración de tu página"
                className="no-scrollbar flex items-center gap-0.5 overflow-x-auto border-b border-border px-2 pt-1.5"
              >
                {TABS.map((tab, index) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(element) => {
                        tabRefs.current[index] = element;
                      }}
                      id={`wizard-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`wizard-panel-${tab.id}`}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-xs font-medium transition after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full ${
                        active
                          ? "text-foreground after:bg-accent"
                          : "text-muted after:bg-transparent hover:text-foreground"
                      }`}
                    >
                      {tab.step && (
                        <span
                          aria-hidden="true"
                          className={`font-mono text-[10px] leading-none ${
                            active ? "text-accent" : "text-dim"
                          }`}
                        >
                          {tab.step}
                        </span>
                      )}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                id={`wizard-panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`wizard-tab-${activeTab}`}
                className="p-4 sm:p-5"
              >
                {activeTab === "plantilla" && (
                  <TemplatePicker
                    templates={templates}
                    templateId={templateId}
                    palette={palette}
                    vertical={tenant.vertical}
                    businessName={tenant.name}
                    busy={busy}
                    onChange={handleTemplateChange}
                  />
                )}

                {activeTab === "secciones" && (
                  <SectionList
                    sections={sections}
                    components={components}
                    allowedComponents={allowedComponents}
                    missingRequired={missingRequired}
                    busy={busy}
                    onMove={handleMoveSection}
                    onVariantChange={handleUpdateVariant}
                    onRemove={handleRemoveSection}
                    onAdd={handleAddSection}
                    onRestore={handleRestoreSections}
                    onReorder={handleReorderSections}
                  />
                )}

                {activeTab === "estilo" && (
                  <PalettePicker
                    palette={palette}
                    options={options}
                    preferredFamily={preferredFamily}
                    suggestNotice={suggestNotice}
                    previewDesign={previewDesign}
                    components={components}
                    businessName={tenant.name}
                    busy={busy}
                    loadingSuggest={loading === "suggest"}
                    loadingPreview={loading === "preview"}
                    onPreferredFamilyChange={handlePreferredFamilyChange}
                    onSuggest={handleSuggest}
                    onPreviewDesign={handlePreviewDesign}
                    onSelectPalette={selectPalette}
                  />
                )}

                {activeTab === "suscripcion" && (
                  <SubscriptionPanel
                    access={access}
                    plan={plan}
                    subscriptionLabel={statusLabel}
                    subscriptionTone={subscriptionTone}
                    providerLabel={providerLabel}
                    periodEndLabel={periodEndLabel}
                    busy={busy}
                    loadingRequest={loading === "request"}
                    onRequestActivation={handleRequestSubscription}
                  />
                )}
              </div>
            </div>
          </section>

          <PreviewPane
            slug={tenant.slug}
            previewToken={previewToken}
            previewNonce={previewNonce}
            device={device}
            isPublished={isPublished}
            copied={copied}
            onCopyLink={handleCopyLink}
            mobileOpen={mobilePreviewOpen}
            onToggleMobile={() => setMobilePreviewOpen((open) => !open)}
          />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDialog !== null}
        title={
          confirmDialog === "unpublish"
            ? "¿Despublicar tu página?"
            : "Guardar como borrador"
        }
        description={
          confirmDialog === "unpublish"
            ? "Tu página dejará de estar visible para tus clientes. El borrador se conserva y podrás volver a publicarla cuando quieras."
            : "La página dejará de estar publicada hasta que vuelvas a publicarla. Tus cambios actuales se guardarán como borrador."
        }
        confirmLabel={
          confirmDialog === "unpublish"
            ? "Despublicar"
            : "Guardar como borrador"
        }
        tone={confirmDialog === "unpublish" ? "danger" : "primary"}
        onConfirm={
          confirmDialog === "unpublish"
            ? handleUnpublishConfirmed
            : handleSaveAsDraft
        }
        onCancel={closeConfirmDialog}
      />
    </div>
  );
}
