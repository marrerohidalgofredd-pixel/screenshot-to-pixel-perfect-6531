import { createFileRoute } from "@tanstack/react-router";
import { Loading, Shell } from "@/components/kit";
import { providerStats } from "@/lib/rules";
import { useDB } from "@/lib/store";

export const Route = createFileRoute("/proveedores")({
  head: () => ({
    meta: [
      { title: "Padrón de proveedores · Mantenimiento" },
      { name: "description", content: "Calificación promedio y reaperturas por garantía de cada proveedor." },
      { property: "og:title", content: "Padrón de proveedores" },
      { property: "og:description", content: "Calificación y garantías por proveedor." },
    ],
  }),
  component: Proveedores,
});

function Proveedores() {
  const db = useDB();
  if (!db) return <Shell title="Proveedores"><Loading /></Shell>;
  return (
    <Shell title="Proveedores">
      <div className="space-y-2">
        {db.proveedores.map((p) => {
          const s = providerStats(db.tickets, p.nombre);
          return (
            <div key={p.nombre} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
              <div className="min-w-0">
                <p className="font-semibold">{p.nombre}</p>
                <p className="text-xs text-muted-foreground">{p.categoria} · {s.total} tickets</p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="font-bold text-primary">★ {s.promedio != null ? s.promedio.toFixed(1) : "—"}</p>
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
