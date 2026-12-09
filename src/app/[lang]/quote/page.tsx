import type { Metadata } from "next";
import { getDictionary, resolveLang } from "@/lib/page";
import { href } from "@/lib/i18n/routes";
import { getContent, publicServices, showField } from "@/lib/content/store";
import { uploadConfig } from "@/lib/config";
import { telHref, whatsappHref } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { Faq, faqItems } from "@/components/site/Faq";

export async function generateMetadata({ params }: PageProps<"/[lang]/quote">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "quote", title: t.meta.quote.title, description: t.meta.quote.description });
}

export default async function QuotePage({ params }: PageProps<"/[lang]/quote">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  const { settings, services } = await getContent();
  const types = publicServices(services).map((s) => ({ id: s.id, name: s.name[lang] }));
  const limits = { maxFileMb: uploadConfig.maxFileMb, maxFiles: uploadConfig.maxFiles };
  return (
    <>
      <section className="container-x pt-14 md:pt-24 pb-10">
        <p className="eyebrow fade-in">{t.quote.eyebrow}</p>
        <h1 className="display mt-6 text-[clamp(3.25rem,10vw,9rem)] overflow-hidden pb-[0.08em]">
          <span className="rise">{t.quote.title}</span>
        </h1>
      </section>
      <section className="container-x pb-24 md:pb-32">
        <div className="grid gap-14 border-t border-ink pt-10 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-8">
              <p className="text-lg leading-relaxed text-ink-2">{t.quote.intro}</p>
              <div>
                <h2 className="eyebrow">{t.quote.asideTitle}</h2>
                <ol className="mt-4 space-y-3">
                  {t.quote.asideSteps.map((s, i) => (
                    <li key={s} className="flex gap-4 border-t border-line pt-3">
                      <span className="font-mono text-xs text-blue pt-1">0{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 text-sm text-muted">{t.quote.asideNoPay}</p>
              </div>
              {showField(settings.phone.confirmed) && (
                <a href={telHref(settings)} className="btn btn-ghost w-full">
                  {t.nav.call} · <span className="tabular-nums">{settings.phone.value.display}</span>
                </a>
              )}
            </div>
          </aside>
          <div className="lg:col-span-8 relative">
            <QuoteForm
              lang={lang}
              t={{ form: t.form, quote: t.quote }}
              projectTypes={types}
              whatsappEnabled={Boolean(whatsappHref(settings))}
              limits={limits}
              privacyHref={href(lang, "privacy")}
              homeHref={href(lang, "home")}
            />
          </div>
        </div>
      </section>
      <section className="border-t border-ink">
        <div className="container-x py-20 md:py-28">
          <Faq title={t.faq.title} items={faqItems(t, settings, lang, { max: limits.maxFileMb, files: limits.maxFiles })} withSchema />
        </div>
      </section>
    </>
  );
}
