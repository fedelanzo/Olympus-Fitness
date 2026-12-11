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
import { parseISO, toISO } from "@/lib/fecha";
import { supabase } from "@/lib/supabase";
import {
  escribirRol,
  getRolServerSnapshot,
  getRolSnapshot,
  subscribeNada,
  subscribeRol,
} from "./rol-persistente";
import {
  clientes as clientesSeed,
  gruposBase,
  type EjercicioBiblioteca,
  type EntrenadorPendiente,
  type Rol,
  type Usuario,
} from "@/lib/data";

function nombreCompleto(p: { nombre: string; apellido: string | null }) {
  return p.apellido ? `${p.nombre} ${p.apellido}` : p.nombre;
}

/** Ejercicio dentro de una rutina real (tabla rutina_ejercicios), con datos
 * del ejercicio de biblioteca ya resueltos para no tener que volver a buscarlos. */
export interface EjercicioEnRutina {
  ejercicioId: string;
  nombre: string;
  orden: number;
  series: string;
  repeticiones: string;
  pesoSugerido: string;
  intensidad: "Baja" | "Media" | "Alta";
  observaciones: string;
}

/** Rutina real (tabla rutinas), tal como la maneja el entrenador. No confundir
 * con `Rutina` de lib/data.ts, que sigue siendo el mock de la landing/perfil
 * público, todavía sin cablear. */
export interface Rutina {
  id: string;
  nombre: string;
  descripcion: string;
  nivel: string;
  ejercicios: EjercicioEnRutina[];
  /** Nombres de clientes con esta rutina activa ahora mismo (join con asignaciones_rutina). */
  asignados: string[];
}

/** Ejercicio de la rutina activa del cliente, con catálogo + rutina_ejercicios
 * ya combinados (lo que necesita EjercicioCard). */
export interface EjercicioActivo {
  id: string;
  nombre: string;
  grupo: string;
  series: string;
  reps: string;
  peso: string;
  intensidad: string;
  descripcion: string;
  comentarioEntrenador: string;
}

export interface RutinaActivaCliente {
  asignacionId: string;
  nombre: string;
  nivel: string;
  ejercicios: EjercicioActivo[];
}

export interface ClienteReal {
  id: string;
  nombre: string;
}

export interface Pago {
  id: string;
  clienteId: string;
  clienteNombre: string;
  monto: number;
  estado: "pagado" | "pendiente";
  medioPago: string;
  fechaRegistro: string;
  fechaVencimiento: string | null;
}

/** Índice = Date.prototype.getDay() (0 = domingo). */
const DIAS_GETDAY = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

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
  ejercicios: EjercicioBiblioteca[];
  rutinas: Rutina[];
  registros: Record<string, RegistroEjercicio>;
  disponibilidad: DiaDisponibilidad[];
  gruposCustom: string[];
  toast: string | null;
  rutinaActiva: RutinaActivaCliente | null;
  miNombre: string;
  clientesReales: ClienteReal[];
}

interface OlympusApi extends OlympusState {
  grupos: string[];
  clientes: typeof clientesSeed;
  setRol: (rol: Rol | null) => void;
  /** Cierra la sesión real de Supabase (si hay una) y limpia el rol local. */
  cerrarSesion: () => Promise<void>;
  showToast: (msg: string) => void;
  marcarPagado: (id: string) => void;
  agregarPago: (pago: {
    clienteId: string;
    monto: number;
    medioPago: string;
    fechaRegistro: string;
    fechaVencimiento: string | null;
  }) => void;
  eliminarRutina: (id: string) => void;
  guardarRutina: (rutina: {
    id: string | null;
    nombre: string;
    descripcion: string;
    nivel: string;
    ejercicios: Omit<EjercicioEnRutina, "nombre">[];
  }) => Promise<boolean>;
  agregarEjercicio: (ejercicio: Omit<EjercicioBiblioteca, "id">) => void;
  guardarRegistro: (exId: string, registro: RegistroEjercicio) => void;
  guardarEntrenamientoCompleto: (
    observaciones: string,
    sensacion: "facil" | "normal" | "dificil" | null,
  ) => Promise<boolean>;
  toggleUsuarioActivo: (id: string) => void;
  resetearPassword: (userId: string, nuevaPassword: string) => Promise<boolean>;
  aprobarEntrenador: (id: string) => void;
  rechazarEntrenador: (id: string) => void;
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
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [clientesReales, setClientesReales] = useState<ClienteReal[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [pendientes, setPendientes] = useState<EntrenadorPendiente[]>([]);
  const [ejercicios, setEjercicios] = useState<EjercicioBiblioteca[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [registros, setRegistros] = useState<Record<string, RegistroEjercicio>>({});
  const [rutinaActiva, setRutinaActiva] = useState<RutinaActivaCliente | null>(null);
  const [miNombre, setMiNombre] = useState("");
  const [disponibilidad, setDisponibilidad] = useState<DiaDisponibilidad[]>([]);
  const [gruposCustom, setGruposCustom] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // El rol elegido en "modo demo" sobrevive a un refresh.
  const setRol = useCallback((nuevo: Rol | null) => escribirRol(nuevo), []);

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut();
    escribirRol(null);
  }, []);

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

