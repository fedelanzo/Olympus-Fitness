"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { IconSalir } from "@/components/ui/icons";
import { useOlympus } from "@/store/olympus-store";

/**
 * Botón de salida global. Va montado en los layouts (no en cada pantalla)
 * para que esté siempre en el mismo lugar y con el mismo diseño.
 *
 * Arriba a la derecha a propósito: cerrar sesión es una acción poco frecuente
 * y conviene que quede fuera del alcance del pulgar, lejos de los controles
 * que se usan todo el tiempo.
 */
export function BotonSalir() {
  const router = useRouter();
  const { cerrarSesion } = useOlympus();

  const salir = async () => {
    await cerrarSesion();
    router.push("/");
  };

  return (
    <motion.button
      type="button"
      onClick={salir}
      whileTap={{ scale: 0.94 }}
      aria-label="Cerrar sesión"
      className="glass fixed right-4 top-4 z-50 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11.5px] font-semibold tracking-[0.3px]"
      style={{ border: "1px solid rgba(220,38,38,0.4)", color: "#F87171" }}
    >
      <IconSalir />
      Salir
    </motion.button>
  );
}
