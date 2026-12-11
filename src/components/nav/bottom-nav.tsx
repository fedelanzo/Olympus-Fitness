"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { HojaInferior } from "@/components/ui/hoja-inferior";
import {
  IconCalendario,
  IconCandado,
  IconClientesFill,
  IconHome,
  IconMancuerna,
  IconRutina,
  IconSalir,
  IconTarjeta,
  IconUsuario,
  IconWhatsapp,
} from "@/components/ui/icons";
import { Avatar } from "@/components/ui/primitives";
import { supabase } from "@/lib/supabase";
import { useOlympus } from "@/store/olympus-store";

const GOLD = "#D4AF37";
const INACTIVE = "rgba(255,255,255,0.4)";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Rutas extra que también dejan el ítem activo. */
  match?: string[];
}

function NavShell({ children, background }: { children: ReactNode; background: string }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 pb-5 pt-2.5"
      style={{
        background,
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderTop: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {children}
    </nav>
  );
}

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const activo =
    pathname === item.href ||
    (item.match ?? []).some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <Link
      href={item.href}
      aria-current={activo ? "page" : undefined}
      className="flex flex-col items-center gap-1"
      style={{ color: activo ? GOLD : INACTIVE }}
    >
      {item.icon}
      <span className="text-[10px] font-semibold">{item.label}</span>
    </Link>
  );
}

const VACIO_PASSWORD = { actual: "", nueva: "", confirmar: "" };

