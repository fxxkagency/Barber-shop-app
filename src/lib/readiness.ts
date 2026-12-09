import "server-only";
import type { SiteContent } from "./content/types";
import { backendKind, emailConfigured, isIndexable, siteMode, siteUrl } from "./config";

export type CheckItem = { label: string; ok: boolean; where: string };

/** What still needs to be confirmed or configured before launch. */
export function launchChecklist(c: SiteContent): CheckItem[] {
  const s = c.settings;
  const confirmed = c.services.filter((x) => x.status === "confirmed");
  return [
    { label: "Nombre del negocio confirmado", ok: s.name.confirmed, where: "/admin/business" },
    { label: "Dirección confirmada (y código postal)", ok: s.address.confirmed && Boolean(s.address.value.postalCode), where: "/admin/business" },
    { label: "Teléfono confirmado", ok: s.phone.confirmed, where: "/admin/business" },
    { label: "Horario confirmado", ok: s.hours.confirmed && s.hours.days.some((d) => d.open && d.close), where: "/admin/business" },
    { label: "Instrucciones de recogido", ok: Boolean(s.pickup.es && s.pickup.en), where: "/admin/business" },
    { label: "WhatsApp: confirmar si el número lo usa (opcional)", ok: s.whatsapp.confirmed || !s.whatsapp.enabled, where: "/admin/business" },
    { label: "Historia del negocio (Nosotros)", ok: s.about.storyPublished && Boolean(s.about.story.es), where: "/admin/business" },
    { label: `Servicios confirmados (${confirmed.length})`, ok: confirmed.length > 0, where: "/admin/services" },
    { label: "Especificaciones de servicios confirmados", ok: confirmed.length > 0 && confirmed.every((x) => x.specs.length > 0), where: "/admin/services" },
    { label: "Fotos de trabajos reales", ok: c.portfolio.some((p) => p.kind === "project" && p.published), where: "/admin/portfolio" },
    { label: "Base de datos y almacenamiento (Supabase)", ok: backendKind === "supabase", where: "README" },
    { label: "Correo de notificaciones (Resend)", ok: emailConfigured, where: "README" },
    { label: "Dominio definido (NEXT_PUBLIC_SITE_URL)", ok: !siteUrl.includes("localhost"), where: "README" },
    { label: "Modo en vivo (NEXT_PUBLIC_SITE_MODE=live)", ok: siteMode === "live", where: "README" },
    { label: "Indexación habilitada (SITE_INDEXABLE)", ok: isIndexable, where: "README" },
  ];
}
