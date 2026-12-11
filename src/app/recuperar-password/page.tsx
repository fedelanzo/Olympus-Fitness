"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RecuperarPasswordPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const enviarEnlace = async () => {
    setError(null);
    setCargando(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/actualizar-password`,
    });
    setCargando(false);
    if (error) {
      setError(error.message);
      return;
    }
    setEnviado(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="glass w-full max-w-[400px] rounded-[22px] p-[34px]">
        {enviado ? (
          <div className="text-center">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-[22px]"
              style={{
                background: "rgba(5,150,105,0.12)",
                border: "1px solid rgba(5,150,105,0.4)",
                color: "var(--green)",
              }}
            >
              ✓
            </div>
            <h1 className="m-0 mb-2 text-lg font-bold">Revisá tu correo</h1>
            <p
              className="m-0 mb-5 text-[13px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Te enviamos un enlace para restablecer tu contraseña.
            </p>
            <Link href="/acceso" className="text-[12.5px]">
              ‹ Volver a acceso
            </Link>
          </div>
        ) : (
          <>
            <Link
              href="/acceso"
              className="text-xs"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              ‹ Volver
            </Link>
            <h1 className="mb-2 mt-4 text-[19px] font-bold">Recuperar contraseña</h1>
            <p
              className="m-0 mb-5 text-[13px]"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Te enviamos un enlace a tu email para crear una nueva.
            </p>
            <input
              type="email"
              placeholder="tu@email.com"
              className="field mb-[18px]"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && (
              <p className="mb-3 text-[12.5px]" style={{ color: "#F87171" }}>
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={cargando}
              onClick={enviarEnlace}
              className="btn-ios w-full p-3.5 text-[14.5px] disabled:opacity-60"
            >
              {cargando ? "Enviando…" : "Enviar enlace"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
