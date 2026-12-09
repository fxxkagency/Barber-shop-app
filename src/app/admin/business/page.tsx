import { requireStaff } from "@/lib/auth";
import { readContentFresh } from "@/lib/content/store";
import { Shell, Saved, Check, TextIn } from "@/components/admin/Shell";
import { saveSettingsAction } from "../actions";

const dayNames = { mon: "Lunes", tue: "Martes", wed: "Miércoles", thu: "Jueves", fri: "Viernes", sat: "Sábado", sun: "Domingo" } as const;

function Box({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <fieldset className="border-t border-ink pt-5">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-lg font-medium">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </fieldset>
  );
}

export default async function BusinessPage({ searchParams }: PageProps<"/admin/business">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const { settings: s } = await readContentFresh();
  const faqs = [...s.policies.faqs, { q: { es: "", en: "" }, a: { es: "", en: "" }, published: false }];
  return (
    <Shell staff={staff} active="/admin/business">
      <h1 className="display text-5xl">Negocio y horario</h1>
      <p className="mt-3 max-w-2xl text-muted">Marca «Confirmado» solo cuando el dueño haya verificado el dato. En modo en vivo, lo no confirmado no se publica, y los datos estructurados para buscadores usan solo lo confirmado.</p>
      <div className="mt-6"><Saved show={sp.saved === "1"} /></div>
      <form action={saveSettingsAction} className="mt-8 max-w-4xl space-y-12">
        <Box title="Identidad y contacto">
          <TextIn name="name" label="Nombre del negocio" defaultValue={s.name.value} />
          <Check name="name_confirmed" label="Nombre confirmado" defaultChecked={s.name.confirmed} />
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
            <TextIn name="street" label="Dirección" defaultValue={s.address.value.street} />
            <TextIn name="city" label="Ciudad" defaultValue={s.address.value.city} />
            <TextIn name="postal" label="Código postal" defaultValue={s.address.value.postalCode} placeholder="009xx" />
          </div>
          <Check name="address_confirmed" label="Dirección confirmada" defaultChecked={s.address.confirmed} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextIn name="phone_display" label="Teléfono (como se muestra)" defaultValue={s.phone.value.display} />
            <TextIn name="phone_e164" label="Teléfono para enlaces (+1787…)" defaultValue={s.phone.value.e164} />
          </div>
          <Check name="phone_confirmed" label="Teléfono confirmado" defaultChecked={s.phone.confirmed} />
          <TextIn name="email" label="Correo público (opcional)" type="email" defaultValue={s.email.value} />
          <Check name="email_confirmed" label="Correo confirmado y publicable" defaultChecked={s.email.confirmed} />
        </Box>
        <Box title="WhatsApp" note="Solo se activa si el negocio confirma que usa ese número para WhatsApp.">
          <TextIn name="wa_e164" label="Número de WhatsApp (+1787…)" defaultValue={s.whatsapp.e164} />
          <div className="flex flex-wrap gap-6">
            <Check name="wa_confirmed" label="El negocio confirmó que usa este número en WhatsApp" defaultChecked={s.whatsapp.confirmed} />
            <Check name="wa_enabled" label="Mostrar WhatsApp en el sitio" defaultChecked={s.whatsapp.enabled} />
          </div>
        </Box>
        <Box title="Horario" note="Deja vacío lo que no sepas. No se muestra un horario sin confirmar en el sitio en vivo.">
          <div className="divide-y divide-line border-y border-line">
            {s.hours.days.map((d) => (
              <div key={d.day} className="grid grid-cols-[7rem_1fr_1fr_auto] items-center gap-3 py-2">
                <span className="text-sm">{dayNames[d.day]}</span>
                <input aria-label={`${dayNames[d.day]} abre`} type="time" name={`h_${d.day}_open`} defaultValue={d.open} className="field-input !min-h-10" />
                <input aria-label={`${dayNames[d.day]} cierra`} type="time" name={`h_${d.day}_close`} defaultValue={d.close} className="field-input !min-h-10" />
                <Check name={`h_${d.day}_closed`} label="Cerrado" defaultChecked={d.closed} />
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextIn name="hours_note_es" label="Nota de horario (ES)" defaultValue={s.hours.note.es} />
            <TextIn name="hours_note_en" label="Hours note (EN)" defaultValue={s.hours.note.en} />
          </div>
          <Check name="hours_confirmed" label="Horario confirmado" defaultChecked={s.hours.confirmed} />
        </Box>
        <Box title="Recogido de trabajos">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextIn textarea name="pickup_es" label="Instrucciones (ES)" defaultValue={s.pickup.es} />
            <TextIn textarea name="pickup_en" label="Instructions (EN)" defaultValue={s.pickup.en} />
          </div>
        </Box>
        <Box title="Nosotros" note="No publiques historia, fundador ni años en operación hasta que el dueño los suministre.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextIn textarea rows={4} name="intro_es" label="Introducción (ES)" defaultValue={s.about.intro.es} />
            <TextIn textarea rows={4} name="intro_en" label="Introduction (EN)" defaultValue={s.about.intro.en} />
            <TextIn textarea rows={8} name="story_es" label="Historia — borrador (ES)" defaultValue={s.about.story.es} />
            <TextIn textarea rows={8} name="story_en" label="Story — draft (EN)" defaultValue={s.about.story.en} />
          </div>
          <Check name="story_published" label="Publicar historia (aprobada por el dueño)" defaultChecked={s.about.storyPublished} />
        </Box>
        <Box title="Redes sociales">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextIn name="instagram" label="Instagram (https://…)" defaultValue={s.social.instagram} />
            <TextIn name="facebook" label="Facebook (https://…)" defaultValue={s.social.facebook} />
          </div>
        </Box>
        <Box title="Preguntas frecuentes del negocio" note="Solo políticas reales del negocio (pagos, tiempos, recogido). Se añaden a las preguntas del proceso.">
          {faqs.map((f, i) => (
            <div key={i} className="grid gap-3 border-b border-line pb-4 sm:grid-cols-2">
              <TextIn name={`faq_${i}_q_es`} label={`Pregunta ${i + 1} (ES)`} defaultValue={f.q.es} />
              <TextIn name={`faq_${i}_q_en`} label={`Question ${i + 1} (EN)`} defaultValue={f.q.en} />
              <TextIn textarea name={`faq_${i}_a_es`} label="Respuesta (ES)" defaultValue={f.a.es} />
              <TextIn textarea name={`faq_${i}_a_en`} label="Answer (EN)" defaultValue={f.a.en} />
              <Check name={`faq_${i}_pub`} label="Publicar" defaultChecked={f.published} />
            </div>
          ))}
        </Box>
        <div className="sticky bottom-0 -mx-4 border-t border-ink bg-paper px-4 py-4">
          <button className="btn btn-primary">Guardar cambios</button>
        </div>
      </form>
    </Shell>
  );
}
