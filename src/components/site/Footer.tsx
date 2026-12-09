import Link from "next/link";
import { cacheLife } from "next/cache";
import type { Dictionary } from "@/lib/i18n";
import { href, type PageKey } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import type { BusinessSettings } from "@/lib/content/types";
import { fullAddress, telHref } from "@/lib/business";
import { showField } from "@/lib/content/store";
import { Wordmark } from "./Wordmark";
import { Pending } from "./Pending";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer({ lang, t, settings }: { lang: Locale; t: Dictionary; settings: BusinessSettings }) {
  const year = await currentYear();
  const links: PageKey[] = ["services", "quote", "work", "about", "contact"];
  return (
    <footer className="bg-ink text-paper">
      <div className="container-x pt-20 pb-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark name={settings.name.value} inverted className="[&>span:first-child]:text-[2.6rem]" />
            <p className="mt-6 max-w-xs text-paper/70">{t.footer.tagline}</p>
          </div>
          <nav aria-label={t.footer.explore} className="md:col-span-3">
            <h2 className="eyebrow !text-paper/50">{t.footer.explore}</h2>
            <ul className="mt-5 space-y-2.5">
              {links.map((k) => (
                <li key={k}>
                  <Link href={href(lang, k)} className="link">
                    {k === "quote" ? t.nav.quoteLong : t.nav[k as "services"]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-4">
            <h2 className="eyebrow !text-paper/50">{t.footer.visit}</h2>
            <address className="mt-5 not-italic space-y-2.5 text-paper/90">
              {showField(settings.address.confirmed) && (
                <p>
                  {fullAddress(settings)} {!settings.address.confirmed && <Pending label={t.common.pending} dark />}
                </p>
              )}
              {showField(settings.phone.confirmed) && (
                <p>
                  <a href={telHref(settings)} className="link tabular-nums">
                    {settings.phone.value.display}
                  </a>{" "}
                  {!settings.phone.confirmed && <Pending label={t.common.pending} dark />}
                </p>
              )}
              {settings.email.confirmed && settings.email.value && (
                <p>
                  <a href={`mailto:${settings.email.value}`} className="link">
                    {settings.email.value}
                  </a>
                </p>
              )}
            </address>
          </div>
        </div>
        <div className="mt-20 flex flex-col-reverse gap-4 border-t border-paper/15 pt-6 text-[0.8rem] text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.name.value}. {t.footer.rights}
          </p>
          <div className="flex items-center gap-6">
            <Link href={href(lang, "privacy")} className="link">
              {t.footer.privacy}
            </Link>
            <span className="font-mono text-[0.65rem] tracking-[0.12em] uppercase text-paper/60">{t.footer.credit}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
