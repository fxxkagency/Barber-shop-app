import Image from "next/image";
import type { PortfolioItem } from "@/lib/content/types";
import type { Locale } from "@/lib/i18n/locales";
import { PrintArt } from "@/components/art/PrintArt";

export function WorkCard({
  item,
  lang,
  labels,
  serviceName,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  tall = false,
}: {
  item: PortfolioItem;
  lang: Locale;
  labels: { illustrative: string; project: string };
  serviceName?: string;
  sizes?: string;
  tall?: boolean;
}) {
  return (
    <figure className="group">
      <div className={`relative overflow-hidden bg-paper-2 ${tall ? "aspect-[4/5] lg:aspect-[4/5.6]" : "aspect-[4/5]"}`}>
        {item.image ? (
          <Image src={item.image.url} alt={item.alt[lang]} fill sizes={sizes} className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-editorial)] group-hover:scale-[1.03]" />
        ) : item.art ? (
          <PrintArt variant={item.art} label={item.alt[lang]} className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-editorial)] group-hover:scale-[1.03]" />
        ) : null}
        <span className="absolute left-3 top-3 tag bg-paper/90 !border-transparent text-ink">
          {item.kind === "illustrative" ? labels.illustrative : labels.project}
        </span>
      </div>
      <figcaption className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-3">
        <div>
          <p className="text-[1.05rem] leading-snug">{item.title[lang]}</p>
          {item.description[lang] && <p className="mt-1 text-sm text-muted">{item.description[lang]}</p>}
        </div>
        {serviceName && <span className="eyebrow shrink-0 pt-1">{serviceName}</span>}
      </figcaption>
    </figure>
  );
}
