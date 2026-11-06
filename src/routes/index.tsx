import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Initials, Loading, Shell, TicketRow, btnPrimary } from "@/components/kit";
import { openCount, overCap } from "@/lib/rules";
import { setMe, useDB, useMe } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi carga · Tickets de mantenimiento" },
      { name: "description", content: "Carga de tickets de mantenimiento por responsable para condominios en Puebla." },
      { property: "og:title", content: "Mi carga · Tickets de mantenimiento" },
      { property: "og:description", content: "Carga de tickets por responsable para condominios en Puebla." },
    ],
  }),
  component: MiCarga,
});

function MiCarga() {
  const db = useDB();
  const me = useMe();
  const [condo, setCondo] = useState("");
  useEffect(() => { setCondo(localStorage.getItem("mant-condo") ?? ""); }, []);
  const pick = (c: string) => { setCondo(c); localStorage.setItem("mant-condo", c); };
  if (!db) return <Shell title="Mi carga"><Loading /></Shell>;
  const mine = db.tickets.filter((t) => t.responsable === me && (!condo || t.condominio === condo));
  const open = mine.filter((t) => t.estado !== "Cerrado");
  const closed = mine.filter((t) => t.estado === "Cerrado");

  return (
    <Shell title="Mi carga" action={<Link to="/tickets/nuevo" className={btnPrimary}>+ Ticket</Link>}>
      <p className="mb-2 text-sm font-semibold text-muted-foreground">Elige tu nombre</p>
      <div className="grid gap-2">
        {db.responsables.map((r) => {
          const n = openCount(db.tickets, r.nombre);
          const over = overCap(db.tickets, r.nombre, db.config.tope);
          const active = r.nombre === me;
          return (
            <button key={r.nombre} onClick={() => setMe(r.nombre)} className={`flex items-center gap-3 rounded-xl border bg-card p-3 text-left ${active ? "ring-2 ring-primary" : ""}`}>
              <Initials text={r.iniciales} active={active} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold leading-tight">{r.nombre}</p>
                <p className="truncate text-xs text-muted-foreground">{r.rol}</p>
                {over && <p className="mt-1 text-xs font-bold text-destructive">⚠ Supera el tope ({db.config.tope})</p>}
              </div>
              <div className="text-right">
                <p className={`font-display text-2xl font-bold ${over ? "text-destructive" : "text-primary"}`}>{n}</p>
                <p className="text-xs text-muted-foreground">abiertos</p>
              </div>
            </button>
          );
        })}
      </div>

      {me ? (
        <>
          <p className="mt-6 mb-2 text-sm font-semibold text-muted-foreground">Condominio</p>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {["", ...db.condominios.map((c) => c.nombre)].map((c) => (
              <button key={c || "todos"} onClick={() => pick(c)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${condo === c ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground"}`}>{c || "Todos"}</button>
            ))}
          </div>
          <h2 className="mt-6 mb-2 text-lg font-bold">Mis tickets abiertos ({open.length})</h2>
          <div className="space-y-2">{open.map((t) => <TicketRow key={t.id} t={t} />)}</div>
          {open.length === 0 && <p className="text-sm text-muted-foreground">Nada pendiente.</p>}
          {closed.length > 0 && (
            <>
              <h2 className="mt-6 mb-2 text-lg font-bold">Cerrados</h2>
              <div className="space-y-2 opacity-80">{closed.map((t) => <TicketRow key={t.id} t={t} />)}</div>
            </>
          )}
        </>
      ) : (
        <p className="mt-6 text-center text-muted-foreground">Toca tu tarjeta para ver tus tickets.</p>
      )}
    </Shell>
  );
}
