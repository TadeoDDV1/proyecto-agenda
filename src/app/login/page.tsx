"use client";

import { useState } from "react";
import { loginAction } from "@/app/actions/auth";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/ui";

const inputClass = "input-base w-full rounded-[2px] px-3.5 py-3 text-[15px]";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function fillDemoCredentials() {
    setEmail("admin@barberiavintage.com");
    setPassword("password123");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    const res = await loginAction(formData);
    setLoading(false);

    if (res.success) {
      // Solo destinos internos del admin: evita open redirect.
      const nextParam = new URLSearchParams(window.location.search).get("next");
      const destination =
        nextParam && nextParam.startsWith("/admin") ? nextParam : "/admin";
      router.push(destination);
      router.refresh();
    } else {
      setError(res.error || "No fue posible iniciar sesión.");
    }
  }

  return (
    <AuthShell
      eyebrow="Bienvenido de nuevo"
      title="Entrar a tu panel"
      description="Revisa la agenda del día, mueve citas y atiende los mensajes del negocio desde un solo lugar."
    >
      <div>
        <div className="flex flex-col gap-3 border-y border-border py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium text-foreground">Cuenta de demostración</p>
            <p className="mt-0.5 truncate font-mono text-[11.5px] text-muted">
              admin@barberiavintage.com
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={fillDemoCredentials}
            className="w-fit flex-shrink-0 rounded-[2px]"
          >
            Autocompletar
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 border border-error/35 bg-error/10 px-3.5 py-3 text-[13px] leading-snug text-error-text"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-[13px] font-medium text-foreground"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tu@negocio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-[13px] font-medium text-foreground"
            >
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <Button
            type="submit"
            loading={loading}
            className="mt-2 h-12 w-full rounded-[2px] text-[15px]"
          >
            {loading ? "Verificando..." : "Ingresar"}
          </Button>
        </form>

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-[13px] text-muted">
            ¿Sin cuenta aún?{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition hover:decoration-foreground"
            >
              Registrar negocio
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
