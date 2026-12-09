import type { BusinessSettings } from "@/lib/content/types";
import type { Dictionary } from "@/lib/i18n";
import { fmt } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { JsonLd } from "./JsonLd";

export function faqItems(t: Dictionary, settings: BusinessSettings, lang: Locale, limits: { max: number; files: number }) {
  const base = t.faq.items.map((i) => ({ q: i.q, a: fmt(i.a, limits) }));
  const owner = settings.policies.faqs.filter((f) => f.published && f.q[lang] && f.a[lang]).map((f) => ({ q: f.q[lang], a: f.a[lang] }));
  return [...base, ...owner];
}

export function Faq({ title, items, withSchema = false }: { title: string; items: { q: string; a: string }[]; withSchema?: boolean }) {
  return (
    <section aria-labelledby="faq-title" className="grid gap-8 lg:grid-cols-12">
      <h2 id="faq-title" className="display text-[clamp(2.25rem,4vw,3.5rem)] lg:col-span-4">
        {title}
      </h2>
      <div className="lg:col-span-8 border-t border-ink">
        {items.map((i) => (
          <details key={i.q} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.075rem] [&::-webkit-details-marker]:hidden">
              {i.q}
              <span aria-hidden="true" className="relative h-3 w-3 shrink-0">
                <span className="absolute left-0 top-1/2 h-px w-3 bg-ink" />
                <span className="absolute left-1/2 top-0 h-3 w-px bg-ink transition-transform duration-300 group-open:scale-y-0" />
              </span>
            </summary>
            <p className="max-w-2xl pb-6 text-ink-2 leading-relaxed">{i.a}</p>
          </details>
        ))}
      </div>
      {withSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
          }}
        />
      )}
    </section>
  );
}
