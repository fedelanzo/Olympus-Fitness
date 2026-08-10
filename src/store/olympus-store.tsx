"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  escribirRol,
  getRolServerSnapshot,
  getRolSnapshot,
  subscribeNada,
  subscribeRol,
} from "./rol-persistente";
import {
  clientes as clientesSeed,
  ejercicios as ejerciciosSeed,
  entrenadoresPendientesSeed,
  gruposBase,
  pagosSeed,
  rutinas as rutinasSeed,
  usuariosSeed,
  type EntrenadorPendiente,
  type Ejercicio,
  type Pago,
  type Rol,
  type Rutina,
  type Usuario,
} from "@/lib/data";

export interface RegistroEjercicio {
  peso: string;
  reps: string;
  series: string;
  comentario: string;
}

export interface DiaDisponibilidad {
  id: number;
  dia: string;
  horarios: string[];
}

interface OlympusState {
  rol: Rol | null;
  /** false hasta que se leyó el rol persistido (evita parpadeos en el primer render). */
  hidratado: boolean;
  pagos: Pago[];
  usuarios: Usuario[];
  pendientes: EntrenadorPendiente[];
  ejercicios: Ejercicio[];
  rutinas: Rutina[];
  bajaClienteIds: number[];
  rutinasEliminadas: number[];
  registros: Record<number, RegistroEjercicio>;
  disponibilidad: DiaDisponibilidad[];
  gruposCustom: string[];
  toast: string | null;
}

interface OlympusApi extends OlympusState {
  grupos: string[];
  clientes: typeof clientesSeed;
  setRol: (rol: Rol | null) => void;
  showToast: (msg: string) => void;
  marcarPagado: (id: number) => void;
  agregarPago: (pago: Omit<Pago, "id">) => void;
  darDeBajaCliente: (id: number) => void;
  eliminarRutina: (id: number) => void;
  guardarRutina: (rutina: Rutina) => void;
  agregarEjercicio: (ejercicio: Omit<Ejercicio, "id">) => void;
  guardarRegistro: (exId: number, registro: RegistroEjercicio) => void;
  toggleUsuarioActivo: (id: number) => void;
  aprobarEntrenador: (id: number) => void;
  rechazarEntrenador: (id: number) => void;
  agregarDiaDisponibilidad: (dia: string) => number;
  eliminarDiaDisponibilidad: (id: number) => void;
  toggleFranja: (id: number, franja: string) => void;
  agregarGrupo: (nombre: string) => void;
}

const OlympusContext = createContext<OlympusApi | null>(null);

export function OlympusProvider({ children }: { children: ReactNode }) {
  const rol = useSyncExternalStore(
    subscribeRol,
    getRolSnapshot,
    getRolServerSnapshot,
  );
  const hidratado = useSyncExternalStore(
    subscribeNada,
    () => true,
    () => false,
  );
  const [pagos, setPagos] = useState<Pago[]>(pagosSeed);
  const [usuarios, setUsuarios] = useState<Usuario[]>(usuariosSeed);
  const [pendientes, setPendientes] = useState<EntrenadorPendiente[]>(
    entrenadoresPendientesSeed,
  );
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>(ejerciciosSeed);
  const [rutinas, setRutinas] = useState<Rutina[]>(rutinasSeed);
  const [bajaClienteIds, setBajaClienteIds] = useState<number[]>([]);
  const [rutinasEliminadas, setRutinasEliminadas] = useState<number[]>([]);
  const [registros, setRegistros] = useState<Record<number, RegistroEjercicio>>({});
  const [disponibilidad, setDisponibilidad] = useState<DiaDisponibilidad[]>([]);
  const [gruposCustom, setGruposCustom] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // El rol elegido en "modo demo" sobrevive a un refresh.
  const setRol = useCallback((nuevo: Rol | null) => escribirRol(nuevo), []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const api = useMemo<OlympusApi>(
    () => ({
      rol,
      hidratado,
      pagos,
      usuarios,
      pendientes,
      ejercicios,
      rutinas,
      bajaClienteIds,
      rutinasEliminadas,
      registros,
      disponibilidad,
      gruposCustom,
      toast,
      grupos: [...gruposBase, ...gruposCustom],
      clientes: clientesSeed,
      setRol,
      showToast,
      marcarPagado: (id) => {
        setPagos((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: "pagado" } : p)),
        );
        showToast("Pago marcado como cobrado");
      },
      agregarPago: (pago) => {
        setPagos((prev) => [{ ...pago, id: Date.now() }, ...prev]);
        showToast("Pago registrado");
      },
      darDeBajaCliente: (id) => {
        setBajaClienteIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        showToast("Cliente dado de baja");
      },
      eliminarRutina: (id) => {
        setRutinasEliminadas((prev) => [...prev, id]);
        showToast("Rutina eliminada");
      },
      guardarRutina: (rutina) => {
        setRutinas((prev) => {
          const existe = prev.some((r) => r.id === rutina.id);
          return existe
            ? prev.map((r) => (r.id === rutina.id ? rutina : r))
            : [...prev, rutina];
        });
        showToast("Rutina guardada");
      },
      agregarEjercicio: (ejercicio) => {
        setEjercicios((prev) => [{ ...ejercicio, id: Date.now() }, ...prev]);
        showToast("Ejercicio creado");
      },
      guardarRegistro: (exId, registro) => {
        setRegistros((prev) => ({ ...prev, [exId]: registro }));
        showToast("Registro guardado");
      },
      toggleUsuarioActivo: (id) =>
        setUsuarios((prev) =>
          prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
        ),
      aprobarEntrenador: (id) => {
        setPendientes((prev) => prev.filter((t) => t.id !== id));
        showToast("Entrenador aprobado");
      },
      rechazarEntrenador: (id) => {
        setPendientes((prev) => prev.filter((t) => t.id !== id));
        showToast("Solicitud rechazada");
      },
      agregarDiaDisponibilidad: (dia) => {
        const id = Date.now();
        setDisponibilidad((prev) => [...prev, { id, dia, horarios: [] }]);
        return id;
      },
      eliminarDiaDisponibilidad: (id) =>
        setDisponibilidad((prev) => prev.filter((d) => d.id !== id)),
      toggleFranja: (id, franja) =>
        setDisponibilidad((prev) =>
          prev.map((d) => {
            if (d.id !== id) return d;
            const tiene = d.horarios.includes(franja);
            return {
              ...d,
              horarios: tiene
                ? d.horarios.filter((h) => h !== franja)
                : [...d.horarios, franja].sort(),
            };
          }),
        ),
      agregarGrupo: (nombre) =>
        setGruposCustom((prev) =>
          prev.includes(nombre) ? prev : [...prev, nombre],
        ),
    }),
    [
      rol,
      hidratado,
      pagos,
      usuarios,
      pendientes,
      ejercicios,
      rutinas,
      bajaClienteIds,
      rutinasEliminadas,
      registros,
      disponibilidad,
      gruposCustom,
      toast,
      setRol,
      showToast,
    ],
  );

  return <OlympusContext.Provider value={api}>{children}</OlympusContext.Provider>;
}

export function useOlympus(): OlympusApi {
  const ctx = useContext(OlympusContext);
  if (!ctx) throw new Error("useOlympus debe usarse dentro de <OlympusProvider>");
  return ctx;
}
