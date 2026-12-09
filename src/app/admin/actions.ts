"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { backend } from "@/lib/backend";
import { requireStaff, signIn, signOut } from "@/lib/auth";
import { readContentFresh, CONTENT_TAG } from "@/lib/content/store";
import type { ArtVariant, BusinessSettings, DayKey, PortfolioItem, Service, ServiceStatus } from "@/lib/content/types";
import { requestStatuses, type RequestStatus } from "@/lib/requests/schema";
import { uploadConfig } from "@/lib/config";
import { IMAGE_TYPES, extOf, matchesMagic, safeFileName } from "@/lib/uploads";
import { clientIp, rateLimit } from "@/lib/security";
import { headers } from "next/headers";

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

// ---------- Auth ----------
export async function loginAction(_: unknown, fd: FormData): Promise<{ error?: string }> {
  const ip = clientIp(new Request("http://x", { headers: await headers() }));
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000)) return { error: "Demasiados intentos. Espera unos minutos." };
  const res = await signIn(str(fd, "email", 200), String(fd.get("password") ?? ""));
  if (res === "ok") redirect("/admin");
  return {
    error:
      res === "disabled"
        ? "El acceso de demostración está deshabilitado: configura ADMIN_DEMO_PASSWORD o las credenciales de Supabase."
        : res === "not_staff"
          ? "Esta cuenta no tiene permiso de personal autorizado."
          : "Correo o contraseña incorrectos.",
  };
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

// ---------- Requests ----------
export async function updateStatusAction(fd: FormData) {
  await requireStaff();
  const id = str(fd, "id", 100);
  const status = str(fd, "status", 40) as RequestStatus;
  if (!requestStatuses.includes(status)) throw new Error("Invalid status");
  await backend.updateRequest(id, { status });
  redirect(`/admin/requests/${id}?saved=status`);
}

export async function addNoteAction(fd: FormData) {
  const staff = await requireStaff();
  const id = str(fd, "id", 100);
  const body = str(fd, "body", 4000);
  if (body) await backend.addNote(id, { id: randomUUID(), author: staff.email, body, createdAt: new Date().toISOString() });
  redirect(`/admin/requests/${id}?saved=note`);
}

// ---------- Business settings ----------
export async function saveSettingsAction(fd: FormData) {
  await requireStaff();
  const { settings: cur } = await readContentFresh();
  const digits = str(fd, "phone_e164", 20).replace(/[^\d+]/g, "");
  const waDigits = str(fd, "wa_e164", 20).replace(/[^\d+]/g, "");
  const waConfirmed = on(fd, "wa_confirmed");
  const days = (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as DayKey[]).map((day) => ({
    day,
    closed: on(fd, `h_${day}_closed`),
    open: /^\d{2}:\d{2}$/.test(str(fd, `h_${day}_open`)) ? str(fd, `h_${day}_open`) : "",
    close: /^\d{2}:\d{2}$/.test(str(fd, `h_${day}_close`)) ? str(fd, `h_${day}_close`) : "",
  }));
  const faqs: BusinessSettings["policies"]["faqs"] = [];
  for (let i = 0; i < 20; i++) {
    if (!fd.has(`faq_${i}_q_es`)) break;
    const f = { q: { es: str(fd, `faq_${i}_q_es`, 300), en: str(fd, `faq_${i}_q_en`, 300) }, a: { es: str(fd, `faq_${i}_a_es`), en: str(fd, `faq_${i}_a_en`) }, published: on(fd, `faq_${i}_pub`) };
    if (f.q.es || f.q.en) faqs.push(f);
  }
  const url = (u: string) => (/^https:\/\/[^\s]+$/.test(u) ? u : "");
  const next: BusinessSettings = {
    ...cur,
    name: { value: str(fd, "name", 120) || cur.name.value, confirmed: on(fd, "name_confirmed") },
    address: {
      value: { street: str(fd, "street", 200), city: str(fd, "city", 100), region: "PR", postalCode: str(fd, "postal", 10), country: "US" },
      confirmed: on(fd, "address_confirmed"),
    },
    phone: { value: { display: str(fd, "phone_display", 30), e164: digits.startsWith("+") ? digits : digits ? `+1${digits.replace(/^1/, "")}` : "" }, confirmed: on(fd, "phone_confirmed") },
    email: { value: str(fd, "email", 200), confirmed: on(fd, "email_confirmed") },
    // WhatsApp can only be enabled once confirmed.
    whatsapp: { e164: waDigits, confirmed: waConfirmed, enabled: waConfirmed && on(fd, "wa_enabled") && Boolean(waDigits) },
    hours: { confirmed: on(fd, "hours_confirmed"), days, note: { es: str(fd, "hours_note_es", 300), en: str(fd, "hours_note_en", 300) } },
    pickup: { es: str(fd, "pickup_es"), en: str(fd, "pickup_en") },
    about: {
      intro: { es: str(fd, "intro_es"), en: str(fd, "intro_en") },
      story: { es: str(fd, "story_es", 6000), en: str(fd, "story_en", 6000) },
      storyPublished: on(fd, "story_published"),
    },
    social: { instagram: url(str(fd, "instagram", 300)), facebook: url(str(fd, "facebook", 300)) },
    policies: { faqs },
  };
  await backend.writeContent("settings", next);
  updateTag(CONTENT_TAG);
  redirect("/admin/business?saved=1");
}

