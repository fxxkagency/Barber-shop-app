import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, localeTag, locales, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { getContent, publicServices, showField } from "@/lib/content/store";
import { isDemo, isIndexable, siteUrl } from "@/lib/config";
import { telHref } from "@/lib/business";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { DemoBanner } from "@/components/site/DemoBanner";
import { RevealObserver } from "@/components/site/RevealObserver";
import { ArtDefs } from "@/components/art/PrintArt";
import { LocalBusinessJsonLd } from "@/components/site/JsonLd";
import type { SlugMap } from "@/components/site/LangSwitch";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.meta.home.title, template: `%s — ${t.meta.siteName}` },
    description: t.meta.home.description,
    applicationName: t.meta.siteName,
    robots: isIndexable ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } },
    formatDetection: { telephone: true, address: true },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: l } = await params;
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const t = getDictionary(lang);
  const { settings, services } = await getContent();

  const slugMap: SlugMap = { es: {}, en: {} };
  for (const s of publicServices(services)) {
    slugMap.es[s.slug.es] = s.slug.en;
    slugMap.en[s.slug.en] = s.slug.es;
  }
  const phoneVisible = showField(settings.phone.confirmed);
  const tel = phoneVisible ? telHref(settings) : null;

  return (
    <html lang={localeTag[lang]} className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-paper">
          {t.nav.skip}
        </a>
        <ArtDefs />
        {isDemo && <DemoBanner text={t.common.demoBanner} />}
        <Header lang={lang} nav={t.nav} siteName={settings.name.value} tel={tel} phoneDisplay={phoneVisible ? settings.phone.value.display : null} slugMap={slugMap} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} t={t} settings={settings} />
        <MobileBar tel={tel} quoteHref={href(lang, "quote")} callLabel={t.nav.call} quoteLabel={t.nav.quote} />
        <RevealObserver />
        <LocalBusinessJsonLd settings={settings} lang={lang} />
      </body>
    </html>
  );
}
