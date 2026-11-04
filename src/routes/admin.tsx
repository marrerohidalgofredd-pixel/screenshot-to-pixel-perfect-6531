import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loading, Shell, btnOutline, btnPrimary } from "@/components/kit";
import { resetDemo, update, useDB } from "@/lib/store";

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
  if (!db) return <Shell title="Admin"><Loading /></Shell>;

  if (!ok)
    return (
      <Shell title="Admin">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (pass === db.config.clave) { setOk(true); setForm({ tope: String(db.config.tope), gar: String(db.config.garantiaDefault), clave: db.config.clave }); } else setMsg("Clave incorrecta"); }}>
          <input className="field" type="password" placeholder="Clave del panel" value={pass} onChange={(e) => setPass(e.target.value)} />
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
          update((d) => ({ ...d, config: { tope: Number(f.tope), garantiaDefault: Number(f.gar), clave: f.clave.trim() } }));
          setMsg("Guardado ✓");
        }}>Guardar</button>
        <button className={`${btnOutline} w-full`} onClick={() => { if (confirm("¿Borrar todo y recargar los datos de ejemplo?")) { resetDemo(); setOk(false); setPass(""); } }}>Restaurar datos de ejemplo</button>
      </div>
    </Shell>
  );
}
