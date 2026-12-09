import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const indexable =
  ["1", "true"].includes((process.env.SITE_INDEXABLE || "").toLowerCase()) &&
  process.env.NEXT_PUBLIC_SITE_MODE === "live" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");

// Spanish URLs are localized; internally every route lives under the English key.
const esSlugs: [string, string][] = [
  ["servicios", "services"],
  ["cotizacion", "quote"],
  ["trabajos", "work"],
  ["nosotros", "about"],
  ["contacto", "contact"],
  ["privacidad", "privacy"],
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
    localPatterns: [{ pathname: "/api/media/**" }, { pathname: "/**" }],
  },
  async redirects() {
    return [
      { source: "/", destination: "/es", permanent: false },
      // English keys under /es redirect to the Spanish slug (avoid duplicate URLs)
      ...esSlugs.flatMap(([es, en]) => [
        { source: `/es/${en}`, destination: `/es/${es}`, permanent: true },
        { source: `/es/${en}/:path*`, destination: `/es/${es}/:path*`, permanent: true },
      ]),
    ];
  },
  async rewrites() {
    return esSlugs.flatMap(([es, en]) => [
      { source: `/es/${es}`, destination: `/es/${en}` },
      { source: `/es/${es}/:path*`, destination: `/es/${en}/:path*` },
    ]);
  },
  async headers() {
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: indexable ? security : [...security, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
