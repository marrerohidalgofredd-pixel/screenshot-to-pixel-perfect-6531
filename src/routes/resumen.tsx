import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loading, Shell, TicketRow, btnPrimary } from "@/components/kit";
import { monthTickets, monthlySpend, mxn, todayISO } from "@/lib/rules";
import { useDB } from "@/lib/store";

export const Route = createFileRoute("/resumen")({
  head: () => ({
    meta: [
      { title: "Resumen mesa directiva · Mantenimiento" },
      { name: "description", content: "Gasto del mes y tickets por condominio, listo para compartir por WhatsApp." },
      { property: "og:title", content: "Resumen para mesa directiva" },
      { property: "og:description", content: "Gasto mensual y tickets por condominio." },
    ],
  }),
  component: Resumen,
});

function Resumen() {
  const db = useDB();
  const [condo, setCondo] = useState("");
  const [mes, setMes] = useState(() => todayISO().slice(0, 7));
  if (!db) return <Shell title="Resumen"><Loading /></Shell>;
  const c = condo || (db.condominios[0]?.nombre ?? "");
  const list = monthTickets(db.tickets, c, mes);
  const gasto = monthlySpend(db.tickets, c, mes);
  const abiertos = list.filter((t) => t.estado !== "Cerrado").length;
  const texto = [
    `*Resumen de mantenimiento — ${c}* (${mes})`,
    `Gasto del mes: ${mxn(gasto)}`,
    `Tickets: ${list.length} (${abiertos} abiertos)`,
    ...list.map((t) => `• ${t.id} ${t.categoria} — ${t.descripcion} [${t.estado}${t.marcaGarantia ? ", Garantía" : ""}]`),
  ].join("\n");

  return (
    <Shell title="Resumen" action={<Link to="/admin" className="text-xs text-muted-foreground">Admin</Link>}>
      <div className="grid grid-cols-2 gap-2">
        <select className="field" value={c} onChange={(e) => setCondo(e.target.value)}>
          {db.condominios.map((x) => <option key={x.nombre}>{x.nombre}</option>)}
        </select>
        <input className="field" type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
      </div>
      <div className="my-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-primary p-4 text-primary-foreground">
          <p className="text-xs opacity-80">Gasto del mes</p>
          <p className="font-display text-2xl font-bold">{mxn(gasto)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Tickets</p>
          <p className="font-display text-2xl font-bold">{list.length} <span className="text-sm font-normal text-muted-foreground">({abiertos} abiertos)</span></p>
        </div>
      </div>
      <a className={`${btnPrimary} mb-4 block text-center`} href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer">Compartir por WhatsApp</a>
      <div className="space-y-2">{list.map((t) => <TicketRow key={t.id} t={t} />)}</div>
      {list.length === 0 && <p className="text-sm text-muted-foreground">Sin tickets este mes.</p>}
    </Shell>
  );
}
