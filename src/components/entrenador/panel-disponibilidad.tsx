"use client";

import { useState } from "react";
import { ModalCard, ModalOverlay } from "@/components/ui/primitives";
import { diasSemana, franjasMediaHora } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

export function PanelDisponibilidad({ onClose }: { onClose: () => void }) {
  const {
    disponibilidad,
    agregarDiaDisponibilidad,
    eliminarDiaDisponibilidad,
    toggleFranja,
    showToast,
  } = useOlympus();

  const [pickerAbierto, setPickerAbierto] = useState(false);
  const [carruselAbierto, setCarruselAbierto] = useState<number | null>(null);

  const usados = disponibilidad.map((d) => d.dia);
  const disponibles = diasSemana.filter((d) => !usados.includes(d));

  return (
    <ModalOverlay onClose={onClose}>
      <ModalCard maxWidth={460}>
        <div className="max-h-[70vh] overflow-y-auto">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-[15px] font-extrabold">Disponibilidad semanal</div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer text-base"
              style={{ color: "rgba(255,255,255,0.5)" }}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>

          {disponibilidad.map((sec) => (
            <div
              key={sec.id}
              className="mb-3 rounded-2xl p-3.5"
              style={{
                background:
                  "linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))",
                backdropFilter: "blur(20px) saturate(1.3)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <div className="mb-2 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-full px-3 py-[5px] text-[11px] font-bold uppercase"
                    style={{
                      color: "var(--gold)",
                      background: "rgba(212,175,55,0.1)",
                      border: "1px solid rgba(212,175,55,0.3)",
                    }}
                  >
                    {sec.dia}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCarruselAbierto((prev) => (prev === sec.id ? null : sec.id))
                    }
                    className="h-[30px] w-[30px] flex-shrink-0 cursor-pointer rounded-[9px] text-base font-bold"
                    style={{
                      background: "rgba(147,51,234,0.12)",
                      backdropFilter: "blur(12px) saturate(1.3)",
                      color: "#9333EA",
                      border: "1px solid rgba(147,51,234,0.35)",
                    }}
                    aria-label={`Editar horarios de ${sec.dia}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => eliminarDiaDisponibilidad(sec.id)}
                  className="flex h-[22px] w-[22px] flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    color: "#F87171",
                    background: "rgba(220,38,38,0.12)",
                    border: "1px solid rgba(220,38,38,0.35)",
                  }}
                  aria-label={`Eliminar ${sec.dia}`}
                >
                  ✕
                </button>
              </div>

              <div
                className="mb-1.5 text-[11.5px]"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                {sec.horarios.length
                  ? sec.horarios.join(" · ")
                  : "Sin horarios seleccionados"}
              </div>

              {carruselAbierto === sec.id && (
                <div className="mt-2 grid max-h-[220px] grid-cols-4 gap-1.5 overflow-y-auto">
                  {franjasMediaHora.map((f) => {
                    const activo = sec.horarios.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleFranja(sec.id, f)}
                        className="cursor-pointer rounded-[9px] px-1 py-2 text-center text-[11.5px] font-semibold"
                        style={{
                          background: activo
                            ? "linear-gradient(135deg,rgba(212,175,55,0.35),rgba(212,175,55,0.15))"
                            : "rgba(255,255,255,0.05)",
                          border: activo
                            ? "1px solid rgba(212,175,55,0.55)"
                            : "1px solid rgba(255,255,255,0.12)",
                          color: activo ? "var(--gold)" : "rgba(255,255,255,0.6)",
                        }}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {pickerAbierto ? (
            <div
              className="rounded-2xl p-3.5"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <div className="mb-2.5 flex items-center justify-between">
                <div className="label-xs">Elegí el día</div>
                <button
                  type="button"
                  onClick={() => setPickerAbierto(false)}
                  className="cursor-pointer text-[15px]"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                  aria-label="Cerrar"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {disponibles.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      const id = agregarDiaDisponibilidad(d);
                      setPickerAbierto(false);
                      setCarruselAbierto(id);
                    }}
                    className="cursor-pointer rounded-full px-3.5 py-[9px] text-xs font-semibold"
                    style={{
                      border: "1px solid rgba(212,175,55,0.35)",
                      background: "rgba(212,175,55,0.1)",
                      backdropFilter: "blur(12px) saturate(1.3)",
                      color: "var(--gold)",
                    }}
                  >
                    {d}
                  </button>
                ))}
                {disponibles.length === 0 && (
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>
                    Ya definiste todos los días.
                  </span>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPickerAbierto(true)}
              className="flex h-[70px] w-full cursor-pointer items-center justify-center rounded-2xl"
              style={{
                background:
                  "linear-gradient(135deg,rgba(255,255,255,0.14),rgba(255,255,255,0.03))",
                backdropFilter: "blur(34px) saturate(1.8)",
                border: "1px solid rgba(255,255,255,0.28)",
                boxShadow:
                  "0 20px 40px rgba(0,0,0,0.4),inset 0 1.5px 0 rgba(255,255,255,0.5)",
              }}
              aria-label="Agregar día"
            >
              <span
                className="text-[32px] font-extralight leading-none"
                style={{ color: "rgba(255,255,255,0.85)" }}
              >
                +
              </span>
            </button>
          )}

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                showToast("Disponibilidad guardada");
                onClose();
              }}
              className="cursor-pointer rounded-full px-[22px] py-[11px] text-[13px] font-bold"
              style={{
                background: "rgba(5,150,105,0.18)",
                backdropFilter: "blur(18px) saturate(1.5)",
                border: "1px solid rgba(5,150,105,0.5)",
                boxShadow:
                  "0 8px 20px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.2)",
                color: "#10B981",
              }}
            >
              Guardar disponibilidad
            </button>
          </div>
        </div>
      </ModalCard>
    </ModalOverlay>
  );
}
