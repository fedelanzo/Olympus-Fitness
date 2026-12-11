"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Avatar, Blob, GlassCard } from "@/components/ui/primitives";
import { DEMO_TODAY, clientes, patronesDias } from "@/lib/data";
import { money, parseISO } from "@/lib/fecha";
import { useOlympus } from "@/store/olympus-store";

function Donut({
  porcentaje,
  color,
  valor,
}: {
  porcentaje: number;
  color: string;
  valor: string;
}) {
  return (
    <div
      className="flex h-24 w-24 items-center justify-center rounded-full"
      style={{
        background: `conic-gradient(${color} 0% ${porcentaje}%, rgba(255,255,255,0.1) ${porcentaje}% 100%)`,
      }}
    >
      <div
        className="flex h-[68px] w-[68px] items-center justify-center rounded-full"
        style={{ background: "#0A0A0A" }}
      >
        <span className="text-[15px] font-extrabold">{valor}</span>
      </div>
    </div>
  );
}

function Leyenda({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex gap-3">
      {items.map(([color, texto]) => (
        <div
          key={texto}
          className="flex items-center gap-[5px] text-[10px]"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: color }}
          />
          {texto}
        </div>
      ))}
    </div>
  );
}

function StatCard({
  titulo,
  valor,
  color,
  fontSize = 20,
  href,
}: {
  titulo: string;
  valor: string;
  color: string;
  fontSize?: number;
  href?: string;
}) {
  const contenido = (
    <GlassCard radius={18} padding={18}>
      <div className="label-xs mb-2 block">{titulo}</div>
      <div className="font-extrabold" style={{ color, fontSize }}>
        {valor}
      </div>
    </GlassCard>
  );
  return href ? <Link href={href}>{contenido}</Link> : contenido;
}

export function EntrenadorPanel() {
  const { pagos } = useOlympus();

  const cobrado = pagos
    .filter((p) => p.estado === "pagado")
    .reduce((a, p) => a + p.monto, 0);
  const total = pagos.reduce((a, p) => a + p.monto, 0);
  const activos = clientes.filter((c) => c.estado === "activo").length;

  const { completadasHoy, vigentesHoy, completadasPct } = useMemo(() => {
    const hoy = parseISO(DEMO_TODAY);
    const dow = hoy.getDay();
    let vigentes = 0;
    let completadas = 0;
    clientes.forEach((c, i) => {
      if (patronesDias[i % patronesDias.length].includes(dow)) {
        vigentes++;
        if ((hoy.getDate() + c.id) % 5 !== 0) completadas++;
      }
    });
    return {
      vigentesHoy: vigentes,
      completadasHoy: completadas,
      completadasPct: vigentes ? Math.round((completadas / vigentes) * 100) : 0,
    };
  }, []);

  const pagaron = pagos.filter((p) => p.estado === "pagado").length;
  const pagaronPct = pagos.length ? Math.round((pagaron / pagos.length) * 100) : 0;
  const pendientes = pagos.filter((p) => p.estado === "pendiente");

  return (
    <div className="relative min-h-screen overflow-hidden px-5 pb-[120px] pt-6">
      <Blob
        color="rgba(109,40,217,0.3)"
        size={340}
        blur={30}
        style={{ top: -80, left: -80 }}
      />

      <div className="relative mb-[26px] flex items-center justify-between pr-[92px]">
        <div>
          <div
            className="mb-1 text-[11px] font-semibold uppercase tracking-[1px]"
            style={{ color: "#9333EA" }}
          >
            Panel entrenadora
          </div>
          <div className="text-[22px] font-bold">Hola, Macarena</div>
        </div>
        <Link href="/app/contenido" aria-label="Contenido público">
          <Avatar iniciales="ML" size={42} fontSize={13} />
        </Link>
      </div>

      <div className="relative mb-[22px] grid grid-cols-2 gap-3">
        <StatCard
          titulo="Clientes activos"
          valor={`${activos}/${clientes.length}`}
          color="var(--gold)"
          fontSize={24}
        />
        <StatCard titulo="Cobrado este mes" valor={money(cobrado)} color="var(--green)" />
        <StatCard
          titulo="Pendiente de cobro"
          valor={money(total - cobrado)}
          color="var(--red)"
          href="/app/pagos"
        />
        <StatCard titulo="Calendario" valor="Actividad del mes" color="#9333EA" fontSize={15} />
      </div>

      <div className="relative mb-[22px] grid grid-cols-2 gap-3">
        <GlassCard radius={18} padding={18}>
          <div className="label-xs mb-3 block self-start">Rutinas de hoy</div>
          <div className="flex flex-col items-center">
            <Donut
              porcentaje={completadasPct}
              color="#059669"
              valor={`${completadasHoy}/${vigentesHoy}`}
            />
            <Leyenda
              items={[
                ["#059669", "Completadas"],
                ["rgba(255,255,255,0.25)", "Pendientes"],
              ]}
            />
          </div>
        </GlassCard>

        <GlassCard radius={18} padding={18}>
          <div className="label-xs mb-3 block self-start">Alumnos al día</div>
          <div className="flex flex-col items-center">
            <Donut
              porcentaje={pagaronPct}
              color="#D4AF37"
              valor={`${pagaron}/${pagos.length}`}
            />
            <Leyenda
              items={[
                ["#D4AF37", "Pagaron"],
                ["rgba(255,255,255,0.25)", "No pagaron"],
              ]}
            />
          </div>
        </GlassCard>
      </div>

      <GlassCard radius={20} padding={20}>
        <div className="mb-3.5 flex items-center justify-between">
          <div className="text-[14.5px] font-bold">Pagos pendientes</div>
          <Link href="/app/pagos" className="text-xs font-semibold">
            Ver todo ›
          </Link>
        </div>
        {pendientes.length === 0 && (
          <div className="py-2 text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
            No hay pagos pendientes.
          </div>
        )}
        {pendientes.map((p) => {
          const iniciales = p.clienteNombre
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          return (
            <div
              key={p.id}
              className="flex items-center justify-between py-2.5"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[11px] font-bold"
                  style={{ background: "rgba(147,51,234,0.15)", color: "#9333EA" }}
                >
                  {iniciales || "??"}
                </div>
                <div className="text-[13.5px] font-semibold">{p.clienteNombre}</div>
              </div>
              <div className="text-[12.5px] font-semibold" style={{ color: "var(--red)" }}>
                {money(p.monto)}
              </div>
            </div>
          );
        })}
      </GlassCard>
    </div>
  );
}
