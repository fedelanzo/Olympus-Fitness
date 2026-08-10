"use client";

import { useState } from "react";
import { BackLink, Chip, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { gruposBase } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

export default function EjerciciosPage() {
  const { ejercicios, grupos, agregarGrupo, agregarEjercicio } = useOlympus();

  const [filtro, setFiltro] = useState<string>("todos");
  const [formAbierto, setFormAbierto] = useState(false);
  const [nuevoGrupoAbierto, setNuevoGrupoAbierto] = useState(false);
  const [nuevoGrupo, setNuevoGrupo] = useState("");
  const [form, setForm] = useState({
    nombre: "",
    grupo: gruposBase[0],
    link: "",
    descripcion: "",
  });

  const visibles =
    filtro === "todos" ? ejercicios : ejercicios.filter((e) => e.grupo === filtro);

  const guardar = () => {
    if (!form.nombre.trim()) {
      setFormAbierto(false);
      return;
    }
    agregarEjercicio({
      nombre: form.nombre.trim(),
      grupo: form.grupo,
      series: 3,
      reps: "10",
      descanso: "60s",
      peso: "—",
      intensidad: "Media",
      descripcion: form.descripcion,
      comentarioEntrenador: "",
    });
    setForm({ nombre: "", grupo: form.grupo, link: "", descripcion: "" });
    setFormAbierto(false);
  };

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutinas">Rutinas</BackLink>

      <div className="mb-[18px] mt-3.5 flex items-center justify-between gap-3">
        <ScreenTitle>Biblioteca de ejercicios</ScreenTitle>
        <button
          type="button"
          onClick={() => setFormAbierto((v) => !v)}
          className="h-9 w-9 flex-shrink-0 cursor-pointer rounded-[10px] text-lg font-bold"
          style={{
            background: "rgba(212,175,55,0.12)",
            backdropFilter: "blur(12px) saturate(1.3)",
            color: "var(--gold)",
            border: "1px solid rgba(212,175,55,0.35)",
          }}
          aria-label="Nuevo ejercicio"
        >
          +
        </button>
      </div>

      {formAbierto && (
        <div
          className="mb-[18px] rounded-2xl p-4 anim-fade-up"
          style={{
            background: "rgba(147,51,234,0.06)",
            border: "1px solid rgba(147,51,234,0.3)",
          }}
        >
          <div className="mb-3 text-[13.5px] font-bold">Nuevo ejercicio</div>

          <input
            className="field-sm mb-2.5"
            style={{ padding: 11, fontSize: 13 }}
            placeholder="Nombre del ejercicio"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          />

          <label className="label-xs" htmlFor="grupo">
            Grupo
          </label>
          <select
            id="grupo"
            className="field-sm my-1.5 mb-2"
            style={{ padding: 11, fontSize: 13 }}
            value={form.grupo}
            onChange={(e) => setForm({ ...form, grupo: e.target.value })}
          >
            {grupos.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          {nuevoGrupoAbierto ? (
            <div className="mb-2.5 flex gap-2">
              <input
                className="field-sm"
                style={{ padding: 10, fontSize: 12.5, borderRadius: 8 }}
                placeholder="Nombre del grupo"
                value={nuevoGrupo}
                onChange={(e) => setNuevoGrupo(e.target.value)}
              />
              <button
                type="button"
                onClick={() => {
                  const nombre = nuevoGrupo.trim();
                  if (nombre) {
                    agregarGrupo(nombre);
                    setForm((f) => ({ ...f, grupo: nombre }));
                  }
                  setNuevoGrupo("");
                  setNuevoGrupoAbierto(false);
                }}
                className="cursor-pointer rounded-lg px-3.5 text-xs font-semibold"
                style={{
                  background: "rgba(147,51,234,0.15)",
                  color: "#C084FC",
                  border: "1px solid rgba(147,51,234,0.4)",
                }}
              >
                Agregar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setNuevoGrupoAbierto(true)}
              className="mb-2.5 inline-block cursor-pointer text-[11.5px]"
              style={{ color: "#9333EA" }}
            >
              + Agregar grupo
            </button>
          )}

          <input
            className="field-sm mb-2.5"
            style={{ padding: 11, fontSize: 13 }}
            placeholder="Link del ejercicio (video)"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
          <textarea
            className="field-sm mb-2.5 min-h-[70px] resize-y"
            style={{ padding: 11, fontSize: 13 }}
            placeholder="Descripción del ejercicio"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />
          <div
            className="mb-3 rounded-[10px] p-4 text-center font-mono text-[11px]"
            style={{
              border: "1.5px dashed rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.4)",
            }}
          >
            subir imagen/gif del ejercicio
          </div>
          <button
            type="button"
            onClick={guardar}
            className="w-full cursor-pointer rounded-[10px] p-3 text-[13.5px] font-semibold text-white"
            style={{ background: "linear-gradient(135deg,#6D28D9,#9333EA)" }}
          >
            Guardar ejercicio
          </button>
        </div>
      )}

      <div className="mb-[18px] flex gap-2 overflow-x-auto no-scrollbar">
        <Chip activo={filtro === "todos"} onClick={() => setFiltro("todos")}>
          Todos
        </Chip>
        {grupos.map((g) => (
          <Chip key={g} activo={filtro === g} onClick={() => setFiltro(g)}>
            {g}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {visibles.map((ex) => (
          <GlassCard key={ex.id} radius={16} padding={14}>
            <div
              className="mb-2.5 flex h-[70px] w-full items-center justify-center rounded-[10px] font-mono text-[8px]"
              style={{
                background:
                  "repeating-linear-gradient(45deg,rgba(212,175,55,0.08),rgba(212,175,55,0.08) 4px,rgba(212,175,55,0.03) 4px,rgba(212,175,55,0.03) 8px)",
                color: "rgba(255,255,255,0.3)",
              }}
            >
              gif ejercicio
            </div>
            <div
              className="mb-1.5 inline-block rounded-full px-2 py-[3px] text-[9.5px] font-bold uppercase"
              style={{
                color: "var(--gold)",
                background: "rgba(212,175,55,0.1)",
                border: "1px solid rgba(212,175,55,0.3)",
              }}
            >
              {ex.grupo}
            </div>
            <div className="mb-1 text-[13px] font-bold">{ex.nombre}</div>
            <p
              className="m-0 overflow-hidden text-[10.5px] leading-snug"
              style={{
                color: "rgba(255,255,255,0.45)",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {ex.descripcion}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
