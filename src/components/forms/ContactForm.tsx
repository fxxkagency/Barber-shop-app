"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { contactSchema, issuesToFieldErrors, type FieldErrors } from "@/lib/requests/schema";
import { Field } from "./fields";

export function ContactForm({ lang, t }: { lang: Locale; t: Pick<Dictionary, "form" | "contactForm" | "quote"> }) {
  const empty = { name: "", email: "", phone: "", message: "", website: "" };
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const E = t.form.errors as Record<string, string>;
  const msg = (c?: string) => (c ? E[c] ?? E.invalid : undefined);
  const set = (k: keyof typeof empty, val: string) => {
    setV((p) => ({ ...p, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError(null);
    const parsed = contactSchema.safeParse({ ...v, kind: "contact", locale: lang });
    if (!parsed.success) {
      const errs = issuesToFieldErrors(parsed.error.issues);
      setErrors(errs);
      setFormError(t.form.errorSummary);
      const first = ["name", "email", "phone", "message"].find((k) => errs[k]);
      if (first) requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) setRef(data.reference);
      else {
        if (data.errors) setErrors(data.errors);
        setFormError(data.error ? msg(data.error) ?? E.server : data.errors ? t.form.errorSummary : E.server);
      }
    } catch {
      setFormError(navigator.onLine ? E.server : E.network);
    } finally {
      setBusy(false);
    }
  }

  if (ref) {
    return (
      <div role="status" aria-live="polite" className="border-t border-ink pt-8">
        <h3 className="display text-[2.75rem] leading-none">{t.contactForm.successTitle}</h3>
        <p className="mt-4 text-lg text-ink-2">{t.contactForm.successBody}</p>
        <p className="mt-6 eyebrow">{t.quote.success.reference}</p>
        <p className="mt-2 font-mono text-2xl text-blue tracking-[0.06em]">{ref}</p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => { setRef(null); setV(empty); }}>
          {t.contactForm.another}
        </button>
      </div>
    );
  }

  const req = { requiredLabel: t.form.required, optionalLabel: t.form.optional };
  return (
    <form noValidate onSubmit={onSubmit} aria-busy={busy} className="space-y-6">
      {formError && <div role="alert" className="border border-error bg-error/5 px-5 py-4 text-error">{formError}</div>}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={t.contactForm.name} name="name" required error={msg(errors.name)} {...req}>
          {(p) => <input {...p} className="field-input" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={120} />}
        </Field>
        <Field label={t.contactForm.email} name="email" required error={msg(errors.email)} {...req}>
          {(p) => <input {...p} type="email" className="field-input" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} maxLength={200} />}
        </Field>
      </div>
      <Field label={t.contactForm.phone} name="phone" error={msg(errors.phone)} {...req}>
        {(p) => <input {...p} type="tel" className="field-input" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} maxLength={30} />}
      </Field>
      <Field label={t.contactForm.message} name="message" required error={msg(errors.message)} {...req}>
        {(p) => <textarea {...p} rows={5} className="field-input resize-y" value={v.message} onChange={(e) => set("message", e.target.value)} maxLength={3000} />}
      </Field>
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={busy}>
        {busy ? t.form.submitting : t.contactForm.submit}
        {!busy && <span aria-hidden="true" className="arrow">→</span>}
      </button>
    </form>
  );
}
