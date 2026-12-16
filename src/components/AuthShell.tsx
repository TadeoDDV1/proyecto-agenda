import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/BrandMark";

interface AuthShellProps {
  eyebrow?: string;
  title: string;
  description?: string;
  maxWidth?: string;
  children: ReactNode;
}

const displayFont = {
  fontFamily: "var(--font-bricolage), 'Helvetica Neue', Arial, sans-serif",
} as const;

const benefits = [
  {
    n: "01",
    text: "Elige tu giro y arranca con catálogo, servicios y equipo de ejemplo.",
  },
  {
    n: "02",
    text: "Agenda por profesional, consultorio o cabina, con descansos y zona horaria del negocio.",
  },
  {
    n: "03",
    text: "Tu página pública y el bot de WhatsApp reservan sobre la misma disponibilidad.",
  },
];

export function AuthShell({
  eyebrow = "Panel de gestión",
  title,
  description,
  maxWidth = "max-w-md",
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-base text-foreground lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      {/* Panel de marca */}
      <aside className="hidden flex-col justify-between border-r border-border bg-surface px-10 py-12 lg:flex xl:px-16">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2.5 text-foreground"
          aria-label="Pauta, inicio"
        >
          <BrandMark size={32} />
          <span
            className="text-xl font-extrabold leading-none tracking-[-0.045em]"
            style={displayFont}
          >
            Pauta
          </span>
        </Link>

        <div className="max-w-md py-10">
          <h2
            className="text-[2.5rem] font-bold leading-[0.98] tracking-[-0.045em] text-foreground text-balance xl:text-[3rem]"
            style={displayFont}
          >
            Tu agenda deja de estar en tres lugares.
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">
            Elige tu oficio y arranca con catálogo, equipo y horario listos. Una sola agenda para
            la web, WhatsApp y el mostrador.
          </p>

          <ol className="mt-9 max-w-sm border-t border-border">
            {benefits.map((benefit) => (
              <li
                key={benefit.n}
                className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 border-b border-border-subtle py-3.5 text-[13.5px] leading-relaxed text-muted"
              >
                <span className="pt-0.5 font-mono text-[11px] text-dim">{benefit.n}</span>
                <span>{benefit.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-border pt-6">
          <p className="text-[13px] font-semibold text-foreground">Demo lista para explorar</p>
          <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted">
            Entra con la cuenta de ejemplo y recorre el panel con una barbería precargada.
          </p>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border lg:hidden">
          <div className="flex h-14 items-center justify-between px-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-foreground"
              aria-label="Pauta, inicio"
            >
              <BrandMark size={26} />
              <span
                className="text-lg font-extrabold leading-none tracking-[-0.045em]"
                style={displayFont}
              >
                Pauta
              </span>
            </Link>
            <Link
              href="/"
              className="text-xs font-medium text-muted transition hover:text-foreground"
            >
              Volver al inicio
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-start justify-center px-5 py-9 sm:items-center sm:px-8 sm:py-14">
          <div className={`w-full ${maxWidth}`}>
            <div className="mb-7">
              {eyebrow ? <p className="text-[12.5px] font-medium text-muted">{eyebrow}</p> : null}
              <h1
                className="mt-1.5 text-[2.15rem] font-bold leading-[1.02] tracking-[-0.042em] text-foreground text-balance sm:text-[2.4rem]"
                style={displayFont}
              >
                {title}
              </h1>
              {description && (
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{description}</p>
              )}
            </div>

            {children}
          </div>
        </main>

        <footer className="px-5 pb-6 pt-2 text-center text-[11.5px] text-dim">
          © {new Date().getFullYear()} Pauta. Tus datos quedan separados por negocio.
        </footer>
      </div>
    </div>
  );
}
