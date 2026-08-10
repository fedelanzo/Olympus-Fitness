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

export interface Ejercicio {
  id: number;
  nombre: string;
  grupo: string;
  series: number;
  reps: string;
  descanso: string;
  peso: string;
  intensidad: string;
  descripcion: string;
  comentarioEntrenador: string;
}

export interface Rutina {
  id: number;
  nombre: string;
  nivel: string;
  exIds: number[];
  asignados: string[];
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
  id: number;
  nombre: string;
  role: "entrenador" | "cliente";
  active: boolean;
  info: string;
  entrenador?: string;
}

export interface EntrenadorPendiente {
  id: number;
  nombre: string;
  especialidad: string;
  fecha: string;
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

export const ejercicios: Ejercicio[] = [
  {
    id: 1,
    nombre: "Sentadilla con Barra",
    grupo: "Piernas",
    series: 4,
    reps: "10",
    descanso: "90s",
    peso: "40kg",
    intensidad: "Alta",
    descripcion:
      "Sentadilla trasera con barra olímpica, bajando hasta paralela manteniendo el pecho arriba y el core firme.",
    comentarioEntrenador:
      "Controlá la bajada 3 segundos. Si la técnica se rompe en la última serie, bajá el peso.",
  },
  {
    id: 2,
    nombre: "Press de Banca",
    grupo: "Pecho",
    series: 4,
    reps: "8",
    descanso: "90s",
    peso: "30kg",
    intensidad: "Alta",
    descripcion:
      "Press plano con barra, agarre un poco más ancho que los hombros, bajando la barra hasta tocar el pecho.",
    comentarioEntrenador:
      "Escápulas retraídas todo el movimiento. Pedile ayuda a un compañero en la última serie.",
  },
  {
    id: 3,
    nombre: "Peso Muerto Rumano",
    grupo: "Piernas",
    series: 3,
    reps: "12",
    descanso: "75s",
    peso: "35kg",
    intensidad: "Media",
    descripcion:
      "Bisagra de cadera con barra, piernas semi-rígidas, bajando hasta sentir el estiramiento en isquios.",
    comentarioEntrenador:
      "La barra pegada a las piernas todo el recorrido. No redondees la espalda baja.",
  },
  {
    id: 4,
    nombre: "Remo con Mancuerna",
    grupo: "Espalda",
    series: 3,
    reps: "12",
    descanso: "60s",
    peso: "12kg",
    intensidad: "Media",
    descripcion:
      "Remo unilateral apoyado en banco, tirando el codo hacia la cadera.",
    comentarioEntrenador:
      "Evitá rotar el torso. Apretá la espalda arriba antes de bajar.",
  },
  {
    id: 5,
    nombre: "Press Militar",
    grupo: "Hombros",
    series: 3,
    reps: "10",
    descanso: "75s",
    peso: "16kg",
    intensidad: "Media",
    descripcion:
      "Press de hombros con mancuernas, de pie o sentado, empujando hacia arriba sin arquear la espalda.",
    comentarioEntrenador: "Core apretado para no arquear lumbares. Bajá controlado.",
  },
  {
    id: 6,
    nombre: "Plancha",
    grupo: "Core",
    series: 3,
    reps: "45 seg",
    descanso: "45s",
    peso: "Corporal",
    intensidad: "Baja",
    descripcion:
      "Plancha frontal sobre antebrazos, cuerpo alineado de cabeza a talones.",
    comentarioEntrenador:
      "No dejes caer la cadera. Respirá normal, sin aguantar el aire.",
  },
  {
    id: 7,
    nombre: "Zancadas Búlgaras",
    grupo: "Piernas",
    series: 3,
    reps: "10 c/pierna",
    descanso: "60s",
    peso: "10kg",
    intensidad: "Alta",
    descripcion:
      "Zancada con pie trasero elevado en banco, bajando la rodilla delantera hasta 90°.",
    comentarioEntrenador:
      "Torso ligeramente inclinado adelante. Cambiá de pierna sin descansar de más.",
  },
  {
    id: 8,
    nombre: "Curl de Bíceps",
    grupo: "Brazos",
    series: 3,
    reps: "12",
    descanso: "45s",
    peso: "8kg",
    intensidad: "Baja",
    descripcion: "Curl alterno con mancuernas, codos fijos pegados al torso.",
    comentarioEntrenador:
      "Sin balancear el cuerpo para ayudar el movimiento. Bajá bien lento.",
  },
];

export const rutinas: Rutina[] = [
  {
    id: 1,
    nombre: "Fuerza Full Body A",
    nivel: "Intermedio",
    exIds: [1, 2, 3, 4, 5],
    asignados: ["Valentina Ríos", "Camila Duarte", "Tomás Aguirre"],
  },
  {
    id: 2,
    nombre: "Recomposición 12 Semanas",
    nivel: "Avanzado",
    exIds: [1, 2, 3, 4, 5, 6],
    asignados: ["Martín Sosa", "Sofía Bianchi"],
  },
  {
    id: 3,
    nombre: "Movilidad & Core",
    nivel: "Principiante",
    exIds: [6, 7, 8],
    asignados: ["Nicolás Ferreira"],
  },
  {
    id: 4,
    nombre: "Powerbuilding Semana 1",
    nivel: "Avanzado",
    exIds: [1, 2, 3, 4, 5, 6, 7],
    asignados: [],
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

export const usuariosSeed: Usuario[] = [
  {
    id: 1,
    nombre: "Macarena Lanzo",
    role: "entrenador",
    active: true,
    info: "Administradora del sistema",
  },
  {
    id: 2,
    nombre: "Valentina Ríos",
    role: "cliente",
    active: true,
    info: "Plan Fuerza",
    entrenador: "Macarena Lanzo",
  },
  {
    id: 3,
    nombre: "Martín Sosa",
    role: "cliente",
    active: true,
    info: "Plan Recomposición",
    entrenador: "Macarena Lanzo",
  },
  {
    id: 4,
    nombre: "Camila Duarte",
    role: "cliente",
    active: true,
    info: "Plan Fuerza",
    entrenador: "Macarena Lanzo",
  },
  {
    id: 5,
    nombre: "Nicolás Ferreira",
    role: "cliente",
    active: false,
    info: "Plan Movilidad · Pausado",
    entrenador: "Macarena Lanzo",
  },
  {
    id: 6,
    nombre: "Sofía Bianchi",
    role: "cliente",
    active: true,
    info: "Plan Recomposición",
    entrenador: "Macarena Lanzo",
  },
  {
    id: 7,
    nombre: "Tomás Aguirre",
    role: "cliente",
    active: true,
    info: "Plan Fuerza",
    entrenador: "Macarena Lanzo",
  },
];

export const entrenadoresPendientesSeed: EntrenadorPendiente[] = [
  {
    id: 1,
    nombre: "Facundo Rossi",
    especialidad: "Personal Trainer · Cert. CPT",
    fecha: "Hace 2 días",
  },
  {
    id: 2,
    nombre: "Yamila Cortez",
    especialidad: "Yoga & Movilidad · Cert. adjunta",
    fecha: "Hace 5 días",
  },
  {
    id: 3,
    nombre: "Braian Ledesma",
    especialidad: "Crossfit Coach · Cert. adjunta",
    fecha: "Hoy",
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
export const turnosDisponibilidad: Record<string, string[]> = {
  "2026-08-10": ["09:00", "10:30", "16:00"],
  "2026-08-12": ["09:00", "11:00"],
  "2026-08-14": ["10:00", "12:00", "17:00"],
  "2026-08-17": ["09:00", "10:30"],
  "2026-08-19": ["16:00", "17:30"],
  "2026-08-21": ["09:00", "11:00", "15:00"],
  "2026-08-24": ["09:00", "12:00"],
};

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
