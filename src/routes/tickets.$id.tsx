import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loading, Pill, Shell, WarrantyTag, btnOutline, btnPrimary, btnWarranty } from "@/components/kit";
import { TicketForm } from "@/components/TicketForm";
import { canClose, canReopenWarranty, closeTicket, mxn, reopenWarranty, type Ticket } from "@/lib/rules";
import { saveTicket, useDB } from "@/lib/store";

export const Route = createFileRoute("/tickets/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Ticket ${params.id} · Mantenimiento` },
      { name: "description", content: "Detalle y seguimiento de un ticket de mantenimiento." },
      { property: "og:title", content: `Ticket ${params.id}` },
      { property: "og:description", content: "Detalle de ticket de mantenimiento." },
    ],
  }),
  component: Detalle,
});

function Detalle() {
  const { id } = Route.useParams();
  const db = useDB();
  const stored = db?.tickets.find((t) => t.id === id);
  const [draft, setDraft] = useState<Ticket | null>(null);
  const [closing, setClosing] = useState(false);
  const [assign, setAssign] = useState(false);
  const [c, setC] = useState({ costo: "", dias: "", cal: 0 });
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (stored) setDraft(stored); }, [stored]);

  if (!db) return <Shell title="Ticket"><Loading /></Shell>;
  if (!stored || !draft) return <Shell title="Ticket"><p>No existe este ticket. <Link to="/" className="text-secondary underline">Volver</Link></p></Shell>;

  const t = stored;
  const save = () => { saveTicket(draft); setSaved(true); setTimeout(() => setSaved(false), 1500); };
  const doClose = () => {
    const costo = t.fechaPrimerCierre ? t.costoMXN : c.costo === "" ? null : Number(c.costo);
    const dias = c.dias === "" ? null : Number(c.dias);
    const cal = c.cal || null;
    const e = canClose(t, costo, dias, cal);
    if (e) return setErr(e);
    saveTicket(closeTicket(draft, costo, dias, cal));
    setClosing(false); setErr("");
  };

  return (
    <Shell title={t.id} action={<Link to="/" className="text-sm font-semibold text-secondary">← Mi carga</Link>}>
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Pill tone="primary">{t.estado}</Pill>
        <Pill tone={t.prioridad === "Urgente" ? "urgent" : "muted"}>{t.prioridad}</Pill>
        {t.marcaGarantia && <WarrantyTag />}
      </div>

      {t.estado === "Cerrado" && (
        <div className="mb-4 rounded-xl border bg-card p-3 text-sm">
          <p>Cerrado el {t.fechaCierre} · Costo {mxn(t.costoMXN ?? 0)} · ★ {t.calificacion ?? "—"}</p>
          {t.finGarantia && <p className="text-muted-foreground">Garantía hasta {t.finGarantia}</p>}
        </div>
      )}

      <div className="mb-4 grid grid-cols-2 gap-2">
        <button className={btnOutline} onClick={() => setAssign(!assign)}>{t.responsable ? "Reasignar" : "Asignar"}</button>
        {t.estado !== "Cerrado" && <button className={btnPrimary} onClick={() => { setClosing(true); setC({ costo: "", dias: String(t.diasGarantia ?? db.config.garantiaDefault), cal: 0 }); }}>Cerrar ticket</button>}
        {canReopenWarranty(t) && <button className={btnWarranty} onClick={() => saveTicket(reopenWarranty(t))}>Reabrir por garantía</button>}
      </div>

      {assign && (
        <div className="mb-4 grid grid-cols-3 gap-2">
          {db.responsables.map((r) => (
            <button key={r.nombre} className={r.nombre === t.responsable ? btnPrimary : btnOutline} onClick={() => { saveTicket({ ...t, responsable: r.nombre }); setAssign(false); }}>{r.nombre}</button>
          ))}
        </div>
      )}

      {closing && (
        <div className="mb-4 space-y-3 rounded-xl border-2 border-primary bg-card p-4">
          <h2 className="font-bold">Cerrar ticket</h2>
          {!t.proveedor && <p className="text-xs text-muted-foreground">Sin proveedor: los datos son opcionales.</p>}
          {t.fechaPrimerCierre ? (
            <p className="text-sm">Cierre por garantía: se conserva el costo original ({mxn(t.costoMXN ?? 0)}) y no vuelve a sumar.</p>
          ) : (
            <input className="field" type="number" min={0} placeholder="Costo (MXN)" value={c.costo} onChange={(e) => setC({ ...c, costo: e.target.value })} />
          )}
          <input className="field" type="number" min={0} placeholder="Días de garantía" value={c.dias} onChange={(e) => setC({ ...c, dias: e.target.value })} />
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={`${n} estrellas`} onClick={() => setC({ ...c, cal: n })} className={`text-3xl ${n <= c.cal ? "text-warranty" : "text-muted-foreground/40"}`}>★</button>
            ))}
          </div>
          {err && <p className="text-sm font-bold text-destructive">{err}</p>}
          <div className="flex gap-2">
            <button className={btnPrimary} onClick={doClose}>Confirmar cierre</button>
            <button className={btnOutline} onClick={() => { setClosing(false); setErr(""); }}>Cancelar</button>
          </div>
        </div>
      )}

      <TicketForm t={draft} db={db} onChange={setDraft} showEstado />
      <button className={`${btnPrimary} mt-4 w-full`} onClick={save}>{saved ? "Guardado ✓" : "Guardar cambios"}</button>
    </Shell>
  );
}
