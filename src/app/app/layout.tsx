"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ClienteNav, EntrenadorNav } from "@/components/nav/bottom-nav";
import { BotonSalir } from "@/components/ui/boton-salir";
import { useOlympus } from "@/store/olympus-store";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { rol, hidratado } = useOlympus();
  const router = useRouter();

  // Sin rol elegido no hay panel que mostrar: vuelve a la pantalla de acceso.
  useEffect(() => {
    if (hidratado && rol === null) router.replace("/acceso");
    if (hidratado && rol === "administrador") router.replace("/admin/aprobaciones");
  }, [hidratado, rol, router]);

  if (!hidratado || rol === null || rol === "administrador") return null;

  return (
    <>
      {/* Para el rol cliente, cerrar sesión vive en el desplegable de perfil del nav inferior. */}
      {rol !== "cliente" && <BotonSalir />}
      {children}
      {rol === "cliente" ? <ClienteNav /> : <EntrenadorNav />}
    </>
  );
}
