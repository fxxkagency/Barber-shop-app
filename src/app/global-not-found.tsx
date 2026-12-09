import type { Metadata } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "404 — Impresos de Puerto Rico",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="es-PR" className={fontVars}>
      <body className="min-h-dvh flex items-center">
        <main className="container-x py-24">
          <p className="eyebrow">Error 404</p>
          <h1 className="display mt-6 text-[clamp(3.5rem,11vw,9rem)]">
            Página no encontrada<span className="text-blue">.</span>
          </h1>
          <p lang="en" className="mt-2 display italic text-[clamp(1.75rem,4vw,3rem)] text-muted">Page not found.</p>
          {/* Plain links on purpose: this page renders outside the app layouts. */}
          {/* eslint-disable @next/next/no-html-link-for-pages */}
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="/es" className="btn btn-primary">Ir al inicio</a>
            <a href="/en" lang="en" className="btn btn-ghost">Go to home</a>
          </div>
        </main>
      </body>
    </html>
  );
}