// ---------- Services ----------
function parseSpecs(es: string, en: string) {
  const a = lines(es);
  const b = lines(en);
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => {
    const [le = "", ...ve] = (a[i] ?? "").split("|");
    const [ln = "", ...vn] = (b[i] ?? "").split("|");
    return { label: { es: le.trim(), en: ln.trim() }, value: { es: ve.join("|").trim(), en: vn.join("|").trim() } };
  }).filter((s) => s.label.es || s.label.en);
}

const ARTS: ArtVariant[] = ["business-cards", "flyers", "posters", "menus", "stickers", "stationery", "invitations", "signs"];

export async function saveServiceAction(fd: FormData) {
  await requireStaff();
  const { services } = await readContentFresh();
  const id = str(fd, "id", 80);
  const isNew = !id;
  const status = str(fd, "status", 20) as ServiceStatus;
  const nameEs = str(fd, "name_es", 120);
  const nameEn = str(fd, "name_en", 120);
  if (!nameEs || !nameEn) redirect(`/admin/services?error=name`);
  const svc: Service = {
    id: isNew ? slugify(nameEn) || randomUUID() : id,
    slug: { es: slugify(str(fd, "slug_es") || nameEs), en: slugify(str(fd, "slug_en") || nameEn) },
    status: ["proposed", "confirmed", "hidden"].includes(status) ? status : "proposed",
    name: { es: nameEs, en: nameEn },
    summary: { es: str(fd, "summary_es", 300), en: str(fd, "summary_en", 300) },
    description: { es: str(fd, "description_es"), en: str(fd, "description_en") },
    uses: { es: lines(str(fd, "uses_es")), en: lines(str(fd, "uses_en")) },
    specs: parseSpecs(str(fd, "specs_es"), str(fd, "specs_en")),
    art: ARTS.includes(str(fd, "art") as ArtVariant) ? (str(fd, "art") as ArtVariant) : "posters",
    order: Number(str(fd, "order")) || services.length + 1,
  };
  const clash = services.find((s) => s.id !== svc.id && (s.slug.es === svc.slug.es || s.slug.en === svc.slug.en || (isNew && s.id === svc.id)));
  if (clash) redirect(`/admin/services?error=slug`);
  const next = isNew ? [...services, svc] : services.map((s) => (s.id === id ? svc : s));
  await backend.writeContent("services", next);
  updateTag(CONTENT_TAG);
  redirect(`/admin/services?saved=${encodeURIComponent(svc.id)}`);
}

export async function deleteServiceAction(fd: FormData) {
  await requireStaff();
  const { services } = await readContentFresh();
  const id = str(fd, "id", 80);
  await backend.writeContent("services", services.filter((s) => s.id !== id));
  updateTag(CONTENT_TAG);
  redirect("/admin/services?saved=deleted");
}

// ---------- Portfolio ----------
function portfolioFields(fd: FormData) {
  return {
    serviceId: str(fd, "serviceId", 80) || null,
    title: { es: str(fd, "title_es", 160), en: str(fd, "title_en", 160) },
    description: { es: str(fd, "desc_es", 500), en: str(fd, "desc_en", 500) },
    alt: { es: str(fd, "alt_es", 300), en: str(fd, "alt_en", 300) },
    published: on(fd, "published"),
    order: Number(str(fd, "order")) || 99,
  };
}

export async function savePortfolioAction(fd: FormData) {
  await requireStaff();
  const { portfolio } = await readContentFresh();
  const id = str(fd, "id", 80);
  const next = portfolio.map((p) => {
    if (p.id !== id) return p;
    const f = portfolioFields(fd);
    const permissionConfirmed = p.kind === "project" ? on(fd, "permission") : false;
    // Real projects are published only with the owner's confirmation.
    return { ...p, ...f, permissionConfirmed, published: f.published && (p.kind === "illustrative" || permissionConfirmed) };
  });
  await backend.writeContent("portfolio", next);
  updateTag(CONTENT_TAG);
  redirect(`/admin/portfolio?saved=${encodeURIComponent(id)}`);
}

export async function uploadPortfolioAction(fd: FormData) {
  await requireStaff();
  const file = fd.get("image");
  if (!(file instanceof File) || file.size === 0) redirect("/admin/portfolio?error=file");
  const ext = extOf(file.name) as keyof typeof IMAGE_TYPES;
  const spec = IMAGE_TYPES[ext];
  if (!spec || file.size > uploadConfig.portfolioMaxMb * 1024 * 1024) redirect("/admin/portfolio?error=file");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesMagic(bytes.subarray(0, 16), spec.magic)) redirect("/admin/portfolio?error=file");
  if (!on(fd, "permission")) redirect("/admin/portfolio?error=permission");
  const f = portfolioFields(fd);
  if (!f.title.es || !f.alt.es) redirect("/admin/portfolio?error=fields");
  const id = randomUUID();
  const url = await backend.savePublicImage(`portfolio/${id}-${safeFileName(file.name)}`, bytes, spec.mime);
  const { portfolio } = await readContentFresh();
  const item: PortfolioItem = { id, kind: "project", ...f, image: { url, width: 0, height: 0 }, permissionConfirmed: true };
  await backend.writeContent("portfolio", [...portfolio, item]);
  updateTag(CONTENT_TAG);
  redirect(`/admin/portfolio?saved=${id}`);
}

export async function deletePortfolioAction(fd: FormData) {
  await requireStaff();
  const { portfolio } = await readContentFresh();
  const id = str(fd, "id", 80);
  const item = portfolio.find((p) => p.id === id);
  if (item?.image) await backend.deletePublicImage(item.image.url).catch(() => {});
  await backend.writeContent("portfolio", portfolio.filter((p) => p.id !== id));
  updateTag(CONTENT_TAG);
  redirect("/admin/portfolio?saved=deleted");
}
