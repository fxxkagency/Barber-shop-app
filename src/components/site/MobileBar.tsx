"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Sticky bottom bar on small screens: Call + Get a quote. */
export function MobileBar({ tel, quoteHref, callLabel, quoteLabel }: { tel: string | null; quoteHref: string; callLabel: string; quoteLabel: string }) {
  const pathname = usePathname();
  const onQuote = pathname?.startsWith(quoteHref);
  if (!tel && onQuote) return null;
  return (
    <>
      <div aria-hidden="true" className="h-[4.25rem] sm:hidden" />
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-paper/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-2 [&>*:only-child]:col-span-2">
          {tel && (
            <a href={tel} className="flex h-[4.25rem] items-center justify-center gap-2 text-[0.95rem] font-medium">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
              </svg>
              {callLabel}
            </a>
          )}
          {!onQuote && (
            <Link href={quoteHref} className="flex h-[4.25rem] items-center justify-center gap-2 bg-ink text-paper text-[0.95rem] font-medium">
              {quoteLabel} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
