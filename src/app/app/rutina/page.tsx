"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { RuedaEjercicios } from "@/components/cliente/rueda-ejercicios";
import { HojaInferior } from "@/components/ui/hoja-inferior";
import { IconRegistro } from "@/components/ui/icons";
import { Blob } from "@/components/ui/primitives";
import { useOlympus, type EjercicioActivo, type RegistroEjercicio } from "@/store/olympus-store";

const VACIO: RegistroEjercicio = { peso: "", reps: "", series: "", comentario: "" };

export default function ClienteRutinaPage() {
  const { rutinaActiva, miNombre, guardarRegistro } = useOlympus();
  const [enRegistro, setEnRegistro] = useState<EjercicioActivo | null>(null);
  const [form, setForm] = useState<RegistroEjercicio>(VACIO);

  const abrir = (ex: EjercicioActivo) => {
    setEnRegistro(ex);
    setForm(VACIO);
  };

  const guardar = () => {
    if (!enRegistro) return;
    guardarRegistro(enRegistro.id, {
      peso: form.peso || enRegistro.peso,
      reps: form.reps || enRegistro.reps,
      series: form.series || enRegistro.series,
      comentario: form.comentario,
    });
    setEnRegistro(null);
  };

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden px-5 pb-[92px] pt-5">
      <Blob
        color="rgba(109,40,217,0.3)"
        size={340}
        blur={30}
        style={{ top: -80, right: -80 }}
      />

      <header className="relative mb-3 flex flex-shrink-0 items-center justify-between">
        <div>
          <div className="text-[19px] font-bold">
            Hola, {miNombre.split(" ")[0] || "..."}
          </div>
          <div className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
            {new Date().toLocaleDateString("es-AR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>
        </div>
        <Link href="/app/rutina/registrar" aria-label="Registrar este entrenamiento">
          <motion.div
            whileTap={{ scale: 0.94 }}
            className="glass flex items-center gap-1.5 rounded-full px-3 py-2"
            style={{ border: "1px solid rgba(212,175,55,0.35)", color: "var(--gold)" }}
          >
            <IconRegistro size={14} />
            <span className="text-[11px] font-semibold">Registrar</span>
          </motion.div>
        </Link>
      </header>

      {rutinaActiva ? (
        <>
          <div className="relative mb-2 flex-shrink-0">
            <div
              className="text-[10.5px] font-semibold uppercase tracking-[1px]"
              style={{ color: "#9333EA" }}
            >
              {rutinaActiva.nivel}
            </div>
            <div className="text-[17px] font-extrabold leading-tight">{rutinaActiva.nombre}</div>
          </div>

          <RuedaEjercicios ejercicios={rutinaActiva.ejercicios} onRegistrar={abrir} />
        </>
      ) : (
        <div
          className="flex flex-1 items-center justify-center text-center text-[13px]"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          Todavía no tenés una rutina activa asignada.
        </div>
      )}

      <HojaInferior
        abierta={enRegistro !== null}
        onClose={() => setEnRegistro(null)}
        titulo={enRegistro ? `Registrá ${enRegistro.nombre}` : ""}
      >
        {enRegistro && (
          <>
            <div className="mb-2.5 flex gap-2">
              <input
                className="field-sm"
                placeholder={`Peso (${enRegistro.peso})`}
                value={form.peso}
                onChange={(e) => setForm({ ...form, peso: e.target.value })}
                aria-label="Peso usado"
              />
              <input
                className="field-sm"
                placeholder={`Reps (${enRegistro.reps})`}
                value={form.reps}
                onChange={(e) => setForm({ ...form, reps: e.target.value })}
                aria-label="Repeticiones"
              />
              <input
                className="field-sm"
                placeholder={`Series (${enRegistro.series})`}
                value={form.series}
                onChange={(e) => setForm({ ...form, series: e.target.value })}
                aria-label="Series"
              />
            </div>
            <textarea
              className="field-sm mb-3 min-h-[70px] resize-y"
              placeholder="¿Cómo se sintió el ejercicio?"
              value={form.comentario}
              onChange={(e) => setForm({ ...form, comentario: e.target.value })}
              aria-label="Comentario"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={guardar}
              className="btn-ios w-full p-3.5 text-sm"
            >
              Guardar registro
            </motion.button>
          </>
        )}
      </HojaInferior>
    </div>
  );
}
