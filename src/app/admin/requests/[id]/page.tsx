import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { readContentFresh } from "@/lib/content/store";
import { requestStatuses } from "@/lib/requests/schema";
import { Shell, Saved } from "@/components/admin/Shell";
import { StatusBadge, statusLabel } from "@/components/admin/Status";
import { addNoteAction, updateStatusAction } from "../../actions";

const labels: Record<string, string> = {
  name: "Nombre", business: "Negocio", email: "Correo", phone: "Teléfono", preferredContact: "Contacto preferido",
  projectType: "Tipo de proyecto", projectOther: "Otro (descripción)", quantity: "Cantidad", quantityUnsure: "Cantidad: no está seguro",
  dimensions: "Tamaño", dimensionsUnsure: "Tamaño: no está seguro", material: "Papel/material", materialUnsure: "Material: no está seguro",
  sides: "Lados", color: "Color", neededBy: "Fecha solicitada (sujeta a confirmación)", notes: "Notas", message: "Mensaje", locale: "Idioma",
};
const valueLabels: Record<string, string> = {
  email: "Correo", phone: "Llamada", text: "Texto", whatsapp: "WhatsApp", single: "Un lado", double: "Ambos lados", na: "No aplica",
  unsure: "No está seguro", full: "A todo color", bw: "Blanco y negro", brand: "Colores de marca", true: "Sí", es: "Español", en: "Inglés",
};

export default async function RequestPage({ params, searchParams }: PageProps<"/admin/requests/[id]">) {
  const staff = await requireStaff();
  const { id } = await params;
  const sp = await searchParams;
  const [r, content] = await Promise.all([backend.getRequest(id), readContentFresh()]);
  if (!r) notFound();
  const fmt = new Intl.DateTimeFormat("es-PR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Puerto_Rico" });
  const show = (k: string, v: unknown) => {
    if (k === "projectType") return v === "other" ? "Otro" : content.services.find((s) => s.id === v)?.name.es ?? String(v);
    return valueLabels[String(v)] ?? String(v);
  };
  const rows = Object.entries(r.data).filter(([k, v]) => labels[k] && v !== "" && v !== false && v != null && !["name", "email", "phone"].includes(k));

  return (
    <Shell staff={staff} active="/admin">
      <Link href="/admin" className="eyebrow link">← Solicitudes</Link>
      <Saved show={sp.saved === "status"} text="Estado actualizado." />
      <Saved show={sp.saved === "note"} text="Nota añadida." />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
        <div>
          <p className="eyebrow">{r.kind === "quote" ? "Cotización" : "Mensaje de contacto"} · {fmt.format(new Date(r.createdAt))}</p>
          <h1 className="mt-2 font-mono text-4xl text-blue">{r.reference}</h1>
        </div>
        <StatusBadge status={r.status} />
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-10">
          <section>
            <h2 className="eyebrow border-b border-line pb-2">Cliente</h2>
            <p className="mt-4 text-2xl">{r.name}</p>
            <p className="mt-2"><a className="link text-blue" href={`mailto:${r.email}?subject=${encodeURIComponent(r.reference)}`}>{r.email}</a></p>
            {r.phone && <p className="mt-1"><a className="link" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a></p>}
          </section>
          <section>
            <h2 className="eyebrow border-b border-line pb-2">Detalles</h2>
            <dl className="mt-2 divide-y divide-line">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr]">
                  <dt className="text-sm text-muted">{labels[k]}</dt>
                  <dd className="whitespace-pre-wrap">{show(k, v)}</dd>
                </div>
              ))}
            </dl>
          </section>
          {r.kind === "quote" && (
            <section>
              <h2 className="eyebrow border-b border-line pb-2">Arte y archivos (privados)</h2>
              {r.files.length === 0 ? (
                <p className="mt-4 text-muted">Sin archivos.</p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {r.files.map((f) => (
                    <li key={f.id} className="flex items-center justify-between gap-4 py-3">
                      <span className="truncate">{f.name} <span className="text-sm text-muted">· {(f.size / 1024 / 1024).toFixed(2)} MB</span></span>
                      <a href={`/api/admin/files/${r.id}/${f.id}`} className="btn btn-ghost !min-h-9 !px-3 text-xs">Descargar</a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-muted">Los enlaces requieren sesión de personal y caducan en 60 segundos.</p>
            </section>
          )}
        </div>
        <aside className="space-y-10">
          <form action={updateStatusAction} className="space-y-3">
            <input type="hidden" name="id" value={r.id} />
            <label className="block">
              <span className="field-label">Estado</span>
              <select name="status" defaultValue={r.status} className="field-input">
                {requestStatuses.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </label>
            <button className="btn btn-primary w-full">Actualizar estado</button>
          </form>
          <section>
            <h2 className="eyebrow">Notas internas</h2>
            <ul className="mt-3 space-y-3">
              {r.notes.map((n) => (
                <li key={n.id} className="border-l-2 border-blue bg-white/50 px-4 py-3">
                  <p className="whitespace-pre-wrap text-sm">{n.body}</p>
                  <p className="mt-2 text-xs text-muted">{n.author} · {fmt.format(new Date(n.createdAt))}</p>
                </li>
              ))}
              {r.notes.length === 0 && <li className="text-sm text-muted">Sin notas. Solo el personal las ve.</li>}
            </ul>
            <form action={addNoteAction} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={r.id} />
              <label className="block">
                <span className="sr-only">Nueva nota</span>
                <textarea name="body" rows={3} required placeholder="Añadir nota interna…" className="field-input !min-h-0" />
              </label>
              <button className="btn btn-ghost w-full">Añadir nota</button>
            </form>
          </section>
          <p className="text-xs text-muted">Notificación por correo: {r.emailStatus === "sent" ? "enviada" : r.emailStatus === "failed" ? "falló" : "no configurada"}</p>
        </aside>
      </div>
    </Shell>
  );
}
