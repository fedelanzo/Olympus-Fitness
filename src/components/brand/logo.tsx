"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";

/**
 * Logo institucional de Olympus Fitness (emblema circular dorado).
 * No confundir con las etapas de `public/brand/progreso/`, que son la
 * ilustración de la mecánica de avance del hub del cliente.
 */
export const LOGO_SRC = "/brand/olympus-logo.png";
const LOGO_W = 496;
const LOGO_H = 496;

const LOGO_FILTER =
  "drop-shadow(0 30px 60px rgba(212,175,55,0.25)) drop-shadow(0 10px 24px rgba(109,40,217,0.3))";

/** Logo del héroe con tilt 3D siguiendo el mouse (landing). */
export function LogoTilt({ size = 400 }: { size?: number }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ rx: (py - 0.5) * -16, ry: (px - 0.5) * 16 });
  };

  return (
    <div
      style={{ perspective: 900, width: size, height: size, maxWidth: "100%" }}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <Image
        src={LOGO_SRC}
        alt="Olympus Fitness"
        width={LOGO_W}
        height={LOGO_H}
        priority
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 0.2s ease-out",
          filter: LOGO_FILTER,
        }}
      />
    </div>
  );
}

/** Marca chica para headers y footers. */
export function LogoMark({
  size = 42,
  priority = false,
}: {
  size?: number;
  priority?: boolean;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt="Olympus Fitness"
      width={LOGO_W}
      height={LOGO_H}
      priority={priority}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}
