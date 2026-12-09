import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { fmt } from "@/lib/i18n";
import { hasLocale, locales, type Locale } from "@/lib/i18n/locales";
import { href, quoteHref } from "@/lib/i18n/routes";
import { getContent, publicServices } from "@/lib/content/store";
import { defaultServices } from "@/lib/content/defaults";
import { pageMetadata } from "@/lib/seo";
import { PrintArt } from "@/components/art/PrintArt";
import { WorkCard } from "@/components/site/WorkCard";
import { JsonLd } from "@/components/site/JsonLd";
import { siteUrl } from "@/lib/config";

export async function generateStaticParams() {
  return locales.flatMap((lang) => defaultServices.map((s) => ({ lang, slug: s.slug[lang] })));
}

async function load(params: PageProps<"/[lang]/services/[slug]">["params"]) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const content = await getContent();
  const service = publicServices(content.services).find((s) => s.slug[lang as Locale] === slug);
  if (!service) notFound();
  return { lang: lang as Locale, service, content };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, service } = await load(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "services", sub: service.slug, title: service.name[lang], description: fmt(t.meta.service.description, { name: service.name[lang].toLowerCase() }) });
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, service, content } = await load(params);
  const t = getDictionary(lang);
  const samples = content.portfolio.filter((p) => p.published && p.serviceId === service.id);
  const specs = service.specs.filter((s) => s.label[lang] && s.value[lang]);
  const pending = service.status === "proposed";

  return (
    <>
      <section className="container-x pt-10 md:pt-16 pb-20">
        <nav aria-label="Breadcrumb" className="eyebrow">
          <Link href={href(lang, "services")} className="link">{t.nav.services}</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" className="text-ink">{service.name[lang]}</span>
        </nav>
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {pending && <span className="tag tag-pending">{t.common.proposed}</span>}
            <h1 className="display mt-6 text-[clamp(3.25rem,8.5vw,8rem)] overflow-hidden pb-[0.08em]">
              <span className="rise">{service.name[lang]}</span>
            </h1>
            <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-2 fade-in">{service.description[lang]}</p>
            <div className="mt-10 fade-in">
              <Link href={quoteHref(lang, service.id)} className="btn btn-primary">
                {t.services.requestQuote} <span aria-hidden="true" className="arrow">→</span>
              </Link>
            </div>
            <div className="mt-16 grid gap-12 sm:grid-cols-2">
              <div>
                <h2 className="eyebrow border-b border-ink pb-3">{t.services.uses}</h2>
                <ul className="mt-2 divide-y divide-line">
                  {service.uses[lang].map((u) => (
                    <li key={u} className="py-3">{u}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="eyebrow border-b border-ink pb-3">{t.services.specs}</h2>
                {specs.length ? (
                  <dl className="mt-2 divide-y divide-line">
                    {specs.map((s) => (
                      <div key={s.label[lang]} className="flex justify-between gap-4 py-3">
                        <dt className="text-muted">{s.label[lang]}</dt>
                        <dd className="text-right">{s.value[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-4 text-muted">{pending ? t.services.specsPending : t.services.specsAsk}</p>
                )}
              </div>
            </div>
          </div>
          <figure className="lg:col-span-5 fade-in">
            <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
              <PrintArt variant={service.art} label={`${t.common.illustrative}: ${service.name[lang]}`} className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 eyebrow">{t.common.illustrative}</figcaption>
          </figure>
        </div>
      </section>
      {samples.length > 0 && (
        <section className="border-t border-ink">
          <div className="container-x py-20">
            <h2 className="display text-[clamp(2.5rem,5vw,4rem)]">{t.services.samples}</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {samples.map((item) => (
                <WorkCard key={item.id} item={item} lang={lang} labels={{ illustrative: t.common.illustrative, project: t.common.project }} />
              ))}
            </div>
          </div>
        </section>
      )}
      <JsonLd
        data={
          content.settings.name.confirmed && service.status === "confirmed"
            ? {
                "@context": "https://schema.org",
                "@type": "Service",
                name: service.name[lang],
                description: service.description[lang],
                provider: { "@id": `${siteUrl}/#business` },
                url: `${siteUrl}${href(lang, "services", service.slug[lang])}`,
              }
            : null
        }
      />
    </>
  );
}
