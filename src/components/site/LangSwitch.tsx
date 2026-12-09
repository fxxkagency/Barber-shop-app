"use client";

import { usePathname, useRouter } from "next/navigation";
import { href, parsePath } from "@/lib/i18n/routes";
import { otherLocale, type Locale } from "@/lib/i18n/locales";

export type SlugMap = Record<Locale, Record<string, string>>; // lang -> (slug in that lang -> slug in other lang)

export function useAltHref(lang: Locale, slugMap: SlugMap) {
  const pathname = usePathname() || `/${lang}`;
  const target = otherLocale(lang);
  const parsed = parsePath(pathname);
  if (!parsed) return `/${target}`;
  const sub = parsed.sub ? slugMap[parsed.lang]?.[parsed.sub] : undefined;
  if (parsed.sub && !sub) return href(target, parsed.key);
  return href(target, parsed.key, sub);
}

export function LangSwitch({ lang, slugMap, label, className = "" }: { lang: Locale; slugMap: SlugMap; label: string; className?: string }) {
  const router = useRouter();
  const alt = useAltHref(lang, slugMap);
  const target = otherLocale(lang);
  return (
    <div className={`flex items-center font-mono text-[0.7rem] tracking-[0.14em] ${className}`} role="group" aria-label={label}>
      <span aria-current="true" className="px-1.5 py-1 text-ink">
        {lang.toUpperCase()}
      </span>
      <span aria-hidden="true" className="text-muted">/</span>
      <a
        href={alt}
        hrefLang={target === "es" ? "es-PR" : "en-US"}
        lang={target}
        className="px-1.5 py-1 text-muted hover:text-blue transition-colors"
        onClick={(e) => {
          e.preventDefault();
          try {
            document.cookie = `lang=${target}; path=/; max-age=31536000; samesite=lax`;
          } catch {}
          router.push(alt + window.location.search);
        }}
      >
        <span className="sr-only">{target === "es" ? "Español" : "English"} — </span>
        {target.toUpperCase()}
      </a>
    </div>
  );
}