/** Botón de perfil del panel Cliente: avatar + desplegable (perfil, contraseña, WhatsApp, salir). */
function PerfilNavButton() {
  const router = useRouter();
  const { cerrarSesion: cerrarSesionReal, showToast, miNombre } = useOlympus();
  const [abierto, setAbierto] = useState(false);
  const [cambiarPass, setCambiarPass] = useState(false);
  const [passForm, setPassForm] = useState(VACIO_PASSWORD);
  const [guardandoPass, setGuardandoPass] = useState(false);
  const [telefonoWhatsapp, setTelefonoWhatsapp] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;
      const { data: cliente } = await supabase
        .from("clientes")
        .select("entrenador_id")
        .eq("id", session.user.id)
        .single();
      if (!cliente) return;
      const { data: landing } = await supabase
        .from("landing_perfil")
        .select("telefono_contacto")
        .eq("entrenador_id", cliente.entrenador_id)
        .maybeSingle();
      if (landing?.telefono_contacto) setTelefonoWhatsapp(landing.telefono_contacto);
    })();
  }, []);

  const iniciales = miNombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const cerrarSesion = async () => {
    setAbierto(false);
    await cerrarSesionReal();
    router.push("/");
  };

  const guardarPassword = async () => {
    if (!passForm.nueva || passForm.nueva !== passForm.confirmar) {
      showToast("Las contraseñas nuevas no coinciden");
      return;
    }
    setGuardandoPass(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      setGuardandoPass(false);
      showToast("No disponible en modo demo — iniciá sesión con una cuenta real");
      return;
    }
    const { error: errorVerificacion } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: passForm.actual,
    });
    if (errorVerificacion) {
      setGuardandoPass(false);
      showToast("Contraseña actual incorrecta");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: passForm.nueva });
    setGuardandoPass(false);
    if (error) {
      showToast("No se pudo actualizar la contraseña");
      return;
    }
    setCambiarPass(false);
    setPassForm(VACIO_PASSWORD);
    showToast("Contraseña actualizada");
  };

  return (
    <div className="relative flex flex-col items-center gap-1">
      {abierto && <div className="fixed inset-0 z-40" onClick={() => setAbierto(false)} />}

      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Perfil"
        className="flex cursor-pointer items-center justify-center"
      >
        <Avatar iniciales={iniciales || "?"} size={26} fontSize={10} />
      </button>

      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="glass absolute bottom-full left-0 z-50 mb-3 w-[228px] overflow-hidden rounded-2xl p-1.5"
          >
            <Link
              href="/app/perfil"
              onClick={() => setAbierto(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 whitespace-nowrap text-[13px] font-semibold"
              style={{ color: "rgba(255,255,255,0.85)" }}
            >
              <IconUsuario size={16} />
              Mi perfil
            </Link>

            <button
              type="button"
              onClick={() => {
                setAbierto(false);
                setCambiarPass(true);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left whitespace-nowrap text-[13px] font-semibold"
              style={{ color: "rgba(255,255,255,0.85)" }}
            >
              <IconCandado size={16} />
              Cambiar contraseña
            </button>

            {telefonoWhatsapp && (
              <a
                href={`https://wa.me/${telefonoWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 whitespace-nowrap text-[13px] font-semibold"
                style={{ color: "var(--green-bright)" }}
              >
                <IconWhatsapp size={16} />
                Escribir a tu entrenadora
              </a>
            )}

            <div className="my-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />

            <button
              type="button"
              onClick={cerrarSesion}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left whitespace-nowrap text-[13px] font-semibold"
              style={{ color: "#F87171" }}
            >
              <IconSalir size={15} />
              Cerrar sesión
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <HojaInferior
        abierta={cambiarPass}
        onClose={() => setCambiarPass(false)}
        titulo="Cambiar contraseña"
      >
        <label className="label-xs" htmlFor="pass-actual">
          Contraseña actual
        </label>
        <input
          id="pass-actual"
          type="password"
          className="field my-1.5 mb-3.5"
          value={passForm.actual}
          onChange={(e) => setPassForm({ ...passForm, actual: e.target.value })}
        />

        <label className="label-xs" htmlFor="pass-nueva">
          Nueva contraseña
        </label>
        <input
          id="pass-nueva"
          type="password"
          className="field my-1.5 mb-3.5"
          value={passForm.nueva}
          onChange={(e) => setPassForm({ ...passForm, nueva: e.target.value })}
        />

        <label className="label-xs" htmlFor="pass-confirmar">
          Confirmar nueva contraseña
        </label>
        <input
          id="pass-confirmar"
          type="password"
          className="field my-1.5 mb-[22px]"
          value={passForm.confirmar}
          onChange={(e) => setPassForm({ ...passForm, confirmar: e.target.value })}
        />

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={guardarPassword}
          disabled={guardandoPass}
          className="btn-ios w-full p-3.5 text-sm"
          style={{ opacity: guardandoPass ? 0.6 : 1 }}
        >
          {guardandoPass ? "Guardando…" : "Guardar contraseña"}
        </motion.button>
      </HojaInferior>
    </div>
  );
}

const CLIENTE_ITEMS: NavItem[] = [
  {
    href: "/app/rutina",
    label: "Rutina",
    icon: <IconRutina />,
    match: ["/app/rutina", "/app/progreso"],
  },
  { href: "/app/inicio", label: "Home", icon: <IconHome /> },
  { href: "/app/turnos", label: "Turnos", icon: <IconCalendario /> },
];

const ENTRENADOR_ITEMS: NavItem[] = [
  { href: "/app/inicio", label: "Panel", icon: <IconHome /> },
  {
    href: "/app/clientes",
    label: "Clientes",
    icon: <IconClientesFill />,
    match: ["/app/clientes"],
  },
  {
    href: "/app/rutinas",
    label: "Rutinas",
    icon: <IconMancuerna />,
    match: ["/app/rutinas", "/app/ejercicios"],
  },
  { href: "/app/pagos", label: "Pagos", icon: <IconTarjeta /> },
  { href: "/app/calendario", label: "Calendario", icon: <IconCalendario /> },
];

export function ClienteNav() {
  return (
    <NavShell background="linear-gradient(90deg,rgba(5,5,6,0.95),rgba(109,40,217,0.35),rgba(5,5,6,0.95))">
      <PerfilNavButton />
      {CLIENTE_ITEMS.map((item) => (
        <NavLink key={item.href} item={item} />
      ))}
    </NavShell>
  );
}

export function EntrenadorNav() {
  return (
    <NavShell background="rgba(10,10,10,0.9)">
      {ENTRENADOR_ITEMS.map((item) => (
        <NavLink key={item.href} item={item} />
      ))}
    </NavShell>
  );
}
