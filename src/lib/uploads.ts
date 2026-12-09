import "server-only";
import { randomUUID } from "node:crypto";
import { uploadConfig } from "./config";
import { sign, verify } from "./security";

export const ARTWORK_TYPES = {
  pdf: { mime: "application/pdf", magic: [[0x25, 0x50, 0x44, 0x46, 0x2d]] },
  png: { mime: "image/png", magic: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]] },
  jpg: { mime: "image/jpeg", magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: "image/jpeg", magic: [[0xff, 0xd8, 0xff]] },
} as const;
export type ArtworkExt = keyof typeof ARTWORK_TYPES;

export const IMAGE_TYPES = {
  png: ARTWORK_TYPES.png,
  jpg: ARTWORK_TYPES.jpg,
  jpeg: ARTWORK_TYPES.jpeg,
  webp: { mime: "image/webp", magic: [[0x52, 0x49, 0x46, 0x46]] },
} as const;

export function extOf(name: string) {
  return name.toLowerCase().split(".").pop() || "";
}

export function safeFileName(name: string) {
  const ext = extOf(name);
  const base = name
    .slice(0, name.length - ext.length - 1)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "archivo"}.${ext}`;
}

export function matchesMagic(head: Uint8Array, magics: readonly (readonly number[])[]) {
  return magics.some((m) => m.every((byte, i) => head[i] === byte));
}

export type UploadCheck = { ok: true; ext: ArtworkExt; mime: string } | { ok: false; error: "file_type" | "file_size" | "file_empty" };

/** Validate declared metadata BEFORE accepting bytes. Bytes are re-checked on finalize. */
export function checkDeclared(name: string, type: string, size: number): UploadCheck {
  const ext = extOf(name) as ArtworkExt;
  const spec = ARTWORK_TYPES[ext];
  if (!spec) return { ok: false, error: "file_type" };
  if (type && type !== spec.mime && !(spec.mime === "image/jpeg" && type === "image/jpg")) return { ok: false, error: "file_type" };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "file_empty" };
  if (size > uploadConfig.maxFileMb * 1024 * 1024) return { ok: false, error: "file_size" };
  return { ok: true, ext, mime: spec.mime };
}

export interface UploadTicket {
  id: string;
  path: string; // pending path inside private storage
  name: string; // original (sanitized) name
  mime: string;
  ext: ArtworkExt;
  size: number;
  exp: number;
}

export function issueTicket(name: string, mime: string, ext: ArtworkExt, size: number): { ticket: UploadTicket; token: string } {
  const id = randomUUID();
  const clean = safeFileName(name);
  const ticket: UploadTicket = { id, path: `pending/${id}/${clean}`, name: clean, mime, ext, size, exp: Date.now() + 1000 * 60 * 60 * 2 };
  return { ticket, token: sign(ticket) };
}

export function readTicket(token: string, id?: string): UploadTicket | null {
  const t = verify<UploadTicket>(token);
  if (!t || (id && t.id !== id)) return null;
  if (!t.path.startsWith(`pending/${t.id}/`) || t.path.includes("..")) return null;
  return t;
}
