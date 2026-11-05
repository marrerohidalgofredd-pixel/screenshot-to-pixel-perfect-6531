import { describe, expect, it } from "vitest";
import { moveItem, nombreValido, removeEstado, renameProveedor, sortProveedores, canClose, canReopenWarranty, closeTicket, monthlySpend, overCap, providerStats, reopenWarranty, type Ticket } from "@/lib/rules";

const mk = (o: Partial<Ticket> = {}): Ticket => ({
  id: "T-1", condominio: "A", ubicacion: "", categoria: "plomería", prioridad: "Normal", reporta: "", celular: "", descripcion: "", responsable: "Rosa",
  proveedor: "P", costoMXN: null, diasGarantia: 30, finGarantia: null, calificacion: null, marcaGarantia: false, reaperturas: 0,
  estado: "Abierto", fechaApertura: "2026-11-01", fechaCierre: null, fechaPrimerCierre: null, notas: "", ...o,
});

describe("reglas", () => {
  it("avisa solo al superar el tope de 6", () => {
    const six = Array.from({ length: 6 }, () => mk());
    expect(overCap(six, "Rosa", 6)).toBe(false);
    expect(overCap([...six, mk()], "Rosa", 6)).toBe(true);
  });
  it("no cierra con proveedor sin costo, días y calificación", () => {
    expect(canClose(mk(), null, 30, 4)).not.toBeNull();
    expect(canClose(mk(), 100, null, 4)).not.toBeNull();
    expect(canClose(mk(), 100, 30, null)).not.toBeNull();
    expect(canClose(mk(), 100, 30, 4)).toBeNull();
  });
  it("reabrir solo dentro de la garantía", () => {
    const c = closeTicket(mk(), 100, 30, 4, "2026-11-01");
    expect(c.finGarantia).toBe("2026-12-01");
    expect(canReopenWarranty(c, "2026-12-01")).toBe(true);
    expect(canReopenWarranty(c, "2026-12-02")).toBe(false);
  });
  it("reabierto por garantía no vuelve a sumar costo", () => {
    const c = closeTicket(mk(), 1000, 30, 4, "2026-11-02");
    const r = reopenWarranty(c, "2026-11-10");
    expect(r.estado).toBe("Con proveedor");
    expect(r.marcaGarantia).toBe(true);
    const c2 = closeTicket(r, 500, 30, 2, "2026-12-03");
    expect(monthlySpend([c2], "A", "2026-11")).toBe(1000);
    expect(monthlySpend([c2], "A", "2026-12")).toBe(0);
  });
  it("estadísticas de proveedor", () => {
    const s = providerStats([mk({ calificacion: 4, reaperturas: 1 }), mk({ calificacion: 2 }), mk({ proveedor: "Q", calificacion: 5 })], "P");
    expect(s.promedio).toBe(3);
    expect(s.reaperturas).toBe(1);
  });
});

describe("proveedores y estados", () => {
  const ps = [{ nombre: "Beta", categoria: "x", fechaAlta: "2026-01-02" }, { nombre: "Alfa", categoria: "x", fechaAlta: "2026-03-01" }];
  it("ordena por nombre y fecha", () => {
    expect(sortProveedores(ps, "az")[0]!.nombre).toBe("Alfa");
    expect(sortProveedores(ps, "za")[0]!.nombre).toBe("Beta");
    expect(sortProveedores(ps, "recientes")[0]!.nombre).toBe("Alfa");
    expect(sortProveedores(ps, "antiguos")[0]!.nombre).toBe("Beta");
  });
  it("mueve en orden manual", () => { expect(moveItem(["a", "b"], 1, -1)).toEqual(["b", "a"]); });
  it("rechaza nombres repetidos o vacíos", () => {
    expect(nombreValido(ps, "alfa")).not.toBeNull();
    expect(nombreValido(ps, " ")).not.toBeNull();
    expect(nombreValido(ps, "Gama")).toBeNull();
  });
  it("renombrar actualiza tickets", () => {
    expect(renameProveedor([{ nombre: "P", categoria: "x" }], [mk()], "P", { nombre: "Nuevo" }).tickets[0]!.proveedor).toBe("Nuevo");
  });
  it("borrar estado en uso pasa tickets a Abierto; fijos no se borran", () => {
    const r = removeEstado(["Abierto", "X", "Cerrado"], [mk({ estado: "X" })], "X");
    expect(r.estados).toEqual(["Abierto", "Cerrado"]);
    expect(r.tickets[0]!.estado).toBe("Abierto");
    expect(removeEstado(["Abierto", "Cerrado"], [], "Cerrado").estados).toEqual(["Abierto", "Cerrado"]);
  });
});
