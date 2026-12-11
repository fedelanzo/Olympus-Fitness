"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { useOlympus } from "@/store/olympus-store";

type Sensacion = "facil" | "normal" | "dificil";

const SENSACIONES: { valor: Sensacion; texto: string; color: string }[] = [
  { valor: "facil", texto: "Fácil", color: "#059669" },
  { valor: "normal", texto: "Normal", color: "#D4AF37" },
  { valor: "dificil", texto: "Difícil", color: "#DC2626" },
];

export default function RegistrarEntrenamientoPage() {
  const router = useRouter();
  const { rutinaActiva, guardarEntrenamientoCompleto } = useOlympus();
  const [sensacion, setSensacion] = useState<Sensacion | null>(null);
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);

  const lista = rutinaActiva?.ejercicios ?? [];

  const guardar = async () => {
    setGuardando(true);
    const ok = await guardarEntrenamientoCompleto(notas, sensacion);
    setGuardando(false);
    if (ok) router.push("/app/rutina");
  };

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutina">Rutina</BackLink>
      <div className="mb-5 mt-3.5">
        <ScreenTitle>Registrar entrenamiento</ScreenTitle>
      </div>

      {lista.map((ex) => (
        <GlassCard key={ex.id} radius={16} padding={16} className="mb-3">
          <div className="mb-2.5 text-sm font-bold">{ex.nombre}</div>
          <div className="flex gap-2.5">
            <div className="flex-1">
              <label
                className="text-[10.5px] font-semibold uppercase"
                style={{ color: "rgba(255,255,255,0.45)" }}
                htmlFor={`reps-${ex.id}`}
              >
                Reps
              </label>
              <input
                id={`reps-${ex.id}`}
                className="field-sm mt-[5px]"
                placeholder={ex.reps}
                disabled
              />
            </div>
            <div className="flex-1">
              <label
                className="text-[10.5px] font-semibold uppercase"
                style={{ color: "rgba(255,255,255,0.45)" }}
                htmlFor={`peso-${ex.id}`}
              >
                Peso usado
              </label>
              <input
                id={`peso-${ex.id}`}
                className="field-sm mt-[5px]"
                placeholder={ex.peso}
                disabled
              />
            </div>
          </div>
        </GlassCard>
      ))}

      {lista.length === 0 && (
        <div className="mb-3 text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
          No tenés una rutina activa asignada.
        </div>
      )}

      <div
        className="mb-3.5 mt-5 text-[13px] font-semibold"
        style={{ color: "rgba(255,255,255,0.6)" }}
      >
        ¿Cómo te sentiste?
      </div>
      <div className="mb-[18px] flex gap-2">
        {SENSACIONES.map((s) => {
          const activo = sensacion === s.valor;
          return (
            <button
              key={s.valor}
              type="button"
              onClick={() => setSensacion(s.valor)}
              className="flex-1 cursor-pointer rounded-xl p-3 text-[13px] font-semibold"
              style={{
                border: activo ? `1px solid ${s.color}` : "1px solid rgba(255,255,255,0.12)",
                background: activo
                  ? `${s.color}26`
                  : "rgba(255,255,255,0.04)",
                backdropFilter: "blur(12px) saturate(1.3)",
                color: activo ? s.color : "rgba(255,255,255,0.6)",
              }}
            >
              {s.texto}
            </button>
          );
        })}
      </div>

      <textarea
        className="field mb-[18px] min-h-[70px] resize-y"
        placeholder="Notas (opcional)"
        aria-label="Notas"
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
      />

      <button
        type="button"
        onClick={guardar}
        disabled={guardando || !rutinaActiva}
        className="btn-ios w-full p-[15px] text-[14.5px]"
        style={{ opacity: guardando || !rutinaActiva ? 0.6 : 1 }}
      >
        {guardando ? "Guardando…" : "Guardar entrenamiento"}
      </button>
    </div>
  );
}
