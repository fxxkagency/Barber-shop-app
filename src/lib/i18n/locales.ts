export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l);
/** BCP-47 tags used for hreflang and <html lang>. */
export const localeTag: Record<Locale, string> = { es: "es-PR", en: "en-US" };
export const otherLocale = (l: Locale): Locale => (l === "es" ? "en" : "es");
