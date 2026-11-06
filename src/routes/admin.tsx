import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import { Loading, PasswordInput, Shell, btnOutline, btnPrimary } from "@/components/kit";
import { resetDemo, update, useDB } from "@/lib/store";
import { mxn, ESTADOS_FIJOS, estadosDe, moveItem, removeEstado, renameEstado } from "@/lib/rules";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel de administración · Mantenimiento" },
      { name: "description", content: "Configura el tope de tickets abiertos y la garantía por defecto." },
      { property: "og:title", content: "Panel de administración" },
      { property: "og:description", content: "Configuración del sistema de tickets." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const db = useDB();
  const [pass, setPass] = useState("");
  const [ok, setOk] = useState(false);
  const [form, setForm] = useState<{ tope: string; gar: string; clave: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [nuevoE, setNuevoE] = useState("");
  const [nuevoC, setNuevoC] = useState("");
  const [quien, setQuien] = useState("");
  const [q, setQ] = useState("");
  const [verId, setVerId] = useState("");
  if (!db) return <Shell title="Admin"><Loading /></Shell>;

  if (!ok)
    return (
      <Shell title="Admin">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (pass === db.config.clave) { setOk(true); setForm({ tope: String(db.config.tope), gar: String(db.config.garantiaDefault), clave: db.config.clave }); } else setMsg("Clave incorrecta"); }}>
          <PasswordInput placeholder="Clave del panel" value={pass} onChange={setPass} />
          {msg && <p className="text-sm font-bold text-destructive">{msg}</p>}
          <button className={`${btnPrimary} w-full`}>Entrar</button>
        </form>
      </Shell>
    );

  const f = form!;
  return (
    <Shell title="Admin">
      <div className="space-y-3">
        <label className="block text-sm font-semibold">Tope de tickets abiertos por persona
          <input className="field mt-1" type="number" min={1} value={f.tope} onChange={(e) => setForm({ ...f, tope: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Garantía por defecto (días)
          <input className="field mt-1" type="number" min={0} value={f.gar} onChange={(e) => setForm({ ...f, gar: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Clave del panel
          <input className="field mt-1" value={f.clave} onChange={(e) => setForm({ ...f, clave: e.target.value })} /></label>
        {msg && <p className="text-sm font-bold text-secondary">{msg}</p>}
        <button className={`${btnPrimary} w-full`} onClick={() => {
          if (!f.clave.trim() || Number(f.tope) < 1) return setMsg("Revisa los valores");
          update((d) => ({ ...d, config: { ...d.config, tope: Number(f.tope), garantiaDefault: Number(f.gar), clave: f.clave.trim() } }));
          setMsg("Guardado ✓");
        }}>Guardar</button>
        <div className="space-y-2 rounded-xl border bg-card p-3">
          <h2 className="font-bold">Estados de los tickets</h2>
          <p className="text-xs text-muted-foreground">«Abierto» y «Cerrado» son fijos. Si borras un estado en uso, esos tickets pasan a «Abierto».</p>
          {estadosDe(db.config).map((e, i, arr) => (
            <div key={e} className="flex items-center gap-1">
              <span className="flex-1 font-semibold">{e}</span>
              <button aria-label="Subir" className="h-9 w-9 rounded-lg border" disabled={i === 0} onClick={() => update((d) => ({ ...d, config: { ...d.config, estados: moveItem(arr, i, -1) } }))}>↑</button>
              <button aria-label="Bajar" className="h-9 w-9 rounded-lg border" disabled={i === arr.length - 1} onClick={() => update((d) => ({ ...d, config: { ...d.config, estados: moveItem(arr, i, 1) } }))}>↓</button>
              {!ESTADOS_FIJOS.includes(e) && <>
                <button className="px-2 text-sm font-bold text-secondary" onClick={() => { const n = prompt("Nuevo nombre", e); if (n) update((d) => { const r = renameEstado(arr, d.tickets, e, n); return { ...d, tickets: r.tickets, config: { ...d.config, estados: r.estados } }; }); }}>Editar</button>
                <button className="px-2 text-sm font-bold text-destructive" onClick={() => { if (confirm(`¿Borrar «${e}»?`)) update((d) => { const r = removeEstado(arr, d.tickets, e); return { ...d, tickets: r.tickets, config: { ...d.config, estados: r.estados } }; }); }}>Borrar</button>
              </>}
            </div>
          ))}
          <div className="flex gap-2">
            <input className="field" placeholder="Nuevo estado" value={nuevoE} onChange={(e) => setNuevoE(e.target.value)} />
            <button className={btnPrimary} onClick={() => { const n = nuevoE.trim(); const arr = estadosDe(db.config); if (!n || arr.includes(n)) return; const k = arr.indexOf("Cerrado"); update((d) => ({ ...d, config: { ...d.config, estados: [...arr.slice(0, k), n, ...arr.slice(k)] } })); setNuevoE(""); }}>Añadir</button>
          </div>
        </div>
        <div className="space-y-2 rounded-xl border bg-card p-3">
          <h2 className="font-bold">Condominios</h2>
          <p className="text-xs text-muted-foreground">Al borrar uno, sus tickets conservan el nombre.</p>
          {db.condominios.map((c) => (
            <div key={c.nombre} className="flex items-center gap-2">
              <span className="flex-1 font-semibold">{c.nombre}</span>
              <span className="text-xs text-muted-foreground">{db.tickets.filter((t) => t.condominio === c.nombre).length} tickets</span>
              <button className="px-2 text-sm font-bold text-destructive" onClick={() => { if (confirm(`¿Borrar «${c.nombre}»?`)) update((d) => ({ ...d, condominios: d.condominios.filter((x) => x.nombre !== c.nombre) })); }}>Borrar</button>
            </div>
          ))}
          <div className="flex gap-2">
            <input className="field" placeholder="Nuevo condominio" value={nuevoC} onChange={(e) => setNuevoC(e.target.value)} />
            <button className={btnPrimary} onClick={() => { const n = nuevoC.trim(); if (!n || db.condominios.some((c) => c.nombre.toLowerCase() === n.toLowerCase())) return setMsg("Nombre vacío o repetido"); update((d) => ({ ...d, condominios: [...d.condominios, { nombre: n, unidades: 0 }] })); setNuevoC(""); }}>Añadir</button>
          </div>
        </div>
        <div className="space-y-2 rounded-xl border bg-card p-3">
          <h2 className="font-bold">Borrar tickets</h2>
          <div className="grid grid-cols-2 gap-2">
            <select className="field" value={quien} onChange={(e) => setQuien(e.target.value)}>
              <option value="">Todas las personas</option>
              {db.responsables.map((r) => <option key={r.nombre}>{r.nombre}</option>)}
            </select>
            <input className="field" placeholder="Buscar ID o texto" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {db.tickets.filter((t) => (!quien || t.responsable === quien) && (!q || `${t.id} ${t.descripcion} ${t.condominio}`.toLowerCase().includes(q.toLowerCase()))).map((t) => (
            <div key={t.id} className="border-t pt-2">
            <div className="flex items-center gap-2">
              <button className="min-w-0 flex-1 text-left" aria-expanded={verId === t.id} onClick={() => setVerId(verId === t.id ? "" : t.id)}>
                <p className="truncate text-sm font-semibold">{t.id} · {t.descripcion || "(sin descripción)"}</p>
                <p className="truncate text-xs text-muted-foreground">{t.responsable} · {t.condominio} · {t.estado} · {verId === t.id ? "▲ ocultar" : "▼ ver datos"}</p>
              </button>
              <button className="px-2 text-sm font-bold text-destructive" onClick={() => { if (confirm(`¿Borrar el ticket ${t.id}? No se puede deshacer.`)) update((d) => ({ ...d, tickets: d.tickets.filter((x) => x.id !== t.id) })); }}>Borrar</button>
            </div>
            {verId === t.id && (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-muted p-3 text-xs">
                {([
                  ["Descripción", t.descripcion], ["Condominio", t.condominio], ["Ubicación", t.ubicacion], ["Categoría", t.categoria],
                  ["Prioridad", t.prioridad], ["Estado", t.estado + (t.marcaGarantia ? " · Garantía" : "")], ["Responsable", t.responsable],
                  ["Proveedor", t.proveedor || "Sin proveedor"], ["Reporta", `${t.reporta} ${t.celular}`], ["Abierto", t.fechaApertura],
                  ["Cerrado", t.fechaCierre ?? "—"], ["Precio estimado", t.precioEstimado != null ? mxn(t.precioEstimado) : "—"],
                  ["Costo", t.costoMXN != null ? mxn(t.costoMXN) : "—"], ["Calificación", t.calificacion ? `★ ${t.calificacion}` : "—"], ["Notas", t.notas || "—"],
                ] as const).map(([k, v]) => (<Fragment key={k}><dt className="font-semibold text-muted-foreground">{k}</dt><dd className="break-words">{v || "—"}</dd></Fragment>))}
              </dl>
            )}
            </div>
          ))}
        </div>
        <button className={`${btnOutline} w-full`} onClick={() => { if (confirm("¿Borrar todo y recargar los datos de ejemplo?")) { resetDemo(); setOk(false); setPass(""); } }}>Restaurar datos de ejemplo</button>
      </div>
    </Shell>
  );
}
