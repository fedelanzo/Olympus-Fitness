"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ETAPAS, PROGRESO_VACIO, progresoMensualReal } from "@/lib/progreso";
import { supabase } from "@/lib/supabase";

const CURVA = [0.16, 1, 0.3, 1] as const;

function Porcentaje({ valor }: { valor: number }) {
  const n = useMotionValue(0);
  const texto = useTransform(n, (v) => `${Math.round(v)}%`);

  useEffect(() => {
    const control = animate(n, valor, { duration: 1.1, ease: CURVA });
    return () => control.stop();
  }, [n, valor]);

  return (
    <motion.span
      className="flex-shrink-0 text-xs font-bold tabular-nums"
      style={{ color: "var(--gold)" }}
    >
      {texto}
    </motion.span>
  );
}

export function ClienteHome() {
  const [{ porcentaje, etapa, completados, asignados }, setProgreso] =
    useState(PROGRESO_VACIO);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;
      setProgreso(await progresoMensualReal(session.user.id));
    })();
  }, []);

  const [rotas, setRotas] = useState<string[]>([]);
  const faltanDibujos = rotas.length > 0;

  return (
    <div
      className="flex min-h-[100dvh] flex-col items-center px-5 pb-[120px] pt-6"
      style={{
        background:
          "radial-gradient(circle at center,rgba(109,40,217,0.35),rgba(5,5,6,1) 75%)",
      }}
    >
      <h1
        className="m-0 mb-1 mt-11 self-center text-center text-[32px] font-extrabold uppercase underline"
        style={{ color: "var(--gold)", textUnderlineOffset: 6 }}
      >
        Tu progreso
      </h1>

      <p className="m-0 text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)" }}>
        {completados} de {asignados} entrenamientos del mes
      </p>

      <div className="flex w-full flex-1 flex-col items-center justify-center gap-[22px]">
        <div className="flex w-full max-w-[420px] items-center gap-3">
          <Porcentaje valor={porcentaje} />

          <div
            className="flex-1 overflow-hidden rounded-full p-[3px]"
            style={{
              height: 30,
              background:
                "linear-gradient(135deg,rgba(255,255,255,0.14),rgba(255,255,255,0.03))",
              backdropFilter: "blur(26px) saturate(1.6)",
              border: "1px solid rgba(255,255,255,0.25)",
              boxShadow:
                "0 16px 34px rgba(0,0,0,0.5),0 2px 6px rgba(0,0,0,0.3),inset 0 1.5px 0 rgba(255,255,255,0.5),inset 0 -8px 16px rgba(0,0,0,0.15)",
            }}
            role="progressbar"
            aria-valuenow={porcentaje}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso del mes"
          >
            <div
              className="barra-progreso h-full rounded-full"
              style={{
                ["--pct" as string]: `${porcentaje}%`,
                width: `${porcentaje}%`,
                animation: `llenarBarra 1.1s cubic-bezier(0.16,1,0.3,1) both`,
                background: "linear-gradient(135deg,#22e58a,#10b981)",
                backdropFilter: "blur(14px) saturate(1.6)",
                boxShadow:
                  "inset 0 2px 0 rgba(255,255,255,0.55),inset 0 -4px 8px rgba(0,0,0,0.2),0 0 24px rgba(34,229,138,0.65)",
              }}
            />
          </div>
        </div>

        {/* Guerrero: las seis etapas apiladas, sólo se ve la que corresponde */}
        <div className="relative w-full max-w-[650px]">
          {/* El resplandor crece con la etapa */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 m-auto"
            style={{
              background:
                "radial-gradient(circle at center, rgba(212,175,55,0.35), transparent 62%)",
              filter: "blur(30px)",
              opacity: 0.15 + (etapa / (ETAPAS.length - 1)) * 0.55,
              transition: "opacity 0.9s ease",
            }}
          />

          <div className="relative aspect-[3/2] w-full">
            {ETAPAS.map((e, i) => (
              <Image
                key={e.src}
                src={e.src}
                alt={i === etapa ? `Tu etapa: ${e.alt}` : ""}
                aria-hidden={i !== etapa}
                width={768}
                height={512}
                priority={i === etapa}
                onError={() =>
                  setRotas((prev) =>
                    prev.includes(e.src) ? prev : [...prev, e.src],
                  )
                }
                className="absolute inset-0 h-full w-full object-contain"
                style={{
                  opacity: i === etapa ? 1 : 0,
                  transform: `scale(${i === etapa ? 1 : 0.94})`,
                  transition:
                    "opacity 0.6s ease, transform 0.6s cubic-bezier(0.16,1,0.3,1)",
                  filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.55))",
                }}
              />
            ))}
          </div>

          {faltanDibujos && (
            <p
              className="absolute inset-x-0 bottom-0 m-0 text-center text-[11.5px]"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              Faltan los dibujos en public/brand/progreso/
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
