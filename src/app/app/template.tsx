"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * `template` se vuelve a montar en cada navegación (a diferencia de `layout`),
 * así que sirve para animar el cambio de pantalla dentro del panel.
 */
export default function TransicionPanel({ children }: { children: ReactNode }) {
  const sinMovimiento = useReducedMotion();

  if (sinMovimiento) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
