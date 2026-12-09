import type { Locale } from "@/lib/i18n/locales";

export type L10n = Record<Locale, string>;
export type L10nList = Record<Locale, string[]>;

export type ArtVariant =
  | "business-cards"
  | "flyers"
  | "posters"
  | "menus"
  | "stickers"
  | "stationery"
  | "invitations"
  | "signs";

export type ServiceStatus = "proposed" | "confirmed" | "hidden";

export interface ServiceSpec {
  label: L10n;
  value: L10n;
}

export interface Service {
  id: string;
  slug: L10n;
  status: ServiceStatus;
  name: L10n;
  summary: L10n;
  description: L10n;
  uses: L10nList;
  /** Specifications supplied by the owner. Empty until confirmed. */
  specs: ServiceSpec[];
  art: ArtVariant;
  order: number;
}

export interface Confirmable<T> {
  value: T;
  confirmed: boolean;
}

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export interface DayHours {
  day: DayKey;
  closed: boolean;
  open: string; // "08:00"
  close: string; // "17:00"
}

export interface BusinessSettings {
  name: Confirmable<string>;
  address: Confirmable<{ street: string; city: string; region: string; postalCode: string; country: string }>;
  phone: Confirmable<{ display: string; e164: string }>;
  email: Confirmable<string>;
  whatsapp: { enabled: boolean; confirmed: boolean; e164: string };
  hours: { confirmed: boolean; days: DayHours[]; note: L10n };
  pickup: L10n;
  about: { intro: L10n; story: L10n; storyPublished: boolean };
  social: { instagram: string; facebook: string };
  /** Real policies for FAQs. Leave empty until the owner supplies them. */
  policies: { faqs: { q: L10n; a: L10n; published: boolean }[] };
}

export interface PortfolioItem {
  id: string;
  kind: "illustrative" | "project";
  serviceId: string | null;
  title: L10n;
  description: L10n;
  alt: L10n;
  art?: ArtVariant;
  image?: { url: string; width: number; height: number };
  /** For kind = project: owner confirmed this is real shop work and may be shown. */
  permissionConfirmed: boolean;
  published: boolean;
  order: number;
}

export interface SiteContent {
  settings: BusinessSettings;
  services: Service[];
  portfolio: PortfolioItem[];
}
