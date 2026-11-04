export const CATEGORIAS = ["plomería", "electricidad", "herrería", "jardinería", "pintura", "accesos", "limpieza"] as const;
export const PRIORIDADES = ["Urgente", "Normal", "Programado"] as const;
export const ESTADOS = ["Abierto", "En revisión", "Con proveedor", "Cerrado"] as const;
export type Estado = (typeof ESTADOS)[number];

export interface Ticket {
  id: string;
  condominio: string;
  ubicacion: string;
  categoria: string;
  prioridad: string;
  reporta: string;
  celular: string;
  descripcion: string;
  responsable: string;
  proveedor: string;
  costoMXN: number | null;
  diasGarantia: number | null;
  finGarantia: string | null;
  calificacion: number | null;
  marcaGarantia: boolean;
  reaperturas: number;
  estado: Estado;
  fechaApertura: string;
  fechaCierre: string | null;
  /** Fecha del primer cierre: el costo cuenta solo en ese mes. */
  fechaPrimerCierre: string | null;
  notas: string;
}
export interface Responsable { nombre: string; rol: string; iniciales: string }
export interface Proveedor { nombre: string; categoria: string }
export interface Condominio { nombre: string; unidades: number }
export interface Config { tope: number; garantiaDefault: number; clave: string }

export const addDays = (iso: string, d: number) => {
  const dt = new Date(iso + "T12:00:00");
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().slice(0, 10);
};
export const todayISO = () => new Date().toISOString().slice(0, 10);

export const openCount = (tickets: Ticket[], nombre: string) =>
  tickets.filter((t) => t.responsable === nombre && t.estado !== "Cerrado").length;
export const overCap = (tickets: Ticket[], nombre: string, tope: number) => openCount(tickets, nombre) > tope;

export function canClose(t: Pick<Ticket, "proveedor">, costo: number | null, dias: number | null, calif: number | null): string | null {
  if (!t.proveedor) return null;
  if (costo === null || Number.isNaN(costo) || costo < 0) return "Indica el costo";
  if (dias === null || Number.isNaN(dias) || dias < 0) return "Indica los días de garantía";
  if (calif === null || calif < 1 || calif > 5) return "Califica al proveedor (1-5)";
  return null;
}

export const canReopenWarranty = (t: Ticket, today = todayISO()) =>
  t.estado === "Cerrado" && !!t.finGarantia && today <= t.finGarantia;

export function closeTicket(t: Ticket, costo: number | null, dias: number | null, calif: number | null, today = todayISO()): Ticket {
  const err = canClose(t, costo, dias, calif);
  if (err) throw new Error(err);
  return {
    ...t,
    estado: "Cerrado",
    // En cierre por garantía el costo original se conserva y no se vuelve a sumar.
    costoMXN: t.fechaPrimerCierre ? t.costoMXN : costo,
    diasGarantia: dias,
    calificacion: calif,
    fechaCierre: today,
    fechaPrimerCierre: t.fechaPrimerCierre ?? today,
    finGarantia: dias !== null ? addDays(today, dias) : null,
  };
}

export function reopenWarranty(t: Ticket, today = todayISO()): Ticket {
  if (!canReopenWarranty(t, today)) throw new Error("Fuera de garantía");
  return { ...t, estado: "Con proveedor", marcaGarantia: true, reaperturas: t.reaperturas + 1, fechaCierre: null };
}

/** mes: "YYYY-MM" */
export function monthTickets(tickets: Ticket[], condominio: string, mes: string) {
  return tickets.filter(
    (t) => t.condominio === condominio && (t.fechaApertura.startsWith(mes) || t.fechaPrimerCierre?.startsWith(mes)),
  );
}
export function monthlySpend(tickets: Ticket[], condominio: string, mes: string) {
  return tickets
    .filter((t) => t.condominio === condominio && t.fechaPrimerCierre?.startsWith(mes))
    .reduce((s, t) => s + (t.costoMXN ?? 0), 0);
}

export function providerStats(tickets: Ticket[], proveedor: string) {
  const cal = tickets.filter((t) => t.proveedor === proveedor && t.calificacion != null).map((t) => t.calificacion!);
  return {
    promedio: cal.length ? cal.reduce((a, b) => a + b, 0) / cal.length : null,
    reaperturas: tickets.filter((t) => t.proveedor === proveedor).reduce((s, t) => s + t.reaperturas, 0),
    total: tickets.filter((t) => t.proveedor === proveedor).length,
  };
}

export const mxn = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