  const cargarPendientes = useCallback(async () => {
    const { data } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido, created_at")
      .eq("rol", "entrenador")
      .eq("estado_entrenador", "pendiente")
      .order("created_at", { ascending: true });
    if (!data) return;
    setPendientes(
      data.map((p) => ({
        id: p.id,
        nombre: nombreCompleto(p),
        fecha: new Date(p.created_at).toLocaleDateString("es-AR"),
      })),
    );
  }, []);

  const cargarUsuarios = useCallback(async () => {
    const [
      { data: entrenadores },
      { data: clientesPerfiles },
      { data: clientesInfo },
      { data: emails },
    ] = await Promise.all([
      supabase
        .from("perfiles")
        .select("id, nombre, apellido, activo, telefono")
        .eq("rol", "entrenador")
        .eq("estado_entrenador", "aprobado"),
      supabase
        .from("perfiles")
        .select("id, nombre, apellido, activo, telefono")
        .eq("rol", "cliente"),
      supabase.from("clientes").select("id, objetivo, entrenador_id"),
      supabase.rpc("admin_emails_usuarios"),
    ]);
    const nombrePorId = new Map(
      (entrenadores ?? []).map((p) => [p.id, nombreCompleto(p)]),
    );
    const infoPorClienteId = new Map((clientesInfo ?? []).map((c) => [c.id, c]));
    const emailPorId = new Map<string, string>(
      ((emails ?? []) as { id: string; email: string }[]).map((e) => [e.id, e.email]),
    );

    const listaEntrenadores: Usuario[] = (entrenadores ?? []).map((p) => ({
      id: p.id,
      nombre: nombreCompleto(p),
      role: "entrenador",
      active: p.activo,
      info: "Entrenador/a",
      telefono: p.telefono,
      email: emailPorId.get(p.id) ?? null,
    }));
    const listaClientes: Usuario[] = (clientesPerfiles ?? []).map((p) => {
      const info = infoPorClienteId.get(p.id);
      return {
        id: p.id,
        nombre: nombreCompleto(p),
        role: "cliente",
        active: p.activo,
        info: info?.objetivo || "Sin objetivo cargado",
        entrenador: info ? nombrePorId.get(info.entrenador_id) : undefined,
        telefono: p.telefono,
        email: emailPorId.get(p.id) ?? null,
      };
    });
    setUsuarios([...listaEntrenadores, ...listaClientes]);
  }, []);

