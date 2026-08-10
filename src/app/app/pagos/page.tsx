"use client";

import { useState } from "react";
import { BackLink, GlassCard, ScreenTitle, SoftCard } from "@/components/ui/primitives";
import { DEMO_TODAY, clientes } from "@/lib/data";
import { diffDias, fmtLargo, money, parseISO } from "@/lib/fecha";
import { useOlympus } from "@/store/olympus-store";

const MEDIOS = ["Transferencia", "Efectivo", "Tarjeta", "Mercado Pago"];

const CAMPO_SLIDER =
  "linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.015))";

const BOTON_NARANJA = {
  background: "linear-gradient(180deg,rgba(245,158,11,0.42),rgba(245,158,11,0.16))",
  backdropFilter: "blur(16px) saturate(1.4)",
  color: "#FDE7C4",
  border: "1px solid rgba(245,158,11,0.5)",
  boxShadow:
    "0 8px 24px rgba(245,158,11,0.25),inset 0 1px 0 rgba(255,255,255,0.25)",
};

function EtiquetaEstado({ vencimiento }: { vencimiento: string }) {
  const dias = diffDias(parseISO(vencimiento), parseISO(DEMO_TODAY));
  const [texto, color, bg, borde] =
    dias < 0
      ? ["Atrasado", "#C084FC", "rgba(147,51,234,0.16)", "rgba(147,51,234,0.45)"]
      : dias <= 7
        ? [
            "Próximo a vencer",
            "#F59E0B",
            "rgba(245,158,11,0.16)",
            "rgba(245,158,11,0.45)",
          ]
        : ["Pendiente", "#D4AF37", "rgba(212,175,55,0.1)", "rgba(212,175,55,0.3)"];

  return (
    <span
      className="inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11px] font-bold"
      style={{
        background: bg,
        backdropFilter: "blur(12px) saturate(1.3)",
        border: `1px solid ${borde}`,
        color,
      }}
    >
      {texto}
    </span>
  );
}

