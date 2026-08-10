"use client";

import Link from "next/link";
import { BackLink, GlassCard } from "@/components/ui/primitives";
import { clienteDemo } from "@/lib/demo";
import { useOlympus } from "@/store/olympus-store";

export default function PerfilClientePage() {
  const { showToast, setRol } = useOlympus();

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
          {clienteDemo.iniciales}
        </div>
        <div className="text-[19px] font-bold">{clienteDemo.nombre}</div>
        <div className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          {clienteDemo.email}
        </div>
      </div>

      <GlassCard radius={18} padding={18} className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="label-xs mb-1 block">Plan actual</div>
            <div className="text-[14.5px] font-bold" style={{ color: "var(--gold)" }}>
              {clienteDemo.plan}
            </div>
          </div>
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{
              background: "rgba(5,150,105,0.12)",
              border: "1px solid rgba(5,150,105,0.35)",
              color: "var(--green)",
            }}
          >
            Pago al día
          </div>
        </div>
      </GlassCard>

      <Link
        href="/app/progreso"
        className="mb-4 flex items-center justify-between rounded-[18px] px-[18px] py-4 glass"
      >
        <span className="text-[14px] font-semibold">Mi progreso</span>
        <span style={{ color: "var(--gold)" }}>›</span>
      </Link>

      <label className="label-xs" htmlFor="nombre">
        Nombre
      </label>
      <input
        id="nombre"
        className="field my-1.5 mb-3.5"
        defaultValue={clienteDemo.nombre}
      />

      <label className="label-xs" htmlFor="tel">
        Teléfono
      </label>
      <input id="tel" className="field my-1.5 mb-[22px]" defaultValue="+54 9 11 5555-0102" />

      <button
        type="button"
        onClick={() => showToast("Cambios guardados")}
        className="mb-3 w-full cursor-pointer rounded-xl p-[13px] text-[13.5px] font-semibold"
        style={{
          background: "rgba(212,175,55,0.1)",
          backdropFilter: "blur(12px) saturate(1.3)",
          color: "var(--gold)",
          border: "1px solid rgba(212,175,55,0.35)",
        }}
      >
        Guardar cambios
      </button>

      <Link
        href="/"
        onClick={() => setRol(null)}
        className="block w-full rounded-xl p-[13px] text-center text-[13.5px] font-semibold"
        style={{
          background: "transparent",
          color: "rgba(255,255,255,0.5)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        Cerrar sesión
      </Link>
    </div>
  );
}
