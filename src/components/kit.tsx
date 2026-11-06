import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import type { Ticket } from "@/lib/rules";

const LINKS = [["/", "Mi carga"], ["/tickets/nuevo", "Nuevo ticket"], ["/proveedores", "Proveedores"], ["/resumen", "Resumen"], ["/admin", "Configuración"]] as const;

export function Shell({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mx-auto min-h-screen max-w-xl pb-12">
      <header className="flex items-center justify-between gap-2 px-4 pt-5 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <button aria-label="Abrir menú" onClick={() => setOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border bg-card text-xl text-primary">☰</button>
          <h1 className="truncate text-2xl font-bold text-primary">{title}</h1>
        </div>
        {action}
      </header>
      <main className="px-4">{children}</main>
      <div className={`fixed inset-0 z-20 bg-foreground/40 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setOpen(false)} />
      <nav aria-label="Menú" className={`fixed inset-y-0 left-0 z-30 w-72 max-w-[80%] border-r bg-card p-4 shadow-xl transition-transform ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-4 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-primary">Mantenimiento</span>
          <button aria-label="Cerrar menú" onClick={() => setOpen(false)} className="h-9 w-9 rounded-lg text-xl text-muted-foreground">✕</button>
        </div>
        <div className="space-y-1">
          {LINKS.map(([to, l]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 font-semibold text-foreground" activeProps={{ className: "block rounded-lg px-3 py-3 font-semibold bg-primary text-primary-foreground" }} activeOptions={{ exact: true }}>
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

export function PasswordInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className="field pr-12" type={show ? "text" : "password"} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" aria-label={show ? "Ocultar clave" : "Mostrar clave"} onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{show && <path d="M3 3l18 18" />}</svg>
      </button>
    </div>
  );
}
