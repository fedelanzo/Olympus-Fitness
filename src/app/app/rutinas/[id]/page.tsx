"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { useOlympus } from "@/store/olympus-store";

interface ItemSeccion {
  exId: string;
  nombre: string;
  series: string;
  reps: string;
  peso: string;
  intensidad: string;
  comentario: string;
}

interface Seccion {
  id: number;
  grupo: string;
  items: ItemSeccion[];
}

const INTENSIDADES = ["Baja", "Media", "Alta"];

export default function EditorRutinaPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { rutinas, grupos, ejercicios: todosLosEjercicios, guardarRutina } = useOlympus();

  const esNueva = params.id === "nueva";
  const rutina = esNueva ? null : rutinas.find((r) => String(r.id) === params.id);

  const [nombre, setNombre] = useState(rutina?.nombre ?? "Nueva rutina");
  const [secciones, setSecciones] = useState<Seccion[]>(() => {
    if (!rutina) return [];
    const porGrupo = new Map<string, ItemSeccion[]>();
    rutina.ejercicios.forEach((it) => {
      const ex = todosLosEjercicios.find((e) => e.id === it.ejercicioId);
      const grupo = ex?.grupo ?? "Otros";
      const items = porGrupo.get(grupo) ?? [];
      items.push({
        exId: it.ejercicioId,
        nombre: it.nombre,
        series: it.series,
        reps: it.repeticiones,
        peso: it.pesoSugerido,
        intensidad: it.intensidad,
        comentario: it.observaciones,
      });
      porGrupo.set(grupo, items);
    });
    return [...porGrupo.entries()].map(([grupo, items], i) => ({
      id: i + 1,
      grupo,
      items,
    }));
  });
  const [pickerAbierto, setPickerAbierto] = useState(false);
  const [carruselAbierto, setCarruselAbierto] = useState<number | null>(null);
  const proximoIdSeccion = useRef(1000);

  const agregarSeccion = (grupo: string) => {
    const id = ++proximoIdSeccion.current;
    setSecciones((prev) => [...prev, { id, grupo, items: [] }]);
    setPickerAbierto(false);
    setCarruselAbierto(id);
  };

  const toggleEjercicio = (
    seccionId: number,
    ex: (typeof todosLosEjercicios)[number],
  ) =>
    setSecciones((prev) =>
      prev.map((sec) => {
        if (sec.id !== seccionId) return sec;
        const existe = sec.items.some((it) => it.exId === ex.id);
        return {
          ...sec,
          items: existe
            ? sec.items.filter((it) => it.exId !== ex.id)
            : [
                ...sec.items,
                {
                  exId: ex.id,
                  nombre: ex.nombre,
                  series: "",
                  reps: "",
                  peso: "",
                  intensidad: "Media",
                  comentario: "",
                },
              ],
        };
      }),
    );

  const actualizarItem = (
    seccionId: number,
    exId: string,
    campo: keyof ItemSeccion,
    valor: string,
  ) =>
    setSecciones((prev) =>
      prev.map((sec) =>
        sec.id !== seccionId
          ? sec
          : {
              ...sec,
              items: sec.items.map((it) =>
                it.exId !== exId ? it : { ...it, [campo]: valor },
              ),
            },
      ),
    );

  const guardar = async () => {
    const items = secciones.flatMap((s) => s.items).map((it, i) => ({
      ejercicioId: it.exId,
      orden: i,
      series: it.series,
      repeticiones: it.reps,
      pesoSugerido: it.peso,
      intensidad: it.intensidad as "Baja" | "Media" | "Alta",
      observaciones: it.comentario,
    }));
    const ok = await guardarRutina({
      id: rutina?.id ?? null,
      nombre,
      descripcion: rutina?.descripcion ?? "",
      nivel: rutina?.nivel ?? "Intermedio",
      ejercicios: items,
    });
    if (ok) router.push("/app/rutinas");
  };

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutinas">Rutinas</BackLink>
      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>{esNueva ? "Nueva rutina" : "Editar rutina"}</ScreenTitle>
      </div>

      <label className="label-xs" htmlFor="nombre-rutina">
        Nombre
      </label>
      <input
        id="nombre-rutina"
        className="field my-1.5 mb-3.5"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />

      <div className="mb-3 mt-4 text-[13px] font-bold">Secciones</div>

      {secciones.map((sec) => {
        const delGrupo = todosLosEjercicios.filter((e) => e.grupo === sec.grupo);
        return (
          <GlassCard key={sec.id} radius={16} padding={16} className="mb-3.5">
            <div className="mb-3 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-3 py-[5px] text-[11px] font-bold uppercase"
                  style={{
                    color: "var(--gold)",
                    background: "rgba(212,175,55,0.1)",
                    border: "1px solid rgba(212,175,55,0.3)",
                  }}
                >
                  {sec.grupo}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCarruselAbierto((prev) => (prev === sec.id ? null : sec.id))
                  }
                  className="h-[30px] w-[30px] flex-shrink-0 cursor-pointer rounded-[9px] text-base font-bold"
                  style={{
                    background: "rgba(147,51,234,0.12)",
                    backdropFilter: "blur(12px) saturate(1.3)",
                    color: "#9333EA",
                    border: "1px solid rgba(147,51,234,0.35)",
                  }}
                  aria-label={`Agregar ejercicios de ${sec.grupo}`}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSecciones((prev) => prev.filter((s) => s.id !== sec.id))
                }
                className="flex h-[22px] w-[22px] flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold"
                style={{
                  color: "#F87171",
                  background: "rgba(220,38,38,0.12)",
                  border: "1px solid rgba(220,38,38,0.35)",
                }}
                aria-label={`Eliminar sección ${sec.grupo}`}
              >
                ✕
              </button>
            </div>

            {carruselAbierto === sec.id && (
              <div className="mb-3.5 flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
                {delGrupo.map((ex) => {
                  const elegido = sec.items.some((it) => it.exId === ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => toggleEjercicio(sec.id, ex)}
                      className="w-[110px] flex-shrink-0 cursor-pointer rounded-xl p-2.5 text-left"
                      style={{
                        background: elegido
                          ? "linear-gradient(135deg,rgba(5,150,105,0.16),rgba(5,150,105,0.05))"
                          : "linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.015))",
                        backdropFilter: "blur(14px) saturate(1.3)",
                        border: elegido
                          ? "1px solid rgba(5,150,105,0.4)"
                          : "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      <div
                        className="mb-2 h-[50px] w-full rounded-lg"
                        style={{
                          background:
                            "repeating-linear-gradient(45deg,rgba(212,175,55,0.08),rgba(212,175,55,0.08) 4px,rgba(212,175,55,0.03) 4px,rgba(212,175,55,0.03) 8px)",
                        }}
                      />
                      <div className="text-[11px] font-bold leading-tight">{ex.nombre}</div>
                      {elegido && (
                        <div
                          className="mt-1 text-[10px] font-bold"
                          style={{ color: "var(--green)" }}
                        >
                          ✓ Agregado
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {sec.items.map((it) => (
              <div
                key={it.exId}
                className="py-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
              >
                <div className="mb-2 text-[13px] font-bold">{it.nombre}</div>
                <div className="mb-2 flex gap-2">
                  {(["series", "reps", "peso"] as const).map((campo) => (
                    <input
                      key={campo}
                      className="field-sm text-center"
                      style={{ padding: 9, fontSize: 12 }}
                      value={it[campo]}
                      placeholder={campo[0].toUpperCase() + campo.slice(1)}
                      aria-label={`${campo} de ${it.nombre}`}
                      onChange={(e) =>
                        actualizarItem(sec.id, it.exId, campo, e.target.value)
                      }
                    />
                  ))}
                </div>
                <select
                  className="field-sm mb-2"
                  style={{ padding: 9, fontSize: 12 }}
                  value={it.intensidad}
                  aria-label={`Intensidad de ${it.nombre}`}
                  onChange={(e) =>
                    actualizarItem(sec.id, it.exId, "intensidad", e.target.value)
                  }
                >
                  {INTENSIDADES.map((i) => (
                    <option key={i} value={i}>
                      Intensidad: {i}
                    </option>
                  ))}
                </select>
                <textarea
                  className="field-sm min-h-[50px] resize-y"
                  style={{ padding: 9, fontSize: 12 }}
                  value={it.comentario}
                  placeholder="Comentario para el alumno"
                  aria-label={`Comentario de ${it.nombre}`}
                  onChange={(e) =>
                    actualizarItem(sec.id, it.exId, "comentario", e.target.value)
                  }
                />
              </div>
            ))}
          </GlassCard>
        );
      })}

      {pickerAbierto ? (
        <GlassCard radius={18} padding={16} className="mb-5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="label-xs">Elegí el grupo muscular</div>
            <button
              type="button"
              onClick={() => setPickerAbierto(false)}
              className="cursor-pointer text-[15px]"
              style={{ color: "rgba(255,255,255,0.5)" }}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {grupos.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => agregarSeccion(g)}
                className="cursor-pointer rounded-full px-3.5 py-[9px] text-xs font-semibold"
                style={{
                  border: "1px solid rgba(212,175,55,0.35)",
                  background: "rgba(212,175,55,0.1)",
                  backdropFilter: "blur(12px) saturate(1.3)",
                  color: "var(--gold)",
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </GlassCard>
      ) : (
        <button
          type="button"
          onClick={() => setPickerAbierto(true)}
          className="mb-5 flex h-[120px] w-full cursor-pointer items-center justify-center rounded-[20px]"
          style={{
            background:
              "linear-gradient(135deg,rgba(255,255,255,0.14),rgba(255,255,255,0.03))",
            backdropFilter: "blur(34px) saturate(1.8)",
            border: "1px solid rgba(255,255,255,0.28)",
            boxShadow:
              "0 24px 50px rgba(0,0,0,0.45),0 2px 6px rgba(0,0,0,0.3),inset 0 1.5px 0 rgba(255,255,255,0.5),inset 0 -10px 20px rgba(0,0,0,0.15)",
          }}
          aria-label="Agregar sección"
        >
          <span
            className="text-[46px] font-extralight leading-none"
            style={{
              color: "rgba(255,255,255,0.85)",
              textShadow: "0 2px 6px rgba(0,0,0,0.4)",
            }}
          >
            +
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={guardar}
        className="btn-ios w-full p-[15px] text-[14.5px]"
      >
        Guardar rutina
      </button>
    </div>
  );
}
