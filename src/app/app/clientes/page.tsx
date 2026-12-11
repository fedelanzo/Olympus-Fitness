"use client";

import { useCallback, useEffect, useState } from "react";
import { ClienteCard, type ClienteFicha } from "@/components/entrenador/cliente-card";
import { BackLink, Chip, ScreenTitle } from "@/components/ui/primitives";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

type Filtro = "todos" | "activo" | "pausado";

const FILTROS: [Filtro, string][] = [
  ["todos", "Todos"],
  ["activo", "Activos"],
  ["pausado", "Dados de baja"],
];

export default function ClientesPage() {
  const { showToast } = useOlympus();
  const [clientes, setClientes] = useState<ClienteFicha[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [expandido, setExpandido] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data: filas } = await supabase
      .from("clientes")
      .select("id, objetivo, info_fisica, observaciones, activo")
      .eq("entrenador_id", session.user.id);
    if (!filas || filas.length === 0) {
      setClientes([]);
      return;
    }
    const { data: perfiles } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido, telefono")
      .in(
        "id",
        filas.map((c) => c.id),
      );
    const perfilPorId = new Map((perfiles ?? []).map((p) => [p.id, p]));
    setClientes(
      filas.map((c) => {
        const perfil = perfilPorId.get(c.id);
        return {
          id: c.id,
          nombre: perfil ? [perfil.nombre, perfil.apellido].filter(Boolean).join(" ") : "",
          telefono: perfil?.telefono ?? null,
          objetivo: c.objetivo ?? "",
          infoFisica: c.info_fisica ?? "",
          observaciones: c.observaciones ?? "",
          activo: c.activo,
        };
      }),
    );
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const guardarFicha = async (
    id: string,
    datos: { objetivo: string; infoFisica: string; observaciones: string },
  ) => {
    const { error } = await supabase
      .from("clientes")
      .update({
        objetivo: datos.objetivo || null,
        info_fisica: datos.infoFisica || null,
        observaciones: datos.observaciones || null,
      })
      .eq("id", id);
    if (error) {
      showToast("No se pudo guardar la ficha");
      return;
    }
    setClientes((prev) => prev.map((c) => (c.id === id ? { ...c, ...datos } : c)));
    showToast("Ficha actualizada");
  };

  const darDeBaja = async (id: string) => {
    const cliente = clientes.find((c) => c.id === id);
    if (!cliente) return;
    const { error } = await supabase
      .from("clientes")
      .update({ activo: !cliente.activo })
      .eq("id", id);
    if (error) {
      showToast("No se pudo actualizar el estado");
      return;
    }
    setClientes((prev) =>
      prev.map((c) => (c.id === id ? { ...c, activo: !c.activo } : c)),
    );
    showToast(cliente.activo ? "Cliente dado de baja" : "Cliente reactivado");
  };

  const visibles =
    filtro === "todos"
      ? clientes
      : clientes.filter((c) => (filtro === "activo") === c.activo);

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
            onGuardarFicha={(datos) => guardarFicha(c.id, datos)}
            onDarDeBaja={() => darDeBaja(c.id)}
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
