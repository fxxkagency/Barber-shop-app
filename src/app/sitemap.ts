import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { getContent, publicServices } from "@/lib/content/store";
import { href, type PageKey } from "@/lib/i18n/routes";
import { localeTag, locales } from "@/lib/i18n/locales";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services } = await getContent();
  const pages: PageKey[] = ["home", "services", "quote", "work", "about", "contact", "privacy"];
  const entry = (urlFor: (l: "es" | "en") => string, priority: number) =>
    locales.map((l) => ({
      url: `${siteUrl}${urlFor(l)}`,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: { [localeTag.es]: `${siteUrl}${urlFor("es")}`, [localeTag.en]: `${siteUrl}${urlFor("en")}`, "x-default": `${siteUrl}${urlFor("es")}` } },
    }));
  return [
    ...pages.flatMap((p) => entry((l) => href(l, p), p === "home" ? 1 : p === "privacy" ? 0.2 : 0.7)),
    ...publicServices(services).flatMap((s) => entry((l) => href(l, "services", s.slug[l]), 0.6)),
  ];
}
