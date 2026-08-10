"use client";

import type { CSSProperties, ReactNode } from "react";

/** Salida tipo expo-out: arranca rápido y frena suave, como un tambor. */
const CURVA = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Texto que sube desde abajo detrás de una máscara, tipo odómetro.
 * Se dispara cuando el elemento pasa a estar activo en la rueda.
 *
 * Usa transiciones CSS a propósito: son más baratas que animar decenas
 * de nodos con JS y respetan `prefers-reduced-motion` desde la hoja de estilos.
 */
export function TextoRuleta({
  children,
  activo,
  retraso = 0,
  className,
  style,
}: {
  children: ReactNode;
  activo: boolean;
  /** Segundos de espera, para escalonar varias líneas. */
  retraso?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className="block overflow-hidden"
      style={{ paddingBottom: "0.14em", marginBottom: "-0.14em" }}
    >
      <span
        className={`ruleta ${className ?? ""}`}
        style={{
          display: "block",
          transform: activo ? "translateY(0)" : "translateY(115%)",
          opacity: activo ? 1 : 0,
          transition: `transform 0.55s ${CURVA}, opacity 0.4s ease, font-size 0.32s ease-out`,
          transitionDelay: activo ? `${retraso}s, ${retraso}s` : "0s, 0s",
          willChange: "transform",
          ...style,
        }}
      >
        {children}
      </span>
    </span>
  );
}
