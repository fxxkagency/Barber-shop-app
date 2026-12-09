import type { BusinessSettings } from "@/lib/content/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fullAddress, mapsLinks, telHref, whatsappHref } from "@/lib/business";
import { showField } from "@/lib/content/store";
import { Pending } from "./Pending";
import { MapEmbed } from "./MapEmbed";

export function Hours({ settings, t, lang }: { settings: BusinessSettings; t: Dictionary; lang: Locale }) {
  const h = settings.hours;
  const anySet = h.days.some((d) => d.closed || (d.open && d.close));
  if (!showField(h.confirmed) || !anySet) return <p className="text-muted">{t.common.hoursPending}</p>;
  const time = (v: string) => {
    const [hh, mm] = v.split(":").map(Number);
    return new Intl.DateTimeFormat(lang === "es" ? "es-PR" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2020, 0, 1, hh, mm));
  };
  return (
    <div>
      {!h.confirmed && <Pending label={t.common.pending} />}
      <dl className="mt-2 divide-y divide-line border-y border-line">
        {h.days.map((d) => (
          <div key={d.day} className="flex justify-between py-2 text-[0.95rem]">
            <dt>{t.common.days[d.day]}</dt>
            <dd className="tabular-nums text-ink-2">{d.closed ? t.common.closed : d.open && d.close ? `${time(d.open)} – ${time(d.close)}` : "—"}</dd>
          </div>
        ))}
      </dl>
      {h.note[lang] && <p className="mt-3 text-sm text-muted">{h.note[lang]}</p>}
    </div>
  );
}

export function LocationBlock({ settings, t, lang, headingLevel = 3 }: { settings: BusinessSettings; t: Dictionary; lang: Locale; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const links = mapsLinks(settings);
  const wa = whatsappHref(settings);
  const showAddr = showField(settings.address.confirmed);
  const showPhone = showField(settings.phone.confirmed);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-6 space-y-10">
        {showAddr && (
          <div>
            <H className="eyebrow">{t.common.address}</H>
            <address className="mt-3 not-italic display text-[clamp(2rem,4vw,3.25rem)] leading-[1]">
              {settings.address.value.street}
              <br />
              <span className="italic">{settings.address.value.city}</span>, Puerto Rico
            </address>
            {!settings.address.confirmed && <div className="mt-3"><Pending label={t.common.pending} /></div>}
            <div className="mt-6">
              <p className="eyebrow mb-3">{t.common.directions}</p>
              <ul className="flex flex-wrap gap-2">
                {(["google", "apple", "waze"] as const).map((k) => (
                  <li key={k}>
                    <a href={links[k]} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11 !px-4 text-sm">
                      {t.common[k === "google" ? "googleMaps" : k === "apple" ? "appleMaps" : "waze"]}
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only">({lang === "es" ? "abre en una pestaña nueva" : "opens in a new tab"})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <div className="grid gap-10 sm:grid-cols-2">
          {showPhone && (
            <div>
              <H className="eyebrow">{t.common.phone}</H>
              <a href={telHref(settings)} className="mt-3 block display text-[2rem] leading-none tabular-nums hover:text-blue transition-colors">
                {settings.phone.value.display}
              </a>
              {!settings.phone.confirmed && <div className="mt-3"><Pending label={t.common.pending} /></div>}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block link text-sm">
                  {t.contact.whatsappCta} ↗
                </a>
              )}
            </div>
          )}
          <div>
            <H className="eyebrow">{t.common.hours}</H>
            <div className="mt-3">
              <Hours settings={settings} t={t} lang={lang} />
            </div>
          </div>
        </div>
        {settings.email.confirmed && settings.email.value && (
          <div>
            <H className="eyebrow">{t.common.email}</H>
            <a href={`mailto:${settings.email.value}`} className="mt-3 inline-block link text-lg">
              {settings.email.value}
            </a>
          </div>
        )}
      </div>
      {showAddr && (
        <div className="lg:col-span-6">
          <MapEmbed src={links.embed} label={t.common.showMap} title={`${t.common.mapTitle} — ${fullAddress(settings)}`} />
        </div>
      )}
    </div>
  );
}
