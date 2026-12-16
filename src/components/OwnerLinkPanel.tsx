"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, RefreshCw, Smartphone, Trash2 } from "lucide-react";
import {
  generateOwnerLinkCodeAction,
  removeOwnerPhoneAction,
} from "@/app/actions/whatsapp";
import { formatPhoneForDisplay } from "@/lib/booking/phone";
import { Button, Card, CardHeader } from "@/components/ui";

export interface OwnerPhoneItem {
  id: string;
  phone: string;
  label: string | null;
  createdAt: string;
}

export interface OwnerLinkPanelProps {
  ownerLinkCode: string | null;
  /** ISO 8601 o null. */
  ownerLinkCodeExpiresAt: string | null;
  /** El servidor ya calculó si el código sigue vigente. */
  codeActive: boolean;
  ownerPhones: OwnerPhoneItem[];
}

function formatExpiryTime(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function OwnerLinkPanel(props: OwnerLinkPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState<string | null>(props.ownerLinkCode);
  const [expiresAt, setExpiresAt] = useState<string | null>(
    props.ownerLinkCodeExpiresAt
  );
  const [active, setActive] = useState(props.codeActive);
  const [feedback, setFeedback] = useState<string | null>(null);

  const expiryTime = active && expiresAt ? formatExpiryTime(expiresAt) : null;

  function generateCode() {
    setFeedback(null);
    startTransition(async () => {
      const result = await generateOwnerLinkCodeAction();
      if (!result.success) {
        setFeedback(result.error ?? "No se pudo generar el código.");
        return;
      }
      setCode(result.code);
      setExpiresAt(result.expiresAt);
      setActive(true);
      router.refresh();
    });
  }

  function removePhone(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const result = await removeOwnerPhoneAction(id);
      if (!result.success) {
        setFeedback(result.error ?? "No se pudo quitar el teléfono.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <CardHeader
        icon={<KeyRound className="w-4 h-4" />}
        title="WhatsApp del dueño"
        subtitle="Vincula tu WhatsApp personal como dueño para armar y publicar tu página desde el chat."
        className="pb-5 mb-5"
      />

      <div className="space-y-5">
        <div className="space-y-3">
          {active && code ? (
            <div className="rounded-[3px] border border-accent/30 bg-accent-soft/40 px-4 py-4">
              <p className="text-[10px] uppercase tracking-wider text-dim">
                Código de vinculación
              </p>
              <p className="mt-1 font-mono text-3xl font-medium tracking-[0.28em] text-foreground select-all">
                {code}
              </p>
              <p className="mt-2 text-xs text-muted">
                Envía al bot:{" "}
                <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-raised border border-border text-foreground">
                  vincular {code}
                </code>{" "}
                (vence en 15 min)
              </p>
              {expiryTime && (
                <p className="mt-1.5 text-[11px] text-dim">
                  Vence hoy a las {expiryTime}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-[3px] border border-dashed border-border px-4 py-5 text-center">
              <Smartphone className="w-6 h-6 mx-auto text-dim" />
              <p className="text-xs text-muted mt-2">
                {code
                  ? "El código anterior venció. Genera uno nuevo para vincular tu WhatsApp."
                  : "Genera un código y envíalo al bot para vincular tu WhatsApp personal."}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={generateCode}
              leftIcon={
                pending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )
              }
            >
              Generar código de vinculación
            </Button>
          </div>
        </div>

        <div className="pt-5 border-t border-border space-y-3">
          <p className="text-xs font-medium text-foreground">
            Teléfonos de dueño vinculados
          </p>

          {props.ownerPhones.length === 0 ? (
            <p className="text-xs text-muted">
              Todavía no hay teléfonos vinculados. Cuando envíes el código al
              bot, tu número aparece acá.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-[3px] border border-border overflow-hidden">
              {props.ownerPhones.map((ownerPhone) => (
                <li
                  key={ownerPhone.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-foreground truncate">
                      {formatPhoneForDisplay(ownerPhone.phone)}
                    </p>
                    {ownerPhone.label && (
                      <p className="text-[11px] text-muted truncate mt-0.5">
                        {ownerPhone.label}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => removePhone(ownerPhone.id)}
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  >
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {feedback && (
          <p className="text-xs text-error-text border-l-2 border-error/50 pl-3">
            {feedback}
          </p>
        )}
      </div>
    </Card>
  );
}
