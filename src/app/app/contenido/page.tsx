"use client";

import { useCallback, useEffect, useState } from "react";
import { BackLink, GlassCard, ScreenTitle } from "@/components/ui/primitives";
import { servicios, testimonios, trainer } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

type Tab = "perfil" | "contenido";

const GRADIENTE_CTA = "linear-gradient(135deg,#D4AF37,#F59E0B)";

const TRAMA =
  "repeating-linear-gradient(45deg,rgba(212,175,55,0.08),rgba(212,175,55,0.08) 4px,rgba(212,175,55,0.03) 4px,rgba(212,175,55,0.03) 8px)";

export default function ContenidoPublicoPage() {
  const { showToast } = useOlympus();
  const [tab, setTab] = useState<Tab>("perfil");
  const [whatsapp, setWhatsapp] = useState("");
  const [guardandoWhatsapp, setGuardandoWhatsapp] = useState(false);

  const cargarWhatsapp = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("landing_perfil")
      .select("telefono_contacto")
      .eq("entrenador_id", session.user.id)
      .maybeSingle();
    if (data?.telefono_contacto) setWhatsapp(data.telefono_contacto);
  }, []);

  useEffect(() => {
    cargarWhatsapp();
  }, [cargarWhatsapp]);

  const guardarWhatsapp = async () => {
    setGuardandoWhatsapp(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      const { error } = await supabase
        .from("landing_perfil")
        .upsert(
          { entrenador_id: session.user.id, telefono_contacto: whatsapp.trim() || null },
          { onConflict: "entrenador_id" },
        );
      if (error) showToast("No se pudo guardar el WhatsApp");
      else showToast("WhatsApp actualizado");
    }
    setGuardandoWhatsapp(false);
  };

  return (
    <div className="min-h-screen px-5 pb-[120px] pt-6">
      <BackLink href="/app/inicio">Panel</BackLink>
      <div className="mb-[18px] mt-3.5">
        <ScreenTitle>Contenido público</ScreenTitle>
      </div>

      <GlassCard radius={16} padding={6} className="mb-5">
        <div className="flex gap-1.5">
          {(
            [
              ["perfil", "Perfil público"],
              ["contenido", "Testimonios y servicios"],
            ] as const
          ).map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setTab(valor)}
              className="flex-1 cursor-pointer rounded-xl p-[11px] text-[12.5px] font-semibold"
              style={
                tab === valor
                  ? { background: GRADIENTE_CTA, color: "#050505", border: "none" }
                  : {
                      background: "transparent",
                      color: "rgba(255,255,255,0.5)",
                      border: "none",
                    }
              }
            >
              {texto}
            </button>
          ))}
        </div>
      </GlassCard>

      {tab === "perfil" ? (
        <>
          <div className="mb-[22px] text-center">
            <div
              className="mx-auto mb-2.5 flex h-[84px] w-[84px] items-center justify-center rounded-full text-[26px] font-bold"
              style={{
                background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
                border: "2px solid rgba(212,175,55,0.4)",
                color: "var(--gold)",
              }}
            >
              ML
            </div>
            <button
              type="button"
              onClick={() => showToast("Elegí una foto nueva")}
              className="cursor-pointer text-[11.5px]"
              style={{ color: "var(--gold)" }}
            >
              Cambiar foto
            </button>
          </div>

          <label className="label-xs" htmlFor="perfil-nombre">
            Nombre
          </label>
          <input
            id="perfil-nombre"
            className="field my-1.5 mb-3.5"
            defaultValue={trainer.nombre}
          />

          <label className="label-xs" htmlFor="perfil-titulo">
            Título
          </label>
          <input
            id="perfil-titulo"
            className="field my-1.5 mb-3.5"
            defaultValue={trainer.titulo}
          />

          <label className="label-xs" htmlFor="perfil-bio">
            Bio
          </label>
          <textarea
            id="perfil-bio"
            className="field my-1.5 mb-3.5 min-h-[80px] resize-y"
            defaultValue={trainer.bio}
          />

          <label className="label-xs" htmlFor="perfil-whatsapp">
            WhatsApp (lo ven tus clientes para escribirte)
          </label>
          <input
            id="perfil-whatsapp"
            type="tel"
            placeholder="Solo dígitos, con código de país"
            className="field my-1.5 mb-5"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />

          <button
            type="button"
            onClick={guardarWhatsapp}
            disabled={guardandoWhatsapp}
            className="btn-ios w-full p-3.5 text-sm"
            style={{ opacity: guardandoWhatsapp ? 0.6 : 1 }}
          >
            {guardandoWhatsapp ? "Guardando…" : "Guardar perfil"}
          </button>
        </>
      ) : (
        <>
          <div className="mb-3 text-[13px] font-bold">Galería</div>
          <div className="mb-[22px] grid grid-cols-3 gap-2">
            <div className="aspect-square rounded-xl" style={{ background: TRAMA }} />
            <div className="aspect-square rounded-xl" style={{ background: TRAMA }} />
            <button
              type="button"
              onClick={() => showToast("Subí una imagen")}
              className="flex aspect-square cursor-pointer items-center justify-center rounded-xl text-xl"
              style={{
                border: "1.5px dashed rgba(255,255,255,0.15)",
                color: "rgba(255,255,255,0.3)",
              }}
              aria-label="Agregar imagen"
            >
              +
            </button>
          </div>

          <div className="mb-3 text-[13px] font-bold">Testimonios</div>
          {testimonios.map((t) => (
            <GlassCard key={t.autor} radius={14} padding={14} className="mb-2.5">
              <p
                className="m-0 mb-2 text-[12.5px] leading-relaxed"
                style={{ color: "rgba(255,255,255,0.7)" }}
              >
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="text-[11.5px] font-semibold" style={{ color: "var(--gold)" }}>
                {t.autor}
              </div>
            </GlassCard>
          ))}

          <div className="mb-3 mt-5 text-[13px] font-bold">Servicios</div>
          {servicios.map((s) => (
            <GlassCard
              key={s.nombre}
              radius={14}
              padding={14}
              className="mb-2.5 flex items-center justify-between"
            >
              <div>
                <div className="text-[13px] font-bold">{s.nombre}</div>
                <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                  {s.desc}
                </div>
              </div>
              <div
                className="ml-2.5 flex-shrink-0 text-sm font-extrabold"
                style={{ color: "var(--gold)" }}
              >
                {s.precio}
              </div>
            </GlassCard>
          ))}
        </>
      )}
    </div>
  );
}
