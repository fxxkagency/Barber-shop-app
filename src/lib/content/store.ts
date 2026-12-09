import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { backend } from "@/lib/backend";
import { defaultContent } from "./defaults";
import type { BusinessSettings, Service, SiteContent } from "./types";
import { isDemo } from "@/lib/config";

export const CONTENT_TAG = "site-content";

function mergeSettings(saved?: Partial<BusinessSettings>): BusinessSettings {
  return { ...defaultContent.settings, ...(saved ?? {}) } as BusinessSettings;
}

/** Uncached read (admin). */
export async function readContentFresh(): Promise<SiteContent> {
  const saved = await backend.readContent();
  return {
    settings: mergeSettings(saved.settings),
    services: saved.services ?? defaultContent.services,
    portfolio: saved.portfolio ?? defaultContent.portfolio,
  };
}

/** Cached read for public pages; invalidated by admin saves via CONTENT_TAG. */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  return readContentFresh();
}

/**
 * Services visible to the public. In live mode only CONFIRMED services are
 * published; demo mode also shows proposed ones (clearly labeled).
 */
export function publicServices(services: Service[]): Service[] {
  return services
    .filter((s) => s.status === "confirmed" || (isDemo && s.status === "proposed"))
    .sort((a, b) => a.order - b.order);
}

/** In live mode, unconfirmed business details are hidden. In demo they show with a "pending" mark. */
export function showField(confirmed: boolean) {
  return confirmed || isDemo;
}
