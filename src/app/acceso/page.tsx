"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Blob } from "@/components/ui/primitives";
import { type Rol } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

type Tab = "login" | "registro";
type PasoCliente = "trainer" | "form" | "confirmar";

interface EntrenadorDisponible {
  id: string;
  nombre: string;
}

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

/** Lee el rol real del usuario logueado y decide a dónde entra. */
async function entrarConSesionReal(
  userId: string,
  setRol: (rol: Rol | null) => void,
  router: ReturnType<typeof useRouter>,
): Promise<string | null> {
  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("rol, estado_entrenador")
    .eq("id", userId)
    .single();

  if (error || !perfil) return "No se pudo cargar tu perfil.";

  if (perfil.rol === "entrenador") {
    if (perfil.estado_entrenador === "pendiente") {
      await supabase.auth.signOut();
      return "Tu cuenta de entrenador/a todavía está pendiente de aprobación.";
    }
    if (perfil.estado_entrenador === "rechazado") {
      await supabase.auth.signOut();
      return "Tu solicitud de entrenador/a fue rechazada.";
    }
    setRol("entrenador");
    router.push("/app/inicio");
    return null;
  }

  if (perfil.rol === "cliente") {
    const { data: filaCliente } = await supabase
      .from("clientes")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (!filaCliente) {
      const { data: userData } = await supabase.auth.getUser();
      const entrenadorId = userData.user?.user_metadata?.entrenador_id as
        | string
        | undefined;
      if (entrenadorId) {
        await supabase.from("clientes").insert({ id: userId, entrenador_id: entrenadorId });
      }
    }
    setRol("cliente");
    router.push("/app/inicio");
    return null;
  }

  setRol("administrador");
  router.push("/admin/aprobaciones");
  return null;
}

