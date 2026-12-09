import { randomUUID } from "node:crypto";
import { backend } from "@/lib/backend";
import { uploadConfig } from "@/lib/config";
import { notifyNewRequest } from "@/lib/email";
import { contactSchema, issuesToFieldErrors, quoteSchema } from "@/lib/requests/schema";
import { newReference } from "@/lib/requests/reference";
import type { StoredFile, StoredRequest } from "@/lib/requests/types";
import { clientIp, rateLimit } from "@/lib/security";
import { ARTWORK_TYPES, matchesMagic, readTicket } from "@/lib/uploads";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!rateLimit(`req:${clientIp(req)}`, 8, 10 * 60_000)) return json({ ok: false, error: "rate_limited" }, 429);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ ok: false, error: "server" }, 400);

  const schema = body.kind === "contact" ? contactSchema : quoteSchema;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const errors = issuesToFieldErrors(parsed.error.issues);
    if (errors.website) return json({ ok: false, error: "spam" }, 400);
    return json({ ok: false, errors }, 422);
  }
  const data = parsed.data;

  // Verify every uploaded file server-side before accepting the request.
  const id = randomUUID();
  const reference = newReference(data.kind);
  const files: StoredFile[] = [];
  if (data.kind === "quote" && data.uploads.length) {
    const unique = [...new Map(data.uploads.map((u) => [u.id, u])).values()];
    if (unique.length > uploadConfig.maxFiles) return json({ ok: false, errors: { uploads: "too_many_files" } }, 422);
    const tickets = unique.map((u) => readTicket(u.token, u.id));
    if (tickets.some((t) => !t)) return json({ ok: false, errors: { uploads: "upload_failed" } }, 422);
    for (const t of tickets as NonNullable<(typeof tickets)[number]>[]) {
      const info = await backend.inspectPrivate(t.path);
      const spec = ARTWORK_TYPES[t.ext];
      const problem = !info
        ? "upload_failed"
        : info.size === 0
          ? "file_empty"
          : info.size > uploadConfig.maxFileMb * 1024 * 1024
            ? "file_size"
            : !matchesMagic(info.head, spec.magic)
              ? "file_invalid"
              : null;
      if (problem) {
        if (info) await backend.deletePrivate(t.path).catch(() => {});
        return json({ ok: false, errors: { uploads: problem } }, 422);
      }
      files.push({ id: t.id, name: t.name, size: info!.size, type: spec.mime, path: `requests/${id}/${t.id}-${t.name}` });
    }
    for (let i = 0; i < files.length; i++) {
      const src = (tickets[i] as NonNullable<(typeof tickets)[number]>).path;
      try {
        await backend.movePrivate(src, files[i].path);
      } catch (e) {
        console.error("[requests] move failed", e);
        return json({ ok: false, errors: { uploads: "upload_failed" } }, 500);
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { website: _hp, uploads: _u, ...fields } = data as typeof data & { uploads?: unknown };
  const record: StoredRequest = {
    id,
    reference,
    kind: data.kind,
    status: "new",
    locale: data.locale,
    createdAt: new Date().toISOString(),
    name: data.name,
    email: data.email,
    phone: data.phone ?? "",
    data: fields,
    files,
    notes: [],
    emailStatus: "not_configured",
  };

  try {
    await backend.insertRequest(record);
  } catch (e) {
    console.error("[requests] insert failed", e);
    return json({ ok: false, error: "server" }, 500);
  }

  // Stored. Now try notifications; failure here does not undo the request.
  const emailStatus = await notifyNewRequest(record);
  if (emailStatus !== "not_configured") await backend.updateRequest(id, { emailStatus }).catch(() => {});

  return json({ ok: true, reference, files: files.length, emailSent: emailStatus === "sent" }, 201);
}
