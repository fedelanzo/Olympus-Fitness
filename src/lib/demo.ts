import { clientes, rutinas, type Cliente, type Rutina } from "./data";

/** Cliente logueado en el modo demo. */
export const clienteDemo: Cliente = clientes[0];

/** Rutina activa del cliente demo. */
export function rutinaActivaDe(nombre: string): Rutina {
  return rutinas.find((r) => r.asignados.includes(nombre)) ?? rutinas[0];
}

export const rutinaDemo = rutinaActivaDe(clienteDemo.nombre);

/** Progreso mostrado en el hub "TU PROGRESO". */
export const progresoDemo = 62;
