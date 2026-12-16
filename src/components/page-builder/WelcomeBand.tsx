"use client";

import { Sparkles, X } from "lucide-react";

interface WelcomeBandProps {
  onStartTemplate: () => void;
  onHide: () => void;
}

export function WelcomeBand({ onStartTemplate, onHide }: WelcomeBandProps) {
  return (
    <div className="border-b border-border bg-accent-soft/45">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Tu página está lista
          </span>
          <ol
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-muted"
            aria-label="Pasos para publicar tu página"
          >
            <li className="inline-flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-accent">1</span>
              Elige tu plantilla
            </li>
            <li aria-hidden="true" className="text-dim">
              ·
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-accent">2</span>
              Ajusta secciones y colores
            </li>
            <li aria-hidden="true" className="text-dim">
              ·
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-accent">3</span>
              Publica tu página
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onStartTemplate}
            className="inline-flex h-7 items-center justify-center rounded-[2px] border border-accent bg-accent px-2.5 text-[11px] font-medium text-accent-fg transition hover:border-accent-hover hover:bg-accent-hover"
          >
            Empezar por la plantilla
          </button>
          <button
            type="button"
            onClick={onHide}
            aria-label="Ocultar bienvenida"
            className="inline-flex h-7 items-center gap-1 rounded-[2px] border border-transparent px-2 text-[11px] font-medium text-muted transition hover:border-border hover:bg-surface hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Ocultar
          </button>
        </div>
      </div>
    </div>
  );
}
