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
  grande,
}: {
  label: string;
  valor: string;
  destacado?: boolean;
  primero?: boolean;
  activo: boolean;
  retraso: number;
  grande: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between transition-all duration-300 ease-out ${grande ? "text-[16.5px]" : "text-xs"}`}
      style={
        primero
          ? undefined
          : { borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: grande ? 11 : 7 }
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
  expandido,
  onToggleExpandir,
  onRegistrar,
}: {
  ex: Ejercicio;
  activo: boolean;
  expandido: boolean;
  onToggleExpandir: () => void;
  onRegistrar: () => void;
}) {
  const { registros } = useOlympus();
  const registro = registros[ex.id];

  return (
    <motion.div
      onClick={onToggleExpandir}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      style={{ position: "relative", zIndex: expandido ? 5 : 1, cursor: "pointer" }}
    >
      <SoftCard
        padding={expandido ? 22 : 14}
        className="transition-all duration-300 ease-out"
        style={
          expandido
            ? {
                border: "1px solid rgba(212,175,55,0.4)",
                boxShadow: "0 22px 50px rgba(0,0,0,0.55)",
              }
            : { border: "1px solid rgba(255,255,255,0.1)", boxShadow: "none" }
        }
      >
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

        <TextoRuleta
          activo={activo}
          className={`mb-1 font-extrabold ${expandido ? "text-[24px]" : "text-[17px]"}`}
        >
          {ex.nombre}
        </TextoRuleta>

        <TextoRuleta
          activo={activo}
          retraso={0.05}
          className={`mb-3 leading-snug ${expandido ? "text-[15px]" : "text-[12.5px]"}`}
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          {ex.descripcion}
        </TextoRuleta>

        <div className={`flex gap-3.5 transition-all duration-300 ease-out ${expandido ? "mb-4" : "mb-3"}`}>
          <div
            className={`flex flex-shrink-0 items-center justify-center rounded-[14px] text-center font-mono text-[9px] transition-all duration-300 ease-out ${
              expandido ? "h-40 w-36" : "h-24 w-24"
            }`}
            style={{
              background:
                "repeating-linear-gradient(45deg,rgba(212,175,55,0.08),rgba(212,175,55,0.08) 4px,rgba(212,175,55,0.03) 4px,rgba(212,175,55,0.03) 8px)",
              color: "rgba(255,255,255,0.35)",
            }}
          >
            ▶ video
          </div>
          <div
            className={`flex flex-1 flex-col justify-center transition-all duration-300 ease-out ${expandido ? "gap-[12px]" : "gap-[7px]"}`}
          >
            <Fila
              label="Series"
              valor={String(ex.series)}
              primero
              activo={activo}
              retraso={0.08}
              grande={expandido}
            />
            <Fila
              label="Repeticiones"
              valor={ex.reps}
              activo={activo}
              retraso={0.11}
              grande={expandido}
            />
            <Fila
              label="Intensidad"
              valor={ex.intensidad}
              activo={activo}
              retraso={0.14}
              grande={expandido}
            />
            <Fila
              label="Peso sugerido"
              valor={ex.peso}
              destacado
              activo={activo}
              retraso={0.17}
              grande={expandido}
            />
          </div>
        </div>

        <div
          className={`rounded-xl px-3 transition-all duration-300 ease-out ${expandido ? "mb-4 py-4" : "mb-3 py-2.5"}`}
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
            className={`leading-snug ${expandido ? "text-[15px]" : "text-xs"}`}
            style={{ color: "rgba(255,255,255,0.68)" }}
          >
            {ex.comentarioEntrenador}
          </TextoRuleta>
        </div>

        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRegistrar();
          }}
          whileTap={{ scale: 0.97 }}
          className={`w-full cursor-pointer rounded-[10px] font-semibold transition-all duration-300 ease-out ${
            expandido ? "p-3.5 text-[14.5px]" : "p-2.5 text-[12.5px]"
          }`}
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
    </motion.div>
  );
}
