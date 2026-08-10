import Link from "next/link";
import { LogoMark, LogoTilt } from "@/components/brand/logo";
import { Blob } from "@/components/ui/primitives";

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <Blob
        color="rgba(109,40,217,0.4)"
        size={600}
        blur={40}
        float={1}
        style={{ top: -200, left: -100 }}
      />
      <Blob
        color="rgba(212,175,55,0.15)"
        size={500}
        blur={50}
        float={2}
        style={{ top: 400, right: -150 }}
      />

      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-[18px]"
        style={{
          background: "rgba(5,5,5,0.7)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <LogoMark size={42} priority />
          <span className="text-[15px] font-bold tracking-[0.5px]">
            OLYMPUS<span style={{ color: "var(--gold)" }}>FITNESS</span>
          </span>
        </div>
      </header>

      <section className="anim-fade-up relative mx-auto flex max-w-[720px] flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-[30px]">
          <LogoTilt size={400} />
        </div>
        <p
          className="mx-auto mb-[34px] max-w-[520px] text-[17px] leading-relaxed"
          style={{ color: "rgba(255,255,255,0.62)" }}
        >
          Rutinas a tu medida, seguimiento real y el acompañamiento de una
          entrenadora certificada. Sin fórmulas genéricas.
        </p>
        <Link
          href="/acceso"
          className="btn-ios inline-block px-[42px] py-[17px] text-base tracking-[0.3px]"
        >
          Empezar el reto
        </Link>
      </section>

      <footer
        className="flex flex-wrap items-center justify-between gap-3.5 px-6 py-[30px]"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <LogoMark size={24} />
          <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
            © 2026 Olympus Fitness
          </span>
        </div>
        <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
          Designed and developed by El Gordo IT
        </span>
      </footer>
    </div>
  );
}