  useEffect(() => {
    if (!hidratado || rol !== "administrador") return;
    cargarPendientes();
    cargarUsuarios();

    const canal = supabase
      .channel("admin-perfiles")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "perfiles" },
        () => {
          cargarPendientes();
          cargarUsuarios();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [hidratado, rol, cargarPendientes, cargarUsuarios]);

  const cargarDisponibilidad = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("disponibilidad_entrenador")
      .select("dia_semana, horario")
      .eq("entrenador_id", session.user.id)
      .order("dia_semana")
      .order("horario");
    if (!data) return;
    const grupos = new Map<number, string[]>();
    for (const fila of data) {
      const lista = grupos.get(fila.dia_semana) ?? [];
      lista.push(fila.horario.slice(0, 5));
      grupos.set(fila.dia_semana, lista);
    }
    setDisponibilidad(
      Array.from(grupos.entries()).map(([id, horarios]) => ({
        id,
        dia: DIAS_GETDAY[id],
        horarios,
      })),
    );
  }, []);

  const cargarEjercicios = useCallback(async () => {
    const { data } = await supabase
      .from("ejercicios")
      .select("id, nombre, grupo_muscular, descripcion, video_url")
      .order("nombre");
    if (!data) return;
    setEjercicios(
      data.map((e) => ({
        id: e.id,
        nombre: e.nombre,
        grupo: e.grupo_muscular,
        descripcion: e.descripcion ?? "",
        videoUrl: e.video_url ?? "",
      })),
    );
  }, []);

  const cargarRutinas = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    const { data: rutinasRows } = await supabase
      .from("rutinas")
      .select("id, nombre, descripcion, nivel")
      .eq("entrenador_id", session.user.id)
      .order("nombre");
    if (!rutinasRows) return;
    if (rutinasRows.length === 0) {
      setRutinas([]);
      return;
    }
    const rutinaIds = rutinasRows.map((r) => r.id);

    const [{ data: itemsRows }, { data: ejerciciosRows }, { data: asignRows }] =
      await Promise.all([
        supabase
          .from("rutina_ejercicios")
          .select(
            "rutina_id, ejercicio_id, orden, series, repeticiones, peso_sugerido, intensidad, observaciones",
          )
          .in("rutina_id", rutinaIds)
          .order("orden"),
        supabase.from("ejercicios").select("id, nombre"),
        supabase
          .from("asignaciones_rutina")
          .select("rutina_id, cliente_id")
          .eq("estado", "activa")
          .in("rutina_id", rutinaIds),
      ]);

    const nombreEjercicioPorId = new Map((ejerciciosRows ?? []).map((e) => [e.id, e.nombre]));

    const clienteIdsActivos = [...new Set((asignRows ?? []).map((a) => a.cliente_id))];
    let nombrePorClienteId = new Map<string, string>();
    if (clienteIdsActivos.length > 0) {
      const { data: perfilesClientes } = await supabase
        .from("perfiles")
        .select("id, nombre, apellido")
        .in("id", clienteIdsActivos);
      nombrePorClienteId = new Map(
        (perfilesClientes ?? []).map((p) => [p.id, nombreCompleto(p)]),
      );
    }

    setRutinas(
      rutinasRows.map((r) => ({
        id: r.id,
        nombre: r.nombre,
        descripcion: r.descripcion ?? "",
        nivel: r.nivel ?? "",
        ejercicios: (itemsRows ?? [])
          .filter((it) => it.rutina_id === r.id)
          .map((it) => ({
            ejercicioId: it.ejercicio_id,
            nombre: nombreEjercicioPorId.get(it.ejercicio_id) ?? "",
            orden: it.orden,
            series: it.series != null ? String(it.series) : "",
            repeticiones: it.repeticiones ?? "",
            pesoSugerido: it.peso_sugerido ?? "",
            intensidad: (it.intensidad ?? "Media") as "Baja" | "Media" | "Alta",
            observaciones: it.observaciones ?? "",
          })),
        asignados: (asignRows ?? [])
          .filter((a) => a.rutina_id === r.id)
          .map((a) => nombrePorClienteId.get(a.cliente_id))
          .filter((n): n is string => Boolean(n)),
      })),
    );
  }, []);

  const cargarClientesReales = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data: filasCliente } = await supabase
      .from("clientes")
      .select("id")
      .eq("entrenador_id", session.user.id);
    if (!filasCliente || filasCliente.length === 0) {
      setClientesReales([]);
      return;
    }
    const ids = filasCliente.map((c) => c.id);
    const { data: perfiles } = await supabase
      .from("perfiles")
      .select("id, nombre, apellido")
      .in("id", ids);
    setClientesReales(
      (perfiles ?? []).map((p) => ({ id: p.id, nombre: nombreCompleto(p) })),
    );
  }, []);

  const cargarPagos = useCallback(async () => {
    const { data: pagosRows } = await supabase
      .from("pagos")
      .select("id, cliente_id, monto, estado, medio_pago, fecha_vencimiento, fecha_registro")
      .order("fecha_registro", { ascending: false });
    if (!pagosRows) return;
    const clienteIds = [...new Set(pagosRows.map((p) => p.cliente_id))];
    let nombrePorClienteId = new Map<string, string>();
    if (clienteIds.length > 0) {
      const { data: perfiles } = await supabase
        .from("perfiles")
        .select("id, nombre, apellido")
        .in("id", clienteIds);
      nombrePorClienteId = new Map(
        (perfiles ?? []).map((p) => [p.id, nombreCompleto(p)]),
      );
    }
    setPagos(
      pagosRows.map((p) => ({
        id: p.id,
        clienteId: p.cliente_id,
        clienteNombre: nombrePorClienteId.get(p.cliente_id) ?? "",
        monto: p.monto,
        estado: p.estado as "pagado" | "pendiente",
        medioPago: p.medio_pago ?? "",
        fechaRegistro: p.fecha_registro,
        fechaVencimiento: p.fecha_vencimiento,
      })),
    );
  }, []);

  useEffect(() => {
    if (!hidratado || rol !== "entrenador") return;
    cargarDisponibilidad();
    cargarEjercicios();
    cargarRutinas();
    cargarClientesReales();
    cargarPagos();

    const canal = supabase
      .channel("entrenador-asignaciones")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "asignaciones_rutina" },
        () => cargarRutinas(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "pagos" }, () =>
        cargarPagos(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [
    hidratado,
    rol,
    cargarDisponibilidad,
    cargarEjercicios,
    cargarRutinas,
    cargarClientesReales,
    cargarPagos,
  ]);

  const cargarRutinaActivaCliente = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    const { data: miPerfil } = await supabase
      .from("perfiles")
      .select("nombre, apellido")
      .eq("id", session.user.id)
      .single();
    if (miPerfil) setMiNombre(nombreCompleto(miPerfil));

    const { data: asign } = await supabase
      .from("asignaciones_rutina")
      .select("id, rutina_id")
      .eq("cliente_id", session.user.id)
      .eq("estado", "activa")
      .maybeSingle();
    if (!asign) {
      setRutinaActiva(null);
      return;
    }

    const { data: rutinaRow } = await supabase
      .from("rutinas")
      .select("nombre, nivel")
      .eq("id", asign.rutina_id)
      .single();
    if (!rutinaRow) {
      setRutinaActiva(null);
      return;
    }

    const { data: itemsRows } = await supabase
      .from("rutina_ejercicios")
      .select("ejercicio_id, orden, series, repeticiones, peso_sugerido, intensidad, observaciones")
      .eq("rutina_id", asign.rutina_id)
      .order("orden");
    const ejercicioIds = (itemsRows ?? []).map((it) => it.ejercicio_id);
    const { data: catalogoRows } =
      ejercicioIds.length > 0
        ? await supabase
            .from("ejercicios")
            .select("id, nombre, grupo_muscular, descripcion")
            .in("id", ejercicioIds)
        : { data: [] as { id: string; nombre: string; grupo_muscular: string; descripcion: string | null }[] };
    const catalogoPorId = new Map((catalogoRows ?? []).map((e) => [e.id, e]));

    setRutinaActiva({
      asignacionId: asign.id,
      nombre: rutinaRow.nombre,
      nivel: rutinaRow.nivel ?? "",
      ejercicios: (itemsRows ?? []).map((it) => {
        const cat = catalogoPorId.get(it.ejercicio_id);
        return {
          id: it.ejercicio_id,
          nombre: cat?.nombre ?? "",
          grupo: cat?.grupo_muscular ?? "",
          descripcion: cat?.descripcion ?? "",
          series: it.series != null ? String(it.series) : "",
          reps: it.repeticiones ?? "",
          peso: it.peso_sugerido ?? "",
          intensidad: it.intensidad ?? "Media",
          comentarioEntrenador: it.observaciones ?? "",
        };
      }),
    });
  }, []);

  const cargarRegistrosDeHoy = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("progreso_ejercicio")
      .select("ejercicio_id, peso_utilizado, repeticiones, series, comentario")
      .eq("cliente_id", session.user.id)
      .eq("fecha", toISO(new Date()));
    if (!data) return;
    const mapa: Record<string, RegistroEjercicio> = {};
    for (const fila of data) {
      mapa[fila.ejercicio_id] = {
        peso: fila.peso_utilizado ?? "",
        reps: fila.repeticiones ?? "",
        series: fila.series ?? "",
        comentario: fila.comentario ?? "",
      };
    }
    setRegistros(mapa);
  }, []);

  useEffect(() => {
    if (!hidratado || rol !== "cliente") return;
    cargarRutinaActivaCliente();
    cargarRegistrosDeHoy();

    const canal = supabase
      .channel("cliente-rutina-activa")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "asignaciones_rutina" },
        () => cargarRutinaActivaCliente(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [hidratado, rol, cargarRutinaActivaCliente, cargarRegistrosDeHoy]);

  const api = useMemo<OlympusApi>(
    () => ({
      rol,
      hidratado,
      pagos,
      usuarios,
      pendientes,
      ejercicios,
      rutinas,
      registros,
      disponibilidad,
      gruposCustom,
      toast,
      rutinaActiva,
      miNombre,
      clientesReales,
      grupos: [...gruposBase, ...gruposCustom],
      clientes: clientesSeed,
      setRol,
      cerrarSesion,
      showToast,
      marcarPagado: async (id) => {
        const { error } = await supabase
          .from("pagos")
          .update({ estado: "pagado" })
          .eq("id", id);
        if (error) {
          showToast("No se pudo actualizar el pago");
          return;
        }
        setPagos((prev) => prev.map((p) => (p.id === id ? { ...p, estado: "pagado" } : p)));
        showToast("Pago marcado como cobrado");
      },
      agregarPago: async (pago) => {
        const fecha = parseISO(pago.fechaRegistro);
        const { error } = await supabase.from("pagos").upsert(
          {
            cliente_id: pago.clienteId,
            mes: fecha.getMonth() + 1,
            anio: fecha.getFullYear(),
            estado: "pagado",
            monto: pago.monto,
            medio_pago: pago.medioPago || null,
            fecha_vencimiento: pago.fechaVencimiento,
            fecha_registro: pago.fechaRegistro,
          },
          { onConflict: "cliente_id,mes,anio" },
        );
        if (error) {
          showToast("No se pudo registrar el pago");
          return;
        }
        showToast("Pago registrado");
        await cargarPagos();
      },
      eliminarRutina: async (id) => {
        const { error } = await supabase.from("rutinas").delete().eq("id", id);
        if (error) {
          showToast("No se pudo eliminar: tiene clientes con historial asignado");
          return;
        }
        setRutinas((prev) => prev.filter((r) => r.id !== id));
        showToast("Rutina eliminada");
      },
      guardarRutina: async (rutina) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return false;

        let rutinaId = rutina.id;
        if (rutinaId) {
          const { error } = await supabase
            .from("rutinas")
            .update({
              nombre: rutina.nombre,
              descripcion: rutina.descripcion || null,
              nivel: rutina.nivel || null,
            })
            .eq("id", rutinaId);
          if (error) {
            showToast("No se pudo guardar la rutina");
            return false;
          }
          await supabase.from("rutina_ejercicios").delete().eq("rutina_id", rutinaId);
        } else {
          const { data, error } = await supabase
            .from("rutinas")
            .insert({
              entrenador_id: session.user.id,
              nombre: rutina.nombre,
              descripcion: rutina.descripcion || null,
              nivel: rutina.nivel || null,
            })
            .select("id")
            .single();
          if (error || !data) {
            showToast("No se pudo crear la rutina");
            return false;
          }
          rutinaId = data.id;
        }

        if (rutina.ejercicios.length > 0) {
          const { error } = await supabase.from("rutina_ejercicios").insert(
            rutina.ejercicios.map((it) => ({
              rutina_id: rutinaId,
              ejercicio_id: it.ejercicioId,
              orden: it.orden,
              series: it.series ? Number.parseInt(it.series, 10) || null : null,
              repeticiones: it.repeticiones || null,
              peso_sugerido: it.pesoSugerido || null,
              intensidad: it.intensidad,
              observaciones: it.observaciones || null,
            })),
          );
          if (error) {
            showToast("No se pudieron guardar los ejercicios de la rutina");
            return false;
          }
        }

        showToast("Rutina guardada");
        await cargarRutinas();
        return true;
      },
      agregarEjercicio: async (ejercicio) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const { data, error } = await supabase
          .from("ejercicios")
          .insert({
            nombre: ejercicio.nombre,
            grupo_muscular: ejercicio.grupo,
            descripcion: ejercicio.descripcion || null,
            video_url: ejercicio.videoUrl || null,
            creado_por: session.user.id,
          })
          .select("id, nombre, grupo_muscular, descripcion, video_url")
          .single();
        if (error || !data) {
          showToast("No se pudo crear el ejercicio");
          return;
        }
        setEjercicios((prev) => [
          {
            id: data.id,
            nombre: data.nombre,
            grupo: data.grupo_muscular,
            descripcion: data.descripcion ?? "",
            videoUrl: data.video_url ?? "",
          },
          ...prev,
        ]);
        showToast("Ejercicio creado");
      },
      guardarRegistro: async (exId, registro) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const { error } = await supabase.from("progreso_ejercicio").upsert(
          {
            cliente_id: session.user.id,
            ejercicio_id: exId,
            fecha: toISO(new Date()),
            peso_utilizado: registro.peso || null,
            repeticiones: registro.reps || null,
            series: registro.series || null,
            comentario: registro.comentario || null,
          },
          { onConflict: "cliente_id,ejercicio_id,fecha" },
        );
        if (error) {
          showToast("No se pudo guardar el registro");
          return;
        }
        setRegistros((prev) => ({ ...prev, [exId]: registro }));
        showToast("Registro guardado");
      },
      guardarEntrenamientoCompleto: async (observaciones, sensacion) => {
        if (!rutinaActiva) return false;
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return false;
        const { error } = await supabase.from("entrenamientos_registrados").insert({
          cliente_id: session.user.id,
          asignacion_rutina_id: rutinaActiva.asignacionId,
          fecha_realizacion: toISO(new Date()),
          observaciones: observaciones || null,
          sensacion,
        });
        if (error) {
          showToast("No se pudo registrar el entrenamiento");
          return false;
        }
        showToast("Entrenamiento registrado");
        return true;
      },
      toggleUsuarioActivo: async (id) => {
        const actual = usuarios.find((u) => u.id === id);
        if (!actual) return;
        const { error } = await supabase
          .from("perfiles")
          .update({ activo: !actual.active })
          .eq("id", id);
        if (error) {
          showToast("No se pudo actualizar el usuario");
          return;
        }
        setUsuarios((prev) =>
          prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
        );
      },
      resetearPassword: async (userId, nuevaPassword) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return false;
        const res = await fetch("/api/admin/resetear-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ userId, nuevaPassword }),
        });
        if (!res.ok) {
          const { error } = await res.json().catch(() => ({ error: "Error desconocido" }));
          showToast(error ?? "No se pudo resetear la contraseña");
          return false;
        }
        showToast("Contraseña actualizada");
        return true;
      },
      aprobarEntrenador: async (id) => {
        const { error } = await supabase
          .from("perfiles")
          .update({ estado_entrenador: "aprobado" })
          .eq("id", id);
        if (error) {
          showToast("No se pudo aprobar el entrenador");
          return;
        }
        setPendientes((prev) => prev.filter((t) => t.id !== id));
        showToast("Entrenador aprobado");
      },
      rechazarEntrenador: async (id) => {
        const { error } = await supabase
          .from("perfiles")
          .update({ estado_entrenador: "rechazado" })
          .eq("id", id);
        if (error) {
          showToast("No se pudo rechazar la solicitud");
          return;
        }
        setPendientes((prev) => prev.filter((t) => t.id !== id));
        showToast("Solicitud rechazada");
      },
      agregarDiaDisponibilidad: (dia) => {
        const id = DIAS_GETDAY.indexOf(dia);
        setDisponibilidad((prev) =>
          prev.some((d) => d.id === id) ? prev : [...prev, { id, dia, horarios: [] }],
        );
        return id;
      },
      eliminarDiaDisponibilidad: async (id) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const { error } = await supabase
          .from("disponibilidad_entrenador")
          .delete()
          .eq("entrenador_id", session.user.id)
          .eq("dia_semana", id);
        if (error) {
          showToast("No se pudo eliminar el día");
          return;
        }
        setDisponibilidad((prev) => prev.filter((d) => d.id !== id));
      },
      toggleFranja: async (id, franja) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const dia = disponibilidad.find((d) => d.id === id);
        const tiene = dia?.horarios.includes(franja) ?? false;
        const { error } = tiene
          ? await supabase
              .from("disponibilidad_entrenador")
              .delete()
              .eq("entrenador_id", session.user.id)
              .eq("dia_semana", id)
              .eq("horario", franja)
          : await supabase
              .from("disponibilidad_entrenador")
              .insert({ entrenador_id: session.user.id, dia_semana: id, horario: franja });
        if (error) {
          showToast(tiene ? "No se pudo quitar el horario" : "No se pudo agregar el horario");
          return;
        }
        setDisponibilidad((prev) =>
          prev.map((d) => {
            if (d.id !== id) return d;
            return {
              ...d,
              horarios: tiene
                ? d.horarios.filter((h) => h !== franja)
                : [...d.horarios, franja].sort(),
            };
          }),
        );
      },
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
      registros,
      disponibilidad,
      gruposCustom,
      toast,
      rutinaActiva,
      miNombre,
      clientesReales,
      setRol,
      cerrarSesion,
      showToast,
      cargarRutinas,
      cargarPagos,
    ],
  );

  return <OlympusContext.Provider value={api}>{children}</OlympusContext.Provider>;
}

export function useOlympus(): OlympusApi {
  const ctx = useContext(OlympusContext);
  if (!ctx) throw new Error("useOlympus debe usarse dentro de <OlympusProvider>");
  return ctx;
}
