import "server-only";
import type { Metadata } from "next";
import { isIndexable, siteUrl } from "./config";
import { href, type PageKey } from "./i18n/routes";
import { localeTag, type Locale } from "./i18n/locales";

export function pageMetadata(opts: {
  lang: Locale;
  key: PageKey;
  title: string;
  description: string;
  /** Localized sub-slug per language (service detail pages). */
  sub?: Record<Locale, string>;
  absoluteTitle?: boolean;
}): Metadata {
  const { lang, key, title, description, sub } = opts;
  const url = (l: Locale) => `${siteUrl}${href(l, key, sub?.[l])}`;
  return {
    title: opts.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url(lang),
      languages: { [localeTag.es]: url("es"), [localeTag.en]: url("en"), "x-default": url("es") },
    },
    openGraph: {
      title,
      description,
      url: url(lang),
      siteName: "Impresos de Puerto Rico",
      locale: localeTag[lang].replace("-", "_"),
      alternateLocale: localeTag[lang === "es" ? "en" : "es"].replace("-", "_"),
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}
