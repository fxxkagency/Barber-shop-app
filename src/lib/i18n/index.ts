import es, { type Dictionary } from "./dictionaries/es";
import en from "./dictionaries/en";
import type { Locale } from "./locales";

const dictionaries: Record<Locale, Dictionary> = { es, en };
export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];
export type { Dictionary };

/** Replace {key} placeholders. */
export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
