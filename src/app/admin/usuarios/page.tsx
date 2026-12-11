"use client";

import { useState } from "react";
import { GlassCard, ModalCard, ModalOverlay } from "@/components/ui/primitives";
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
  onResetearPassword,
}: {
  usuario: Usuario;
  onToggle: () => void;
  onResetearPassword: () => void;
}) {
  return (
    <GlassCard radius={14} padding={14} className="mb-2.5">
      <div className="flex items-center gap-3.5">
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
          {usuario.email && (
            <div
              className="truncate text-[10.5px]"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              {usuario.email}
            </div>
          )}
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
          className="hidden flex-shrink-0 rounded-full px-[9px] py-1 text-[10px] font-bold uppercase sm:inline-block"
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
      </div>

      <div className="mt-2.5 flex gap-2 pl-[50px]">
        {usuario.telefono && (
          <a
            href={`https://wa.me/${usuario.telefono}`}
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer rounded-[9px] px-2.5 py-[6px] text-[10.5px] font-semibold"
            style={{
              background: "rgba(5,150,105,0.1)",
              border: "1px solid rgba(5,150,105,0.3)",
              color: "var(--green-bright)",
            }}
          >
            WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={onResetearPassword}
          className="cursor-pointer rounded-[9px] px-2.5 py-[6px] text-[10.5px] font-semibold"
          style={{
            background: "rgba(212,175,55,0.1)",
            border: "1px solid rgba(212,175,55,0.3)",
            color: "var(--gold)",
          }}
        >
          Resetear contraseña
        </button>
      </div>
    </GlassCard>
  );
}

export default function UsuariosPage() {
  const { usuarios, toggleUsuarioActivo, resetearPassword } = useOlympus();
  const entrenadores = usuarios.filter((u) => u.role === "entrenador");
  const clientes = usuarios.filter((u) => u.role === "cliente");

  const [usuarioReseteo, setUsuarioReseteo] = useState<Usuario | null>(null);
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [guardando, setGuardando] = useState(false);

  const confirmarReseteo = async () => {
    if (!usuarioReseteo || nuevaPassword.length < 6) return;
    setGuardando(true);
    const ok = await resetearPassword(usuarioReseteo.id, nuevaPassword);
    setGuardando(false);
    if (ok) {
      setUsuarioReseteo(null);
      setNuevaPassword("");
    }
  };

  return (
    <>
      <div
        className="mb-3 text-[11px] font-bold uppercase tracking-[1px]"
        style={{ color: "#9333EA" }}
      >
        Entrenadores
      </div>
      {entrenadores.map((u) => (
        <FilaUsuario
          key={u.id}
          usuario={u}
          onToggle={() => toggleUsuarioActivo(u.id)}
          onResetearPassword={() => setUsuarioReseteo(u)}
        />
      ))}

      <div
        className="mb-3 mt-6 text-[11px] font-bold uppercase tracking-[1px]"
        style={{ color: "var(--gold)" }}
      >
        Clientes
      </div>
      {clientes.map((u) => (
        <FilaUsuario
          key={u.id}
          usuario={u}
          onToggle={() => toggleUsuarioActivo(u.id)}
          onResetearPassword={() => setUsuarioReseteo(u)}
        />
      ))}

      {usuarioReseteo && (
        <ModalOverlay
          onClose={() => {
            setUsuarioReseteo(null);
            setNuevaPassword("");
          }}
        >
          <ModalCard maxWidth={360}>
            <div className="mb-1.5 text-[15px] font-extrabold">Resetear contraseña</div>
            <div className="mb-4 text-[12.5px]" style={{ color: "var(--gold)" }}>
              {usuarioReseteo.nombre}
            </div>
            <label className="label-xs" htmlFor="nueva-password">
              Contraseña nueva
            </label>
            <input
              id="nueva-password"
              type="text"
              placeholder="Mínimo 6 caracteres"
              className="field-sm my-1.5 mb-4"
              style={{ padding: 11, fontSize: 13 }}
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={confirmarReseteo}
              disabled={guardando || nuevaPassword.length < 6}
              className="btn-ios w-full p-3.5 text-sm"
              style={{ opacity: guardando || nuevaPassword.length < 6 ? 0.6 : 1 }}
            >
              {guardando ? "Guardando…" : "Guardar y pasarle esta contraseña"}
            </button>
          </ModalCard>
        </ModalOverlay>
      )}
    </>
  );
}
