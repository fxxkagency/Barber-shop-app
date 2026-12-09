import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, resolveLang } from "@/lib/page";
import { href } from "@/lib/i18n/routes";
import { getContent } from "@/lib/content/store";
import { isDemo } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { PageHead } from "@/components/site/PageHead";
import { PrintArt } from "@/components/art/PrintArt";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "about", title: t.meta.about.title, description: t.meta.about.description });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  const { settings } = await getContent();
  const story = settings.about.storyPublished ? settings.about.story[lang] : "";
  return (
    <>
      <PageHead eyebrow={t.about.eyebrow} title={t.about.title} />
      <section className="container-x pb-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="display text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.08] reveal">{settings.about.intro[lang]}</p>
            {(story || isDemo) && (
              <div className="mt-16 reveal">
                <h2 className="eyebrow border-b border-ink pb-3">{t.about.storyTitle}</h2>
                {story ? (
                  <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink-2">
                    {story.split(/\n{2,}/).map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                  </div>
                ) : (
                  <p className="mt-6 tag tag-pending whitespace-normal !leading-snug">{t.about.storyPending}</p>
                )}
              </div>
            )}
          </div>
          <figure className="lg:col-span-4 lg:col-start-9 reveal">
            <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
              <PrintArt variant="stationery" label={t.common.illustrative} className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 eyebrow">{t.common.illustrative}</figcaption>
          </figure>
        </div>
      </section>
      <section className="border-t border-ink bg-paper-2/60">
        <div className="container-x py-20 md:py-28">
          <h2 className="display text-[clamp(2.5rem,5vw,4.5rem)]">{t.about.valuesTitle}</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {t.about.values.map((v, i) => (
              <li key={v.t} className="border-t border-ink pt-5 reveal" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                <span className="font-mono text-xs text-blue">0{i + 1}</span>
                <h3 className="mt-4 text-xl font-medium">{v.t}</h3>
                <p className="mt-3 leading-relaxed text-muted">{v.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <Link href={href(lang, "quote")} className="btn btn-primary">
              {t.about.cta} <span aria-hidden="true" className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
