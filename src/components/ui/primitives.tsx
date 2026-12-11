"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/* ---------------------------------------------------------------- Blobs --- */

export function Blob({
  color = "rgba(109,40,217,0.35)",
  size = 500,
  blur = 40,
  style,
  float,
}: {
  color?: string;
  size?: number;
  blur?: number;
  style?: CSSProperties;
  float?: 1 | 2;
}) {
  return (
    <div
      aria-hidden
      className={float === 1 ? "anim-float" : float === 2 ? "anim-float-2" : undefined}
      style={{
        position: "absolute",
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color}, transparent 70%)`,
        filter: `blur(${blur}px)`,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}

/* ---------------------------------------------------------------- Cards --- */

export function GlassCard({
  children,
  className = "",
  style,
  radius = 22,
  padding = 20,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  radius?: number;
  padding?: number | string;
}) {
  return (
    <div
      className={`glass ${className}`}
      style={{ borderRadius: radius, padding, ...style }}
    >
      {children}
    </div>
  );
}

export function SoftCard({
  children,
  className = "",
  style,
  radius = 16,
  padding = 14,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  radius?: number;
  padding?: number | string;
  onClick?: () => void;
}) {
  return (
    <div
      className={`glass-soft ${className}`}
      style={{ borderRadius: radius, padding, ...style }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------- Tipografía */

export function ScreenTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="m-0 text-[21px] font-extrabold leading-tight">{children}</h1>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="text-xs"
      style={{ color: "rgba(255,255,255,0.4)" }}
    >
      ‹ {children}
    </Link>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="label-xs">{children}</span>;
}

export function Tag({
  children,
  color = "var(--gold)",
  bg,
  border,
}: {
  children: ReactNode;
  color?: string;
  bg?: string;
  border?: string;
}) {
  return (
    <span
      className="inline-block rounded-full px-[9px] py-[3px] text-[10px] font-bold uppercase tracking-[0.5px]"
      style={{
        color,
        background: bg ?? "rgba(212,175,55,0.1)",
        border: border ?? "1px solid rgba(212,175,55,0.3)",
        backdropFilter: "blur(12px)",
      }}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------- Avatares --- */

export function Avatar({
  iniciales,
  size = 42,
  fontSize,
}: {
  iniciales: string;
  size?: number;
  fontSize?: number;
}) {
  return (
    <div
      className="flex flex-shrink-0 items-center justify-center rounded-full font-bold"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
        border: "1.5px solid rgba(212,175,55,0.4)",
        color: "var(--gold)",
        fontSize: fontSize ?? Math.round(size / 3.2),
      }}
    >
      {iniciales}
    </div>
  );
}

/* --------------------------------------------------------------- Modales --- */

export function ModalOverlay({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full">
        {children}
      </div>
    </div>
  );
}

export function ModalCard({
  children,
  maxWidth = 340,
}: {
  children: ReactNode;
  maxWidth?: number;
}) {
  return (
    <div
      className="mx-auto w-full rounded-[22px] p-[22px] anim-fade-up"
      style={{
        maxWidth,
        background:
          "linear-gradient(135deg,rgba(30,30,34,0.85),rgba(15,15,17,0.85))",
        backdropFilter: "blur(30px) saturate(1.6)",
        border: "1px solid rgba(255,255,255,0.15)",
        boxShadow:
          "0 30px 60px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.15)",
      }}
    >
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- Chips --- */

export function Chip({
  activo,
  onClick,
  children,
  accent = "gold",
  grupo = "chip",
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
  accent?: "gold" | "violet";
  /** Identifica el grupo para que la píldora viaje sólo entre chips hermanos. */
  grupo?: string;
}) {
  const color = accent === "gold" ? "212,175,55" : "147,51,234";
  const sinMovimiento = useReducedMotion();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className="relative flex-shrink-0 cursor-pointer rounded-full px-[14px] py-[8px] text-[12px] font-semibold"
      style={{
        background: activo && sinMovimiento ? `rgba(${color},0.15)` : "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
        color: activo
          ? accent === "gold"
            ? "var(--gold)"
            : "#C084FC"
          : "rgba(255,255,255,0.55)",
        transition: "color 0.25s ease",
      }}
    >
      {activo && !sinMovimiento && (
        <motion.span
          aria-hidden
          layoutId={`pildora-${grupo}`}
          className="absolute inset-0 rounded-full"
          style={{
            background: `rgba(${color},0.15)`,
            border: `1px solid rgba(${color},0.45)`,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 38 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}
