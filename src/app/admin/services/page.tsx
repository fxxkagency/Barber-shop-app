import { requireStaff } from "@/lib/auth";
import { readContentFresh } from "@/lib/content/store";
import type { Service } from "@/lib/content/types";
import { Shell, Saved, TextIn } from "@/components/admin/Shell";
import { deleteServiceAction, saveServiceAction } from "../actions";

const arts = ["business-cards", "flyers", "posters", "menus", "stickers", "stationery", "invitations", "signs"];
const statusText = { proposed: "Propuesto (solo demo)", confirmed: "Confirmado (publicado)", hidden: "Oculto" };

function ServiceForm({ s }: { s?: Service }) {
  const specs = (l: "es" | "en") => s?.specs.map((x) => `${x.label[l]} | ${x.value[l]}`).join("\n") ?? "";
  return (
    <form action={saveServiceAction} className="space-y-4">
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="field-label !mb-1.5 !text-[0.8rem]">Estado</span>
          <select name="status" defaultValue={s?.status ?? "proposed"} className="field-input !min-h-11">
            {Object.entries(statusText).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="field-label !mb-1.5 !text-[0.8rem]">Ilustración</span>
          <select name="art" defaultValue={s?.art ?? "posters"} className="field-input !min-h-11">
            {arts.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <TextIn name="order" label="Orden" type="number" defaultValue={String(s?.order ?? "")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextIn name="name_es" label="Nombre (ES) *" defaultValue={s?.name.es} />
        <TextIn name="name_en" label="Name (EN) *" defaultValue={s?.name.en} />
        <TextIn name="slug_es" label="URL (ES)" defaultValue={s?.slug.es} />
        <TextIn name="slug_en" label="URL (EN)" defaultValue={s?.slug.en} />
        <TextIn name="summary_es" label="Resumen (ES)" defaultValue={s?.summary.es} />
        <TextIn name="summary_en" label="Summary (EN)" defaultValue={s?.summary.en} />
        <TextIn textarea name="description_es" label="Descripción (ES)" defaultValue={s?.description.es} />
        <TextIn textarea name="description_en" label="Description (EN)" defaultValue={s?.description.en} />
        <TextIn textarea name="uses_es" label="Usos comunes (uno por línea)" defaultValue={s?.uses.es.join("\n")} />
        <TextIn textarea name="uses_en" label="Typical uses (one per line)" defaultValue={s?.uses.en.join("\n")} />
        <TextIn textarea rows={4} name="specs_es" label="Especificaciones del dueño (Etiqueta | Valor)" defaultValue={specs("es")} placeholder="Tamaño | 3.5 × 2 pulgadas" />
        <TextIn textarea rows={4} name="specs_en" label="Owner specs, same order (Label | Value)" defaultValue={specs("en")} placeholder="Size | 3.5 × 2 inches" />
      </div>
      <p className="text-xs text-muted">No incluyas materiales, acabados, cantidades mínimas, precios ni tiempos que el dueño no haya confirmado.</p>
      <button className="btn btn-primary">{s ? "Guardar servicio" : "Añadir servicio"}</button>
    </form>
  );
}

export default async function ServicesAdmin({ searchParams }: PageProps<"/admin/services">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const { services } = await readContentFresh();
  const sorted = [...services].sort((a, b) => a.order - b.order);
  return (
    <Shell staff={staff} active="/admin/services">
      <h1 className="display text-5xl">Servicios</h1>
      <p className="mt-3 max-w-2xl text-muted">Las categorías iniciales son propuestas. En el sitio en vivo solo aparecen los servicios marcados como «Confirmado».</p>
      <div className="mt-6">
        <Saved show={Boolean(sp.saved)} />
        {sp.error && <p role="alert" className="mb-6 border border-error px-4 py-3 text-error">{sp.error === "slug" ? "Ya existe un servicio con esa URL." : "El nombre en ambos idiomas es requerido."}</p>}
      </div>
      <ul className="mt-6 space-y-3">
        {sorted.map((s) => (
          <li key={s.id}>
            <details className="border border-line bg-white/40 open:bg-white/70" open={sp.saved === s.id}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
                <span className="text-lg">{s.name.es} <span className="text-muted">/ {s.name.en}</span></span>
                <span className={`tag ${s.status === "confirmed" ? "text-success" : s.status === "proposed" ? "tag-pending" : "text-muted"}`}>{statusText[s.status]}</span>
              </summary>
              <div className="border-t border-line p-5">
                <ServiceForm s={s} />
                <form action={deleteServiceAction} className="mt-6 border-t border-line pt-4">
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-sm text-error underline underline-offset-4">Eliminar servicio</button>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <section className="mt-14 border-t border-ink pt-6">
        <h2 className="text-xl font-medium">Añadir servicio</h2>
        <div className="mt-6"><ServiceForm /></div>
      </section>
    </Shell>
  );
}
