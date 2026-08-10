"use client";

import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { clienteDemo } from "@/lib/demo";

function puntos(valores: number[], w: number, h: number) {
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const rango = max - min || 1;
  return valores
    .map((v, i) => {
      const x = (i / (valores.length - 1)) * w;
      const y = h - ((v - min) / rango) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function ProgresoPage() {
  const { pesoHist, asistHist } = clienteDemo;
  const inicial = pesoHist[0];
  const actual = pesoHist[pesoHist.length - 1];
  const delta = (actual - inicial).toFixed(1);

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutina">Rutina</BackLink>
      <div className="mb-5 mt-3.5">
        <ScreenTitle>Mi progreso</ScreenTitle>
      </div>

      <GlassCard radius={20} className="mb-4">
        <div className="mb-3.5 flex justify-between">
          <div>
            <div className="label-xs">Inicial</div>
            <div className="text-[17px] font-bold">{inicial}kg</div>
          </div>
          <div>
            <div className="label-xs">Actual</div>
            <div className="text-[17px] font-bold" style={{ color: "var(--gold)" }}>
              {actual}kg
            </div>
          </div>
          <div>
            <div className="label-xs">Variación</div>
            <div className="text-[17px] font-bold" style={{ color: "var(--green)" }}>
              {delta}kg
            </div>
          </div>
        </div>
        <svg
          width="100%"
          height="70"
          viewBox="0 0 260 70"
          preserveAspectRatio="none"
          className="block"
          role="img"
          aria-label="Evolución del peso corporal"
        >
          <polyline
            points={puntos(pesoHist, 260, 70)}
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </GlassCard>

      <GlassCard radius={20} className="mb-4">
        <div className="mb-3.5 text-[13.5px] font-bold">
          Asistencia últimas 4 semanas
        </div>
        <div className="flex h-[70px] items-end gap-3.5">
          {asistHist.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t-md"
                style={{
                  background: "linear-gradient(180deg,#9333EA,#6D28D9)",
                  height: `${Math.max(6, (v / 5) * 56)}px`,
                }}
              />
              <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                {v}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex gap-3">
        {["foto antes", "foto después"].map((t) => (
          <div
            key={t}
            className="flex-1 rounded-2xl px-2.5 py-[26px] text-center font-mono text-[11px]"
            style={{
              border: "1.5px dashed rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.4)",
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </div>
  );
}
