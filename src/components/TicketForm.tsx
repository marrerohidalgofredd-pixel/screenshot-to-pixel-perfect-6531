import type { ReactNode } from "react";
import { CATEGORIAS, ESTADOS, PRIORIDADES, type Ticket } from "@/lib/rules";
import type { DB } from "@/lib/store";

function F({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export function TicketForm({ t, db, onChange, showEstado }: { t: Ticket; db: DB; onChange: (t: Ticket) => void; showEstado?: boolean }) {
  const set = <K extends keyof Ticket>(k: K, v: Ticket[K]) => onChange({ ...t, [k]: v });
  return (
    <div className="space-y-3">
      <F label="Condominio">
        <select className="field" value={t.condominio} onChange={(e) => set("condominio", e.target.value)}>
          <option value="">Elige…</option>
          {db.condominios.map((c) => <option key={c.nombre}>{c.nombre}</option>)}
        </select>
      </F>
      <F label="Ubicación"><input className="field" value={t.ubicacion} onChange={(e) => set("ubicacion", e.target.value)} /></F>
      <div className="grid grid-cols-2 gap-3">
        <F label="Categoría">
          <select className="field" value={t.categoria} onChange={(e) => set("categoria", e.target.value)}>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </F>
        <F label="Prioridad">
          <select className="field" value={t.prioridad} onChange={(e) => set("prioridad", e.target.value)}>
            {PRIORIDADES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </F>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <F label="Reporta"><input className="field" value={t.reporta} onChange={(e) => set("reporta", e.target.value)} /></F>
        <F label="Celular"><input className="field" type="tel" value={t.celular} onChange={(e) => set("celular", e.target.value)} /></F>
      </div>
      <F label="Descripción"><textarea className="field" rows={3} value={t.descripcion} onChange={(e) => set("descripcion", e.target.value)} /></F>
      <div className="grid grid-cols-2 gap-3">
        <F label="Responsable">
          <select className="field" value={t.responsable} onChange={(e) => set("responsable", e.target.value)}>
            {db.responsables.map((r) => <option key={r.nombre}>{r.nombre}</option>)}
          </select>
        </F>
        <F label="Proveedor">
          <select className="field" value={t.proveedor} onChange={(e) => set("proveedor", e.target.value)}>
            <option value="">Sin proveedor</option>
            {db.proveedores.map((p) => <option key={p.nombre}>{p.nombre}</option>)}
          </select>
        </F>
      </div>
      {showEstado && t.estado !== "Cerrado" && (
        <F label="Estado">
          <select className="field" value={t.estado} onChange={(e) => set("estado", e.target.value as Ticket["estado"])}>
            {ESTADOS.filter((e) => e !== "Cerrado").map((c) => <option key={c}>{c}</option>)}
          </select>
        </F>
      )}
      <F label="Días de garantía"><input className="field" type="number" min={0} value={t.diasGarantia ?? ""} onChange={(e) => set("diasGarantia", e.target.value === "" ? null : Number(e.target.value))} /></F>
      <F label="Notas"><textarea className="field" rows={2} value={t.notas} onChange={(e) => set("notas", e.target.value)} /></F>
    </div>
  );
}
