"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useRef, useState, type UIEvent } from "react";
import { EjercicioCard } from "@/components/cliente/ejercicio-card";
import type { EjercicioActivo as Ejercicio } from "@/store/olympus-store";

/**
 * Porción del alto que ocupa cada ejercicio. El resto queda como aire
 * arriba y abajo para que asomen las tarjetas vecinas.
 */
const PROPORCION_SLOT = 0.84;
const ALTO_SLOT = `${PROPORCION_SLOT * 100}%`;
const ALTO_AIRE = `${((1 - PROPORCION_SLOT) / 2) * 100}%`;

const acotar = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

function Slot({
  ejercicio,
  indice,
  scroll,
  slot,
  activo,
  plano,
  expandido,
  onToggleExpandir,
  onRegistrar,
}: {
  ejercicio: Ejercicio;
  indice: number;
  scroll: MotionValue<number>;
  slot: MotionValue<number>;
  activo: boolean;
  plano: boolean;
  expandido: boolean;
  onToggleExpandir: () => void;
  onRegistrar: () => void;
}) {
  // 0 = centrado en la rueda, ±1 = una posición arriba/abajo.
  const posicion = useTransform([scroll, slot], ([v, s]: number[]) =>
    s ? indice - v / s : 0,
  );

  const rotateX = useTransform(posicion, (p) => acotar(-p * 24, -52, 52));
  const scale = useTransform(posicion, (p) => 1 - Math.min(Math.abs(p), 1.5) * 0.12);
  const opacity = useTransform(posicion, (p) => 1 - Math.min(Math.abs(p), 1) * 0.62);
  const z = useTransform(posicion, (p) => -Math.min(Math.abs(p), 1.5) * 70);

  return (
    <div
      className="flex items-center justify-center"
      style={{ height: ALTO_SLOT, scrollSnapAlign: "center" }}
    >
      <motion.div
        className="w-full"
        style={
          plano
            ? undefined
            : { rotateX, scale, opacity, z, transformStyle: "preserve-3d" }
        }
      >
        <EjercicioCard
          ex={ejercicio}
          activo={activo}
          expandido={expandido}
          onToggleExpandir={onToggleExpandir}
          onRegistrar={onRegistrar}
        />
      </motion.div>
    </div>
  );
}

export function RuedaEjercicios({
  ejercicios,
  onRegistrar,
}: {
  ejercicios: Ejercicio[];
  onRegistrar: (ex: Ejercicio) => void;
}) {
  const contenedor = useRef<HTMLDivElement | null>(null);
  const [indice, setIndice] = useState(0);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const scroll = useMotionValue(0);
  const slot = useMotionValue(0);
  const sinMovimiento = useReducedMotion();

  // Al pasar a otro ejercicio de la rueda, se colapsa el que haya quedado agrandado.
  useEffect(() => setExpandidoId(null), [indice]);

  const medirSlot = useCallback(
    (el: HTMLDivElement) => {
      const px = el.clientHeight * PROPORCION_SLOT;
      if (px && px !== slot.get()) slot.set(px);
      return px;
    },
    [slot],
  );

  // Ref callback: mide apenas el nodo entra en el DOM, sin pasar por estado.
  const asignarRef = useCallback(
    (el: HTMLDivElement | null) => {
      contenedor.current = el;
      if (el) medirSlot(el);
    },
    [medirSlot],
  );

  useEffect(() => {
    const alRedimensionar = () => {
      if (contenedor.current) medirSlot(contenedor.current);
    };
    window.addEventListener("resize", alRedimensionar);
    return () => window.removeEventListener("resize", alRedimensionar);
  }, [medirSlot]);

  const alScrollear = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const px = medirSlot(el);
    scroll.set(el.scrollTop);
    if (px) setIndice(acotar(Math.round(el.scrollTop / px), 0, ejercicios.length - 1));
  };

  const irA = (i: number) => {
    const el = contenedor.current;
    if (!el) return;
    el.scrollTo({
      top: i * el.clientHeight * PROPORCION_SLOT,
      behavior: sinMovimiento ? "auto" : "smooth",
    });
  };

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={asignarRef}
        onScroll={alScrollear}
        className="no-scrollbar h-full overflow-x-hidden overflow-y-auto"
        style={{
          scrollSnapType: "y mandatory",
          perspective: sinMovimiento ? undefined : 1100,
        }}
      >
        <div aria-hidden style={{ height: ALTO_AIRE, flexShrink: 0 }} />

        {ejercicios.map((ex, i) => (
          <Slot
            key={ex.id}
            ejercicio={ex}
            indice={i}
            scroll={scroll}
            slot={slot}
            activo={i === indice}
            plano={Boolean(sinMovimiento)}
            expandido={expandidoId === ex.id}
            onToggleExpandir={() => setExpandidoId((id) => (id === ex.id ? null : ex.id))}
            onRegistrar={() => onRegistrar(ex)}
          />
        ))}

        <div aria-hidden style={{ height: ALTO_AIRE, flexShrink: 0 }} />
      </div>

      {/* Difuminado en los bordes para reforzar la sensación de tambor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-10"
        style={{ background: "linear-gradient(#050505,transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
        style={{ background: "linear-gradient(transparent,#050505)" }}
      />

      {/* Indicador de posición */}
      <div className="absolute right-0 top-1/2 flex -translate-y-1/2 flex-col gap-2">
        {ejercicios.map((ex, i) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => irA(i)}
            aria-label={`Ir a ${ex.nombre}`}
            aria-current={i === indice ? "true" : undefined}
            className="block rounded-full transition-all duration-300"
            style={{
              width: 4,
              height: i === indice ? 20 : 6,
              background: i === indice ? "var(--gold)" : "rgba(255,255,255,0.22)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
