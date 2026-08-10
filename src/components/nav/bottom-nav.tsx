"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  IconCalendario,
  IconClientesFill,
  IconHome,
  IconMancuerna,
  IconRutina,
  IconTarjeta,
} from "@/components/ui/icons";

const GOLD = "#D4AF37";
const INACTIVE = "rgba(255,255,255,0.4)";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Rutas extra que también dejan el ítem activo. */
  match?: string[];
}

function NavBar({ items, background }: { items: NavItem[]; background: string }) {
  const pathname = usePathname();

  const esActivo = (item: NavItem) =>
    pathname === item.href ||
    (item.match ?? []).some((p) => pathname === p || pathname.startsWith(`${p}/`));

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
      {items.map((item) => {
        const activo = esActivo(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={activo ? "page" : undefined}
            className="flex flex-col items-center gap-1"
            style={{ color: activo ? GOLD : INACTIVE }}
          >
            {item.icon}
            <span className="text-[10px] font-semibold">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function ClienteNav() {
  return (
    <NavBar
      background="linear-gradient(90deg,rgba(5,5,6,0.95),rgba(109,40,217,0.35),rgba(5,5,6,0.95))"
      items={[
        {
          href: "/app/rutina",
          label: "Rutina",
          icon: <IconRutina />,
          match: ["/app/rutina", "/app/progreso", "/app/perfil"],
        },
        { href: "/app/inicio", label: "Home", icon: <IconHome /> },
        { href: "/app/turnos", label: "Turnos", icon: <IconCalendario /> },
      ]}
    />
  );
}

export function EntrenadorNav() {
  return (
    <NavBar
      background="rgba(10,10,10,0.9)"
      items={[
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
      ]}
    />
  );
}
