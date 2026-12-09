"use client";

import { useState } from "react";
import type { PortfolioItem } from "@/lib/content/types";
import type { Locale } from "@/lib/i18n/locales";
import { WorkCard } from "./WorkCard";

export function Gallery({
  items,
  filters,
  lang,
  labels,
}: {
  items: PortfolioItem[];
  filters: { id: string; name: string }[];
  lang: Locale;
  labels: { all: string; filter: string; empty: string; illustrative: string; project: string };
}) {
  const [active, setActive] = useState<string>("all");
  const shown = active === "all" ? items : items.filter((i) => i.serviceId === active);
  const names = Object.fromEntries(filters.map((f) => [f.id, f.name]));
  return (
    <>
      <div role="group" aria-label={labels.filter} className="-mx-1 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        {[{ id: "all", name: labels.all }, ...filters].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={active === f.id}
            onClick={() => setActive(f.id)}
            className="choice shrink-0 !rounded-none aria-pressed:bg-ink aria-pressed:text-paper aria-pressed:border-ink"
          >
            {f.name}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length}</p>
      {shown.length === 0 ? (
        <p className="mt-16 text-muted">{labels.empty}</p>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.id}>
              <WorkCard item={item} lang={lang} labels={labels} serviceName={item.serviceId ? names[item.serviceId] : undefined} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
