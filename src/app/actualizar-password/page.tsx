"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ActualizarPasswordPage() {
  const router = useRouter();
  const [listo, setListo] = useState(false);
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [exito, setExito] = useState(false);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setListo(true);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setListo(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const guardar = async () => {
    setError(null);
    if (!nueva || nueva !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setCargando(true);
    const { error } = await supabase.auth.updateUser({ password: nueva });
    setCargando(false);
    if (error) {
      setError(error.message);
      return;
    }
    setExito(true);
    setTimeout(() => router.push("/acceso"), 2000);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="glass w-full max-w-[400px] rounded-[22px] p-[34px]">
        {exito ? (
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
            <h1 className="m-0 mb-2 text-lg font-bold">Contraseña actualizada</h1>
            <p className="m-0 text-[13px]" style={{ color: "rgba(255,255,255,0.55)" }}>
              Ya podés iniciar sesión con tu nueva contraseña.
            </p>
          </div>
        ) : !listo ? (
          <div className="text-center">
            <h1 className="m-0 mb-2 text-lg font-bold">Enlace inválido o vencido</h1>
            <p
              className="m-0 mb-5 text-[13px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Pedí un nuevo enlace de recuperación.
            </p>
            <Link href="/recuperar-password" className="text-[12.5px]">
              ‹ Volver a recuperar contraseña
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mb-2 text-[19px] font-bold">Nueva contraseña</h1>
            <p className="m-0 mb-5 text-[13px]" style={{ color: "rgba(255,255,255,0.55)" }}>
              Elegí una contraseña nueva para tu cuenta.
            </p>
            <input
              type="password"
              placeholder="Nueva contraseña"
              className="field mb-3"
              aria-label="Nueva contraseña"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
            />
            <input
              type="password"
              placeholder="Confirmar contraseña"
              className="field mb-[18px]"
              aria-label="Confirmar contraseña"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
            />
            {error && (
              <p className="mb-3 text-[12.5px]" style={{ color: "#F87171" }}>
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={cargando}
              onClick={guardar}
              className="btn-ios w-full p-3.5 text-[14.5px] disabled:opacity-60"
            >
              {cargando ? "Guardando…" : "Guardar contraseña"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
