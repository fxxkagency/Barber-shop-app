import type { Metadata } from "next";
import { getDictionary, resolveLang } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { isDemo } from "@/lib/config";
import { PageHead } from "@/components/site/PageHead";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "privacy", title: t.meta.privacy.title, description: t.meta.privacy.description });
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return (
    <>
      <PageHead eyebrow={t.footer.privacy} title={t.privacy.title} />
      <section className="container-x pb-28">
        <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-ink-2">
          {isDemo && <p className="tag tag-pending whitespace-normal !leading-snug">{t.privacy.draft}</p>}
          {t.privacy.body.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
        </div>
      </section>
    </>
  );
}
