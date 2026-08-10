"use client";

import { GlassCard } from "@/components/ui/primitives";
import type { Usuario } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function FilaUsuario({
  usuario,
  onToggle,
}: {
  usuario: Usuario;
  onToggle: () => void;
}) {
  return (
    <GlassCard
      radius={14}
      padding={14}
      className="mb-2.5 flex items-center gap-3.5"
    >
      <div
        className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full text-xs font-bold"
        style={{
          background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
          color: "var(--gold)",
        }}
      >
        {iniciales(usuario.nombre)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-bold">{usuario.nombre}</div>
        <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          {usuario.info}
        </div>
        {usuario.entrenador && (
          <div className="mt-0.5 text-[10.5px]" style={{ color: "#9333EA" }}>
            Entrenador/a: {usuario.entrenador}
          </div>
        )}
      </div>

      <span
        className="mr-2 hidden flex-shrink-0 rounded-full px-[9px] py-1 text-[10px] font-bold uppercase sm:inline-block"
        style={{
          color: "#9333EA",
          background: "rgba(147,51,234,0.1)",
          border: "1px solid rgba(147,51,234,0.3)",
        }}
      >
        {usuario.role}
      </span>

      <button
        type="button"
        onClick={onToggle}
        className="flex-shrink-0 cursor-pointer rounded-[9px] px-2.5 py-[7px] text-[11px] font-semibold"
        style={
          usuario.active
            ? {
                background: "rgba(5,150,105,0.12)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--green)",
                border: "1px solid rgba(5,150,105,0.35)",
              }
            : {
                background: "rgba(220,38,38,0.1)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--red)",
                border: "1px solid rgba(220,38,38,0.3)",
              }
        }
      >
        {usuario.active ? "Activo" : "Inactivo"}
      </button>
    </GlassCard>
  );
}

export default function UsuariosPage() {
  const { usuarios, toggleUsuarioActivo } = useOlympus();
  const entrenadores = usuarios.filter((u) => u.role === "entrenador");
  const clientes = usuarios.filter((u) => u.role === "cliente");

  return (
    <>
      <div
        className="mb-3 text-[11px] font-bold uppercase tracking-[1px]"
        style={{ color: "#9333EA" }}
      >
        Entrenadores
      </div>
      {entrenadores.map((u) => (
        <FilaUsuario key={u.id} usuario={u} onToggle={() => toggleUsuarioActivo(u.id)} />
      ))}

      <div
        className="mb-3 mt-6 text-[11px] font-bold uppercase tracking-[1px]"
        style={{ color: "var(--gold)" }}
      >
        Clientes
      </div>
      {clientes.map((u) => (
        <FilaUsuario key={u.id} usuario={u} onToggle={() => toggleUsuarioActivo(u.id)} />
      ))}
    </>
  );
}
