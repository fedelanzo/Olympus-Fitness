"use client";

import { useState } from "react";
import {
  GlassCard,
  ModalCard,
  ModalOverlay,
  ScreenTitle,
} from "@/components/ui/primitives";
import { DEMO_TODAY, turnosDisponibilidad } from "@/lib/data";
import {
  DIAS_LARGOS,
  MESES_LARGOS,
  fmtMesAnio,
  grillaMes,
  parseISO,
} from "@/lib/fecha";
import { useOlympus } from "@/store/olympus-store";

const CABECERAS = ["D", "L", "M", "M", "J", "V", "S"];

export default function TurnosPage() {
  const { showToast } = useOlympus();
  const [offsetMes, setOffsetMes] = useState(0);
  const [diaElegido, setDiaElegido] = useState<string | null>(null);
  const [franjaElegida, setFranjaElegida] = useState<string | null>(null);

  const hoy = parseISO(DEMO_TODAY);
  const ref = new Date(hoy.getFullYear(), hoy.getMonth() + offsetMes, 1);
  const celdas = grillaMes(ref.getFullYear(), ref.getMonth());

  const confirmar = () => {
    showToast("Turno reservado");
    setDiaElegido(null);
    setFranjaElegida(null);
  };

  const etiquetaDia = (() => {
    if (!diaElegido) return "";
    const d = parseISO(diaElegido);
    return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`;
  })();

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <div className="mb-5 pr-24">
        <ScreenTitle>Mis turnos</ScreenTitle>
      </div>

      <GlassCard radius={20} padding={18} className="mb-[18px]">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setOffsetMes((o) => o - 1)}
            className="cursor-pointer px-2.5 py-1 text-base"
            style={{ color: "rgba(255,255,255,0.5)" }}
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <div className="text-[14.5px] font-bold">{fmtMesAnio(ref)}</div>
          <button
            type="button"
            onClick={() => setOffsetMes((o) => o + 1)}
            className="cursor-pointer px-2.5 py-1 text-base"
            style={{ color: "rgba(255,255,255,0.5)" }}
            aria-label="Mes siguiente"
          >
            ›
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1.5">
          {CABECERAS.map((d, i) => (
            <div
              key={i}
              className="text-center text-[10px] font-bold"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {celdas.map((c) => {
            if (c.blank) return <div key={c.key} />;
            const disponible = Boolean(turnosDisponibilidad[c.iso]);
            const seleccionado = diaElegido === c.iso;
            return (
              <button
                key={c.key}
                type="button"
                disabled={!disponible}
                onClick={() => {
                  setDiaElegido(c.iso);
                  setFranjaElegida(null);
                }}
                className="flex aspect-square items-center justify-center rounded-[10px] text-[12.5px] font-semibold"
                style={{
                  background: seleccionado
                    ? "linear-gradient(135deg,rgba(212,175,55,0.35),rgba(212,175,55,0.15))"
                    : disponible
                      ? "linear-gradient(135deg,rgba(212,175,55,0.14),rgba(212,175,55,0.04))"
                      : "rgba(255,255,255,0.03)",
                  border: disponible
                    ? "1px solid rgba(212,175,55,0.4)"
                    : "1px solid rgba(255,255,255,0.06)",
                  color: disponible ? "var(--gold)" : "rgba(255,255,255,0.3)",
                  cursor: disponible ? "pointer" : "default",
                }}
              >
                {c.dia}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-center gap-1.5">
          <span
            className="inline-block h-[9px] w-[9px] rounded-[3px]"
            style={{
              background: "rgba(212,175,55,0.25)",
              border: "1px solid rgba(212,175,55,0.5)",
            }}
          />
          <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.5)" }}>
            Días con horarios disponibles
          </span>
        </div>
      </GlassCard>

      {diaElegido && (
        <ModalOverlay onClose={() => setDiaElegido(null)}>
          <ModalCard>
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[14.5px] font-extrabold capitalize">{etiquetaDia}</div>
              <button
                type="button"
                onClick={() => setDiaElegido(null)}
                className="cursor-pointer text-base"
                style={{ color: "rgba(255,255,255,0.5)" }}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <div className="label-xs mb-2.5 block">Horarios disponibles</div>
            <div className="mb-[18px] flex flex-wrap gap-2">
              {(turnosDisponibilidad[diaElegido] ?? []).map((f) => {
                const activo = franjaElegida === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFranjaElegida(f)}
                    className="cursor-pointer rounded-full px-4 py-2.5 text-[13px] font-semibold text-white"
                    style={{
                      background: activo
                        ? "rgba(212,175,55,0.25)"
                        : "rgba(255,255,255,0.05)",
                      border: activo
                        ? "1px solid rgba(212,175,55,0.55)"
                        : "1px solid rgba(255,255,255,0.12)",
                    }}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={confirmar}
              className="btn-ios w-full p-3.5 text-sm"
            >
              Confirmar turno
            </button>
          </ModalCard>
        </ModalOverlay>
      )}
    </div>
  );
}
