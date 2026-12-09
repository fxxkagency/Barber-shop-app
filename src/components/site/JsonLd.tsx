import type { BusinessSettings } from "@/lib/content/types";
import type { Locale } from "@/lib/i18n/locales";
import { siteUrl } from "@/lib/config";

const dayMap = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" } as const;

/** LocalBusiness structured data built ONLY from confirmed details. */
export function buildLocalBusiness(s: BusinessSettings, lang: Locale) {
  if (!s.name.confirmed) return null;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: s.name.value,
    url: `${siteUrl}/${lang}`,
  };
  if (s.address.confirmed) {
    const a = s.address.value;
    data.address = {
      "@type": "PostalAddress",
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.region,
      ...(a.postalCode ? { postalCode: a.postalCode } : {}),
      addressCountry: a.country,
    };
  }
  if (s.phone.confirmed) data.telephone = s.phone.value.e164;
  if (s.email.confirmed && s.email.value) data.email = s.email.value;
  if (s.hours.confirmed) {
    data.openingHoursSpecification = s.hours.days
      .filter((d) => !d.closed && d.open && d.close)
      .map((d) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayMap[d.day], opens: d.open, closes: d.close }));
  }
  const sameAs = [s.social.instagram, s.social.facebook].filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}

export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function LocalBusinessJsonLd({ settings, lang }: { settings: BusinessSettings; lang: Locale }) {
  return <JsonLd data={buildLocalBusiness(settings, lang)} />;
}
