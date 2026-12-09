import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { readContentFresh } from "@/lib/content/store";
import { launchChecklist } from "@/lib/readiness";
import { requestStatuses } from "@/lib/requests/schema";
import { Shell } from "@/components/admin/Shell";
import { statusLabel, StatusBadge } from "@/components/admin/Status";

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "open";
  const kind = typeof sp.kind === "string" ? sp.kind : "all";
  const [all, content] = await Promise.all([backend.listRequests(), readContentFresh()]);
  const list = all.filter(
    (r) => (kind === "all" || r.kind === kind) && (status === "all" ? true : status === "open" ? !["completed", "archived"].includes(r.status) : r.status === status),
  );
  const checklist = launchChecklist(content);
  const done = checklist.filter((c) => c.ok).length;
  const fmt = new Intl.DateTimeFormat("es-PR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Puerto_Rico" });
  const q = (o: Record<string, string>) => `/admin?${new URLSearchParams({ status, kind, ...o })}`;

  return (
    <Shell staff={staff} active="/admin">
      <div className="grid gap-12 xl:grid-cols-[1fr_22rem]">
        <section aria-labelledby="req-h">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
            <h1 id="req-h" className="display text-5xl">Solicitudes</h1>
            <p className="text-sm text-muted">{all.filter((r) => r.status === "new").length} nuevas · {all.length} en total</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {[["open", "Abiertas"], ["new", "Nuevas"], ...requestStatuses.filter((s) => s !== "new").map((s) => [s, statusLabel[s]]), ["all", "Todas"]].map(([v, l]) => (
              <Link key={v} href={q({ status: v })} className={`choice !min-h-9 !py-1 ${status === v ? "!bg-ink !text-paper" : ""}`}>{l}</Link>
            ))}
            <span className="mx-2 w-px bg-line" />
            {[["all", "Todo"], ["quote", "Cotizaciones"], ["contact", "Mensajes"]].map(([v, l]) => (
              <Link key={v} href={q({ kind: v })} className={`choice !min-h-9 !py-1 ${kind === v ? "!bg-ink !text-paper" : ""}`}>{l}</Link>
            ))}
          </div>
          {list.length === 0 ? (
            <p className="mt-10 text-muted">No hay solicitudes en esta vista.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="eyebrow">
                  <tr className="border-b border-line">
                    <th className="py-3 pr-4 font-normal">Referencia</th>
                    <th className="py-3 pr-4 font-normal">Cliente</th>
                    <th className="py-3 pr-4 font-normal">Proyecto</th>
                    <th className="py-3 pr-4 font-normal">Recibida</th>
                    <th className="py-3 font-normal">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id} className="border-b border-line hover:bg-paper-2/60">
                      <td className="py-3 pr-4 font-mono">
                        <Link href={`/admin/requests/${r.id}`} className="text-blue underline-offset-4 hover:underline">{r.reference}</Link>
                      </td>
                      <td className="py-3 pr-4">{r.name}<div className="text-muted">{r.email}</div></td>
                      <td className="py-3 pr-4">
                        {r.kind === "contact" ? <span className="text-muted">Mensaje</span> : String(r.data.projectType === "other" ? r.data.projectOther : content.services.find((s) => s.id === r.data.projectType)?.name.es ?? r.data.projectType)}
                        {r.files.length > 0 && <span className="ml-2 text-muted">· {r.files.length} arch.</span>}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-muted">{fmt.format(new Date(r.createdAt))}</td>
                      <td className="py-3"><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <aside aria-labelledby="ready-h" className="xl:border-l xl:border-line xl:pl-8">
          <h2 id="ready-h" className="eyebrow">Lista para el lanzamiento · {done}/{checklist.length}</h2>
          <div className="mt-3 h-1 bg-line"><div className="h-1 bg-blue" style={{ width: `${(done / checklist.length) * 100}%` }} /></div>
          <ul className="mt-5 space-y-2.5 text-sm">
            {checklist.map((c) => (
              <li key={c.label} className="flex gap-3">
                <span aria-hidden="true" className={c.ok ? "text-success" : "text-blue"}>{c.ok ? "✓" : "○"}</span>
                <span className={c.ok ? "text-muted line-through decoration-line" : ""}>
                  {c.where.startsWith("/") && !c.ok ? <Link href={c.where} className="hover:underline">{c.label}</Link> : c.label}
                  <span className="sr-only">{c.ok ? " (listo)" : " (pendiente)"}</span>
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Shell>
  );
}
