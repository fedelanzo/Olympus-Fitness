"use client";

import { useState, type ReactNode } from "react";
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
  const [turnoConfirmado, setTurnoConfirmado] = useState<{ fecha: string; hora: string } | null>(
    null,
  );

  const hoy = parseISO(DEMO_TODAY);
  const refActual = new Date(hoy.getFullYear(), hoy.getMonth() + offsetMes, 1);
  const refSiguiente = new Date(hoy.getFullYear(), hoy.getMonth() + offsetMes + 1, 1);
  const esDiaConfirmado = turnoConfirmado?.fecha === diaElegido;

  const confirmar = () => {
    if (!diaElegido || !franjaElegida) return;
    setTurnoConfirmado({ fecha: diaElegido, hora: franjaElegida });
    showToast("Turno reservado");
    setDiaElegido(null);
    setFranjaElegida(null);
  };

  const cancelarTurno = () => {
    setTurnoConfirmado(null);
    showToast("Turno cancelado");
    setDiaElegido(null);
  };

  const etiquetaDia = (() => {
    if (!diaElegido) return "";
    const d = parseISO(diaElegido);
    return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`;
  })();

  const elegirDia = (iso: string) => {
    setDiaElegido(iso);
    setFranjaElegida(null);
  };

  const renderMes = (ref: Date, navIzq: ReactNode, navDer: ReactNode) => {
    const celdas = grillaMes(ref.getFullYear(), ref.getMonth());
    return (
      <GlassCard radius={20} padding={18} className="mb-[18px]">
        <div className="mb-4 flex items-center justify-between">
          {navIzq ?? <div className="w-[26px]" />}
          <div className="text-[14.5px] font-bold">{fmtMesAnio(ref)}</div>
          {navDer ?? <div className="w-[26px]" />}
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
            const confirmado = turnoConfirmado?.fecha === c.iso;
            return (
              <button
                key={c.key}
                type="button"
                disabled={!disponible}
                onClick={() => elegirDia(c.iso)}
                className="flex aspect-square items-center justify-center rounded-[10px] text-[12.5px] font-semibold"
                style={{
                  background: confirmado
                    ? "linear-gradient(135deg,rgba(5,150,105,0.4),rgba(5,150,105,0.18))"
                    : seleccionado
                      ? "linear-gradient(135deg,rgba(212,175,55,0.35),rgba(212,175,55,0.15))"
                      : disponible
                        ? "linear-gradient(135deg,rgba(212,175,55,0.14),rgba(212,175,55,0.04))"
                        : "rgba(255,255,255,0.03)",
                  border: confirmado
                    ? "1px solid rgba(16,185,129,0.6)"
                    : disponible
                      ? "1px solid rgba(212,175,55,0.4)"
                      : "1px solid rgba(255,255,255,0.06)",
                  color: confirmado ? "var(--green-bright)" : disponible ? "var(--gold)" : "rgba(255,255,255,0.3)",
                  cursor: disponible ? "pointer" : "default",
                }}
              >
                {c.dia}
              </button>
            );
          })}
        </div>
      </GlassCard>
    );
  };

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <div className="mb-5 flex items-center justify-between">
        <ScreenTitle>Mis turnos</ScreenTitle>
        <div className="flex items-center gap-1.5">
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
      </div>

      {renderMes(
        refActual,
        <button
          type="button"
          onClick={() => setOffsetMes((o) => o - 1)}
          className="cursor-pointer px-2.5 py-1 text-base"
          style={{ color: "rgba(255,255,255,0.5)" }}
          aria-label="Mes anterior"
        >
          ‹
        </button>,
        null,
      )}

      {renderMes(
        refSiguiente,
        null,
        <button
          type="button"
          onClick={() => setOffsetMes((o) => o + 1)}
          className="cursor-pointer px-2.5 py-1 text-base"
          style={{ color: "rgba(255,255,255,0.5)" }}
          aria-label="Mes siguiente"
        >
          ›
        </button>,
      )}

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
            {esDiaConfirmado && turnoConfirmado ? (
              <>
                <div className="label-xs mb-2.5 block">Tu turno confirmado</div>
                <div
                  className="mb-[18px] flex items-center justify-between rounded-full px-4 py-2.5"
                  style={{
                    background: "rgba(5,150,105,0.16)",
                    border: "1px solid rgba(16,185,129,0.45)",
                  }}
                >
                  <span className="text-[13.5px] font-semibold" style={{ color: "var(--green-bright)" }}>
                    {turnoConfirmado.hora}
                  </span>
                  <button
                    type="button"
                    onClick={cancelarTurno}
                    aria-label="Cancelar turno"
                    className="cursor-pointer text-base"
                    style={{ color: "var(--red-soft)" }}
                  >
                    ✕
                  </button>
                </div>
              </>
            ) : (
              <>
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
                  disabled={!franjaElegida}
                  className="btn-ios w-full p-3.5 text-sm"
                  style={{ opacity: franjaElegida ? 1 : 0.5 }}
                >
                  Confirmar turno
                </button>
              </>
            )}
          </ModalCard>
        </ModalOverlay>
      )}
    </div>
  );
}
