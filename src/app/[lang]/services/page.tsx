import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, resolveLang } from "@/lib/page";
import { href, quoteHref } from "@/lib/i18n/routes";
import { getContent, publicServices } from "@/lib/content/store";
import { isDemo } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { PageHead } from "@/components/site/PageHead";
import { PrintArt } from "@/components/art/PrintArt";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "services", title: t.meta.services.title, description: t.meta.services.description });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  const { services } = await getContent();
  const svc = publicServices(services);
  return (
    <>
      <PageHead eyebrow={t.services.eyebrow} title={t.services.title} intro={t.services.intro}>
        {isDemo && <p className="tag tag-pending whitespace-normal !leading-snug max-w-sm">{t.services.demoNote}</p>}
      </PageHead>
      <section className="container-x pb-24 md:pb-36">
        <ul className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {svc.map((s, i) => (
            <li key={s.id} className="reveal" style={{ "--d": `${(i % 3) * 80}ms` } as React.CSSProperties}>
              <Link href={href(lang, "services", s.slug[lang])} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
                  <PrintArt variant={s.art} label="" className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-editorial)] group-hover:scale-[1.04]" />
                  <span className="absolute left-3 top-3 font-mono text-xs bg-paper/90 px-2 py-1">{String(i + 1).padStart(2, "0")}</span>
                  {s.status === "proposed" && <span className="absolute right-3 top-3 tag tag-pending bg-paper/90">{t.common.pending}</span>}
                </div>
                <div className="mt-5 flex items-start justify-between gap-4 border-t border-ink pt-4">
                  <div>
                    <h2 className="display text-[2.25rem] leading-none">{s.name[lang]}</h2>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{s.summary[lang]}</p>
                  </div>
                  <span aria-hidden="true" className="arrow text-xl pt-1">→</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="border-t border-ink">
        <div className="container-x py-20 md:py-28 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">{t.services.otherTitle}</h2>
            <p className="mt-4 max-w-lg text-lg text-ink-2">{t.services.otherBody}</p>
          </div>
          <div className="md:col-span-4 md:justify-self-end">
            <Link href={quoteHref(lang, "other")} className="btn btn-primary">
              {t.services.requestQuote} <span aria-hidden="true" className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
