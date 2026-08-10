"use client";

import { ClienteHome } from "@/components/paneles/cliente-home";
import { EntrenadorPanel } from "@/components/paneles/entrenador-panel";
import { useOlympus } from "@/store/olympus-store";

export default function InicioPage() {
  const { rol } = useOlympus();
  return rol === "entrenador" ? <EntrenadorPanel /> : <ClienteHome />;
}
