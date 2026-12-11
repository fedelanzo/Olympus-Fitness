"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BackLink, GlassCard } from "@/components/ui/primitives";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

interface PerfilReal {
  nombre: string;
  telefono: string;
  email: string;
  estadoPago: "pagado" | "pendiente" | "sin_registro";
}

const PERFIL_VACIO: PerfilReal = {
  nombre: "",
  telefono: "",
  email: "",
  estadoPago: "sin_registro",
};

const ESTADO_PAGO_TEXTO = {
  pagado: "Pago al día",
  pendiente: "Pago pendiente",
  sin_registro: "Sin registro este mes",
} as const;

export default function PerfilClientePage() {
  const router = useRouter();
  const { showToast, cerrarSesion } = useOlympus();

  const [perfil, setPerfil] = useState(PERFIL_VACIO);
  const [nombreForm, setNombreForm] = useState("");
  const [telefonoForm, setTelefonoForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const uid = session.user.id;

    const { data: miPerfil } = await supabase
      .from("perfiles")
      .select("nombre, apellido, telefono")
      .eq("id", uid)
      .single();

    const hoy = new Date();
    const { data: pago } = await supabase
      .from("pagos")
      .select("estado")
      .eq("cliente_id", uid)
      .eq("mes", hoy.getMonth() + 1)
      .eq("anio", hoy.getFullYear())
      .maybeSingle();

    const nombreCompleto = miPerfil
      ? [miPerfil.nombre, miPerfil.apellido].filter(Boolean).join(" ")
      : "";

    setPerfil({
      nombre: nombreCompleto,
      telefono: miPerfil?.telefono ?? "",
      email: session.user.email ?? "",
      estadoPago: pago?.estado ?? "sin_registro",
    });
    setNombreForm(nombreCompleto);
    setTelefonoForm(miPerfil?.telefono ?? "");
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const guardarCambios = async () => {
    setGuardando(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setGuardando(false);
      return;
    }
    const { error } = await supabase
      .from("perfiles")
      .update({ nombre: nombreForm, telefono: telefonoForm || null })
      .eq("id", session.user.id);
    setGuardando(false);
    if (error) {
      showToast("No se pudieron guardar los cambios");
      return;
    }
    showToast("Cambios guardados");
    await cargar();
  };

  const iniciales = perfil.nombre
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutina">Rutina</BackLink>

      <div className="mb-[26px] mt-5 text-center">
        <div
          className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full text-[26px] font-bold"
          style={{
            background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
            border: "2px solid rgba(212,175,55,0.4)",
            color: "var(--gold)",
          }}
        >
          {iniciales || "?"}
        </div>
        <div className="text-[19px] font-bold">{perfil.nombre || "—"}</div>
        <div className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          {perfil.email}
        </div>
      </div>

      <GlassCard radius={18} padding={18} className="mb-4">
        <div className="flex items-center justify-between">
          <div className="label-xs">Estado de pago (este mes)</div>
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
            style={
              perfil.estadoPago === "pagado"
                ? {
                    background: "rgba(5,150,105,0.12)",
                    border: "1px solid rgba(5,150,105,0.35)",
                    color: "var(--green)",
                  }
                : perfil.estadoPago === "pendiente"
                  ? {
                      background: "rgba(212,175,55,0.12)",
                      border: "1px solid rgba(212,175,55,0.35)",
                      color: "var(--gold)",
                    }
                  : {
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "rgba(255,255,255,0.5)",
                    }
            }
          >
            {ESTADO_PAGO_TEXTO[perfil.estadoPago]}
          </div>
        </div>
      </GlassCard>

      <label className="label-xs" htmlFor="nombre">
        Nombre
      </label>
      <input
        id="nombre"
        className="field my-1.5 mb-3.5"
        value={nombreForm}
        onChange={(e) => setNombreForm(e.target.value)}
      />

      <label className="label-xs" htmlFor="tel">
        Teléfono
      </label>
      <input
        id="tel"
        className="field my-1.5 mb-[22px]"
        value={telefonoForm}
        onChange={(e) => setTelefonoForm(e.target.value)}
      />

      <button
        type="button"
        onClick={guardarCambios}
        disabled={guardando}
        className="mb-3 w-full cursor-pointer rounded-xl p-[13px] text-[13.5px] font-semibold disabled:opacity-60"
        style={{
          background: "rgba(212,175,55,0.1)",
          backdropFilter: "blur(12px) saturate(1.3)",
          color: "var(--gold)",
          border: "1px solid rgba(212,175,55,0.35)",
        }}
      >
        {guardando ? "Guardando…" : "Guardar cambios"}
      </button>

      <button
        type="button"
        onClick={async () => {
          await cerrarSesion();
          router.push("/");
        }}
        className="block w-full rounded-xl p-[13px] text-center text-[13.5px] font-semibold"
        style={{
          background: "transparent",
          color: "rgba(255,255,255,0.5)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        Cerrar sesión
      </button>
    </div>
  );
}
