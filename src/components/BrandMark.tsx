import type { SVGProps } from "react";

interface BrandMarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Tamaño en píxeles del cuadrado del SVG. */
  size?: number;
  /** Si se pasa, el SVG se anuncia como imagen con este título. */
  title?: string;
}

/**
 * Marca de Pauta: una P en trazo cuyo tronco es un riel con marcas de hora y
 * una línea de "ahora" en ultramar. Sin caja, sin letra A.
 */
export function BrandMark({ size = 28, title, className, ...props }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {/* Riel vertical con marcas de hora */}
      <path d="M10 4.5V27.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
      <path d="M5.5 9.5H10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.75 14H10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 22.5H10" stroke="currentColor" strokeWidth="1.5" />
      {/* Arco de la P */}
      <path
        d="M10 6.5H17.25C20.4256 6.5 23 9.07437 23 12.25C23 15.4256 20.4256 18 17.25 18H10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
      {/* Línea "ahora" */}
      <path d="M10 27.5H26" stroke="var(--accent, #1F3BFF)" strokeWidth="2.25" strokeLinecap="square" />
    </svg>
  );
}
