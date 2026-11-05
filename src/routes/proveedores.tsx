import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loading, Shell, btnOutline, btnPrimary } from "@/components/kit";
import { CATEGORIAS, moveItem, nombreValido, providerStats, renameProveedor, sortProveedores, todayISO, type Orden, type Proveedor } from "@/lib/rules";
import { update, useDB } from "@/lib/store";

export const Route = createFileRoute("/proveedores")({
  head: () => ({
    meta: [
      { title: "Padrón de proveedores · Mantenimiento" },
      { name: "description", content: "Calificación, reaperturas por garantía y configuración de proveedores." },
      { property: "og:title", content: "Padrón de proveedores" },
      { property: "og:description", content: "Calificación y garantías por proveedor." },
    ],
  }),
  component: Proveedores,
});

const ORD_KEY = "mant-orden-prov";
const ORDENES: [Orden, string][] = [["manual", "Orden manual"], ["az", "A → Z"], ["za", "Z → A"], ["recientes", "Más recientes"], ["antiguos", "Más antiguos"]];

function Stars({ value, onChange }: { value: number; onChange: (n: number | null) => void }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} aria-label={`${n} estrellas`} onClick={() => onChange(n === value ? null : n)} className={`text-2xl ${n <= value ? "text-warranty" : "text-muted-foreground/40"}`}>★</button>
      ))}
    </div>
  );
}

