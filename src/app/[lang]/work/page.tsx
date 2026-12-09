import type { Metadata } from "next";
import { getDictionary, resolveLang } from "@/lib/page";
import { getContent, publicServices } from "@/lib/content/store";
import { pageMetadata } from "@/lib/seo";
import { PageHead } from "@/components/site/PageHead";
import { Gallery } from "@/components/site/Gallery";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  return pageMetadata({ lang, key: "work", title: t.meta.work.title, description: t.meta.work.description });
}

export default async function WorkPage({ params }: PageProps<"/[lang]/work">) {
  const lang = await resolveLang(params);
  const t = getDictionary(lang);
  const { portfolio, services } = await getContent();
  const svc = publicServices(services);
  const items = portfolio.filter((p) => p.published && (!p.serviceId || svc.some((s) => s.id === p.serviceId))).sort((a, b) => a.order - b.order);
  const filters = svc.filter((s) => items.some((i) => i.serviceId === s.id)).map((s) => ({ id: s.id, name: s.name[lang] }));
  return (
    <>
      <PageHead eyebrow={t.work.eyebrow} title={t.work.title} intro={t.work.intro}>
        {items.some((i) => i.kind === "illustrative") && <p className="max-w-xs text-sm text-muted md:text-right">{t.common.illustrativeNote}</p>}
      </PageHead>
      <section className="container-x pb-24 md:pb-36">
        <Gallery
          items={items}
          filters={filters}
          lang={lang}
          labels={{ all: t.work.all, filter: t.work.filterLabel, empty: t.work.empty, illustrative: t.common.illustrative, project: t.common.project }}
        />
      </section>
    </>
  );
}
