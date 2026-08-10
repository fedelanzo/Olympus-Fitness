"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { useOlympus } from "@/store/olympus-store";

export default function RutinasPage() {
  const router = useRouter();
  const { rutinas, rutinasEliminadas, eliminarRutina } = useOlympus();
  const visibles = rutinas.filter((r) => !rutinasEliminadas.includes(r.id));

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/inicio">Panel</BackLink>
      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>Rutinas</ScreenTitle>
      </div>

      {visibles.map((r) => (
        <GlassCard key={r.id} radius={16} padding={16} className="mb-3">
          <div className="mb-2.5">
            <div className="mb-1 text-[14.5px] font-bold">{r.nombre}</div>
            <div className="text-[11.5px] font-semibold" style={{ color: "#9333EA" }}>
              {r.nivel} · {r.exIds.length} ejercicios
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/app/rutinas/${r.id}`}
              className="flex-1 rounded-[10px] p-[9px] text-center text-xs font-semibold"
              style={{
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "rgba(255,255,255,0.75)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              Editar
            </Link>
            <Link
              href={`/app/rutinas/${r.id}/asignar`}
              className="flex-1 rounded-[10px] p-[9px] text-center text-xs font-semibold"
              style={{
                background: "rgba(212,175,55,0.1)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--gold)",
                border: "1px solid rgba(212,175,55,0.3)",
              }}
            >
              Asignar
            </Link>
            <button
              type="button"
              onClick={() => eliminarRutina(r.id)}
              className="flex-shrink-0 cursor-pointer rounded-[10px] px-2.5 py-[9px] text-[11px] font-semibold"
              style={{
                background: "rgba(220,38,38,0.1)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: "var(--red)",
                border: "1px solid rgba(220,38,38,0.3)",
              }}
            >
              Eliminar
            </button>
          </div>
        </GlassCard>
      ))}

      {/* Botón partido con divisoria diagonal */}
      <div className="relative mt-1.5 flex rounded-2xl">
        <Link
          href="/app/ejercicios"
          className="flex-1 rounded-l-2xl px-2.5 py-4 text-center text-[12.5px] font-bold"
          style={{
            background:
              "linear-gradient(135deg,rgba(147,51,234,0.16),rgba(109,40,217,0.06))",
            backdropFilter: "blur(16px) saturate(1.4)",
            border: "1px solid rgba(147,51,234,0.35)",
            boxShadow:
              "0 10px 28px rgba(147,51,234,0.3),inset 0 1px 0 rgba(255,255,255,0.1)",
            color: "#C084FC",
          }}
        >
          Biblioteca de ejercicios
        </Link>
        <button
          type="button"
          onClick={() => router.push("/app/rutinas/nueva")}
          className="flex-1 cursor-pointer rounded-r-2xl px-2.5 py-4 text-[12.5px] font-bold"
          style={{
            background:
              "linear-gradient(135deg,rgba(212,175,55,0.2),rgba(212,175,55,0.06))",
            backdropFilter: "blur(16px) saturate(1.4)",
            border: "1px solid rgba(212,175,55,0.4)",
            boxShadow:
              "0 10px 28px rgba(212,175,55,0.28),inset 0 1px 0 rgba(255,255,255,0.15)",
            color: "var(--gold)",
          }}
        >
          + Nueva rutina
        </button>
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-1 -top-1 left-1/2 w-0.5"
          style={{ background: "rgba(255,255,255,0.2)", transform: "skewX(-14deg)" }}
        />
      </div>
    </div>
  );
}
