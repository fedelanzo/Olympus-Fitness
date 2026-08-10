"use client";

import { useState } from "react";
import { PanelDisponibilidad } from "@/components/entrenador/panel-disponibilidad";
import {
  BackLink,
  Chip,
  GlassCard,
  ScreenTitle,
} from "@/components/ui/primitives";
import { DEMO_TODAY, clientes, patronesDias } from "@/lib/data";
import {
  DIAS_CORTOS,
  fmtDiaMes,
  fmtMesAnio,
  grillaMes,
  parseISO,
  toISO,
} from "@/lib/fecha";
import { useOlympus } from "@/store/olympus-store";

type Vista = "diario" | "semanal" | "mensual";

const DIAS_LARGOS_INDEX = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const conPatron = clientes.map((c, i) => ({
  ...c,
  dias: patronesDias[i % patronesDias.length],
}));

const HOY = parseISO(DEMO_TODAY);

function Punto({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block rounded-full"
      style={{ width: size, height: size, background: color }}
    />
  );
}

export default function CalendarioPage() {
  const { disponibilidad } = useOlympus();

  const [vista, setVista] = useState<Vista>("mensual");
  const [clienteId, setClienteId] = useState<number | "todos">("todos");
  const [fecha, setFecha] = useState(DEMO_TODAY);
  const [panelAbierto, setPanelAbierto] = useState(false);

  const activa = parseISO(fecha);
  const filtrados =
    clienteId === "todos" ? conPatron : conPatron.filter((c) => c.id === clienteId);

  const diasConDisponibilidad = disponibilidad
    .filter((d) => d.horarios.length > 0)
    .map((d) => d.dia);

  const hayDisponibilidad = (d: Date) =>
    diasConDisponibilidad.includes(DIAS_LARGOS_INDEX[d.getDay()]);

  const programado = (c: (typeof conPatron)[number], d: Date) =>
    c.dias.includes(d.getDay());
  const registrado = (c: (typeof conPatron)[number], d: Date) =>
    programado(c, d) && d <= HOY && (d.getDate() + c.id) % 5 !== 0;

  const mover = (signo: 1 | -1) => {
    const d = parseISO(fecha);
    if (vista === "mensual") d.setMonth(d.getMonth() + signo);
    else if (vista === "semanal") d.setDate(d.getDate() + 7 * signo);
    else d.setDate(d.getDate() + signo);
    setFecha(toISO(d));
  };

  const inicioSemana = new Date(activa);
  inicioSemana.setDate(activa.getDate() - activa.getDay());
  const finSemana = new Date(inicioSemana);
  finSemana.setDate(inicioSemana.getDate() + 6);

  const etiqueta =
    vista === "mensual"
      ? fmtMesAnio(activa)
      : vista === "semanal"
        ? `${fmtDiaMes(inicioSemana)} – ${fmtDiaMes(finSemana)}`
        : `${DIAS_CORTOS[activa.getDay()]} ${fmtDiaMes(activa)}`;

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/inicio">Panel</BackLink>

      <div className="mt-3.5">
        <button
          type="button"
          onClick={() => setPanelAbierto(true)}
          className="cursor-pointer rounded-full px-4 py-[9px] text-xs font-bold"
          style={{
            background:
              "linear-gradient(135deg,rgba(212,175,55,0.18),rgba(212,175,55,0.06))",
            backdropFilter: "blur(18px) saturate(1.5)",
            border: "1px solid rgba(212,175,55,0.4)",
            boxShadow:
              "0 8px 20px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.25)",
            color: "var(--gold)",
          }}
        >
          Definir disponibilidad
        </button>
      </div>

      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>Calendario</ScreenTitle>
      </div>

      {panelAbierto && <PanelDisponibilidad onClose={() => setPanelAbierto(false)} />}

      <div className="mb-4 flex gap-2">
        {(["diario", "semanal", "mensual"] as Vista[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVista(v)}
            className="flex-1 cursor-pointer rounded-full p-[9px] text-xs font-bold capitalize"
            style={{
              border:
                vista === v
                  ? "1px solid rgba(212,175,55,0.4)"
                  : "1px solid rgba(255,255,255,0.12)",
              background: vista === v ? "rgba(212,175,55,0.12)" : "rgba(255,255,255,0.04)",
              backdropFilter: "blur(12px) saturate(1.3)",
              color: vista === v ? "var(--gold)" : "rgba(255,255,255,0.6)",
            }}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar">
        <Chip activo={clienteId === "todos"} onClick={() => setClienteId("todos")}>
          Todos
        </Chip>
        {clientes.map((c) => (
          <Chip key={c.id} activo={clienteId === c.id} onClick={() => setClienteId(c.id)}>
            {c.nombre}
          </Chip>
        ))}
      </div>

      <div className="mb-4 flex gap-4">
        <div
          className="flex items-center gap-1.5 text-[11px]"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          <Punto color="#D4AF37" size={9} />
          Rutina activa
        </div>
        <div
          className="flex items-center gap-1.5 text-[11px]"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          <Punto color="#059669" size={9} />
          Registrado
        </div>
      </div>

      <div className="mb-3.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => mover(-1)}
          className="cursor-pointer px-2.5 py-1 text-base"
          style={{ color: "rgba(255,255,255,0.5)" }}
          aria-label="Anterior"
        >
          ‹
        </button>
        <span className="text-[13.5px] font-bold capitalize">{etiqueta}</span>
        <button
          type="button"
          onClick={() => mover(1)}
          className="cursor-pointer px-2.5 py-1 text-base"
          style={{ color: "rgba(255,255,255,0.5)" }}
          aria-label="Siguiente"
        >
          ›
        </button>
      </div>

      {vista === "mensual" && (
        <>
          <div className="mb-1.5 grid grid-cols-7 gap-1.5">
            {DIAS_CORTOS.map((d) => (
              <div
                key={d}
                className="text-center text-[10px] font-semibold"
                style={{ color: "rgba(255,255,255,0.35)" }}
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {grillaMes(activa.getFullYear(), activa.getMonth()).map((cell) => {
              if (cell.blank) return <div key={cell.key} />;
              const d = parseISO(cell.iso);
              const prog = filtrados.filter((c) => programado(c, d)).length;
              const reg = filtrados.filter((c) => registrado(c, d)).length;
              const disp = hayDisponibilidad(d);
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    setFecha(cell.iso);
                    setVista("diario");
                  }}
                  className="glass flex aspect-square cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[10px] p-1"
                  style={{
                    border: disp ? "1px solid rgba(147,51,234,0.45)" : "none",
                    boxShadow: "none",
                  }}
                >
                  <span
                    className="text-[11px] font-bold"
                    style={{ color: "rgba(255,255,255,0.8)" }}
                  >
                    {cell.dia}
                  </span>
                  <span className="flex gap-[3px]">
                    {prog > 0 && <Punto color="#D4AF37" size={6} />}
                    {reg > 0 && <Punto color="#059669" size={6} />}
                    {disp && <Punto color="#9333EA" size={6} />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-3.5">
            {(
              [
                ["#D4AF37", "Programado"],
                ["#059669", "Registrado"],
                ["#9333EA", "Disponibilidad"],
              ] as const
            ).map(([color, texto]) => (
              <div
                key={texto}
                className="flex items-center gap-[5px] text-[10.5px]"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                <Punto color={color} />
                {texto}
              </div>
            ))}
          </div>
        </>
      )}

      {vista === "semanal" &&
        Array.from({ length: 7 }, (_, i) => {
          const d = new Date(inicioSemana);
          d.setDate(inicioSemana.getDate() + i);
          const prog = filtrados.filter((c) => programado(c, d)).length;
          const reg = filtrados.filter((c) => registrado(c, d)).length;
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                setFecha(toISO(d));
                setVista("diario");
              }}
              className="glass mb-2 flex w-full cursor-pointer items-center justify-between rounded-[14px] px-3.5 py-3"
            >
              <div className="flex items-center gap-2">
                <div className="text-[13px] font-bold">
                  {DIAS_CORTOS[d.getDay()]} {d.getDate()}
                </div>
                {hayDisponibilidad(d) && <Punto color="#9333EA" size={7} />}
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--gold)" }}
                >
                  <Punto color="#D4AF37" />
                  {prog}
                </span>
                <span
                  className="flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--green)" }}
                >
                  <Punto color="#059669" />
                  {reg}
                </span>
              </div>
            </button>
          );
        })}

      {vista === "diario" && (
        <>
          {hayDisponibilidad(activa) && (
            <div
              className="mb-3 flex w-fit items-center gap-1.5 rounded-full px-3.5 py-[7px] text-[11.5px] font-semibold"
              style={{
                color: "#9333EA",
                background: "rgba(147,51,234,0.1)",
                border: "1px solid rgba(147,51,234,0.3)",
              }}
            >
              <Punto color="#9333EA" size={7} />
              Día con disponibilidad de turnos
            </div>
          )}
          {filtrados.map((c) => {
            const reg = registrado(c, activa);
            const prog = programado(c, activa);
            return (
              <GlassCard
                key={c.id}
                radius={14}
                padding={13}
                className="mb-2.5 flex items-center gap-3"
              >
                <div
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold"
                  style={{
                    background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
                    color: "var(--gold)",
                  }}
                >
                  {c.iniciales}
                </div>
                <div className="flex-1 text-[13.5px] font-bold">{c.nombre}</div>
                {reg ? (
                  <span
                    className="rounded-full px-2.5 py-[5px] text-[10.5px] font-bold"
                    style={{
                      color: "var(--green)",
                      background: "rgba(5,150,105,0.12)",
                      border: "1px solid rgba(5,150,105,0.35)",
                    }}
                  >
                    Registrado
                  </span>
                ) : prog ? (
                  <span
                    className="rounded-full px-2.5 py-[5px] text-[10.5px] font-bold"
                    style={{
                      color: "var(--gold)",
                      background: "rgba(212,175,55,0.1)",
                      border: "1px solid rgba(212,175,55,0.3)",
                    }}
                  >
                    Programado
                  </span>
                ) : (
                  <span
                    className="text-[10.5px] font-semibold"
                    style={{ color: "rgba(255,255,255,0.35)" }}
                  >
                    Sin actividad
                  </span>
                )}
              </GlassCard>
            );
          })}
        </>
      )}
    </div>
  );
}
