import type { Pago } from "@/store/olympus-store";
import { MESES_CORTOS, diffDias, fmtCorto, money, parseISO, toISO } from "./fecha";

export type EstadoPago =
  | "pagado"
  | "atrasado"
  | "proximo-a-vencer"
  | "pendiente"
  | "sin-datos";

export interface ResumenPago {
  estado: EstadoPago;
  etiqueta: string;
  color: string;
  /** Sombra de color que rodea la card del cliente. */
  glow: string;
  vencimientoCorto: string;
  historial: { label: string; monto: string; estado: string }[];
  deuda: null | {
    mesVencido: string;
    mesActual: string;
    montoVencido: string;
    montoActual: string;
    total: string;
  };
}

const SIN_PAGO: ResumenPago = {
  estado: "sin-datos",
  etiqueta: "Sin datos",
  color: "rgba(255,255,255,0.5)",
  glow: "",
  vencimientoCorto: "",
  historial: [],
  deuda: null,
};

/**
 * Regla del handoff: vencido → "Atrasado" (violeta, glow rojo);
 * dentro de 7 días → "Próximo a vencer" (naranja); pagado → verde.
 */
export function resumenPago(nombreCliente: string, pagos: Pago[]): ResumenPago {
  const pago = pagos.find((p) => p.clienteNombre === nombreCliente);
  if (!pago) return SIN_PAGO;

  const hoy = parseISO(toISO(new Date()));
  const vence = parseISO(pago.fechaVencimiento ?? pago.fechaRegistro);
  const vencimientoCorto = fmtCorto(vence);

  const historial = Array.from({ length: 3 }, (_, m) => {
    const d = new Date(vence.getFullYear(), vence.getMonth() - m, 1);
    return {
      label: `${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`,
      monto: money(pago.monto),
      estado: m === 0 ? (pago.estado === "pagado" ? "Pagado" : "Pendiente") : "Pagado",
    };
  });

  if (pago.estado === "pagado") {
    return {
      estado: "pagado",
      etiqueta: "Pagado",
      color: "#059669",
      glow: ",0 0 0 1.5px rgba(5,150,105,0.6),0 4px 14px rgba(5,150,105,0.4)",
      vencimientoCorto,
      historial,
      deuda: null,
    };
  }

  if (!pago.fechaVencimiento) {
    return {
      estado: "pendiente",
      etiqueta: "Pendiente",
      color: "#D4AF37",
      glow: "",
      vencimientoCorto,
      historial,
      deuda: null,
    };
  }

  const dias = diffDias(vence, hoy);

  if (dias < 0) {
    return {
      estado: "atrasado",
      etiqueta: "Atrasado",
      color: "#C084FC",
      glow: ",0 0 0 1.5px rgba(220,38,38,0.6),0 4px 14px rgba(220,38,38,0.4)",
      vencimientoCorto,
      historial,
      deuda: {
        mesVencido: `${MESES_CORTOS[vence.getMonth()]} ${vence.getFullYear()}`,
        mesActual: `${MESES_CORTOS[hoy.getMonth()]} ${hoy.getFullYear()}`,
        montoVencido: money(pago.monto),
        montoActual: money(pago.monto),
        total: money(pago.monto * 2),
      },
    };
  }

  if (dias <= 7) {
    return {
      estado: "proximo-a-vencer",
      etiqueta: "Próximo a vencer",
      color: "#F59E0B",
      glow: ",0 0 0 1.5px rgba(245,158,11,0.6),0 4px 14px rgba(245,158,11,0.4)",
      vencimientoCorto,
      historial,
      deuda: null,
    };
  }

  return {
    estado: "pendiente",
    etiqueta: "Pendiente",
    color: "#D4AF37",
    glow: "",
    vencimientoCorto,
    historial,
    deuda: null,
  };
}
