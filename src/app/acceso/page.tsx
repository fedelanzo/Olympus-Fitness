"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Blob } from "@/components/ui/primitives";
import { trainer, type Rol } from "@/lib/data";
import { useOlympus } from "@/store/olympus-store";

type Tab = "login" | "registro";
type PasoCliente = "trainer" | "form";

const TAB_ACTIVA = {
  background: "linear-gradient(180deg,rgba(212,175,55,0.38),rgba(212,175,55,0.14))",
  color: "#F5E3A8",
  border: "1px solid rgba(255,223,140,0.5)",
  backdropFilter: "blur(18px) saturate(1.6)",
  boxShadow:
    "0 1px 0 rgba(255,255,255,0.4) inset,0 -2px 8px rgba(0,0,0,0.35) inset,0 10px 24px rgba(212,175,55,0.25)",
};

const TAB_INACTIVA = {
  background: "transparent",
  color: "rgba(255,255,255,0.5)",
  border: "1px solid transparent",
};

export default function AccesoPage() {
  const router = useRouter();
  const { setRol } = useOlympus();

  const [tab, setTab] = useState<Tab>("login");
  const [rolRegistro, setRolRegistro] = useState<"cliente" | "entrenador" | null>(null);
  const [pasoCliente, setPasoCliente] = useState<PasoCliente>("trainer");
  const [pendiente, setPendiente] = useState(false);

  const entrar = (rol: Rol, destino: string) => {
    setRol(rol);
    router.push(destino);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <Blob
        color="rgba(109,40,217,0.35)"
        size={500}
        blur={40}
        style={{ top: -100, left: -100 }}
      />

      <div className="relative z-[1] w-full max-w-[420px]">
        <Link href="/" className="mb-[26px] flex justify-center">
          <LogoMark size={220} priority />
        </Link>

        <div className="glass mb-5 flex gap-1.5 rounded-[22px] p-2">
          {(
            [
              ["login", "Iniciar sesión"],
              ["registro", "Crear cuenta"],
            ] as const
          ).map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setTab(valor)}
              className="flex-1 cursor-pointer rounded-2xl p-3 text-[13.5px] font-semibold"
              style={tab === valor ? TAB_ACTIVA : TAB_INACTIVA}
            >
              {texto}
            </button>
          ))}
        </div>

        {tab === "login" ? (
          <div className="glass anim-fade-up rounded-[22px] p-[30px]">
            <h2 className="m-0 mb-5 text-xl font-bold">Bienvenida de nuevo</h2>

            <label className="label-xs" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="tu@email.com"
              className="field-gold my-2 mb-4"
            />

            <label className="label-xs" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="field-gold my-2 mb-2.5"
            />

            <div className="mb-5 text-right">
              <Link href="/recuperar-password" className="text-[12.5px]">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button
              type="button"
              onClick={() => entrar("cliente", "/app/inicio")}
              className="btn-ios mb-4 w-full p-[15px] text-[14.5px]"
            >
              Iniciar sesión
            </button>

            <div
              className="mb-3 text-center text-[11.5px] uppercase tracking-[1px]"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              — Modo demo —
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => entrar("cliente", "/app/inicio")}
                className="flex-1 cursor-pointer rounded-[10px] p-2.5 text-xs font-semibold"
                style={{
                  background: "rgba(212,175,55,0.12)",
                  border: "1px solid rgba(212,175,55,0.3)",
                  color: "var(--gold)",
                }}
              >
                Como Cliente
              </button>
              <button
                type="button"
                onClick={() => entrar("entrenador", "/app/inicio")}
                className="flex-1 cursor-pointer rounded-[10px] p-2.5 text-xs font-semibold"
                style={{
                  background: "rgba(147,51,234,0.12)",
                  border: "1px solid rgba(147,51,234,0.3)",
                  color: "#9333EA",
                }}
              >
                Como Entrenadora
              </button>
              <button
                type="button"
                onClick={() => entrar("administrador", "/admin/aprobaciones")}
                className="flex-1 cursor-pointer rounded-[10px] p-2.5 text-xs font-semibold"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                Como Admin
              </button>
            </div>
          </div>
        ) : (
          <div className="glass anim-fade-up rounded-[22px] p-[30px]">
            {/* Paso 1 — elegir rol */}
            {rolRegistro === null && (
              <>
                <h2 className="m-0 mb-5 text-xl font-bold">¿Cómo querés unirte?</h2>
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRolRegistro("cliente");
                      setPasoCliente("trainer");
                    }}
                    className="cursor-pointer rounded-2xl p-5 text-left"
                    style={{
                      background:
                        "linear-gradient(135deg,rgba(212,175,55,0.14),rgba(212,175,55,0.04))",
                      backdropFilter: "blur(16px) saturate(1.4)",
                      border: "1px solid rgba(212,175,55,0.35)",
                      boxShadow:
                        "0 1px 0 rgba(255,255,255,0.15) inset,0 12px 28px rgba(212,175,55,0.15)",
                    }}
                  >
                    <div
                      className="mb-1 text-[15px] font-bold"
                      style={{ color: "var(--gold)" }}
                    >
                      Soy cliente
                    </div>
                    <div
                      className="text-[12.5px]"
                      style={{ color: "rgba(255,255,255,0.55)" }}
                    >
                      Quiero entrenar con seguimiento personalizado
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRolRegistro("entrenador");
                      setPendiente(false);
                    }}
                    className="cursor-pointer rounded-2xl p-5 text-left"
                    style={{
                      background:
                        "linear-gradient(135deg,rgba(147,51,234,0.18),rgba(109,40,217,0.05))",
                      backdropFilter: "blur(16px) saturate(1.4)",
                      border: "1px solid rgba(147,51,234,0.4)",
                      boxShadow:
                        "0 1px 0 rgba(255,255,255,0.12) inset,0 12px 28px rgba(109,40,217,0.2)",
                    }}
                  >
                    <div className="mb-1 text-[15px] font-bold" style={{ color: "#9333EA" }}>
                      Soy entrenador/a
                    </div>
                    <div
                      className="text-[12.5px]"
                      style={{ color: "rgba(255,255,255,0.55)" }}
                    >
                      Quiero gestionar mis clientes en Olympus
                    </div>
                  </button>
                </div>
              </>
            )}

            {/* Paso 2a — cliente elige entrenadora */}
            {rolRegistro === "cliente" && pasoCliente === "trainer" && (
              <>
                <button
                  type="button"
                  onClick={() => setRolRegistro(null)}
                  className="cursor-pointer text-xs"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ‹ Volver
                </button>
                <h2 className="mb-[18px] mt-3.5 text-[19px] font-bold">
                  Elegí tu entrenadora
                </h2>
                <button
                  type="button"
                  onClick={() => setPasoCliente("form")}
                  className="flex w-full cursor-pointer items-center gap-4 rounded-2xl p-[18px] text-left"
                  style={{
                    background: "rgba(212,175,55,0.08)",
                    border: "1.5px solid rgba(212,175,55,0.4)",
                  }}
                >
                  <div
                    className="flex h-[52px] w-[52px] flex-shrink-0 items-center justify-center rounded-full font-bold"
                    style={{
                      background: "linear-gradient(135deg,#6D28D9,#0A0A0A)",
                      color: "var(--gold)",
                    }}
                  >
                    ML
                  </div>
                  <div className="flex-1">
                    <div className="text-[14.5px] font-bold">{trainer.nombre}</div>
                    <div className="text-xs" style={{ color: "var(--gold)" }}>
                      {trainer.titulo}
                    </div>
                  </div>
                  <span
                    className="rounded-[10px] px-3.5 py-2 text-xs font-semibold"
                    style={{ background: "var(--gold)", color: "#050505" }}
                  >
                    Elegir
                  </span>
                </button>
              </>
            )}

            {/* Paso 2b — cliente completa datos */}
            {rolRegistro === "cliente" && pasoCliente === "form" && (
              <>
                <button
                  type="button"
                  onClick={() => setPasoCliente("trainer")}
                  className="cursor-pointer text-xs"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ‹ Volver
                </button>
                <h2 className="mb-[18px] mt-3.5 text-[19px] font-bold">Creá tu cuenta</h2>
                <input placeholder="Nombre completo" className="field mb-3" />
                <input type="email" placeholder="Email" className="field mb-3" />
                <input type="password" placeholder="Contraseña" className="field mb-5" />
                <button
                  type="button"
                  onClick={() => entrar("cliente", "/app/inicio")}
                  className="btn-ios w-full p-[15px] text-[14.5px]"
                >
                  Crear cuenta
                </button>
              </>
            )}

            {/* Paso 3a — entrenador completa datos */}
            {rolRegistro === "entrenador" && !pendiente && (
              <>
                <button
                  type="button"
                  onClick={() => setRolRegistro(null)}
                  className="cursor-pointer text-xs"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ‹ Volver
                </button>
                <h2 className="mb-[18px] mt-3.5 text-[19px] font-bold">
                  Registrate como entrenador/a
                </h2>
                <input placeholder="Nombre completo" className="field mb-3" />
                <input type="email" placeholder="Email" className="field mb-3" />
                <button
                  type="button"
                  onClick={() => setPendiente(true)}
                  className="btn-violet w-full p-3.5 text-[14.5px]"
                >
                  Enviar solicitud
                </button>
              </>
            )}

            {/* Paso 3b — pendiente de aprobación */}
            {rolRegistro === "entrenador" && pendiente && (
              <div className="py-5 text-center">
                <div
                  className="mx-auto mb-[18px] flex h-16 w-16 items-center justify-center rounded-full text-[26px]"
                  style={{
                    background: "rgba(212,175,55,0.12)",
                    border: "1px solid rgba(212,175,55,0.4)",
                    color: "var(--gold)",
                  }}
                >
                  ⏳
                </div>
                <h2 className="m-0 mb-2.5 text-[19px] font-bold">Solicitud enviada</h2>
                <p
                  className="m-0 mb-6 text-[13.5px] leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.55)" }}
                >
                  Tu cuenta de entrenador/a está pendiente de aprobación por el equipo de
                  Olympus. Te avisaremos por email.
                </p>
                <Link href="/" className="btn-ghost inline-block px-[22px] py-3 text-[13px]">
                  Volver al inicio
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
