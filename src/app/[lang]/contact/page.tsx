import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, resolveLang } from "@/lib/page";
import { href } from "@/lib/i18n/routes";
import { getContent } from "@/lib/content/store";
import { isDemo, uploadConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { PageHead } from "@/components/site/PageHead";
import { LocationBlock } from "@/components/site/Location";
import { ContactForm } from "@/components/forms/ContactForm";
import { Faq, faqItems } from "@/components/site/Faq";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "contact", title: t.meta.contact.title, description: t.meta.contact.description });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  const { settings } = await getContent();
  const pickup = settings.pickup[lang];
  return (
    <>
      <PageHead eyebrow={t.contact.eyebrow} title={t.contact.title} intro={t.contact.intro}>
        <Link href={href(lang, "quote")} className="btn btn-primary">
          {t.nav.quoteLong} <span aria-hidden="true" className="arrow">→</span>
        </Link>
      </PageHead>
      <section className="container-x pb-24">
        <h2 className="sr-only">{settings.name.value}</h2>
        <LocationBlock settings={settings} t={t} lang={lang} />
        {(pickup || isDemo) && (
          <div className="mt-16 grid gap-6 border-t border-ink pt-6 md:grid-cols-12">
            <h3 className="eyebrow md:col-span-3">{t.contact.pickupTitle}</h3>
            <div className="md:col-span-9">
              {pickup ? <p className="max-w-2xl text-lg leading-relaxed">{pickup}</p> : <p className="tag tag-pending whitespace-normal !leading-snug">{t.contact.pickupPending}</p>}
            </div>
          </div>
        )}
      </section>
      <section className="border-t border-ink bg-paper-2/60">
        <div className="container-x py-20 md:py-28 grid gap-12 lg:grid-cols-12">
          <h2 className="display text-[clamp(2.5rem,5vw,4.5rem)] lg:col-span-4">{t.contact.formTitle}</h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm lang={lang} t={{ form: t.form, contactForm: t.contactForm, quote: t.quote }} />
          </div>
        </div>
      </section>
      <section className="border-t border-ink">
        <div className="container-x py-20 md:py-28">
          <Faq title={t.faq.title} items={faqItems(t, settings, lang, { max: uploadConfig.maxFileMb, files: uploadConfig.maxFiles })} />
        </div>
      </section>
    </>
  );
}
