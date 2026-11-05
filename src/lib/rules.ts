export const CATEGORIAS = ["plomería", "electricidad", "herrería", "jardinería", "pintura", "accesos", "limpieza"] as const;
export const PRIORIDADES = ["Urgente", "Normal", "Programado"] as const;
export const ESTADOS = ["Abierto", "En revisión", "Con proveedor", "Cerrado"] as const;
export type Estado = string;
export const ESTADOS_FIJOS = ["Abierto", "Cerrado"];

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
  precioEstimado?: number | null;
}
export interface Responsable { nombre: string; rol: string; iniciales: string }
export interface Proveedor { nombre: string; categoria: string; fechaAlta?: string; calificacionManual?: number | null; telefono?: string }
export interface Condominio { nombre: string; unidades: number }
export interface Config { tope: number; garantiaDefault: number; clave: string; estados?: string[] }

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

export const estadosDe = (c: Config) => c.estados?.length ? c.estados : [...ESTADOS];

export type Orden = "manual" | "az" | "za" | "recientes" | "antiguos";
export function sortProveedores(ps: Proveedor[], o: Orden): Proveedor[] {
  const a = [...ps];
  if (o === "az") a.sort((x, y) => x.nombre.localeCompare(y.nombre, "es"));
  if (o === "za") a.sort((x, y) => y.nombre.localeCompare(x.nombre, "es"));
  if (o === "recientes") a.sort((x, y) => (y.fechaAlta ?? "").localeCompare(x.fechaAlta ?? ""));
  if (o === "antiguos") a.sort((x, y) => (x.fechaAlta ?? "").localeCompare(y.fechaAlta ?? ""));
  return a;
}
export function moveItem<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const a = [...arr]; const tmp = a[i]!; a[i] = a[j]!; a[j] = tmp; return a;
}
export function nombreValido(ps: Proveedor[], nombre: string, actual?: string): string | null {
  const n = nombre.trim();
  if (!n) return "Escribe un nombre";
  if (ps.some((p) => p.nombre.toLowerCase() === n.toLowerCase() && p.nombre !== actual)) return "Ya existe ese proveedor";
  return null;
}
export function renameProveedor(ps: Proveedor[], ts: Ticket[], viejo: string, cambios: Partial<Proveedor>) {
  const nuevo = cambios.nombre?.trim() || viejo;
  return {
    proveedores: ps.map((p) => (p.nombre === viejo ? { ...p, ...cambios, nombre: nuevo } : p)),
    tickets: ts.map((t) => (t.proveedor === viejo ? { ...t, proveedor: nuevo } : t)),
  };
}
export function removeEstado(estados: string[], ts: Ticket[], e: string) {
  if (ESTADOS_FIJOS.includes(e)) return { estados, tickets: ts };
  return { estados: estados.filter((x) => x !== e), tickets: ts.map((t) => (t.estado === e ? { ...t, estado: "Abierto" } : t)) };
}
export function renameEstado(estados: string[], ts: Ticket[], viejo: string, nuevo: string) {
  const n = nuevo.trim();
  if (!n || ESTADOS_FIJOS.includes(viejo) || estados.includes(n)) return { estados, tickets: ts };
  return { estados: estados.map((x) => (x === viejo ? n : x)), tickets: ts.map((t) => (t.estado === viejo ? { ...t, estado: n } : t)) };
}
