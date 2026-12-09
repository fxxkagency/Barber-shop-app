import type { Locale } from "./locales";

export type PageKey = "home" | "services" | "quote" | "work" | "about" | "contact" | "privacy";

/** Localized first path segment for each page. Internal routes use the English keys. */
export const slugs: Record<Locale, Record<PageKey, string>> = {
  es: { home: "", services: "servicios", quote: "cotizacion", work: "trabajos", about: "nosotros", contact: "contacto", privacy: "privacidad" },
  en: { home: "", services: "services", quote: "quote", work: "work", about: "about", contact: "contact", privacy: "privacy" },
};

export function href(lang: Locale, key: PageKey, sub?: string): string {
  const s = slugs[lang][key];
  return `/${lang}${s ? `/${s}` : ""}${sub ? `/${sub}` : ""}`;
}

export function quoteHref(lang: Locale, serviceId?: string) {
  return href(lang, "quote") + (serviceId ? `?s=${encodeURIComponent(serviceId)}` : "");
}

/** Parse a public pathname into its page key (+ optional sub slug). */
export function parsePath(pathname: string): { lang: Locale; key: PageKey; sub?: string } | null {
  const parts = pathname.split("/").filter(Boolean);
  const lang = parts[0] as Locale;
  if (lang !== "es" && lang !== "en") return null;
  if (parts.length === 1) return { lang, key: "home" };
  const entry = (Object.entries(slugs[lang]) as [PageKey, string][]).find(([, s]) => s && s === parts[1]);
  if (!entry) return null;
  return { lang, key: entry[0], sub: parts[2] };
}
