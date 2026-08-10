"use client";

import { GlassCard } from "@/components/ui/primitives";
import { useOlympus } from "@/store/olympus-store";

function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AprobacionesPage() {
  const { pendientes, aprobarEntrenador, rechazarEntrenador } = useOlympus();

  return (
    <>
      <div className="mb-[18px] text-[12.5px]" style={{ color: "rgba(255,255,255,0.5)" }}>
        {pendientes.length} solicitudes pendientes de revisión
      </div>

      {pendientes.map((t) => (
        <GlassCard key={t.id} radius={16} padding={16} className="mb-3">
          <div className="mb-3 flex items-center gap-3">
            <div
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
              style={{
                background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
                color: "var(--gold)",
              }}
            >
              {iniciales(t.nombre)}
            </div>
            <div>
              <div className="text-sm font-bold">{t.nombre}</div>
              <div className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                {t.especialidad}
              </div>
            </div>
          </div>
          <div className="mb-3 text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
            Solicitado: {t.fecha}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => aprobarEntrenador(t.id)}
              className="flex-1 cursor-pointer rounded-[10px] p-2.5 text-[12.5px] font-semibold"
              style={{
                background: "rgba(5,150,105,0.12)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--green)",
                border: "1px solid rgba(5,150,105,0.35)",
              }}
            >
              Aprobar
            </button>
            <button
              type="button"
              onClick={() => rechazarEntrenador(t.id)}
              className="flex-1 cursor-pointer rounded-[10px] p-2.5 text-[12.5px] font-semibold"
              style={{
                background: "rgba(220,38,38,0.08)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--red)",
                border: "1px solid rgba(220,38,38,0.25)",
              }}
            >
              Rechazar
            </button>
          </div>
        </GlassCard>
      ))}

      {pendientes.length === 0 && (
        <div
          className="py-10 text-center text-[13px]"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          No hay solicitudes pendientes.
        </div>
      )}
    </>
  );
}
