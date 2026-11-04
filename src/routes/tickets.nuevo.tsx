import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loading, Shell, btnPrimary } from "@/components/kit";
import { TicketForm } from "@/components/TicketForm";
import { todayISO, type Ticket } from "@/lib/rules";
import { nextId, saveTicket, useDB, useMe, type DB } from "@/lib/store";

export const Route = createFileRoute("/tickets/nuevo")({
  head: () => ({
    meta: [
      { title: "Nuevo ticket · Mantenimiento" },
      { name: "description", content: "Registra un nuevo ticket de mantenimiento." },
      { property: "og:title", content: "Nuevo ticket" },
      { property: "og:description", content: "Registra un nuevo ticket de mantenimiento." },
    ],
  }),
  component: Nuevo,
});

function Nuevo() {
  const db = useDB();
  if (!db) return <Shell title="Nuevo ticket"><Loading /></Shell>;
  return <Form db={db} />;
}

function Form({ db }: { db: DB }) {
  const me = useMe();
  const nav = useNavigate();
  const [t, setT] = useState<Ticket>(() => ({
    id: "", condominio: "", ubicacion: "", categoria: "plomería", prioridad: "Normal", reporta: "", celular: "", descripcion: "",
    responsable: me || (db.responsables[0]?.nombre ?? ""), proveedor: "", costoMXN: null, diasGarantia: db.config.garantiaDefault, finGarantia: null,
    calificacion: null, marcaGarantia: false, reaperturas: 0, estado: "Abierto", fechaApertura: todayISO(), fechaCierre: null, fechaPrimerCierre: null, notas: "",
  }));
  const [err, setErr] = useState("");
  const submit = () => {
    if (!t.condominio || !t.descripcion.trim()) return setErr("Condominio y descripción son obligatorios");
    const id = nextId(db);
    saveTicket({ ...t, id });
    nav({ to: "/tickets/$id", params: { id } });
  };
  return (
    <Shell title="Nuevo ticket">
      <TicketForm t={t} db={db} onChange={setT} />
      {err && <p className="mt-3 text-sm font-bold text-destructive">{err}</p>}
      <button className={`${btnPrimary} mt-4 w-full`} onClick={submit}>Crear ticket</button>
    </Shell>
  );
}
