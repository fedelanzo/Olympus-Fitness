"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";
import { BotonSalir } from "@/components/ui/boton-salir";
import { useOlympus } from "@/store/olympus-store";

const TABS = [
  { href: "/admin/aprobaciones", label: "Aprobaciones" },
  { href: "/admin/usuarios", label: "Usuarios" },
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { rol, hidratado } = useOlympus();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (hidratado && rol !== "administrador") router.replace("/acceso");
  }, [hidratado, rol, router]);

  if (!hidratado || rol !== "administrador") return null;

  return (
    <div className="min-h-screen pb-10">
      <BotonSalir />
      <header
        className="sticky top-0 z-30 flex items-center justify-between px-5 py-[18px]"
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(5,5,5,0.9)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <LogoMark size={28} />
          <span className="text-[13px] font-bold text-white">Panel Admin</span>
        </div>
      </header>

      <div className="flex gap-1.5 px-5 pt-4">
        {TABS.map((t) => {
          const activo = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className="flex-1 rounded-t-xl p-[11px] text-center text-[13px] font-bold"
              style={{
                borderBottom: activo ? "2px solid #D4AF37" : "2px solid transparent",
                color: activo ? "var(--gold)" : "rgba(255,255,255,0.45)",
              }}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      <div className="p-5">{children}</div>
    </div>
  );
}
