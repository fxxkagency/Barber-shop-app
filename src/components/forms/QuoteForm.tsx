"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fmt } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { colorOptions, contactMethods, issuesToFieldErrors, quoteSchema, sidesOptions, todayInPR, type FieldErrors } from "@/lib/requests/schema";
import { Choices, Field, NotSure } from "./fields";

type FileItem = {
  key: string;
  file: File;
  status: "ready" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
  ref?: { id: string; token: string };
};

const ALLOWED = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" } as const;

const initial = {
  name: "",
  business: "",
  email: "",
  phone: "",
  preferredContact: "" as "" | (typeof contactMethods)[number],
  projectType: "",
  projectOther: "",
  quantity: "",
  quantityUnsure: false,
  dimensions: "",
  dimensionsUnsure: false,
  material: "",
  materialUnsure: false,
  sides: "" as "" | (typeof sidesOptions)[number],
  color: "" as "" | (typeof colorOptions)[number],
  neededBy: "",
  notes: "",
  website: "",
};
type Values = typeof initial;
const DRAFT_KEY = "ipr-quote-draft";

function putWithProgress(url: string, file: File, headers: Record<string, string>, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(String(xhr.status))));
    xhr.onerror = () => reject(new Error("network"));
    xhr.send(file);
  });
}

