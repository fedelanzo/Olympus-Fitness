"use client";

import { useState } from "react";
import { DEMO_TODAY, ejercicios, type Cliente, type Rutina } from "@/lib/data";
import { fmtCorto, parseISO } from "@/lib/fecha";
import { resumenPago } from "@/lib/pagos";
import { useOlympus } from "@/store/olympus-store";

const COMENTARIOS_DEMO = [
  "Se sintió liviana, buena ejecución.",
  "Costó un poco al final pero completó todo.",
  "Muy intensa, aumentar descanso la próxima.",
];

const GLASS_SHADOW =
  "0 14px 42px rgba(0,0,0,0.5),0 26px 60px rgba(109,40,217,0.2),inset 0 1px 0 rgba(255,255,255,0.16)";

export function ClienteCard({
  cliente,
  expandido,
  onToggle,
}: {
  cliente: Cliente;
  expandido: boolean;
  onToggle: () => void;
}) {
  const { pagos, rutinas, darDeBajaCliente } = useOlympus();
  const [rutinaAbierta, setRutinaAbierta] = useState(false);
  const [deudaAbierta, setDeudaAbierta] = useState(false);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  const pago = resumenPago(cliente.nombre, pagos);
  const rutinaActiva: Rutina | undefined = rutinas.find((r) =>
    r.asignados.includes(cliente.nombre),
  );

  const ejerciciosActivos = (rutinaActiva?.exIds ?? [])
    .map((eid) => {
      const ex = ejercicios.find((e) => e.id === eid);
      if (!ex) return null;
      const seed = cliente.id + eid;
      const hecho = seed % 4 !== 0;
      return {
        ...ex,
        hecho,
        comentario: hecho ? COMENTARIOS_DEMO[seed % COMENTARIOS_DEMO.length] : "",
      };
    })
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const proximas = rutinas
    .filter((r) => !rutinaActiva || r.id !== rutinaActiva.id)
    .slice(0, 2)
    .map((r, i) => {
      const d = parseISO(DEMO_TODAY);
      d.setDate(d.getDate() + 7 * (i + 1));
      return { id: r.id, nombre: r.nombre, fecha: fmtCorto(d) };
    });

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
            {cliente.iniciales}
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
            {cliente.iniciales}
          </button>
          <div className="flex-1">
            <div className="text-[15.5px] font-extrabold">{cliente.nombre}</div>
            <div className="text-xs" style={{ color: "var(--gold)" }}>
              {cliente.plan}
            </div>
          </div>
          <button
            type="button"
            onClick={() => darDeBajaCliente(cliente.id)}
            className="flex-shrink-0 cursor-pointer rounded-full px-3 py-[7px] text-[10.5px] font-semibold"
            style={{
              background: "rgba(220,38,38,0.12)",
              backdropFilter: "blur(12px) saturate(1.3)",
              border: "1px solid rgba(220,38,38,0.4)",
              boxShadow:
                "0 4px 14px rgba(220,38,38,0.2),inset 0 1px 0 rgba(255,255,255,0.1)",
              color: "#F87171",
            }}
          >
            Dar de baja
          </button>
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
                    key={ex.id}
                    className="py-2.5"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    <div className="mb-[3px] text-[13px] font-bold">{ex.nombre}</div>
                    <div
                      className="mb-1.5 text-[11px]"
                      style={{ color: "rgba(255,255,255,0.45)" }}
                    >
                      Definido: {ex.series} series × {ex.reps} reps @ {ex.peso}
                    </div>
                    {ex.hecho ? (
                      <>
                        <div
                          className="text-[11px] font-semibold"
                          style={{ color: "var(--green)" }}
                        >
                          Registrado: {ex.series} series × {ex.reps} reps @ {ex.peso}
                        </div>
                        <div
                          className="mt-0.5 text-[11px] italic"
                          style={{ color: "rgba(255,255,255,0.5)" }}
                        >
                          &ldquo;{ex.comentario}&rdquo;
                        </div>
                      </>
                    ) : (
                      <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                        Sin registrar todavía
                      </div>
                    )}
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
