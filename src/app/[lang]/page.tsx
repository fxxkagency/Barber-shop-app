import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, type Locale } from "@/lib/i18n/locales";
import { href, quoteHref } from "@/lib/i18n/routes";
import { getContent, publicServices, showField } from "@/lib/content/store";
import { isDemo } from "@/lib/config";
import { telHref } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";
import { PrintArt } from "@/components/art/PrintArt";
import { WorkCard } from "@/components/site/WorkCard";
import { LocationBlock } from "@/components/site/Location";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "home", title: t.meta.home.title, description: t.meta.home.description, absoluteTitle: true });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang: l } = await params;
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const t = getDictionary(lang);
  const { settings, services, portfolio } = await getContent();
  const svc = publicServices(services);
  const work = portfolio.filter((p) => p.published).sort((a, b) => a.order - b.order).slice(0, 5);
  const svcName = (id: string | null) => svc.find((s) => s.id === id)?.name[lang];
  const showPhone = showField(settings.phone.confirmed);

  return (
    <>
      {/* HERO */}
      <section className="container-x relative pt-8 md:pt-14 pb-16 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-ink pb-3">
              <p className="eyebrow !text-ink fade-in">{t.home.eyebrow}</p>
              <p className="eyebrow hidden sm:block fade-in">N.º 621</p>
            </div>
            <h1 className="display mt-8 md:mt-12 text-[clamp(4.1rem,13.2vw,11.75rem)] leading-[0.86]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise">{t.home.title1}</span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <span className="rise italic" style={{ "--d": "120ms" } as React.CSSProperties}>
                  {t.home.title2.replace(/\.$/, "")}
                  <span className="not-italic text-blue">.</span>
                </span>
              </span>
            </h1>
            <div className="mt-auto pt-10 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end fade-in" style={{ "--d": "350ms" } as React.CSSProperties}>
              <p className="max-w-md text-[1.125rem] leading-relaxed text-ink-2">{t.home.body}</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row fade-in" style={{ "--d": "450ms" } as React.CSSProperties}>
              <Link href={href(lang, "quote")} className="btn btn-primary">
                {t.home.ctaQuote} <span aria-hidden="true" className="arrow">→</span>
              </Link>
              {showPhone && (
                <a href={telHref(settings)} className="btn btn-ghost">
                  {t.home.ctaCall}
                  <span className="tabular-nums text-muted group-hover:text-inherit">{settings.phone.value.display}</span>
                </a>
              )}
            </div>
          </div>
          <figure className="lg:col-span-5 fade-in" style={{ "--d": "200ms" } as React.CSSProperties}>
            <div className="relative aspect-[4/5] overflow-hidden">
              <PrintArt variant="hero" label={t.common.illustrative} className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 flex justify-between gap-4 eyebrow">
              <span>
                {t.common.fig} 01 — {t.home.figCaption}
              </span>
              <span>{t.common.illustrative}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* MARQUEE */}
      {svc.length > 0 && (
        <div className="overflow-hidden border-y border-ink bg-paper" aria-hidden="true">
          <div className="marquee flex w-max whitespace-nowrap py-4">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {svc.map((s) => (
                  <span key={s.id} className="flex items-center display text-[1.9rem] md:text-[2.4rem] px-6">
                    {s.name[lang]}
                    <span className="ml-12 inline-block h-2 w-2 rounded-full bg-blue" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INTRO */}
      <section className="container-x py-24 md:py-36">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow md:col-span-3 reveal">Impresos de Puerto Rico</p>
          <div className="md:col-span-9">
            <h2 className="display text-[clamp(2.3rem,5.4vw,4.9rem)] leading-[1] reveal">{t.home.introTitle}</h2>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-2 reveal" style={{ "--d": "120ms" } as React.CSSProperties}>
              {t.home.introBody}
            </p>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      {svc.length > 0 && (
        <section className="container-x pb-24 md:pb-36" aria-labelledby="home-services">
          <div className="flex flex-col gap-4 border-b border-ink pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">{t.home.servicesEyebrow}</p>
              <h2 id="home-services" className="display mt-4 text-[clamp(2.75rem,6vw,5.5rem)]">
                {t.home.servicesTitle}
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              {isDemo && <span className="tag tag-pending">{t.home.servicesNote}</span>}
              <Link href={href(lang, "services")} className="group inline-flex items-center gap-2 link">
                {t.common.allServices} <span aria-hidden="true" className="arrow">→</span>
              </Link>
            </div>
          </div>
          <ol>
            {svc.map((s, i) => (
              <li key={s.id} className="border-b border-line reveal" style={{ "--d": `${(i % 4) * 60}ms` } as React.CSSProperties}>
                <Link
                  href={href(lang, "services", s.slug[lang])}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 md:grid-cols-[4rem_1.1fr_1fr_5rem_2rem] md:gap-8 md:py-6 transition-colors duration-500 hover:bg-paper-2/70"
                >
                  <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02] transition-transform duration-500 ease-[var(--ease-editorial)] md:group-hover:translate-x-2">
                    {s.name[lang]}
                  </span>
                  <span className="hidden md:block text-[0.95rem] text-muted leading-relaxed">{s.summary[lang]}</span>
                  <span className="relative hidden md:block aspect-[4/5] w-20 overflow-hidden bg-paper-2">
                    <PrintArt variant={s.art} label="" className="absolute inset-0 h-full w-full" />
                  </span>
                  <span aria-hidden="true" className="arrow justify-self-end text-xl">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* PROCESS */}
      <section className="bg-paper-2/60 border-y border-line" aria-labelledby="home-process">
        <div className="container-x py-24 md:py-32">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow">{t.home.processEyebrow}</p>
              <h2 id="home-process" className="display mt-4 text-[clamp(2.75rem,6vw,5.5rem)]">
                {t.home.processTitle}
              </h2>
            </div>
          </div>
          <ol className="mt-14 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4 border border-line">
            {t.home.processSteps.map((step, i) => (
              <li key={step.t} className="bg-paper p-7 md:p-8 reveal" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                <span className="display text-[4.5rem] leading-none text-blue">{i + 1}</span>
                <h3 className="mt-10 text-lg font-medium">{step.t}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{step.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12">
            <Link href={href(lang, "quote")} className="btn btn-primary">
              {t.home.ctaQuote} <span aria-hidden="true" className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* WORK */}
      {work.length > 0 && (
        <section className="container-x py-24 md:py-36" aria-labelledby="home-work">
          <div className="flex flex-col gap-4 border-b border-ink pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">{t.home.workEyebrow}</p>
              <h2 id="home-work" className="display mt-4 text-[clamp(2.75rem,6vw,5.5rem)]">
                {t.home.workTitle}
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              {work.some((w) => w.kind === "illustrative") && <p className="max-w-sm text-sm text-muted md:text-right">{t.common.illustrativeNote}</p>}
              <Link href={href(lang, "work")} className="group inline-flex items-center gap-2 link">
                {t.home.workAll} <span aria-hidden="true" className="arrow">→</span>
              </Link>
            </div>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
            {work.map((item, i) => (
              <div
                key={item.id}
                className={`reveal ${i === 0 ? "lg:col-span-6 lg:row-span-2" : "lg:col-span-3"} ${i === 3 ? "lg:col-start-7" : ""}`}
                style={{ "--d": `${(i % 3) * 80}ms` } as React.CSSProperties}
              >
                <WorkCard item={item} lang={lang} labels={{ illustrative: t.common.illustrative, project: t.common.project }} serviceName={svcName(item.serviceId)} tall={i === 0} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LOCATION */}
      <section className="border-t border-ink" aria-labelledby="home-location">
        <div className="container-x py-24 md:py-32">
          <p className="eyebrow">{t.home.locationEyebrow}</p>
          <h2 id="home-location" className="display mt-4 mb-14 text-[clamp(2.75rem,6vw,5.5rem)]">
            {t.home.locationTitle}
          </h2>
          <LocationBlock settings={settings} t={t} lang={lang} />
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="border-t border-ink">
        <div className="container-x py-24 md:py-36 text-center">
          <h2 className="display text-[clamp(3.25rem,10vw,9rem)] leading-[0.9] reveal">
            {t.home.closingTitle.replace(/\?$/, "")}
            <span className="text-blue">?</span>
          </h2>
          <p className="mx-auto mt-8 max-w-lg text-lg text-ink-2 reveal">{t.home.closingBody}</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row reveal">
            <Link href={quoteHref(lang)} className="btn btn-primary">
              {t.home.ctaQuote} <span aria-hidden="true" className="arrow">→</span>
            </Link>
            {showPhone && (
              <a href={telHref(settings)} className="btn btn-ghost">
                {t.home.ctaCall} · <span className="tabular-nums">{settings.phone.value.display}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