export function QuoteForm({
  lang,
  t,
  projectTypes,
  whatsappEnabled,
  limits,
  privacyHref,
  homeHref,
}: {
  lang: Locale;
  t: Pick<Dictionary, "form" | "quote">;
  projectTypes: { id: string; name: string }[];
  whatsappEnabled: boolean;
  limits: { maxFileMb: number; maxFiles: number };
  privacyHref: string;
  homeHref: string;
}) {
  const [v, setV] = useState<Values>(initial);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "submitting">("idle");
  const [done, setDone] = useState<null | { reference: string; files: number; emailSent: boolean }>(null);
  const [dragOver, setDragOver] = useState(false);
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  const E = t.form.errors;
  const msg = (code?: string) => (code ? fmt((E as Record<string, string>)[code] ?? E.invalid, { max: limits.maxFileMb, files: limits.maxFiles }) : undefined);
  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    if (errors[k as string]) setErrors((e) => ({ ...e, [k as string]: "" }));
  };

  // Restore draft (session only) and preselect service from ?s=
  useEffect(() => {
    let next = { ...initial };
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) next = { ...next, ...JSON.parse(raw), website: "" };
    } catch {}
    const s = new URLSearchParams(window.location.search).get("s");
    if (s && (s === "other" || projectTypes.some((p) => p.id === s))) next.projectType = s;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setV(next);
    setMinDate(todayInPR());
    loaded.current = true;
  }, [projectTypes]);
  useEffect(() => {
    if (!loaded.current || done) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(v));
    } catch {}
  }, [v, done]);

  const successRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!done) return;
    const el = successRef.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 140;
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" as ScrollBehavior });
    el.focus({ preventScroll: true });
  }, [done]);

  const contactOpts = useMemo(
    () => contactMethods.filter((m) => m !== "whatsapp" || whatsappEnabled).map((m) => ({ value: m, label: t.quote.options.contact[m] })),
    [whatsappEnabled, t],
  );

  function addFiles(list: FileList | File[]) {
    const incoming = Array.from(list);
    setErrors((e) => ({ ...e, uploads: "" }));
    setFiles((prev) => {
      const out = [...prev];
      for (const file of incoming) {
        if (out.length >= limits.maxFiles) {
          setErrors((e) => ({ ...e, uploads: "too_many_files" }));
          break;
        }
        const ext = file.name.toLowerCase().split(".").pop() as keyof typeof ALLOWED;
        let error: string | undefined;
        if (!ALLOWED[ext] || (file.type && file.type !== ALLOWED[ext])) error = "file_type";
        else if (file.size === 0) error = "file_empty";
        else if (file.size > limits.maxFileMb * 1024 * 1024) error = "file_size";
        out.push({ key: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`, file, status: error ? "error" : "ready", progress: 0, error });
      }
      return out;
    });
  }

  function focusFirstError(errs: FieldErrors) {
    const order = ["name", "email", "phone", "preferredContact", "projectType", "projectOther", "quantity", "dimensions", "material", "neededBy", "notes", "uploads"];
    const first = order.find((k) => errs[k]);
    if (first) document.getElementById(`f-${first}`)?.focus({ preventScroll: false });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phase !== "idle") return;
    setFormError(null);

    const payload = {
      ...v,
      kind: "quote" as const,
      locale: lang,
      quantity: v.quantityUnsure ? "" : v.quantity,
      dimensions: v.dimensionsUnsure ? "" : v.dimensions,
      material: v.materialUnsure ? "" : v.material,
      uploads: [] as { id: string; token: string }[],
    };
    const parsed = quoteSchema.safeParse(payload);
    const errs = parsed.success ? {} : issuesToFieldErrors(parsed.error.issues);
    if (files.some((f) => f.status === "error")) errs.uploads = files.find((f) => f.status === "error")?.error || "file_type";
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      setFormError(t.form.errorSummary);
      requestAnimationFrame(() => focusFirstError(errs));
      return;
    }

    // 1) Upload files to private storage (only those not uploaded yet)
    const refs: { id: string; token: string }[] = [];
    if (files.length) {
      setPhase("uploading");
      for (const item of files) {
        if (item.ref) {
          refs.push(item.ref);
          continue;
        }
        const update = (patch: Partial<FileItem>) => setFiles((p) => p.map((f) => (f.key === item.key ? { ...f, ...patch } : f)));
        update({ status: "uploading", progress: 0, error: undefined });
        try {
          const init = await fetch("/api/uploads", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ name: item.file.name, type: item.file.type, size: item.file.size }),
          });
          const data = await init.json().catch(() => ({}));
          if (!init.ok) throw new Error(data.error || "upload_failed");
          await putWithProgress(data.url, item.file, data.headers, (p) => update({ progress: p }));
          const ref = { id: data.id as string, token: data.token as string };
          update({ status: "done", progress: 1, ref });
          refs.push(ref);
        } catch (err) {
          const code = err instanceof Error && /^[a-z_]+$/.test(err.message) ? err.message : navigator.onLine ? "upload_failed" : "network";
          update({ status: "error", error: code === "network" ? "upload_failed" : code });
          setErrors((x) => ({ ...x, uploads: code }));
          setFormError(msg(code) ?? null);
          setPhase("idle");
          return;
        }
      }
    }

    // 2) Store the request — success is shown only after the server confirms it was saved
    setPhase("submitting");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...parsed.data, uploads: refs }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.reference) {
        try {
          sessionStorage.removeItem(DRAFT_KEY);
        } catch {}
        setDone({ reference: data.reference, files: data.files ?? refs.length, emailSent: Boolean(data.emailSent) });
      } else {
        if (data.errors) {
          setErrors(data.errors);
          requestAnimationFrame(() => focusFirstError(data.errors));
        }
        if (data.errors?.uploads) {
          // Server rejected a file: force re-upload next time
          setFiles((p) => p.map((f) => ({ ...f, ref: undefined, status: "ready", progress: 0 })));
        }
        setFormError(data.error ? (msg(data.error) ?? E.server) : data.errors ? t.form.errorSummary : E.server);
      }
    } catch {
      setFormError(navigator.onLine ? E.server : E.network);
    } finally {
      setPhase("idle");
    }
  }

  if (done) {
    return (
      <div ref={topRef} className="scroll-mt-28" role="status" aria-live="polite">
        <p className="eyebrow !text-blue">{t.quote.success.eyebrow}</p>
        <h2 ref={successRef} tabIndex={-1} className="display mt-5 text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.95] outline-none">{t.quote.success.title}</h2>
        <div className="mt-10 border-y border-ink py-8">
          <p className="eyebrow">{t.quote.success.reference}</p>
          <p className="mt-3 font-mono text-[clamp(1.75rem,5vw,3rem)] tracking-[0.06em] text-blue tabular-nums select-all">{done.reference}</p>
          <p className="mt-3 text-sm text-muted">{t.quote.success.referenceHelp}</p>
        </div>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-2">{t.quote.success.next}</p>
        {done.files > 0 && <p className="mt-3 text-ink-2">{fmt(t.quote.success.files, { n: done.files })}</p>}
        {!done.emailSent && <p className="mt-6 tag tag-pending whitespace-normal !leading-snug">{t.quote.success.demoEmail}</p>}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={homeHref} className="btn btn-primary">
            {t.quote.success.home}
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setDone(null);
              setV({ ...initial });
              setFiles([]);
              setErrors({});
            }}
          >
            {t.quote.success.another}
          </button>
        </div>
      </div>
    );
  }

  const F = t.quote.fields;
  const req = { requiredLabel: t.form.required, optionalLabel: t.form.optional };
  const busy = phase !== "idle";
  const section = (n: number, title: string) => (
    <div className="flex items-baseline gap-4 border-b border-ink pb-3">
      <span className="font-mono text-xs text-blue">0{n}</span>
      <h2 className="text-xl font-medium tracking-[-0.01em]">{title}</h2>
    </div>
  );
  const fileHelpId = "files-help";

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-busy={busy} className="space-y-16">
      <div ref={topRef} className="scroll-mt-28" />
      {formError && (
        <div role="alert" className="border border-error bg-error/5 px-5 py-4 text-error">
          {formError}
        </div>
      )}

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
        </label>
      </div>

      <section className="space-y-6">
        {section(1, t.quote.sections.contact)}
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={F.name} name="name" required error={msg(errors.name)} {...req}>
            {(p) => <input {...p} className="field-input" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={120} />}
          </Field>
          <Field label={F.business} name="business" error={msg(errors.business)} {...req}>
            {(p) => <input {...p} className="field-input" autoComplete="organization" value={v.business} onChange={(e) => set("business", e.target.value)} maxLength={160} />}
          </Field>
          <Field label={F.email} name="email" required error={msg(errors.email)} {...req}>
            {(p) => <input {...p} type="email" inputMode="email" className="field-input" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} maxLength={200} />}
          </Field>
          <Field label={F.phone} name="phone" required={["phone", "text", "whatsapp"].includes(v.preferredContact)} error={msg(errors.phone)} {...req}>
            {(p) => <input {...p} type="tel" inputMode="tel" className="field-input" autoComplete="tel" placeholder="787-000-0000" value={v.phone} onChange={(e) => set("phone", e.target.value)} maxLength={30} />}
          </Field>
        </div>
        <Choices name="preferredContact" legend={`${F.preferredContact} *`} options={contactOpts} value={v.preferredContact} onChange={(x) => set("preferredContact", x)} error={msg(errors.preferredContact)} />
      </section>

      <section className="space-y-6">
        {section(2, t.quote.sections.project)}
        <Field label={F.projectType} name="projectType" required error={msg(errors.projectType)} {...req}>
          {(p) => (
            <select {...p} className="field-input" value={v.projectType} onChange={(e) => set("projectType", e.target.value)}>
              <option value="">{F.projectTypePlaceholder}</option>
              {projectTypes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
              <option value="other">{t.quote.options.other}</option>
            </select>
          )}
        </Field>
        {v.projectType === "other" && (
          <Field label={F.projectOther} name="projectOther" required error={msg(errors.projectOther)} {...req}>
            {(p) => <input {...p} className="field-input" value={v.projectOther} onChange={(e) => set("projectOther", e.target.value)} maxLength={160} />}
          </Field>
        )}
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={F.quantity} name="quantity" error={msg(errors.quantity)} {...req}>
            {(p) => (
              <>
                <input {...p} inputMode="numeric" className="field-input" placeholder={F.quantityPlaceholder} disabled={v.quantityUnsure} value={v.quantityUnsure ? "" : v.quantity} onChange={(e) => set("quantity", e.target.value)} maxLength={60} />
                <NotSure name="quantityUnsure" checked={v.quantityUnsure} onChange={(x) => set("quantityUnsure", x)} label={t.form.notSure} />
              </>
            )}
          </Field>
          <Field label={F.neededBy} name="neededBy" error={msg(errors.neededBy)} help={F.neededByHelp} {...req}>
            {(p) => <input {...p} type="date" min={minDate} className="field-input" value={v.neededBy} onChange={(e) => set("neededBy", e.target.value)} />}
          </Field>
        </div>
      </section>

      <section className="space-y-6">
        {section(3, t.quote.sections.specs)}
        <p className="text-sm text-muted -mt-2">{t.quote.specsHelp}</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={F.dimensions} name="dimensions" error={msg(errors.dimensions)} {...req}>
            {(p) => (
              <>
                <input {...p} className="field-input" placeholder={F.dimensionsPlaceholder} disabled={v.dimensionsUnsure} value={v.dimensionsUnsure ? "" : v.dimensions} onChange={(e) => set("dimensions", e.target.value)} maxLength={120} />
                <NotSure name="dimensionsUnsure" checked={v.dimensionsUnsure} onChange={(x) => set("dimensionsUnsure", x)} label={t.form.notSure} />
              </>
            )}
          </Field>
          <Field label={F.material} name="material" error={msg(errors.material)} {...req}>
            {(p) => (
              <>
                <input {...p} className="field-input" placeholder={F.materialPlaceholder} disabled={v.materialUnsure} value={v.materialUnsure ? "" : v.material} onChange={(e) => set("material", e.target.value)} maxLength={200} />
                <NotSure name="materialUnsure" checked={v.materialUnsure} onChange={(x) => set("materialUnsure", x)} label={t.form.notSure} />
              </>
            )}
          </Field>
        </div>
        <Choices name="sides" legend={F.sides} options={sidesOptions.map((o) => ({ value: o, label: t.quote.options.sides[o] }))} value={v.sides} onChange={(x) => set("sides", x)} error={msg(errors.sides)} />
        <Choices name="color" legend={F.color} options={colorOptions.map((o) => ({ value: o, label: t.quote.options.color[o] }))} value={v.color} onChange={(x) => set("color", x)} error={msg(errors.color)} />
      </section>

      <section className="space-y-6">
        {section(4, t.quote.sections.files)}
        <div>
          <p className="field-label" id="files-label">
            {F.files}
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">{t.form.optional}</span>
          </p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center gap-2 border border-dashed px-6 py-10 text-center transition-colors ${dragOver ? "border-blue bg-blue/5" : "border-line-strong bg-white/40"} ${errors.uploads ? "!border-error" : ""}`}
          >
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="text-muted">
              <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <p>
              {F.filesDrop}{" "}
              <label htmlFor="f-uploads" className="cursor-pointer text-blue underline underline-offset-4">
                {F.filesBrowse}
              </label>
            </p>
            <input
              id="f-uploads"
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
              className="sr-only"
              aria-describedby={`${fileHelpId}${errors.uploads ? " f-uploads-error" : ""}`}
              aria-labelledby="files-label"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <p id={fileHelpId} className="text-sm text-muted">
              {fmt(F.filesHelp, { max: limits.maxFileMb, files: limits.maxFiles })}
            </p>
          </div>
          {errors.uploads && (
            <p id="f-uploads-error" className="field-error" role="alert">
              {msg(errors.uploads)}
            </p>
          )}
          {files.length > 0 ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {files.map((f) => (
                <li key={f.key} className="flex items-center gap-4 py-3">
                  <span className="font-mono text-[0.65rem] uppercase w-9 shrink-0 text-muted">{f.file.name.split(".").pop()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{f.file.name}</p>
                    <p className={`text-xs ${f.status === "error" ? "text-error" : "text-muted"}`}>
                      {f.status === "error" ? msg(f.error) : `${(f.file.size / 1024 / 1024).toFixed(2)} MB${f.status === "done" ? " · ✓" : ""}`}
                    </p>
                    {f.status === "uploading" && (
                      <div className="mt-1.5 h-px bg-line" role="progressbar" aria-valuenow={Math.round(f.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={f.file.name}>
                        <div className="h-px bg-blue transition-[width]" style={{ width: `${f.progress * 100}%` }} />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setFiles((p) => p.filter((x) => x.key !== f.key));
                      setErrors((e) => ({ ...e, uploads: "" }));
                    }}
                    className="text-sm link text-muted hover:text-ink"
                  >
                    {F.remove}
                    <span className="sr-only"> {f.file.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">{F.filesNone}</p>
          )}
        </div>
      </section>

      <section className="space-y-6">
        {section(5, t.quote.sections.notes)}
        <Field label={F.notes} name="notes" error={msg(errors.notes)} {...req}>
          {(p) => <textarea {...p} rows={6} className="field-input resize-y" placeholder={F.notesPlaceholder} value={v.notes} onChange={(e) => set("notes", e.target.value)} maxLength={3000} />}
        </Field>
      </section>

      <div className="border-t border-ink pt-8">
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={busy}>
          {busy && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border border-paper/40 border-t-paper" />}
          {phase === "uploading" ? t.form.uploading : phase === "submitting" ? t.form.submitting : t.form.submit}
          {!busy && <span aria-hidden="true" className="arrow">→</span>}
        </button>
        <p className="mt-4 text-sm text-muted">
          {t.form.privacyNote}{" "}
          <Link href={privacyHref} className="underline underline-offset-4">
            {t.form.privacyLink}
          </Link>
        </p>
        <p className="sr-only" aria-live="polite">
          {phase === "uploading" ? t.form.uploading : phase === "submitting" ? t.form.submitting : ""}
        </p>
      </div>
    </form>
  );
}
