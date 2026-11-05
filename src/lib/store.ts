import { useSyncExternalStore } from "react";
import { ESTADOS, addDays, todayISO, type Condominio, type Config, type Proveedor, type Responsable, type Ticket } from "./rules";

export interface DB {
  tickets: Ticket[];
  responsables: Responsable[];
  proveedores: Proveedor[];
  condominios: Condominio[];
  config: Config;
}
const KEY = "mant-tickets-v1";
export const ME_KEY = "mant-yo";

function seed(): DB {
  const h = todayISO();
  const d = (n: number) => addDays(h, -n);
  const base = { celular: "222 000 0000", notas: "", reaperturas: 0, marcaGarantia: false, costoMXN: null, diasGarantia: null, finGarantia: null, calificacion: null, fechaCierre: null, fechaPrimerCierre: null } as const;
  const t = (id: number, o: Partial<Ticket>): Ticket => ({
    ...base, id: `T-${100 + id}`, condominio: "", ubicacion: "", categoria: "plomería", prioridad: "Normal", reporta: "", descripcion: "", responsable: "Fernanda", proveedor: "", estado: "Abierto", fechaApertura: d(3), ...o,
  } as Ticket);
  const closed = (days: number, costo: number, cal: number, gar = 30) => ({ estado: "Cerrado" as const, costoMXN: costo, calificacion: cal, diasGarantia: gar, fechaCierre: d(days), fechaPrimerCierre: d(days), finGarantia: addDays(d(days), gar) });
  return {
    responsables: [
      { nombre: "Fernanda", rol: "Coordinadora de mantenimiento", iniciales: "FG" },
      { nombre: "Iván", rol: "Supervisor de campo", iniciales: "IR" },
      { nombre: "Rosa", rol: "Administradora", iniciales: "RM" },
    ],
    condominios: [
      { nombre: "Jardines de Zavaleta", unidades: 48 },
      { nombre: "Residencial Angelópolis", unidades: 120 },
      { nombre: "Torres La Paz", unidades: 64 },
      { nombre: "Privada Cholula", unidades: 22 },
    ],
    proveedores: [
      { nombre: "Plomería Tonantzintla", categoria: "plomería" },
      { nombre: "Electro Puebla", categoria: "electricidad" },
      { nombre: "Herrería San Andrés", categoria: "herrería" },
      { nombre: "Jardines Atlixco", categoria: "jardinería" },
      { nombre: "Pinturas Talavera", categoria: "pintura" },
      { nombre: "Accesos Seguros MX", categoria: "accesos" },
      { nombre: "Limpieza Integral Poblana", categoria: "limpieza" },
      { nombre: "Fontanería Express", categoria: "plomería" },
    ],
    config: { tope: 6, garantiaDefault: 30, clave: "admin123" },
    tickets: [
      t(1, { condominio: "Jardines de Zavaleta", ubicacion: "Torre B, depto 302", categoria: "plomería", prioridad: "Urgente", reporta: "Sra. López", descripcion: "Fuga en bajante; regresó tras la reparación.", proveedor: "Plomería Tonantzintla", fechaApertura: d(20), ...closed(12, 3800, 3), estado: "Con proveedor", fechaCierre: null, marcaGarantia: true, reaperturas: 1, notas: "Reabierto por garantía" }),
      t(2, { condominio: "Jardines de Zavaleta", ubicacion: "Caseta", categoria: "accesos", prioridad: "Urgente", reporta: "Vigilancia", descripcion: "Pluma de acceso no levanta.", responsable: "Iván", proveedor: "Accesos Seguros MX", estado: "Con proveedor" }),
      t(3, { condominio: "Residencial Angelópolis", ubicacion: "Áreas verdes norte", categoria: "jardinería", prioridad: "Programado", reporta: "Comité", descripcion: "Poda mensual.", responsable: "Iván", proveedor: "Jardines Atlixco", fechaApertura: d(9), ...closed(5, 2500, 5) }),
      t(4, { condominio: "Residencial Angelópolis", ubicacion: "Estacionamiento", categoria: "electricidad", reporta: "Sr. Pérez", descripcion: "Luminarias apagadas.", responsable: "Fernanda", proveedor: "Electro Puebla", estado: "En revisión" }),
      t(5, { condominio: "Torres La Paz", ubicacion: "Lobby", categoria: "pintura", prioridad: "Programado", reporta: "Administración", descripcion: "Retoque de muros.", responsable: "Rosa", proveedor: "Pinturas Talavera", fechaApertura: d(15), ...closed(8, 5200, 4, 60) }),
      t(6, { condominio: "Torres La Paz", ubicacion: "Cisterna", categoria: "plomería", prioridad: "Urgente", reporta: "Conserje", descripcion: "Bomba hace ruido.", responsable: "Fernanda", proveedor: "Fontanería Express" , estado: "Con proveedor"}),
      t(7, { condominio: "Privada Cholula", ubicacion: "Portón", categoria: "herrería", reporta: "Sra. Ruiz", descripcion: "Bisagra rota.", responsable: "Rosa", proveedor: "Herrería San Andrés", fechaApertura: d(40), ...closed(35, 1800, 4) }),
      t(8, { condominio: "Privada Cholula", ubicacion: "Áreas comunes", categoria: "limpieza", prioridad: "Programado", reporta: "Comité", descripcion: "Limpieza profunda de palapa.", responsable: "Rosa" }),
      t(9, { condominio: "Jardines de Zavaleta", ubicacion: "Alberca", categoria: "limpieza", reporta: "Sr. Gómez", descripcion: "Filtro sucio.", responsable: "Fernanda", proveedor: "Limpieza Integral Poblana", estado: "Con proveedor" }),
      t(10, { condominio: "Residencial Angelópolis", ubicacion: "Casa club", categoria: "electricidad", reporta: "Sra. Díaz", descripcion: "Contacto quemado.", responsable: "Fernanda" }),
      t(11, { condominio: "Torres La Paz", ubicacion: "Elevador 2", categoria: "electricidad", prioridad: "Urgente", reporta: "Vecinos", descripcion: "Botonera intermitente.", responsable: "Fernanda", estado: "En revisión" }),
      t(12, { condominio: "Jardines de Zavaleta", ubicacion: "Jardín central", categoria: "jardinería", prioridad: "Programado", reporta: "Comité", descripcion: "Riego por goteo.", responsable: "Fernanda" }),
    ],
  };
}

