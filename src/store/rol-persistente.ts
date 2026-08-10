import type { Rol } from "@/lib/data";

/**
 * Store externo mínimo para el rol del modo demo.
 * Se lee con `useSyncExternalStore` para que el valor persistido en
 * localStorage esté disponible sin sincronizar estado desde un efecto.
 */

const KEY = "olympus:rol";

let cache: Rol | null | undefined;
const listeners = new Set<() => void>();

function notificar() {
  for (const l of listeners) l();
}

export function subscribeRol(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function getRolSnapshot(): Rol | null {
  if (cache === undefined) {
    cache = (window.localStorage.getItem(KEY) as Rol | null) ?? null;
  }
  return cache;
}

export function getRolServerSnapshot(): Rol | null {
  return null;
}

export function escribirRol(rol: Rol | null) {
  cache = rol;
  if (rol) window.localStorage.setItem(KEY, rol);
  else window.localStorage.removeItem(KEY);
  notificar();
}

/** Suscripción vacía: sirve para saber si ya se hidrató el cliente. */
export function subscribeNada() {
  return () => {};
}