export default function PagosPage() {
  const { pagos, agregarPago } = useOlympus();
  const [formAbierto, setFormAbierto] = useState(false);
  const [form, setForm] = useState({
    clienteId: String(clientes[0].id),
    monto: "",
    medio: MEDIOS[0],
    fechaPago: DEMO_TODAY,
    modoVenc: "manual" as "manual" | "fijo",
    vencManual: "2026-09-06",
    vencFijo: "6",
  });

  const total = pagos.reduce((a, p) => a + p.monto, 0);
  const cobrado = pagos.filter((p) => p.status === "pagado").reduce((a, p) => a + p.monto, 0);
  const pendientes = pagos.filter((p) => p.status === "pendiente");
  const pagados = pagos.filter((p) => p.status === "pagado");

  const guardar = () => {
    const cliente =
      clientes.find((c) => String(c.id) === form.clienteId) ?? clientes[0];

    let vencimiento = form.vencManual;
    if (form.modoVenc === "fijo") {
      const base = parseISO(form.fechaPago || DEMO_TODAY);
      const dia = Math.min(Number(form.vencFijo) || 1, 28);
      const siguiente = new Date(base.getFullYear(), base.getMonth() + 1, dia);
      vencimiento = `${siguiente.getFullYear()}-${String(
        siguiente.getMonth() + 1,
      ).padStart(2, "0")}-${String(siguiente.getDate()).padStart(2, "0")}`;
    }

    agregarPago({
      cliente: cliente.nombre,
      plan: cliente.plan,
      monto: Number(form.monto) || 0,
      fecha: form.fechaPago,
      vencimiento,
      medioPago: form.medio,
      status: "pagado",
    });
    setForm({ ...form, monto: "" });
    setFormAbierto(false);
  };

  const estiloModo = (activo: boolean) => ({
    border: activo
      ? "1px solid rgba(212,175,55,0.4)"
      : "1px solid rgba(255,255,255,0.12)",
    background: activo ? "rgba(212,175,55,0.12)" : "rgba(255,255,255,0.04)",
    backdropFilter: "blur(12px) saturate(1.3)",
    boxShadow: activo
      ? "0 6px 16px rgba(212,175,55,0.15),inset 0 1px 0 rgba(255,255,255,0.15)"
      : "inset 0 1px 0 rgba(255,255,255,0.08)",
    color: activo ? "var(--gold)" : "rgba(255,255,255,0.6)",
  });

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/inicio">Panel</BackLink>
      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>Pagos</ScreenTitle>
      </div>

      <div className="mb-[18px] flex gap-2.5">
        {(
          [
            ["Total mes", money(total), undefined],
            ["Cobrado", money(cobrado), "var(--green)"],
            ["Pendiente", money(total - cobrado), "var(--red)"],
          ] as const
        ).map(([titulo, valor, color]) => (
          <GlassCard key={titulo} radius={14} padding={14} style={{ flex: 1 }}>
            <div
              className="mb-1.5 text-[10px] uppercase"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              {titulo}
            </div>
            <div className="text-[15px] font-extrabold" style={color ? { color } : undefined}>
              {valor}
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard radius={22} padding={20} className="mb-5">
        <div
          className="mb-1.5 text-[13px] font-bold uppercase tracking-[0.5px]"
          style={{ color: "#9333EA" }}
        >
          Por cobrar
        </div>

        {pendientes.length === 0 && (
          <div
            className="py-4 text-center text-[12.5px]"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Sin pagos pendientes.
          </div>
        )}

        {pendientes.map((p) => (
          <SoftCard
            key={p.id}
            radius={14}
            padding="13px 14px"
            className="mb-2.5 flex items-center justify-between"
            style={{
              boxShadow:
                "0 6px 18px rgba(0,0,0,0.25),inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            <div>
              <div className="text-[13.5px] font-bold">{p.cliente}</div>
              <div className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                {p.plan} · Vence {fmtLargo(p.vencimiento)}
              </div>
            </div>
            <div className="text-right">
              <div className="mb-[5px] text-[13.5px] font-bold">{money(p.monto)}</div>
              <EtiquetaEstado vencimiento={p.vencimiento} />
            </div>
          </SoftCard>
        ))}

        <div
          className="mb-1.5 mt-[22px] text-[13px] font-bold uppercase tracking-[0.5px]"
          style={{ color: "var(--green)" }}
        >
          Cobrados este mes
        </div>

        {pagados.map((p) => (
          <SoftCard
            key={p.id}
            radius={14}
            padding="13px 14px"
            className="mb-2.5 flex items-center justify-between"
            style={{
              boxShadow:
                "0 6px 18px rgba(0,0,0,0.25),inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            <div>
              <div className="text-[13.5px] font-bold">{p.cliente}</div>
              <div className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                {p.plan} · {fmtLargo(p.fecha)}
                {p.medioPago ? ` · ${p.medioPago}` : ""}
              </div>
            </div>
            <div className="text-[13.5px] font-bold" style={{ color: "var(--green)" }}>
              {money(p.monto)}
            </div>
          </SoftCard>
        ))}
      </GlassCard>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setFormAbierto(true)}
          className="cursor-pointer rounded-full px-[30px] py-3.5 text-sm font-bold"
          style={BOTON_NARANJA}
        >
          Imputar pago
        </button>
      </div>

      {formAbierto && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.6)" }}
            onClick={() => setFormAbierto(false)}
          />
          <div
            className="fixed bottom-0 left-0 right-0 z-[61] max-h-[85vh] overflow-y-auto rounded-t-3xl px-5 pb-[30px] pt-[22px] anim-fade-up"
            style={{
              background: "rgba(10,10,10,0.98)",
              backdropFilter: "blur(24px)",
              borderTop: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div
              className="mx-auto mb-[18px] h-1 w-9 rounded-sm"
              style={{ background: "rgba(255,255,255,0.2)" }}
            />
            <h2 className="m-0 mb-4 text-[17px] font-extrabold">Imputar pago</h2>

            <label className="label-xs" htmlFor="pago-cliente">
              Cliente
            </label>
            <select
              id="pago-cliente"
              className="field my-1.5 mb-3.5"
              style={{ background: CAMPO_SLIDER }}
              value={form.clienteId}
              onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>

            <label className="label-xs" htmlFor="pago-monto">
              Monto
            </label>
            <input
              id="pago-monto"
              type="number"
              placeholder="45000"
              className="field my-1.5 mb-3.5"
              style={{ background: CAMPO_SLIDER }}
              value={form.monto}
              onChange={(e) => setForm({ ...form, monto: e.target.value })}
            />

            <label className="label-xs" htmlFor="pago-medio">
              Medio de pago
            </label>
            <select
              id="pago-medio"
              className="field my-1.5 mb-3.5"
              style={{ background: CAMPO_SLIDER }}
              value={form.medio}
              onChange={(e) => setForm({ ...form, medio: e.target.value })}
            >
              {MEDIOS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <label className="label-xs" htmlFor="pago-fecha">
              Fecha del pago
            </label>
            <input
              id="pago-fecha"
              type="date"
              className="field my-1.5 mb-[18px]"
              style={{ background: CAMPO_SLIDER }}
              value={form.fechaPago}
              onChange={(e) => setForm({ ...form, fechaPago: e.target.value })}
            />

            <div className="label-xs mb-2 block">Próxima fecha de vencimiento</div>
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, modoVenc: "manual" })}
                className="flex-1 cursor-pointer rounded-[10px] p-[9px] text-xs font-bold"
                style={estiloModo(form.modoVenc === "manual")}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, modoVenc: "fijo" })}
                className="flex-1 cursor-pointer rounded-[10px] p-[9px] text-xs font-bold"
                style={estiloModo(form.modoVenc === "fijo")}
              >
                Fecha fija mensual
              </button>
            </div>

            {form.modoVenc === "manual" ? (
              <input
                type="date"
                className="field mb-5"
                style={{ background: CAMPO_SLIDER }}
                value={form.vencManual}
                aria-label="Fecha de vencimiento"
                onChange={(e) => setForm({ ...form, vencManual: e.target.value })}
              />
            ) : (
              <input
                type="number"
                min={1}
                max={28}
                placeholder="Día del mes (1-28)"
                className="field mb-5"
                style={{ background: CAMPO_SLIDER }}
                value={form.vencFijo}
                aria-label="Día fijo de vencimiento"
                onChange={(e) => setForm({ ...form, vencFijo: e.target.value })}
              />
            )}

            <button
              type="button"
              onClick={guardar}
              className="w-full cursor-pointer rounded-full p-3.5 text-sm font-bold"
              style={BOTON_NARANJA}
            >
              Guardar pago
            </button>
          </div>
        </>
      )}
    </div>
  );
}
