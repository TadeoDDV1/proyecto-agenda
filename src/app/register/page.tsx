"use client";

import { useState } from "react";
import { registerTenantAction } from "@/app/actions/auth";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { Button, Input, Select } from "@/components/ui";
import { getVertical, verticalOptions } from "@/lib/verticals";

const displayFont = {
  fontFamily: "var(--font-bricolage), 'Helvetica Neue', Arial, sans-serif",
} as const;

const labelClass = "mb-1.5 block text-[13px] font-medium text-foreground";
const hintClass = "mt-1.5 text-[12px] leading-relaxed text-dim";

const TEMPLATE_LABELS: Record<string, string> = {
  studio: "Estudio",
  clinic: "Clínica",
  compact: "Compacta",
  ritual: "Ritual",
};

function templateLabel(value: string) {
  return TEMPLATE_LABELS[value] ?? `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export default function RegisterPage() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState("MXN");
  const [vertical, setVertical] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleBusinessNameChange(name: string) {
    setBusinessName(name);
    const autoSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(autoSlug);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("businessName", businessName);
    formData.append("slug", slug);
    formData.append("ownerName", ownerName);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("phone", phone);
    formData.append("currency", currency);
    formData.append("vertical", vertical);

    const res = await registerTenantAction(formData);
    setLoading(false);

    if (res.success) {
      router.push("/admin/mi-pagina?bienvenida=1");
      router.refresh();
    } else {
      setError(res.error || "No fue posible crear el negocio.");
    }
  }

  const verticalConfig = vertical ? getVertical(vertical) : null;

  return (
    <AuthShell
      eyebrow="Crear cuenta"
      title="Abrir mi agenda"
      description="Elige tu giro y arranca con catálogo, equipo y horario listos."
      maxWidth="max-w-xl"
    >
      <div>
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 border border-error/35 bg-error/10 px-3.5 py-3 text-[13px] leading-snug text-error-text"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-4 w-full border-b border-border p-0 pb-2.5 text-left">
              <span className="mr-2.5 font-mono text-[11px] font-normal text-dim">01</span>
              <span
                className="text-[19px] font-bold tracking-[-0.03em] text-foreground"
                style={displayFont}
              >
                Tu negocio
              </span>
            </legend>

            <div className="space-y-4">
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className={labelClass}>
                  Giro del negocio <span className="text-accent-hover">*</span>
                </legend>
                <p id="vertical-hint" className={`${hintClass} mb-3`}>
                  {verticalConfig
                    ? `Precargaremos ${verticalConfig.presets.services.length} ${verticalConfig.terms.services.toLowerCase()} de ejemplo. Podrás editarlos después.`
                    : "Define el vocabulario, el catálogo inicial y la plantilla de tu portal."}
                </p>

                <div className="space-y-4">
                  {verticalOptions().map((group) => (
                    <div key={group.group}>
                      <p className="mb-1.5 text-[11.5px] font-medium text-dim">{group.group}</p>
                      <div className="grid grid-cols-1 gap-1.5 min-[440px]:grid-cols-2">
                        {group.items.map((item) => {
                          const selected = vertical === item.id;
                          return (
                            <label
                              key={item.id}
                              className={`relative flex cursor-pointer items-center gap-2.5 rounded-[2px] border px-3 py-2 transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${
                                selected
                                  ? "border-foreground bg-surface"
                                  : "border-border bg-transparent hover:bg-surface"
                              }`}
                            >
                              <input
                                type="radio"
                                name="vertical"
                                value={item.id}
                                checked={selected}
                                onChange={() => setVertical(item.id)}
                                required
                                aria-describedby="vertical-hint"
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 flex-none"
                                style={{ backgroundColor: item.accent }}
                              />
                              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
                                {item.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 flex-none border ${
                                  selected
                                    ? "border-foreground bg-foreground"
                                    : "border-border-strong bg-transparent"
                                }`}
                              />
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {verticalConfig && (
                  <p
                    className="mt-3 flex items-start gap-2.5 border-l-2 pl-3 text-[12px] leading-relaxed text-muted"
                    style={{ borderColor: verticalConfig.accent }}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1 h-2 w-2 flex-none"
                      style={{ backgroundColor: verticalConfig.accent }}
                    />
                    <span>
                      Plantilla {templateLabel(String(verticalConfig.portal.template))}.
                      Vocabulario: {verticalConfig.terms.appointments.toLowerCase()},{" "}
                      {verticalConfig.terms.professionals.toLowerCase()} y{" "}
                      {verticalConfig.terms.services.toLowerCase()}.
                    </span>
                  </p>
                )}
              </fieldset>

              <div>
                <label htmlFor="businessName" className={labelClass}>
                  Nombre del negocio <span className="text-accent-hover">*</span>
                </label>
                <Input
                  id="businessName"
                  type="text"
                  required
                  autoComplete="organization"
                  placeholder="Ej. Barbería Élite"
                  value={businessName}
                  onChange={(e) => handleBusinessNameChange(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="slug" className={labelClass}>
                  Enlace de reservas <span className="text-accent-hover">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3.5 select-none font-mono text-xs text-dim">
                    /b/
                  </span>
                  <Input
                    type="text"
                    required
                    autoComplete="off"
                    placeholder="barberia-elite"
                    id="slug"
                    value={slug}
                    onChange={(e) =>
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                    }
                    className="pl-11 font-mono text-foreground"
                  />
                </div>
                <p className={hintClass}>
                  Tus clientes usarán este enlace para agendar sin app.
                </p>
              </div>
            </div>
          </fieldset>

          <fieldset className="m-0 mt-8 border-0 p-0">
            <legend className="mb-4 w-full border-b border-border p-0 pb-2.5 text-left">
              <span className="mr-2.5 font-mono text-[11px] font-normal text-dim">02</span>
              <span
                className="text-[19px] font-bold tracking-[-0.03em] text-foreground"
                style={displayFont}
              >
                Administrador
              </span>
            </legend>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ownerName" className={labelClass}>
                    Nombre del admin <span className="text-accent-hover">*</span>
                  </label>
                  <Input
                    id="ownerName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Carlos Ramos"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Teléfono / WhatsApp <span className="text-accent-hover">*</span>
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="55 1234 5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-email" className={labelClass}>
                    Correo electrónico <span className="text-accent-hover">*</span>
                  </label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@tu-salon.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="currency" className={labelClass}>
                    Moneda
                  </label>
                  <Select
                    id="currency"
                    autoComplete="off"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="MXN">MXN — Peso Mexicano</option>
                    <option value="USD">USD — Dólar</option>
                    <option value="COP">COP — Peso Colombiano</option>
                    <option value="EUR">EUR — Euro</option>
                  </Select>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="m-0 mt-8 border-0 p-0">
            <legend className="mb-4 w-full border-b border-border p-0 pb-2.5 text-left">
              <span className="mr-2.5 font-mono text-[11px] font-normal text-dim">03</span>
              <span
                className="text-[19px] font-bold tracking-[-0.03em] text-foreground"
                style={displayFont}
              >
                Acceso
              </span>
            </legend>

            <div>
              <label htmlFor="reg-password" className={labelClass}>
                Contraseña <span className="text-accent-hover">*</span>
              </label>
              <Input
                id="reg-password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className={hintClass}>Mínimo 6 caracteres.</p>
            </div>
          </fieldset>

          <Button
            type="submit"
            loading={loading}
            className="mt-8 h-12 w-full rounded-[2px] text-[15px]"
          >
            {loading ? "Creando agenda..." : "Abrir mi agenda"}
          </Button>
        </form>

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-[13px] text-muted">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition hover:decoration-foreground"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
