export const MESES_CORTOS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export const MESES_LARGOS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export const DIAS_LARGOS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

/** ISO (yyyy-mm-dd) → Date local, sin corrimiento por zona horaria. */
export function parseISO(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** "6 Ago" */
export function fmtCorto(d: Date): string {
  return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]}`;
}

/** "6 Ago 2026" */
export function fmtLargo(iso: string): string {
  const d = parseISO(iso);
  return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "6 de agosto" */
export function fmtDiaMes(d: Date): string {
  return `${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`;
}

/** "Agosto 2026" */
export function fmtMesAnio(d: Date): string {
  const m = MESES_LARGOS[d.getMonth()];
  return `${m.charAt(0).toUpperCase()}${m.slice(1)} ${d.getFullYear()}`;
}

export function diffDias(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

export function money(n: number): string {
  return `$${n.toLocaleString("es-AR")}`;
}

export type CeldaMes =
  | { blank: true; key: string }
  | { blank: false; key: string; iso: string; dia: number };

/** Grilla de un mes empezando en domingo, con celdas vacías al inicio. */
export function grillaMes(year: number, month: number): CeldaMes[] {
  const celdas: CeldaMes[] = [];
  const primerDow = new Date(year, month, 1).getDay();
  const diasEnMes = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < primerDow; i++) celdas.push({ blank: true, key: `b${i}` });
  for (let d = 1; d <= diasEnMes; d++) {
    const iso = toISO(new Date(year, month, d));
    celdas.push({ blank: false, key: iso, iso, dia: d });
  }
  return celdas;
}
