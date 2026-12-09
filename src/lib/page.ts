import "server-only";
import { notFound } from "next/navigation";
import { getDictionary } from "./i18n";
import { hasLocale, type Locale } from "./i18n/locales";

export async function resolveLang(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return lang;
}
export { getDictionary };
