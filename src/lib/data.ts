/**
 * Datos semilla del prototipo de diseño (design_handoff_olympus_fitness).
 * Sirven de mock hasta que se conecte Supabase.
 */

export type Rol = "cliente" | "entrenador" | "administrador";

export type EstadoCliente = "activo" | "pausado";

export interface Cliente {
  id: number;
  nombre: string;
  iniciales: string;
  plan: string;
  estado: EstadoCliente;
  pago: "pagado" | "pendiente";
  pagoOk: boolean;
  progreso: number;
  ultimo: string;
  pesoHist: number[];
  asistHist: number[];
  email: string;
}

export interface Pago {
  id: number;
  cliente: string;
  plan: string;
  monto: number;
  fecha: string;
  vencimiento: string;
  medioPago: string;
  status: "pagado" | "pendiente";
}

export interface Usuario {
  id: string;
  nombre: string;
  role: "entrenador" | "cliente";
  active: boolean;
  info: string;
  entrenador?: string;
  telefono: string | null;
  email: string | null;
}

export interface EntrenadorPendiente {
  id: string;
  nombre: string;
  fecha: string;
}

/** Ejercicio de la biblioteca real (tabla `ejercicios`) — no confundir con
 * `Ejercicio`, que es el mock de "ejercicio dentro de una rutina en curso". */
export interface EjercicioBiblioteca {
  id: string;
  nombre: string;
  grupo: string;
  descripcion: string;
  videoUrl: string;
}

/** Fecha "de hoy" del prototipo: fija para que los estados de diseño sean estables. */
export const DEMO_TODAY = "2026-08-06";

export const trainer = {
  nombre: "Macarena Lanzo",
  titulo: "Entrenadora Personal Certificada",
  bio: "Especialista en fuerza y composición corporal. Más de 8 años ayudando a transformar cuerpos y hábitos con entrenamiento inteligente.",
  certs: ["NASM-CPT", "Nutrición Deportiva Aplicada", "Powerlifting Coach"],
  /** Formato wa.me: solo dígitos, código de país incluido. */
  telefonoWhatsapp: "5492616145881",
};

export const clientes: Cliente[] = [
  {
    id: 1,
    nombre: "Valentina Ríos",
    iniciales: "VR",
    plan: "Plan Fuerza",
    estado: "activo",
    pago: "pagado",
    pagoOk: true,
    progreso: 68,
    ultimo: "Hace 1 día",
    pesoHist: [78, 77.5, 77, 76.2, 75.8, 75, 74.5, 74],
    asistHist: [3, 4, 4, 5],
    email: "valentina.rios@mail.com",
  },
  {
    id: 2,
    nombre: "Martín Sosa",
    iniciales: "MS",
    plan: "Plan Recomposición",
    estado: "activo",
    pago: "pendiente",
    pagoOk: false,
    progreso: 42,
    ultimo: "Hace 3 días",
    pesoHist: [92, 91, 90.5, 90, 89, 88.6, 88, 87.4],
    asistHist: [2, 3, 3, 4],
    email: "martin.sosa@mail.com",
  },
  {
    id: 3,
    nombre: "Camila Duarte",
    iniciales: "CD",
    plan: "Plan Fuerza",
    estado: "activo",
    pago: "pagado",
    pagoOk: true,
    progreso: 81,
    ultimo: "Hoy",
    pesoHist: [65, 64.5, 64, 63.6, 63, 62.7, 62.3, 62],
    asistHist: [4, 4, 5, 5],
    email: "camila.duarte@mail.com",
  },
  {
    id: 4,
    nombre: "Nicolás Ferreira",
    iniciales: "NF",
    plan: "Plan Movilidad",
    estado: "pausado",
    pago: "pagado",
    pagoOk: true,
    progreso: 25,
    ultimo: "Hace 12 días",
    pesoHist: [80, 80, 79.8, 79.5, 79.5, 79.2, 79, 79],
    asistHist: [1, 1, 0, 1],
    email: "nicolas.ferreira@mail.com",
  },
  {
    id: 5,
    nombre: "Sofía Bianchi",
    iniciales: "SB",
    plan: "Plan Recomposición",
    estado: "activo",
    pago: "pendiente",
    pagoOk: false,
    progreso: 55,
    ultimo: "Hace 2 días",
    pesoHist: [70, 69.6, 69, 68.7, 68.2, 68, 67.5, 67],
    asistHist: [3, 3, 4, 4],
    email: "sofia.bianchi@mail.com",
  },
  {
    id: 6,
    nombre: "Tomás Aguirre",
    iniciales: "TA",
    plan: "Plan Fuerza",
    estado: "activo",
    pago: "pagado",
    pagoOk: true,
    progreso: 90,
    ultimo: "Hoy",
    pesoHist: [85, 84.5, 84, 83.2, 82.6, 82, 81.5, 81],
    asistHist: [5, 5, 4, 5],
    email: "tomas.aguirre@mail.com",
  },
];

