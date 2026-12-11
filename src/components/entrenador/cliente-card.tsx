"use client";

import { useState } from "react";
import { IconWhatsapp } from "@/components/ui/icons";
import { fmtCorto } from "@/lib/fecha";
import { resumenPago } from "@/lib/pagos";
import { useOlympus } from "@/store/olympus-store";

export interface ClienteFicha {
  id: string;
  nombre: string;
  telefono: string | null;
  objetivo: string;
  infoFisica: string;
  observaciones: string;
  activo: boolean;
}

const GLASS_SHADOW =
  "0 14px 42px rgba(0,0,0,0.5),0 26px 60px rgba(109,40,217,0.2),inset 0 1px 0 rgba(255,255,255,0.16)";

export function ClienteCard({
  cliente,
  expandido,
  onToggle,
  onGuardarFicha,
  onDarDeBaja,
}: {
  cliente: ClienteFicha;
  expandido: boolean;
  onToggle: () => void;
  onGuardarFicha: (datos: {
    objetivo: string;
    infoFisica: string;
    observaciones: string;
  }) => void;
  onDarDeBaja: () => void;
}) {
  const { pagos, rutinas } = useOlympus();
  const [rutinaAbierta, setRutinaAbierta] = useState(false);
  const [deudaAbierta, setDeudaAbierta] = useState(false);
  const [historialAbierto, setHistorialAbierto] = useState(false);
  const [editandoFicha, setEditandoFicha] = useState(false);
  const [formFicha, setFormFicha] = useState({
    objetivo: cliente.objetivo,
    infoFisica: cliente.infoFisica,
    observaciones: cliente.observaciones,
  });

  const iniciales = cliente.nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const pago = resumenPago(cliente.nombre, pagos);
  const rutinaActiva = rutinas.find((r) => r.asignados.includes(cliente.nombre));

  const ejerciciosActivos = rutinaActiva?.ejercicios ?? [];

  const proximas = rutinas
    .filter((r) => !rutinaActiva || r.id !== rutinaActiva.id)
    .slice(0, 2)
    .map((r, i) => {
      const d = new Date();
      d.setDate(d.getDate() + 7 * (i + 1));
      return { id: r.id, nombre: r.nombre, fecha: fmtCorto(d) };
    });

  const guardarFicha = () => {
    onGuardarFicha(formFicha);
    setEditandoFicha(false);
  };

  if (!expandido) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="glass mx-auto w-full cursor-pointer rounded-2xl px-2 py-3.5 transition-shadow"
        style={{ maxWidth: 198, boxShadow: GLASS_SHADOW + pago.glow }}
      >
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-4 text-center sm:min-h-[285px]">
          <div
            className="flex flex-shrink-0 items-center justify-center rounded-full font-bold"
            style={{
              width: 101,
              height: 101,
              maxWidth: "100%",
              background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
              border: "2px solid rgba(212,175,55,0.4)",
              color: "var(--gold)",
              fontSize: 26,
            }}
          >
            {iniciales}
          </div>
          <div className="max-w-full truncate text-[18px] font-bold">{cliente.nombre}</div>
        </div>
      </button>
    );
  }

  return (
    <div
      className="glass col-span-full w-full rounded-2xl px-2 py-3.5 anim-fade-up"
      style={{ boxShadow: GLASS_SHADOW + pago.glow }}
    >
      <div className="px-2">
        <div className="mb-4 flex items-start gap-3.5">
          <button
            type="button"
            onClick={onToggle}
            className="flex h-[52px] w-[52px] flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-bold"
            style={{
              background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
              border: "1.5px solid rgba(212,175,55,0.4)",
              color: "var(--gold)",
            }}
            aria-label="Contraer ficha"
          >
            {iniciales}
          </button>
          <div className="flex-1">
            <div className="text-[15.5px] font-extrabold">{cliente.nombre}</div>
            {!cliente.activo && (
              <div className="text-xs" style={{ color: "var(--red)" }}>
                Dado de baja
              </div>
            )}
          </div>
          {cliente.telefono && (
            <a
              href={`https://wa.me/${cliente.telefono}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Escribirle por WhatsApp a ${cliente.nombre}`}
              className="flex h-[34px] w-[34px] flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-base"
              style={{
                background: "rgba(5,150,105,0.12)",
                border: "1px solid rgba(5,150,105,0.4)",
                color: "var(--green-bright)",
              }}
            >
              <IconWhatsapp size={16} />
            </a>
          )}
          <button
            type="button"
            onClick={onDarDeBaja}
            className="flex-shrink-0 cursor-pointer rounded-full px-3 py-[7px] text-[10.5px] font-semibold"
            style={{
              background: cliente.activo ? "rgba(220,38,38,0.12)" : "rgba(5,150,105,0.12)",
              backdropFilter: "blur(12px) saturate(1.3)",
              border: cliente.activo
                ? "1px solid rgba(220,38,38,0.4)"
                : "1px solid rgba(5,150,105,0.4)",
              boxShadow: cliente.activo
                ? "0 4px 14px rgba(220,38,38,0.2),inset 0 1px 0 rgba(255,255,255,0.1)"
                : "0 4px 14px rgba(5,150,105,0.2),inset 0 1px 0 rgba(255,255,255,0.1)",
              color: cliente.activo ? "#F87171" : "var(--green)",
            }}
          >
            {cliente.activo ? "Dar de baja" : "Reactivar"}
          </button>
        </div>

        <div
          className="mb-3 rounded-[14px] p-3.5"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <div
              className="text-[10px] font-bold uppercase tracking-[0.5px]"
              style={{ color: "var(--gold)" }}
            >
              Ficha
            </div>
            <button
              type="button"
              onClick={() => setEditandoFicha((v) => !v)}
              className="cursor-pointer text-[11px] font-semibold"
              style={{ color: "var(--gold)" }}
            >
              {editandoFicha ? "Cancelar" : "Editar"}
            </button>
          </div>

          {editandoFicha ? (
            <>
              <label className="label-xs" htmlFor={`objetivo-${cliente.id}`}>
                Objetivo
              </label>
              <textarea
                id={`objetivo-${cliente.id}`}
                className="field-sm my-1.5 mb-2.5 min-h-[50px] resize-y"
                style={{ padding: 9, fontSize: 12 }}
                value={formFicha.objetivo}
                onChange={(e) => setFormFicha({ ...formFicha, objetivo: e.target.value })}
              />
              <label className="label-xs" htmlFor={`info-fisica-${cliente.id}`}>
                Info física
              </label>
              <textarea
                id={`info-fisica-${cliente.id}`}
                className="field-sm my-1.5 mb-2.5 min-h-[50px] resize-y"
                style={{ padding: 9, fontSize: 12 }}
                value={formFicha.infoFisica}
                onChange={(e) => setFormFicha({ ...formFicha, infoFisica: e.target.value })}
              />
              <label className="label-xs" htmlFor={`observaciones-${cliente.id}`}>
                Observaciones
              </label>
              <textarea
                id={`observaciones-${cliente.id}`}
                className="field-sm my-1.5 mb-3 min-h-[50px] resize-y"
                style={{ padding: 9, fontSize: 12 }}
                value={formFicha.observaciones}
                onChange={(e) =>
                  setFormFicha({ ...formFicha, observaciones: e.target.value })
                }
              />
              <button
                type="button"
                onClick={guardarFicha}
                className="w-full cursor-pointer rounded-[10px] p-2.5 text-[12.5px] font-semibold"
                style={{
                  background: "rgba(212,175,55,0.12)",
                  color: "var(--gold)",
                  border: "1px solid rgba(212,175,55,0.35)",
                }}
              >
                Guardar ficha
              </button>
            </>
          ) : (
            <>
              <div className="mb-1.5 text-[11.5px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                <span style={{ color: "rgba(255,255,255,0.4)" }}>Objetivo: </span>
                {cliente.objetivo || "Sin definir"}
              </div>
              <div className="mb-1.5 text-[11.5px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                <span style={{ color: "rgba(255,255,255,0.4)" }}>Info física: </span>
                {cliente.infoFisica || "Sin definir"}
              </div>
              <div className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                <span style={{ color: "rgba(255,255,255,0.4)" }}>Observaciones: </span>
                {cliente.observaciones || "Sin definir"}
              </div>
            </>
          )}
        </div>

        {rutinaActiva && (
          <div
            className="mb-3 rounded-[14px] p-3.5"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div className="flex items-center justify-between gap-2.5">
              <div>
                <div
                  className="mb-[3px] text-[10px] font-bold uppercase tracking-[0.5px]"
                  style={{ color: "#9333EA" }}
                >
                  Rutina activa
                </div>
                <div className="text-[13.5px] font-bold">{rutinaActiva.nombre}</div>
                <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                  {rutinaActiva.nivel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRutinaAbierta((v) => !v)}
                className="flex-shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[11.5px] font-semibold"
                style={{
                  color: "var(--gold)",
                  background: "rgba(212,175,55,0.1)",
                  backdropFilter: "blur(12px) saturate(1.3)",
                  border: "1px solid rgba(212,175,55,0.3)",
                }}
              >
                {rutinaAbierta ? "Ocultar" : "Ver rutina"}
              </button>
            </div>

            {rutinaAbierta && (
              <div className="mt-3.5">
                {ejerciciosActivos.map((ex) => (
                  <div
                    key={ex.ejercicioId}
                    className="py-2.5"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    <div className="mb-[3px] text-[13px] font-bold">{ex.nombre}</div>
                    <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                      Definido: {ex.series} series × {ex.repeticiones} reps @ {ex.pesoSugerido}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {proximas.length > 0 && (
          <>
            <div
              className="mb-2 mt-3.5 text-[10px] font-bold uppercase tracking-[0.5px]"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              Próximas rutinas agendadas
            </div>
            {proximas.map((r) => (
              <div
                key={r.id}
                className="flex justify-between py-2 text-xs"
                style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <span>{r.nombre}</span>
                <span style={{ color: "rgba(255,255,255,0.45)" }}>{r.fecha}</span>
              </div>
            ))}
          </>
        )}

        <div
          className="mt-4 flex items-start justify-between pt-3.5"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
            Vence {pago.vencimientoCorto}
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => setHistorialAbierto((v) => !v)}
              className="cursor-pointer rounded-full px-3 py-[5px] text-[11px] font-bold"
              style={{
                color: pago.color,
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(12px) saturate(1.3)",
              }}
            >
              {pago.etiqueta}
            </button>
            {pago.deuda && (
              <button
                type="button"
                onClick={() => setDeudaAbierta((v) => !v)}
                className="cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold"
                style={{
                  background: "rgba(147,51,234,0.12)",
                  backdropFilter: "blur(12px) saturate(1.3)",
                  border: "1px solid rgba(147,51,234,0.35)",
                  boxShadow:
                    "0 4px 14px rgba(147,51,234,0.2),inset 0 1px 0 rgba(255,255,255,0.1)",
                  color: "#C084FC",
                }}
              >
                Ver deuda
              </button>
            )}
          </div>
        </div>

        {deudaAbierta && pago.deuda && (
          <div
            className="mt-3 rounded-[14px] p-3.5"
            style={{
              background: "rgba(147,51,234,0.06)",
              border: "1px solid rgba(147,51,234,0.25)",
            }}
          >
            <div className="flex justify-between py-1.5 text-xs">
              <span style={{ color: "rgba(255,255,255,0.55)" }}>
                {pago.deuda.mesVencido} (vencido)
              </span>
              <span className="font-bold">{pago.deuda.montoVencido}</span>
            </div>
            <div
              className="flex justify-between py-1.5 text-xs"
              style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span style={{ color: "rgba(255,255,255,0.55)" }}>
                {pago.deuda.mesActual} (nuevo)
              </span>
              <span className="font-bold">{pago.deuda.montoActual}</span>
            </div>
            <div
              className="mt-1 flex justify-between pt-2 text-[13px]"
              style={{ borderTop: "1px solid rgba(147,51,234,0.3)" }}
            >
              <span className="font-bold" style={{ color: "#C084FC" }}>
                Total a pagar
              </span>
              <span className="font-extrabold" style={{ color: "#C084FC" }}>
                {pago.deuda.total}
              </span>
            </div>
          </div>
        )}

        {historialAbierto && (
          <div
            className="mt-3 rounded-[14px] p-3.5"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div
              className="mb-2 text-[10px] font-bold uppercase tracking-[0.5px]"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              Historial de pagos
            </div>
            {pago.historial.map((h) => (
              <div
                key={h.label}
                className="flex justify-between py-[7px] text-xs"
                style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <span>{h.label}</span>
                <span className="flex items-center gap-2">
                  <span className="font-bold">{h.monto}</span>
                  <span style={{ color: "rgba(255,255,255,0.45)" }}>{h.estado}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
