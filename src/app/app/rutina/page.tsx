"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { RuedaEjercicios } from "@/components/cliente/rueda-ejercicios";
import { HojaInferior } from "@/components/ui/hoja-inferior";
import { Avatar, Blob } from "@/components/ui/primitives";
import { ejercicios, type Ejercicio } from "@/lib/data";
import { clienteDemo, rutinaDemo } from "@/lib/demo";
import { useOlympus, type RegistroEjercicio } from "@/store/olympus-store";

const VACIO: RegistroEjercicio = { peso: "", reps: "", series: "", comentario: "" };

export default function ClienteRutinaPage() {
  const { guardarRegistro } = useOlympus();
  const [enRegistro, setEnRegistro] = useState<Ejercicio | null>(null);
  const [form, setForm] = useState<RegistroEjercicio>(VACIO);

  const lista = rutinaDemo.exIds
    .map((id) => ejercicios.find((e) => e.id === id))
    .filter((e): e is Ejercicio => Boolean(e));

  const abrir = (ex: Ejercicio) => {
    setEnRegistro(ex);
    setForm(VACIO);
  };

  const guardar = () => {
    if (!enRegistro) return;
    guardarRegistro(enRegistro.id, {
      peso: form.peso || enRegistro.peso,
      reps: form.reps || enRegistro.reps,
      series: form.series || String(enRegistro.series),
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

      <header className="relative mb-3 flex flex-shrink-0 items-center justify-between pr-[92px]">
        <div>
          <div className="text-[19px] font-bold">
            Hola, {clienteDemo.nombre.split(" ")[0]}
          </div>
          <div className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
            Jueves, 6 de agosto
          </div>
        </div>
        <Link href="/app/perfil" aria-label="Mi perfil">
          <motion.div whileTap={{ scale: 0.94 }}>
            <Avatar iniciales={clienteDemo.iniciales} size={40} fontSize={13} />
          </motion.div>
        </Link>
      </header>

      <div className="relative mb-2 flex-shrink-0">
        <div
          className="text-[10.5px] font-semibold uppercase tracking-[1px]"
          style={{ color: "#9333EA" }}
        >
          {rutinaDemo.nivel}
        </div>
        <div className="text-[17px] font-extrabold leading-tight">{rutinaDemo.nombre}</div>
      </div>

      <RuedaEjercicios ejercicios={lista} onRegistrar={abrir} />

      <motion.div whileTap={{ scale: 0.985 }} className="relative mt-2 flex-shrink-0">
        <Link
          href="/app/rutina/registrar"
          className="btn-ios block w-full p-[13px] text-center text-[14px]"
        >
          Registrar este entrenamiento
        </Link>
      </motion.div>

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
