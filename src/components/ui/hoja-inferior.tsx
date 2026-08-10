"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Panel que sube desde el borde inferior. Se puede cerrar arrastrándolo
 * hacia abajo o tocando el fondo.
 */
export function HojaInferior({
  abierta,
  onClose,
  titulo,
  children,
}: {
  abierta: boolean;
  onClose: () => void;
  titulo: string;
  children: ReactNode;
}) {
  const sinMovimiento = useReducedMotion();

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.6)" }}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[61] max-h-[85vh] overflow-y-auto rounded-t-3xl px-5 pb-8 pt-[18px]"
            style={{
              background: "rgba(10,10,10,0.98)",
              backdropFilter: "blur(24px)",
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
            initial={sinMovimiento ? { opacity: 0 } : { y: "100%" }}
            animate={sinMovimiento ? { opacity: 1 } : { y: 0 }}
            exit={sinMovimiento ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            drag={sinMovimiento ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 550) onClose();
            }}
          >
            <div
              className="mx-auto mb-4 h-1 w-9 rounded-sm"
              style={{ background: "rgba(255,255,255,0.2)" }}
            />
            <h2 className="m-0 mb-4 text-[17px] font-extrabold">{titulo}</h2>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
