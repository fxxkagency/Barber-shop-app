"use client";

import { useState } from "react";

/** Click-to-load map: no third-party requests until the visitor asks for it. */
export function MapEmbed({ src, label, title }: { src: string; label: string; title: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden border border-line bg-paper-2">
      {show ? (
        <iframe src={src} title={title} className="absolute inset-0 h-full w-full grayscale-[0.6] contrast-[1.05]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <button type="button" onClick={() => setShow(true)} className="group absolute inset-0 flex flex-col items-center justify-center gap-4">
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-ink/12" preserveAspectRatio="none" viewBox="0 0 400 300">
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 34} y1="0" x2={i * 34 - 40} y2="300" stroke="currentColor" />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 34} x2="400" y2={i * 34 + 22} stroke="currentColor" />
            ))}
          </svg>
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-blue text-white transition-transform duration-500 group-hover:scale-110">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          </span>
          <span className="relative btn btn-ghost !min-h-11 bg-paper">{label}</span>
        </button>
      )}
    </div>
  );
}
