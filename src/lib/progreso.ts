import { DEMO_TODAY, patronesDias, type Cliente } from "./data";
import { parseISO } from "./fecha";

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

export function etapaSegunPorcentaje(porcentaje: number): number {
  let i = 0;
  for (let e = 0; e < ETAPAS.length; e++) {
    if (porcentaje >= ETAPAS[e].desde) i = e;
  }
  return i;
}

/**
 * Progreso del mes en curso: completados sobre asignados.
 *
 * El denominador es el mes entero (no sólo lo que va corrido), así la barra
 * se llena a medida que avanza el mes y sólo llega al 100 % si el cliente
 * cumple con todo.
 *
 * Mientras no haya backend, los entrenamientos salen del mismo patrón mock
 * que usa el calendario de la entrenadora, para que ambas vistas coincidan.
 */
export function progresoMensual(
  cliente: Cliente,
  indiceCliente: number,
  hoyISO: string = DEMO_TODAY,
): ProgresoMensual {
  const hoy = parseISO(hoyISO);
  const dias = patronesDias[indiceCliente % patronesDias.length];
  const anio = hoy.getFullYear();
  const mes = hoy.getMonth();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  let asignados = 0;
  let completados = 0;

  for (let d = 1; d <= diasEnMes; d++) {
    const fecha = new Date(anio, mes, d);
    if (!dias.includes(fecha.getDay())) continue;
    asignados++;
    const yaPaso = fecha <= hoy;
    const registrado = (d + cliente.id) % 5 !== 0;
    if (yaPaso && registrado) completados++;
  }

  const porcentaje = asignados
    ? Math.round((completados / asignados) * 100)
    : 0;

  return {
    asignados,
    completados,
    porcentaje,
    etapa: etapaSegunPorcentaje(porcentaje),
  };
}
