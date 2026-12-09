import "server-only";

/**
 * Central runtime configuration. Everything that differs between demo,
 * preview and live deployments is read here.
 */

export type SiteMode = "demo" | "live";

function bool(v: string | undefined) {
  return v === "1" || v?.toLowerCase() === "true";
}

export const siteMode: SiteMode = process.env.NEXT_PUBLIC_SITE_MODE === "live" ? "live" : "demo";
export const isDemo = siteMode === "demo";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/**
 * Search engines may index the site only when explicitly allowed AND this is a
 * production (non-preview) deployment in live mode.
 */
export const isIndexable =
  bool(process.env.SITE_INDEXABLE) &&
  siteMode === "live" &&
  (process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true);

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  artworkBucket: process.env.SUPABASE_ARTWORK_BUCKET || "artwork",
  portfolioBucket: process.env.SUPABASE_PORTFOLIO_BUCKET || "portfolio",
};

/** Supabase is used when all credentials are present; otherwise the local demo store. */
export const backendKind: "supabase" | "local" =
  supabaseConfig.url && supabaseConfig.anonKey && supabaseConfig.serviceRoleKey ? "supabase" : "local";

export const uploadConfig = {
  maxFileMb: Number(process.env.UPLOAD_MAX_FILE_MB || 25),
  maxFiles: Number(process.env.UPLOAD_MAX_FILES || 5),
  portfolioMaxMb: Number(process.env.PORTFOLIO_MAX_MB || 4),
};

export const emailConfig = {
  resendApiKey: process.env.RESEND_API_KEY || "",
  from: process.env.EMAIL_FROM || "",
  notifyTo: (process.env.NOTIFY_EMAIL || "").split(",").map((s) => s.trim()).filter(Boolean),
  sendCustomerConfirmation: bool(process.env.SEND_CUSTOMER_CONFIRMATION),
};
export const emailConfigured = Boolean(emailConfig.resendApiKey && emailConfig.from && emailConfig.notifyTo.length);

export function appSecret(): string {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-insecure-secret-change-me-0000000000";
  throw new Error("APP_SECRET (32+ characters) must be set in production.");
}

export const demoAdminPassword = process.env.ADMIN_DEMO_PASSWORD || "";
