"use client";

import { motion } from "motion/react";
import { TextoRuleta } from "@/components/cliente/texto-ruleta";
import { SoftCard, Tag } from "@/components/ui/primitives";
import type { Ejercicio } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

function Fila({
  label,
  valor,
  destacado,
  primero,
  activo,
  retraso,
}: {
  label: string;
  valor: string;
  destacado?: boolean;
  primero?: boolean;
  activo: boolean;
  retraso: number;
}) {
  return (
    <div
      className="flex items-baseline justify-between text-xs"
      style={
        primero
          ? undefined
          : { borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 7 }
      }
    >
      <span style={{ color: "rgba(255,255,255,0.45)" }}>{label}</span>
      <TextoRuleta
        activo={activo}
        retraso={retraso}
        className="font-bold"
        style={destacado ? { color: "var(--gold)", textAlign: "right" } : { textAlign: "right" }}
      >
        {valor}
      </TextoRuleta>
    </div>
  );
}

export function EjercicioCard({
  ex,
  activo,
  onRegistrar,
}: {
  ex: Ejercicio;
  activo: boolean;
  onRegistrar: () => void;
}) {
  const { registros } = useOlympus();
  const registro = registros[ex.id];

  return (
    <SoftCard padding={14}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <Tag>{ex.grupo}</Tag>
        {registro && (
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
            className="flex-shrink-0 rounded-full px-[9px] py-[3px] text-[10px] font-bold"
            style={{
              color: "var(--green)",
              background: "rgba(5,150,105,0.12)",
              border: "1px solid rgba(5,150,105,0.35)",
            }}
          >
            ✓ Registrado
          </motion.span>
        )}
      </div>

      <TextoRuleta activo={activo} className="mb-1 text-[17px] font-extrabold">
        {ex.nombre}
      </TextoRuleta>

      <TextoRuleta
        activo={activo}
        retraso={0.05}
        className="mb-3 text-[12.5px] leading-snug"
        style={{ color: "rgba(255,255,255,0.55)" }}
      >
        {ex.descripcion}
      </TextoRuleta>

      <div className="mb-3 flex gap-3.5">
        <div
          className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-[14px] text-center font-mono text-[9px]"
          style={{
            background:
              "repeating-linear-gradient(45deg,rgba(212,175,55,0.08),rgba(212,175,55,0.08) 4px,rgba(212,175,55,0.03) 4px,rgba(212,175,55,0.03) 8px)",
            color: "rgba(255,255,255,0.35)",
          }}
        >
          ▶ video
        </div>
        <div className="flex flex-1 flex-col justify-center gap-[7px]">
          <Fila label="Series" valor={String(ex.series)} primero activo={activo} retraso={0.08} />
          <Fila label="Repeticiones" valor={ex.reps} activo={activo} retraso={0.11} />
          <Fila label="Intensidad" valor={ex.intensidad} activo={activo} retraso={0.14} />
          <Fila label="Peso sugerido" valor={ex.peso} destacado activo={activo} retraso={0.17} />
        </div>
      </div>

      <div
        className="mb-3 rounded-xl px-3 py-2.5"
        style={{
          background: "rgba(147,51,234,0.08)",
          border: "1px solid rgba(147,51,234,0.2)",
        }}
      >
        <div
          className="mb-1 text-[10px] font-bold uppercase tracking-[0.5px]"
          style={{ color: "#9333EA" }}
        >
          Comentario de tu entrenadora
        </div>
        <TextoRuleta
          activo={activo}
          retraso={0.2}
          className="text-xs leading-snug"
          style={{ color: "rgba(255,255,255,0.68)" }}
        >
          {ex.comentarioEntrenador}
        </TextoRuleta>
      </div>

      <motion.button
        type="button"
        onClick={onRegistrar}
        whileTap={{ scale: 0.97 }}
        className="w-full cursor-pointer rounded-[10px] p-2.5 text-[12.5px] font-semibold"
        style={{
          background: "rgba(212,175,55,0.08)",
          backdropFilter: "blur(12px)",
          color: "var(--gold)",
          border: "1px solid rgba(212,175,55,0.3)",
        }}
      >
        {registro ? "Editar mi registro" : "Registrar este ejercicio"}
      </motion.button>
    </SoftCard>
  );
}
