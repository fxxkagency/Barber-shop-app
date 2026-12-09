import { z } from "zod";

/**
 * Shared (client + server) validation. Messages are error CODES that the UI
 * translates via the dictionary (`form.errors.<code>`).
 */

export const contactMethods = ["email", "phone", "text", "whatsapp"] as const;
export const sidesOptions = ["single", "double", "na", "unsure"] as const;
export const colorOptions = ["full", "bw", "brand", "unsure"] as const;
export const requestStatuses = ["new", "reviewing", "quoted", "approved", "in_production", "ready", "completed", "archived"] as const;
export type RequestStatus = (typeof requestStatuses)[number];

const PHONE_DIGITS = /^\+?[\d\s().-]{7,25}$/;

/** Today's date (YYYY-MM-DD) in Puerto Rico. */
export function todayInPR(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Puerto_Rico", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const optionalText = (max: number) => z.string().trim().max(max, "too_long").optional().default("");

export const uploadRefSchema = z.object({ id: z.string().uuid(), token: z.string().min(10).max(500) });

export const quoteSchema = z
  .object({
    kind: z.literal("quote"),
    locale: z.enum(["es", "en"]),
    name: z.string().trim().min(2, "required").max(120, "too_long"),
    business: optionalText(160),
    email: z.string().trim().min(1, "required").max(200, "too_long").pipe(z.email("email")),
    phone: optionalText(30),
    preferredContact: z.enum(contactMethods, { message: "required" }),
    projectType: z.string().trim().min(1, "required").max(80),
    projectOther: optionalText(160),
    quantity: optionalText(60),
    quantityUnsure: z.boolean().default(false),
    dimensions: optionalText(120),
    dimensionsUnsure: z.boolean().default(false),
    material: optionalText(200),
    materialUnsure: z.boolean().default(false),
    sides: z.union([z.enum(sidesOptions), z.literal("")]).default(""),
    color: z.union([z.enum(colorOptions), z.literal("")]).default(""),
    neededBy: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date"), z.literal("")]).default(""),
    notes: optionalText(3000),
    uploads: z.array(uploadRefSchema).max(20, "too_many_files").default([]),
    website: z.string().max(0, "spam").optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (["phone", "text", "whatsapp"].includes(v.preferredContact) && !v.phone) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "phone_required" });
    }
    if (v.phone && !PHONE_DIGITS.test(v.phone)) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
    }
    if (v.projectType === "other" && !v.projectOther) {
      ctx.addIssue({ code: "custom", path: ["projectOther"], message: "required" });
    }
    if (v.neededBy && v.neededBy < todayInPR()) {
      ctx.addIssue({ code: "custom", path: ["neededBy"], message: "date_past" });
    }
  });

export const contactSchema = z
  .object({
    kind: z.literal("contact"),
    locale: z.enum(["es", "en"]),
    name: z.string().trim().min(2, "required").max(120, "too_long"),
    email: z.string().trim().min(1, "required").max(200, "too_long").pipe(z.email("email")),
    phone: optionalText(30),
    message: z.string().trim().min(5, "required").max(3000, "too_long"),
    website: z.string().max(0, "spam").optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (v.phone && !PHONE_DIGITS.test(v.phone)) ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
  });

export type QuoteInput = z.infer<typeof quoteSchema>;
export type ContactInput = z.infer<typeof contactSchema>;

export type FieldErrors = Record<string, string>;

export function issuesToFieldErrors(issues: z.core.$ZodIssue[]): FieldErrors {
  const out: FieldErrors = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "_form");
    if (out[key]) continue;
    const msg = i.message;
    // zod's own codes (invalid_type, etc.) collapse to a generic "invalid"
    out[key] = /^[a-z_]+$/.test(msg) && msg.length < 30 ? msg : "invalid";
  }
  return out;
}
