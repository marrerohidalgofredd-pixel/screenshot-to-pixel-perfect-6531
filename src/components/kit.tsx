import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { Ticket } from "@/lib/rules";

export function Shell({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-xl pb-24">
      <header className="flex items-center justify-between gap-2 px-4 pt-6 pb-3">
        <h1 className="text-2xl font-bold text-primary">{title}</h1>
        {action}
      </header>
      <main className="px-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t bg-card">
        <div className="mx-auto grid max-w-xl grid-cols-4 text-center text-xs">
          {([["/", "Mi carga"], ["/tickets/nuevo", "Nuevo"], ["/proveedores", "Proveedores"], ["/resumen", "Resumen"]] as const).map(([to, l]) => (
            <Link key={to} to={to} className="py-3 font-semibold text-muted-foreground" activeProps={{ className: "py-3 font-semibold text-primary" }} activeOptions={{ exact: true }}>
              {l}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function Initials({ text, active }: { text: string; active?: boolean }) {
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-base font-bold ${active ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
      {text}
    </span>
  );
}

export function WarrantyTag() {
  return <span className="rounded-full bg-warranty px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-warranty-foreground ring-2 ring-warranty/40">Garantía</span>;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "urgent" | "primary" }) {
  const c = tone === "urgent" ? "bg-destructive text-destructive-foreground" : tone === "primary" ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}

export function TicketRow({ t }: { t: Ticket }) {
  return (
    <Link to="/tickets/$id" params={{ id: t.id }} className={`block rounded-xl border bg-card p-3 ${t.marcaGarantia && t.estado !== "Cerrado" ? "border-l-4 border-l-warranty" : ""}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">{t.id}</span>
        <Pill tone={t.estado === "Cerrado" ? "muted" : "primary"}>{t.estado}</Pill>
        <Pill tone={t.prioridad === "Urgente" ? "urgent" : "muted"}>{t.prioridad}</Pill>
        {t.marcaGarantia && <WarrantyTag />}
      </div>
      <p className="mt-1.5 font-semibold">{t.descripcion || "(sin descripción)"}</p>
      <p className="text-sm text-muted-foreground">{t.condominio} · {t.ubicacion} · {t.categoria}</p>
    </Link>
  );
}

export const btn = "rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-50";
export const btnPrimary = `${btn} bg-primary text-primary-foreground`;
export const btnOutline = `${btn} border border-primary text-primary bg-card`;
export const btnWarranty = `${btn} bg-warranty text-warranty-foreground`;

export function Loading() {
  return <p className="p-6 text-center text-muted-foreground">Cargando…</p>;
}
