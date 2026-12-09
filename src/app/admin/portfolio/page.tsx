import Image from "next/image";
import { requireStaff } from "@/lib/auth";
import { readContentFresh } from "@/lib/content/store";
import { uploadConfig } from "@/lib/config";
import type { PortfolioItem, Service } from "@/lib/content/types";
import { Shell, Saved, Check, TextIn } from "@/components/admin/Shell";
import { PrintArt } from "@/components/art/PrintArt";
import { deletePortfolioAction, savePortfolioAction, uploadPortfolioAction } from "../actions";

function Fields({ p, services }: { p?: PortfolioItem; services: Service[] }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextIn name="title_es" label="Título (ES) *" defaultValue={p?.title.es} />
        <TextIn name="title_en" label="Title (EN)" defaultValue={p?.title.en} />
        <TextIn name="desc_es" label="Descripción (ES)" defaultValue={p?.description.es} />
        <TextIn name="desc_en" label="Description (EN)" defaultValue={p?.description.en} />
        <TextIn name="alt_es" label="Texto alternativo (ES) *" defaultValue={p?.alt.es} />
        <TextIn name="alt_en" label="Alt text (EN)" defaultValue={p?.alt.en} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="field-label !mb-1.5 !text-[0.8rem]">Servicio</span>
          <select name="serviceId" defaultValue={p?.serviceId ?? ""} className="field-input !min-h-11">
            <option value="">—</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name.es}</option>)}
          </select>
        </label>
        <TextIn name="order" label="Orden" type="number" defaultValue={String(p?.order ?? "")} />
        <div className="flex items-end pb-3"><Check name="published" label="Publicado" defaultChecked={p?.published ?? true} /></div>
      </div>
    </>
  );
}

export default async function PortfolioAdmin({ searchParams }: PageProps<"/admin/portfolio">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const { portfolio, services } = await readContentFresh();
  const items = [...portfolio].sort((a, b) => a.order - b.order);
  return (
    <Shell staff={staff} active="/admin/portfolio">
      <h1 className="display text-5xl">Trabajos</h1>
      <p className="mt-3 max-w-2xl text-muted">Sube fotos de trabajos reales producidos por el taller. Las ilustraciones de muestra siempre se identifican como tales; no las presentes como trabajo de clientes.</p>
      <div className="mt-6">
        <Saved show={Boolean(sp.saved)} />
        {sp.error && (
          <p role="alert" className="mb-6 border border-error px-4 py-3 text-error">
            {sp.error === "permission" ? "Debes confirmar que es trabajo real del taller y que hay permiso para mostrarlo." : sp.error === "fields" ? "Título y texto alternativo en español son requeridos." : `Imagen inválida: usa JPG, PNG o WebP de hasta ${uploadConfig.portfolioMaxMb} MB.`}
          </p>
        )}
      </div>
      <section className="border border-ink bg-white/60 p-6">
        <h2 className="text-xl font-medium">Añadir trabajo real</h2>
        <form action={uploadPortfolioAction} className="mt-5 space-y-4">
          <label className="block">
            <span className="field-label">Imagen (JPG, PNG o WebP · máx. {uploadConfig.portfolioMaxMb} MB) *</span>
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required className="block text-sm" />
          </label>
          <Fields services={services} />
          <Check name="permission" label="Confirmo que es trabajo real producido por el taller y que tenemos permiso para mostrarlo." />
          <button className="btn btn-primary">Subir y publicar</button>
        </form>
      </section>
      <ul className="mt-10 grid gap-6 lg:grid-cols-2">
        {items.map((p) => (
          <li key={p.id} className="border border-line bg-white/40 p-5">
            <div className="flex gap-5">
              <div className="relative h-32 w-26 shrink-0 overflow-hidden bg-paper-2">
                {p.image ? <Image src={p.image.url} alt={p.alt.es} fill sizes="104px" className="object-cover" /> : p.art ? <PrintArt variant={p.art} label="" className="absolute inset-0 h-full w-full" /> : null}
              </div>
              <div>
                <span className={`tag ${p.kind === "project" ? "text-success" : "tag-pending"}`}>{p.kind === "project" ? "Trabajo real" : "Ilustración de muestra"}</span>
                <p className="mt-2 text-lg">{p.title.es}</p>
                <p className="text-sm text-muted">{p.published ? "Publicado" : "No publicado"}</p>
              </div>
            </div>
            <details className="mt-4" open={sp.saved === p.id}>
              <summary className="cursor-pointer text-sm underline underline-offset-4">Editar</summary>
              <form action={savePortfolioAction} className="mt-4 space-y-4">
                <input type="hidden" name="id" value={p.id} />
                <Fields p={p} services={services} />
                {p.kind === "project" && <Check name="permission" label="Trabajo real con permiso para mostrarlo" defaultChecked={p.permissionConfirmed} />}
                <button className="btn btn-primary !min-h-10">Guardar</button>
              </form>
              <form action={deletePortfolioAction} className="mt-4">
                <input type="hidden" name="id" value={p.id} />
                <button className="text-sm text-error underline underline-offset-4">Eliminar</button>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