let cache: DB | null = null;
const listeners = new Set<() => void>();
function load(): DB {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? JSON.parse(raw) : seed();
  } catch { cache = seed(); }
  const c = cache!;
  if (!c.config.estados) c.config.estados = [...ESTADOS];
  c.proveedores = c.proveedores.map((p, i) => (p.fechaAlta ? p : { ...p, fechaAlta: addDays(todayISO(), -(c.proveedores.length - i) * 7) }));
  localStorage.setItem(KEY, JSON.stringify(cache));
  return cache!;
}
export function update(fn: (db: DB) => DB) {
  cache = fn(load());
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}
export function resetDemo() { localStorage.removeItem(KEY); cache = null; load(); listeners.forEach((l) => l()); }
const sub = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

/** null durante el render del servidor. */
export function useDB(): DB | null {
  return useSyncExternalStore(sub, load, () => null);
}
export function saveTicket(t: Ticket) {
  update((db) => ({ ...db, tickets: db.tickets.some((x) => x.id === t.id) ? db.tickets.map((x) => (x.id === t.id ? t : x)) : [t, ...db.tickets] }));
}
export function nextId(db: DB) {
  return `T-${Math.max(100, ...db.tickets.map((t) => Number(t.id.slice(2)) || 0)) + 1}`;
}

const meSubs = new Set<() => void>();
export function setMe(n: string) { localStorage.setItem(ME_KEY, n); meSubs.forEach((l) => l()); }
export function useMe() {
  return useSyncExternalStore((l) => { meSubs.add(l); return () => meSubs.delete(l); }, () => localStorage.getItem(ME_KEY) ?? "", () => "");
}
