"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { toISO } from "@/lib/fecha";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

function puntos(valores: number[], w: number, h: number) {
  if (valores.length < 2) return "";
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
  const { showToast } = useOlympus();
  const [pesoHist, setPesoHist] = useState<number[]>([]);
  const [asistHist, setAsistHist] = useState<number[]>([]);
  const [fotos, setFotos] = useState<{ id: string; url: string }[]>([]);
  const [nuevoPeso, setNuevoPeso] = useState("");
  const [guardandoPeso, setGuardandoPeso] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const inputFoto = useRef<HTMLInputElement | null>(null);

  const cargar = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const uid = session.user.id;

    const { data: pesos } = await supabase
      .from("progreso_corporal")
      .select("peso_corporal, fecha")
      .eq("cliente_id", uid)
      .order("fecha");
    setPesoHist((pesos ?? []).map((p) => p.peso_corporal));

    const { data: entrenamientos } = await supabase
      .from("entrenamientos_registrados")
      .select("fecha_realizacion")
      .eq("cliente_id", uid)
      .gte("fecha_realizacion", toISO(new Date(Date.now() - 28 * 86_400_000)));
    const semanas = [0, 0, 0, 0];
    const hoy = new Date();
    for (const e of entrenamientos ?? []) {
      const dias = Math.floor(
        (hoy.getTime() - new Date(`${e.fecha_realizacion}T00:00:00`).getTime()) / 86_400_000,
      );
      const semana = 3 - Math.min(3, Math.floor(dias / 7));
      semanas[semana]++;
    }
    setAsistHist(semanas);

    const { data: fotosRows } = await supabase
      .from("progreso_fotos")
      .select("id, url")
      .eq("cliente_id", uid)
      .order("fecha", { ascending: false })
      .limit(2);
    const conUrlFirmada = await Promise.all(
      (fotosRows ?? []).map(async (f) => {
        const { data } = await supabase.storage
          .from("fotos-progreso")
          .createSignedUrl(f.url, 3600);
        return { id: f.id, url: data?.signedUrl ?? "" };
      }),
    );
    setFotos(conUrlFirmada.filter((f) => f.url));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const guardarPeso = async () => {
    const valor = Number.parseFloat(nuevoPeso.replace(",", "."));
    if (!valor) return;
    setGuardandoPeso(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      const { error } = await supabase.from("progreso_corporal").insert({
        cliente_id: session.user.id,
        fecha: toISO(new Date()),
        peso_corporal: valor,
      });
      if (error) showToast("No se pudo guardar el peso");
      else {
        showToast("Peso registrado");
        setNuevoPeso("");
        await cargar();
      }
    }
    setGuardandoPeso(false);
  };

  const subirFoto = async (file: File) => {
    setSubiendoFoto(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      const ruta = `${session.user.id}/${Date.now()}-${file.name}`;
      const { error: errorSubida } = await supabase.storage
        .from("fotos-progreso")
        .upload(ruta, file);
      if (errorSubida) {
        showToast("No se pudo subir la foto");
      } else {
        const { error: errorInsert } = await supabase.from("progreso_fotos").insert({
          cliente_id: session.user.id,
          fecha: toISO(new Date()),
          url: ruta,
        });
        if (errorInsert) showToast("No se pudo guardar la foto");
        else {
          showToast("Foto subida");
          await cargar();
        }
      }
    }
    setSubiendoFoto(false);
  };

  const inicial = pesoHist[0];
  const actual = pesoHist[pesoHist.length - 1];
  const delta = inicial != null && actual != null ? (actual - inicial).toFixed(1) : null;

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/rutina">Rutina</BackLink>
      <div className="mb-5 mt-3.5">
        <ScreenTitle>Mi progreso</ScreenTitle>
      </div>

      <GlassCard radius={20} className="mb-4">
        {pesoHist.length > 0 ? (
          <>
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
              {delta && (
                <div>
                  <div className="label-xs">Variación</div>
                  <div className="text-[17px] font-bold" style={{ color: "var(--green)" }}>
                    {delta}kg
                  </div>
                </div>
              )}
            </div>
            {pesoHist.length > 1 && (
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
            )}
          </>
        ) : (
          <div className="mb-3 text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
            Todavía no registraste tu peso.
          </div>
        )}
        <div className="mt-3.5 flex gap-2">
          <input
            className="field-sm"
            style={{ padding: 11, fontSize: 13 }}
            type="number"
            inputMode="decimal"
            placeholder="Peso de hoy (kg)"
            value={nuevoPeso}
            onChange={(e) => setNuevoPeso(e.target.value)}
            aria-label="Nuevo peso corporal"
          />
          <button
            type="button"
            onClick={guardarPeso}
            disabled={guardandoPeso || !nuevoPeso}
            className="btn-ios flex-shrink-0 px-4 text-xs"
            style={{ opacity: guardandoPeso || !nuevoPeso ? 0.6 : 1 }}
          >
            Guardar
          </button>
        </div>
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
        {[0, 1].map((i) => {
          const foto = fotos[i];
          return (
            <button
              key={i}
              type="button"
              onClick={() => inputFoto.current?.click()}
              disabled={subiendoFoto}
              className="flex-1 cursor-pointer overflow-hidden rounded-2xl text-center font-mono text-[11px]"
              style={
                foto
                  ? { border: "1.5px solid rgba(212,175,55,0.35)" }
                  : {
                      border: "1.5px dashed rgba(255,255,255,0.15)",
                      color: "rgba(255,255,255,0.4)",
                      padding: "26px 10px",
                    }
              }
            >
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={foto.url} alt="Foto de progreso" className="h-[110px] w-full object-cover" />
              ) : subiendoFoto ? (
                "subiendo…"
              ) : (
                "+ subir foto"
              )}
            </button>
          );
        })}
      </div>
      <input
        ref={inputFoto}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) subirFoto(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