function Proveedores() {
  const db = useDB();
  const [orden, setOrden] = useState<Orden>("manual");
  const [config, setConfig] = useState(false);
  const [auth, setAuth] = useState(false);
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");
  const [nuevo, setNuevo] = useState({ nombre: "", categoria: CATEGORIAS[0] as string, telefono: "" });
  const [edit, setEdit] = useState<{ viejo: string; p: Proveedor } | null>(null);
  useEffect(() => { const o = localStorage.getItem(ORD_KEY) as Orden | null; if (o) setOrden(o); }, []);
  if (!db) return <Shell title="Proveedores"><Loading /></Shell>;

  const lista = sortProveedores(db.proveedores, orden);
  const setO = (o: Orden) => { setOrden(o); localStorage.setItem(ORD_KEY, o); };

  const header = <button className="grid h-10 w-10 place-items-center rounded-lg border bg-card text-xl" aria-label="Configurar proveedores" onClick={() => { setConfig(!config); setMsg(""); }}>⚙</button>;

  if (config && !auth)
    return (
      <Shell title="Proveedores" action={header}>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (pass === db.config.clave) { setAuth(true); setMsg(""); } else setMsg("Clave incorrecta"); }}>
          <p className="text-sm text-muted-foreground">Escribe la clave de admin para configurar proveedores.</p>
          <input className="field" type="password" placeholder="Clave de admin" value={pass} onChange={(e) => setPass(e.target.value)} />
          {msg && <p className="text-sm font-bold text-destructive">{msg}</p>}
          <button className={`${btnPrimary} w-full`}>Entrar</button>
        </form>
      </Shell>
    );

  if (config && auth) {
    const add = () => {
      const e = nombreValido(db.proveedores, nuevo.nombre);
      if (e) return setMsg(e);
      update((d) => ({ ...d, proveedores: [...d.proveedores, { nombre: nuevo.nombre.trim(), categoria: nuevo.categoria, telefono: nuevo.telefono.trim(), fechaAlta: todayISO(), calificacionManual: null }] }));
      setNuevo({ ...nuevo, nombre: "", telefono: "" }); setMsg("Proveedor añadido ✓");
    };
    const saveEdit = () => {
      if (!edit) return;
      const e = nombreValido(db.proveedores, edit.p.nombre, edit.viejo);
      if (e) return setMsg(e);
      update((d) => ({ ...d, ...renameProveedor(d.proveedores, d.tickets, edit.viejo, edit.p) }));
      setEdit(null); setMsg("Cambios guardados ✓");
    };
    const setCal = (nombre: string, n: number | null) => update((d) => ({ ...d, proveedores: d.proveedores.map((p) => (p.nombre === nombre ? { ...p, calificacionManual: n } : p)) }));
    const del = (nombre: string) => { if (confirm(`¿Borrar «${nombre}»? Sus tickets conservan el nombre.`)) update((d) => ({ ...d, proveedores: d.proveedores.filter((p) => p.nombre !== nombre) })); };
    const move = (i: number, dir: -1 | 1) => update((d) => ({ ...d, proveedores: moveItem(d.proveedores, i, dir) }));

    return (
      <Shell title="Configurar" action={<button className={btnPrimary} onClick={() => { setConfig(false); setEdit(null); }}>Listo</button>}>
        <div className="mb-5 space-y-2 rounded-xl border-2 border-primary bg-card p-3">
          <h2 className="font-bold">Añadir proveedor</h2>
          <input className="field" placeholder="Nombre" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <select className="field" value={nuevo.categoria} onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select>
            <input className="field" type="tel" placeholder="Teléfono (opcional)" value={nuevo.telefono} onChange={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} />
          </div>
          <button className={`${btnPrimary} w-full`} onClick={add}>+ Añadir</button>
        </div>
        {msg && <p className="mb-3 text-sm font-bold text-secondary">{msg}</p>}
        <p className="mb-2 text-xs text-muted-foreground">Las flechas cambian el orden manual.</p>
        <div className="space-y-2">
          {db.proveedores.map((p, i) => edit?.viejo === p.nombre ? (
            <div key={p.nombre} className="space-y-2 rounded-xl border-2 border-secondary bg-card p-3">
              <input className="field" value={edit.p.nombre} onChange={(e) => setEdit({ ...edit, p: { ...edit.p, nombre: e.target.value } })} />
              <div className="grid grid-cols-2 gap-2">
                <select className="field" value={edit.p.categoria} onChange={(e) => setEdit({ ...edit, p: { ...edit.p, categoria: e.target.value } })}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select>
                <input className="field" type="tel" placeholder="Teléfono" value={edit.p.telefono ?? ""} onChange={(e) => setEdit({ ...edit, p: { ...edit.p, telefono: e.target.value } })} />
              </div>
              <div className="flex gap-2"><button className={btnPrimary} onClick={saveEdit}>Guardar</button><button className={btnOutline} onClick={() => setEdit(null)}>Cancelar</button></div>
            </div>
          ) : (
            <div key={p.nombre} className="rounded-xl border bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{p.nombre}</p>
                  <p className="text-xs text-muted-foreground">{p.categoria}{p.telefono ? ` · ${p.telefono}` : ""} · alta {p.fechaAlta}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button aria-label="Subir" className="h-9 w-9 rounded-lg border" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button aria-label="Bajar" className="h-9 w-9 rounded-lg border" disabled={i === db.proveedores.length - 1} onClick={() => move(i, 1)}>↓</button>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Stars value={p.calificacionManual ?? 0} onChange={(n) => setCal(p.nombre, n)} />
                <div className="flex gap-2">
                  <button className="text-sm font-bold text-secondary" onClick={() => { setEdit({ viejo: p.nombre, p: { ...p } }); setMsg(""); }}>Editar</button>
                  <button className="text-sm font-bold text-destructive" onClick={() => del(p.nombre)}>Borrar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Proveedores" action={header}>
      <select className="field mb-3" aria-label="Ordenar" value={orden} onChange={(e) => setO(e.target.value as Orden)}>
        {ORDENES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <div className="space-y-2">
        {lista.map((p) => {
          const s = providerStats(db.tickets, p.nombre);
          const cal = p.calificacionManual ?? s.promedio;
          return (
            <div key={p.nombre} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
              <div className="min-w-0">
                <p className="font-semibold">{p.nombre}</p>
                <p className="text-xs text-muted-foreground">{p.categoria} · {s.total} tickets{p.telefono ? ` · ${p.telefono}` : ""}</p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="font-bold text-primary">★ {cal != null ? cal.toFixed(1) : "—"}</p>
                <p className={s.reaperturas ? "font-bold text-warranty-foreground" : "text-muted-foreground"}>
                  {s.reaperturas ? <span className="rounded bg-warranty px-1.5">{s.reaperturas} reab.</span> : "0 reab."}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