export default function AccesoPage() {
  const router = useRouter();
  const { setRol } = useOlympus();

  const [tab, setTab] = useState<Tab>("login");

  // --- Login ---
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginCargando, setLoginCargando] = useState(false);

  const iniciarSesion = async () => {
    setLoginError(null);
    setLoginCargando(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error || !data.user) {
      setLoginCargando(false);
      setLoginError("Email o contraseña incorrectos.");
      return;
    }
    const mensajeError = await entrarConSesionReal(data.user.id, setRol, router);
    setLoginCargando(false);
    if (mensajeError) setLoginError(mensajeError);
  };

  // --- Registro: elección de rol ---
  const [rolRegistro, setRolRegistro] = useState<"cliente" | "entrenador" | null>(null);

  // --- Registro cliente ---
  const [pasoCliente, setPasoCliente] = useState<PasoCliente>("trainer");
  const [entrenadores, setEntrenadores] = useState<EntrenadorDisponible[]>([]);
  const [entrenador, setEntrenador] = useState<EntrenadorDisponible | null>(null);
  const [entrenadorCargando, setEntrenadorCargando] = useState(false);
  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteEmail, setClienteEmail] = useState("");
  const [clientePassword, setClientePassword] = useState("");
  const [clienteTelefono, setClienteTelefono] = useState("");
  const [clienteError, setClienteError] = useState<string | null>(null);
  const [clienteCargando, setClienteCargando] = useState(false);

  useEffect(() => {
    if (rolRegistro !== "cliente") return;
    setEntrenadorCargando(true);
    supabase
      .from("perfiles")
      .select("id, nombre, apellido")
      .eq("rol", "entrenador")
      .eq("estado_entrenador", "aprobado")
      .order("nombre")
      .then(({ data }) => {
        setEntrenadores(
          (data ?? []).map((d) => ({
            id: d.id,
            nombre: [d.nombre, d.apellido].filter(Boolean).join(" "),
          })),
        );
        setEntrenadorCargando(false);
      });
  }, [rolRegistro]);

  const crearCuentaCliente = async () => {
    if (!entrenador) return;
    setClienteError(null);
    setClienteCargando(true);
    const { data, error } = await supabase.auth.signUp({
      email: clienteEmail,
      password: clientePassword,
      options: {
        data: {
          nombre: clienteNombre,
          rol: "cliente",
          entrenador_id: entrenador.id,
          telefono: clienteTelefono.trim() || null,
        },
      },
    });
    if (error || !data.user) {
      setClienteCargando(false);
      setClienteError(error?.message ?? "No se pudo crear la cuenta.");
      return;
    }
    if (data.session) {
      const { error: insertError } = await supabase
        .from("clientes")
        .insert({ id: data.user.id, entrenador_id: entrenador.id });
      setClienteCargando(false);
      if (insertError) {
        setClienteError(insertError.message);
        return;
      }
      setRol("cliente");
      router.push("/app/inicio");
    } else {
      setClienteCargando(false);
      setPasoCliente("confirmar");
    }
  };

  // --- Registro entrenador/a ---
  const [entrenadorNombre, setEntrenadorNombre] = useState("");
  const [entrenadorEmail, setEntrenadorEmail] = useState("");
  const [entrenadorPassword, setEntrenadorPassword] = useState("");
  const [entrenadorWhatsapp, setEntrenadorWhatsapp] = useState("");
  const [entrenadorError, setEntrenadorError] = useState<string | null>(null);
  const [entrenadorRegCargando, setEntrenadorRegCargando] = useState(false);
  const [pendiente, setPendiente] = useState(false);

  const enviarSolicitudEntrenador = async () => {
    setEntrenadorError(null);
    setEntrenadorRegCargando(true);
    const { data, error } = await supabase.auth.signUp({
      email: entrenadorEmail,
      password: entrenadorPassword,
      options: {
        data: {
          nombre: entrenadorNombre,
          rol: "entrenador",
          telefono: entrenadorWhatsapp.trim() || null,
        },
      },
    });
    if (error || !data.user) {
      setEntrenadorRegCargando(false);
      setEntrenadorError(error?.message ?? "No se pudo crear la cuenta.");
      return;
    }
    if (data.session && entrenadorWhatsapp.trim()) {
      await supabase.from("landing_perfil").insert({
        entrenador_id: data.user.id,
        telefono_contacto: entrenadorWhatsapp.trim(),
      });
    }
    setEntrenadorRegCargando(false);
    setPendiente(true);
  };

  const volverAlInicioRegistro = () => {
    setRolRegistro(null);
    setPasoCliente("trainer");
    setClienteError(null);
    setEntrenadorError(null);
    setPendiente(false);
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
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />

            <label className="label-xs" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="field-gold my-2 mb-2.5"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />

            <div className="mb-5 text-right">
              <Link href="/recuperar-password" className="text-[12.5px]">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {loginError && (
              <p className="mb-3 text-[12.5px]" style={{ color: "#F87171" }}>
                {loginError}
              </p>
            )}

            <button
              type="button"
              disabled={loginCargando}
              onClick={iniciarSesion}
              className="btn-ios mb-4 w-full p-[15px] text-[14.5px] disabled:opacity-60"
            >
              {loginCargando ? "Ingresando…" : "Iniciar sesión"}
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
                onClick={() => {
                  setRol("cliente");
                  router.push("/app/inicio");
                }}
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
                onClick={() => {
                  setRol("entrenador");
                  router.push("/app/inicio");
                }}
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
                onClick={() => {
                  setRol("administrador");
                  router.push("/admin/aprobaciones");
                }}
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
                  onClick={volverAlInicioRegistro}
                  className="cursor-pointer text-xs"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ‹ Volver
                </button>
                <h2 className="mb-[18px] mt-3.5 text-[19px] font-bold">
                  Elegí tu entrenadora
                </h2>
                {entrenadorCargando ? (
                  <p className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    Buscando entrenadoras disponibles…
                  </p>
                ) : entrenadores.length > 0 ? (
                  entrenadores.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => {
                        setEntrenador(e);
                        setPasoCliente("form");
                      }}
                      className="mb-2.5 flex w-full cursor-pointer items-center gap-4 rounded-2xl p-[18px] text-left"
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
                        {e.nombre
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="text-[14.5px] font-bold">{e.nombre}</div>
                        <div className="text-xs" style={{ color: "var(--gold)" }}>
                          Entrenadora Personal Certificada
                        </div>
                      </div>
                      <span
                        className="rounded-[10px] px-3.5 py-2 text-xs font-semibold"
                        style={{ background: "var(--gold)", color: "#050505" }}
                      >
                        Elegir
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    No hay entrenadoras disponibles en este momento.
                  </p>
                )}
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
                <input
                  placeholder="Nombre completo"
                  className="field mb-3"
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="field mb-3"
                  value={clienteEmail}
                  onChange={(e) => setClienteEmail(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  className="field mb-3"
                  value={clientePassword}
                  onChange={(e) => setClientePassword(e.target.value)}
                />
                <input
                  type="tel"
                  placeholder="WhatsApp (solo dígitos, con código de país)"
                  className="field mb-5"
                  value={clienteTelefono}
                  onChange={(e) => setClienteTelefono(e.target.value)}
                />
                {clienteError && (
                  <p className="mb-3 text-[12.5px]" style={{ color: "#F87171" }}>
                    {clienteError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={clienteCargando}
                  onClick={crearCuentaCliente}
                  className="btn-ios w-full p-[15px] text-[14.5px] disabled:opacity-60"
                >
                  {clienteCargando ? "Creando cuenta…" : "Crear cuenta"}
                </button>
              </>
            )}

            {/* Paso 2c — cliente: falta confirmar email */}
            {rolRegistro === "cliente" && pasoCliente === "confirmar" && (
              <div className="py-5 text-center">
                <div
                  className="mx-auto mb-[18px] flex h-16 w-16 items-center justify-center rounded-full text-[26px]"
                  style={{
                    background: "rgba(5,150,105,0.12)",
                    border: "1px solid rgba(5,150,105,0.4)",
                    color: "var(--green)",
                  }}
                >
                  ✓
                </div>
                <h2 className="m-0 mb-2.5 text-[19px] font-bold">Revisá tu correo</h2>
                <p
                  className="m-0 mb-6 text-[13.5px] leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.55)" }}
                >
                  Te enviamos un enlace para confirmar tu cuenta. Una vez confirmada, iniciá
                  sesión con tu email y contraseña.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    volverAlInicioRegistro();
                    setTab("login");
                  }}
                  className="btn-ghost inline-block px-[22px] py-3 text-[13px]"
                >
                  Ir a iniciar sesión
                </button>
              </div>
            )}

            {/* Paso 3a — entrenador completa datos */}
            {rolRegistro === "entrenador" && !pendiente && (
              <>
                <button
                  type="button"
                  onClick={volverAlInicioRegistro}
                  className="cursor-pointer text-xs"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ‹ Volver
                </button>
                <h2 className="mb-[18px] mt-3.5 text-[19px] font-bold">
                  Registrate como entrenador/a
                </h2>
                <input
                  placeholder="Nombre completo"
                  className="field mb-3"
                  value={entrenadorNombre}
                  onChange={(e) => setEntrenadorNombre(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="field mb-3"
                  value={entrenadorEmail}
                  onChange={(e) => setEntrenadorEmail(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  className="field mb-3"
                  value={entrenadorPassword}
                  onChange={(e) => setEntrenadorPassword(e.target.value)}
                />
                <input
                  type="tel"
                  placeholder="WhatsApp (solo dígitos, con código de país)"
                  className="field mb-5"
                  value={entrenadorWhatsapp}
                  onChange={(e) => setEntrenadorWhatsapp(e.target.value)}
                />
                {entrenadorError && (
                  <p className="mb-3 text-[12.5px]" style={{ color: "#F87171" }}>
                    {entrenadorError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={entrenadorRegCargando}
                  onClick={enviarSolicitudEntrenador}
                  className="btn-violet w-full p-3.5 text-[14.5px] disabled:opacity-60"
                >
                  {entrenadorRegCargando ? "Enviando…" : "Enviar solicitud"}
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
