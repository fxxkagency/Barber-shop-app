"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { href, type PageKey } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { Wordmark } from "./Wordmark";
import { LangSwitch, type SlugMap } from "./LangSwitch";

const items = ["services", "work", "about", "contact"] as const;

export function Header({
  lang,
  nav,
  siteName,
  tel,
  phoneDisplay,
  slugMap,
}: {
  lang: Locale;
  nav: Dictionary["nav"];
  siteName: string;
  tel: string | null;
  phoneDisplay: string | null;
  slugMap: SlugMap;
}) {
  const pathname = usePathname();
  // The menu is tied to the path it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn !== null && openOn === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (k: PageKey) => pathname === href(lang, k) || pathname?.startsWith(href(lang, k) + "/");

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-500 ${scrolled || open ? "bg-paper/92 backdrop-blur-md" : "bg-transparent"}`}>
      <div className={`container-x flex h-[4.5rem] items-center justify-between gap-6 border-b transition-colors duration-500 ${scrolled ? "border-line" : "border-transparent"}`}>
        <Link href={href(lang, "home")} className="shrink-0" aria-label={`${siteName} — ${nav.home}`}>
          <Wordmark name={siteName} />
        </Link>

        <nav aria-label={nav.primary} className="hidden lg:block">
          <ul className="flex items-center gap-9 text-[0.9375rem]">
            {items.map((k) => (
              <li key={k}>
                <Link href={href(lang, k)} className="link py-1" aria-current={isActive(k) ? "page" : undefined}>
                  {nav[k]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <LangSwitch lang={lang} slugMap={slugMap} label={nav.language} />
          {tel && (
            <a href={tel} className="hidden xl:inline-flex link text-[0.9375rem] tabular-nums">
              {phoneDisplay}
            </a>
          )}
          <Link href={href(lang, "quote")} className="btn btn-primary hidden sm:inline-flex !min-h-11 !px-5 text-sm">
            {nav.quote}
            <span aria-hidden="true" className="arrow">→</span>
          </Link>
          <button
            type="button"
            className="lg:hidden -mr-2 inline-flex h-11 items-center gap-2 px-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span>{open ? nav.close : nav.menu}</span>
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-px w-5 bg-ink transition-transform duration-300 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute left-0 bottom-0 h-px w-5 bg-ink transition-transform duration-300 ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="lg:hidden fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-paper border-t border-line"
      >
        <nav aria-label={nav.primary} className="container-x flex min-h-full flex-col justify-between py-8">
          <ul className="divide-y divide-line border-y border-line">
            {(["home", ...items, "quote"] as PageKey[]).map((k, i) => (
              <li key={k}>
                <Link
                  href={href(lang, k)}
                  aria-current={isActive(k) || (k === "home" && pathname === `/${lang}`) ? "page" : undefined}
                  className="group flex items-baseline justify-between py-4"
                >
                  <span className="display text-[2.6rem] leading-none group-aria-[current=page]:text-blue">{k === "quote" ? nav.quoteLong : nav[k as keyof typeof nav]}</span>
                  <span className="font-mono text-[0.7rem] text-muted">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          {tel && (
            <a href={tel} className="mt-10 btn btn-ghost w-full">
              {nav.call} · {phoneDisplay}
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
