"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BackLink,
  GlassCard,
  ModalCard,
  ModalOverlay,
  ScreenTitle,
} from "@/components/ui/primitives";
import { toISO } from "@/lib/fecha";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

type Vigencia = "rango" | "dias";

export default function AsignarRutinaPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { rutinas, clientesReales: clientes, showToast } = useOlympus();
  const rutina = rutinas.find((r) => String(r.id) === params.id) ?? rutinas[0];

  const [modalAbierto, setModalAbierto] = useState(false);
  const [multi, setMulti] = useState(false);
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [vigencia, setVigencia] = useState<Vigencia>("rango");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [dias, setDias] = useState("");
  const [guardando, setGuardando] = useState(false);

  const abrirModal = (id: string) => {
    setClienteId(id);
    setElegidos([id]);
    setMulti(false);
    setVigencia("rango");
    setDesde("");
    setHasta("");
    setDias("");
    setModalAbierto(true);
  };

  const confirmar = async () => {
    if (elegidos.length === 0 || !rutina) return;
    setGuardando(true);

    const hoy = toISO(new Date());
    let fechaInicio = hoy;
    let fechaFin: string | null = null;
    if (vigencia === "rango") {
      fechaInicio = desde || hoy;
      fechaFin = hasta || null;
    } else {
      fechaInicio = hoy;
      const n = Number.parseInt(dias, 10);
      if (n > 0) {
        const fin = new Date();
        fin.setDate(fin.getDate() + n);
        fechaFin = toISO(fin);
      }
    }

    for (const cid of elegidos) {
      await supabase
        .from("asignaciones_rutina")
        .update({ estado: "finalizada" })
        .eq("cliente_id", cid)
        .eq("estado", "activa");
      await supabase.from("asignaciones_rutina").insert({
        cliente_id: cid,
        rutina_id: rutina.id,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        estado: "activa",
      });
    }

    setGuardando(false);
    showToast("Rutina asignada");
    setModalAbierto(false);
    router.push("/app/rutinas");
  };

  const clienteModal = clientes.find((c) => c.id === clienteId);

  const estiloChip = (activo: boolean) => ({
    background: activo ? "rgba(212,175,55,0.15)" : "rgba(255,255,255,0.06)",
    border: activo
      ? "1px solid rgba(212,175,55,0.4)"
      : "1px solid rgba(255,255,255,0.15)",
    color: activo ? "var(--gold)" : "rgba(255,255,255,0.7)",
  });

  if (!rutina) return null;

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutinas">Rutinas</BackLink>
      <div className="mb-1.5 mt-3.5">
        <ScreenTitle>Asignar rutina</ScreenTitle>
      </div>
      <div className="mb-5 text-[13px] font-semibold" style={{ color: "var(--gold)" }}>
        {rutina.nombre} · {rutina.nivel}
      </div>

      <div className="label-xs mb-3 block">Seleccioná clientes</div>

      {clientes.map((c) => {
        const asignado = elegidos.includes(c.id);
        return (
          <GlassCard key={c.id} radius={14} padding={12} className="mb-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => abrirModal(c.id)}
                className="h-[26px] w-[26px] flex-shrink-0 cursor-pointer rounded-full"
                style={{
                  background: asignado
                    ? "linear-gradient(135deg,rgba(5,150,105,0.55),rgba(5,150,105,0.25))"
                    : "linear-gradient(135deg,rgba(255,255,255,0.16),rgba(255,255,255,0.04))",
                  border: asignado
                    ? "1px solid rgba(16,185,129,0.7)"
                    : "1px solid rgba(255,255,255,0.28)",
                  backdropFilter: "blur(10px) saturate(1.4)",
                  boxShadow:
                    "0 3px 8px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.4)",
                }}
                aria-label={`Asignar a ${c.nombre}`}
              />
              <div
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                style={{
                  background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
                  color: "var(--gold)",
                }}
              >
                {c.nombre
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>
              <div className="text-[13.5px] font-semibold">{c.nombre}</div>
            </div>
          </GlassCard>
        );
      })}

      {clientes.length === 0 && (
        <div className="py-6 text-center text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          No tenés clientes todavía.
        </div>
      )}

      {modalAbierto && (
        <ModalOverlay onClose={() => setModalAbierto(false)}>
          <ModalCard maxWidth={360}>
            <div className="mb-1.5 flex items-center justify-between">
              <div className="text-[15px] font-extrabold">Vigencia de la rutina</div>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="cursor-pointer text-base"
                style={{ color: "rgba(255,255,255,0.5)" }}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <div
              className="mb-4 text-[12.5px] font-semibold"
              style={{ color: "var(--gold)" }}
            >
              {multi ? "Varios clientes" : (clienteModal?.nombre ?? "")}
            </div>

            <div className="mb-3.5 flex gap-2">
              <button
                type="button"
                onClick={() => setVigencia("rango")}
                className="flex-1 cursor-pointer rounded-full p-[9px] text-xs font-semibold"
                style={estiloChip(vigencia === "rango")}
              >
                Rango de fechas
              </button>
              <button
                type="button"
                onClick={() => setVigencia("dias")}
                className="flex-1 cursor-pointer rounded-full p-[9px] text-xs font-semibold"
                style={estiloChip(vigencia === "dias")}
              >
                Cantidad de días
              </button>
            </div>

            {vigencia === "rango" ? (
              <>
                <label className="label-xs" htmlFor="desde">
                  Desde
                </label>
                <input
                  id="desde"
                  type="date"
                  className="field-sm my-1.5 mb-3"
                  style={{ padding: 11, fontSize: 13 }}
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                />
                <label className="label-xs" htmlFor="hasta">
                  Hasta
                </label>
                <input
                  id="hasta"
                  type="date"
                  className="field-sm my-1.5 mb-3.5"
                  style={{ padding: 11, fontSize: 13 }}
                  value={hasta}
                  onChange={(e) => setHasta(e.target.value)}
                />
              </>
            ) : (
              <>
                <label className="label-xs" htmlFor="dias">
                  Cantidad de días
                </label>
                <input
                  id="dias"
                  type="number"
                  placeholder="Ej: 30"
                  className="field-sm my-1.5 mb-3.5"
                  style={{ padding: 11, fontSize: 13 }}
                  value={dias}
                  onChange={(e) => setDias(e.target.value)}
                />
              </>
            )}

            {!multi ? (
              <button
                type="button"
                onClick={() => setMulti(true)}
                className="mb-3.5 w-full cursor-pointer rounded-xl p-[11px] text-[12.5px] font-semibold"
                style={{
                  background: "rgba(147,51,234,0.1)",
                  backdropFilter: "blur(12px) saturate(1.3)",
                  color: "#9333EA",
                  border: "1px dashed rgba(147,51,234,0.4)",
                }}
              >
                + Asignar a varios con esta vigencia
              </button>
            ) : (
              <>
                <div className="label-xs mb-2 block">Elegí los clientes</div>
                <div className="mb-3.5 max-h-[180px] overflow-y-auto">
                  {clientes.map((c) => {
                    const activo = elegidos.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setElegidos((prev) =>
                            prev.includes(c.id)
                              ? prev.filter((x) => x !== c.id)
                              : [...prev, c.id],
                          )
                        }
                        className="flex w-full cursor-pointer items-center gap-2.5 px-1 py-2"
                      >
                        <span
                          className="h-5 w-5 flex-shrink-0 rounded-full"
                          style={{
                            background: activo
                              ? "rgba(5,150,105,0.6)"
                              : "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.25)",
                          }}
                        />
                        <span className="text-[13px] font-semibold">{c.nombre}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={confirmar}
              disabled={guardando}
              className="btn-ios mt-1.5 w-full p-3.5 text-sm"
              style={{ opacity: guardando ? 0.6 : 1 }}
            >
              {guardando ? "Asignando…" : "Confirmar asignación"}
            </button>
          </ModalCard>
        </ModalOverlay>
      )}
    </div>
  );
}
