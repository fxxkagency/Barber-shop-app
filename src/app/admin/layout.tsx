import type { Metadata } from "next";
import "../globals.css";
import { fontVars } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Panel — Impresos de Puerto Rico", template: "%s — Panel" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="es-PR" className={fontVars}>
      <body className="min-h-dvh bg-paper">{children}</body>
    </html>
  );
}
