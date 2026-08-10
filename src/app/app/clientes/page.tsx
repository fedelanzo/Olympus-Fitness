"use client";

import { useState } from "react";
import { ClienteCard } from "@/components/entrenador/cliente-card";
import { BackLink, Chip, ScreenTitle } from "@/components/ui/primitives";
import { clientes, type EstadoCliente } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

type Filtro = "todos" | EstadoCliente;

const FILTROS: [Filtro, string][] = [
  ["todos", "Todos"],
  ["activo", "Activos"],
  ["pausado", "Dados de baja"],
];

export default function ClientesPage() {
  const { bajaClienteIds } = useOlympus();
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [expandido, setExpandido] = useState<number | null>(null);

  const conEstado = clientes.map((c) =>
    bajaClienteIds.includes(c.id) ? { ...c, estado: "pausado" as const } : c,
  );
  const visibles =
    filtro === "todos" ? conEstado : conEstado.filter((c) => c.estado === filtro);

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/inicio">Panel</BackLink>
      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>Clientes</ScreenTitle>
      </div>

      <div className="mb-[18px] flex gap-2 overflow-x-auto no-scrollbar">
        {FILTROS.map(([valor, texto]) => (
          <Chip key={valor} activo={filtro === valor} onClick={() => setFiltro(valor)}>
            {texto}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-[26px] sm:grid-cols-3 lg:grid-cols-4">
        {visibles.map((c) => (
          <ClienteCard
            key={c.id}
            cliente={c}
            expandido={expandido === c.id}
            onToggle={() => setExpandido((prev) => (prev === c.id ? null : c.id))}
          />
        ))}
      </div>

      {visibles.length === 0 && (
        <div className="py-10 text-center text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          No hay clientes en este filtro.
        </div>
      )}
    </div>
  );
}