export const pagosSeed: Pago[] = [
  {
    id: 1,
    cliente: "Valentina Ríos",
    plan: "Plan Fuerza",
    monto: 45000,
    fecha: "2026-08-01",
    vencimiento: "2026-09-01",
    medioPago: "Transferencia",
    status: "pagado",
  },
  {
    id: 2,
    cliente: "Martín Sosa",
    plan: "Plan Recomposición",
    monto: 52000,
    fecha: "2026-07-03",
    vencimiento: "2026-08-03",
    medioPago: "",
    status: "pendiente",
  },
  {
    id: 3,
    cliente: "Camila Duarte",
    plan: "Plan Fuerza",
    monto: 45000,
    fecha: "2026-08-01",
    vencimiento: "2026-09-01",
    medioPago: "Efectivo",
    status: "pagado",
  },
  {
    id: 4,
    cliente: "Nicolás Ferreira",
    plan: "Plan Movilidad",
    monto: 38000,
    fecha: "2026-07-28",
    vencimiento: "2026-08-28",
    medioPago: "Transferencia",
    status: "pagado",
  },
  {
    id: 5,
    cliente: "Sofía Bianchi",
    plan: "Plan Recomposición",
    monto: 52000,
    fecha: "2026-07-05",
    vencimiento: "2026-08-10",
    medioPago: "",
    status: "pendiente",
  },
  {
    id: 6,
    cliente: "Tomás Aguirre",
    plan: "Plan Fuerza",
    monto: 45000,
    fecha: "2026-08-01",
    vencimiento: "2026-09-01",
    medioPago: "Mercado Pago",
    status: "pagado",
  },
];

export const testimonios = [
  {
    quote: "Bajé 8kg y por primera vez entendí cómo entrenar con criterio.",
    autor: "Valentina R.",
  },
  { quote: "Macarena no solo te da rutinas, te cambia la cabeza.", autor: "Martín S." },
  {
    quote: "El mejor acompañamiento que tuve. Resultados reales, sin humo.",
    autor: "Camila D.",
  },
];

export const servicios = [
  {
    nombre: "Plan Movilidad",
    precio: "$38.000",
    desc: "Rutina de movilidad y prevención de lesiones, ideal para arrancar.",
  },
  {
    nombre: "Plan Fuerza",
    precio: "$45.000",
    desc: "Rutina personalizada + seguimiento semanal de cargas y técnica.",
  },
  {
    nombre: "Plan Recomposición",
    precio: "$52.000",
    desc: "Rutina + nutrición + videollamadas mensuales de seguimiento.",
  },
];

/** Disponibilidad de turnos publicada por la entrenadora (mock). */
export const gruposBase = [
  "Piernas",
  "Pecho",
  "Espalda",
  "Hombros",
  "Core",
  "Brazos",
];

export const diasSemana = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

/** 00:00 … 23:30 */
export const franjasMediaHora = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

/** Patrón de días de entrenamiento por cliente (mock del calendario). */
export const patronesDias = [
  [1, 3, 5],
  [2, 4],
  [1, 2, 3, 4, 5],
  [0, 6],
  [1, 3, 5],
  [2, 4, 6],
];
