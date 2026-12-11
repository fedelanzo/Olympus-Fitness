import { parseISO, toISO } from "./fecha";
import { supabase } from "./supabase";

/**
 * Etapas del guerrero. El índice del array es el orden de avance:
 * la 0 se muestra con la barra vacía y la última con la barra llena.
 */
export const ETAPAS = [
  { src: "/brand/progreso/etapa-1.png", desde: 0, alt: "Encorvado" },
  { src: "/brand/progreso/etapa-2.png", desde: 20, alt: "De pie" },
  { src: "/brand/progreso/etapa-3.png", desde: 40, alt: "En forma" },
  { src: "/brand/progreso/etapa-4.png", desde: 60, alt: "Soldado" },
  { src: "/brand/progreso/etapa-5.png", desde: 80, alt: "Espartano" },
  { src: "/brand/progreso/etapa-6.png", desde: 100, alt: "Forma final" },
] as const;

export interface ProgresoMensual {
  /** Entrenamientos que el cliente tiene asignados en todo el mes. */
  asignados: number;
  /** Los que ya registró como completados. */
  completados: number;
  porcentaje: number;
  /** Índice dentro de ETAPAS. */
  etapa: number;
}

export const PROGRESO_VACIO: ProgresoMensual = {
  asignados: 0,
  completados: 0,
  porcentaje: 0,
  etapa: 0,
};

export function etapaSegunPorcentaje(porcentaje: number): number {
  let i = 0;
  for (let e = 0; e < ETAPAS.length; e++) {
    if (porcentaje >= ETAPAS[e].desde) i = e;
  }
  return i;
}

/**
 * Progreso del mes en curso: completados sobre asignados, a partir de datos reales.
 *
 * "Asignados" cuenta los días del mes que caen dentro de alguna asignación de
 * rutina del cliente (fecha_inicio/fecha_fin) y cuyo día de semana está en
 * `dias_semana` de esa asignación. "Completados" cuenta las filas de
 * entrenamientos_registrados del cliente dentro del mes (el denominador es el
 * mes entero, no sólo lo que va corrido, así la barra sólo llega al 100 % si
 * el cliente cumple con todo el mes).
 */
export async function progresoMensualReal(
  uid: string,
  hoyISO: string = toISO(new Date()),
): Promise<ProgresoMensual> {
  const hoy = parseISO(hoyISO);
  const anio = hoy.getFullYear();
  const mes = hoy.getMonth();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();
  const primerDiaMes = toISO(new Date(anio, mes, 1));
  const ultimoDiaMes = toISO(new Date(anio, mes, diasEnMes));

  const { data: asignaciones } = await supabase
    .from("asignaciones_rutina")
    .select("dias_semana, fecha_inicio, fecha_fin")
    .eq("cliente_id", uid)
    .lte("fecha_inicio", ultimoDiaMes)
    .or(`fecha_fin.is.null,fecha_fin.gte.${primerDiaMes}`);

  let asignados = 0;
  for (let d = 1; d <= diasEnMes; d++) {
    const fecha = new Date(anio, mes, d);
    const cubierto = (asignaciones ?? []).some((a) => {
      if (fecha < parseISO(a.fecha_inicio)) return false;
      if (a.fecha_fin && fecha > parseISO(a.fecha_fin)) return false;
      return (a.dias_semana ?? []).includes(fecha.getDay());
    });
    if (cubierto) asignados++;
  }

  const { count } = await supabase
    .from("entrenamientos_registrados")
    .select("id", { count: "exact", head: true })
    .eq("cliente_id", uid)
    .gte("fecha_realizacion", primerDiaMes)
    .lte("fecha_realizacion", ultimoDiaMes);

  const completados = count ?? 0;
  const porcentaje = asignados
    ? Math.min(100, Math.round((completados / asignados) * 100))
    : 0;

  return {
    asignados,
    completados,
    porcentaje,
    etapa: etapaSegunPorcentaje(porcentaje),
  };
}
