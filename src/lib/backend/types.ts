import type { SiteContent } from "@/lib/content/types";
import type { RequestStatus } from "@/lib/requests/schema";
import type { EmailStatus, RequestNote, StoredRequest } from "@/lib/requests/types";

export type ContentKey = keyof SiteContent;

export interface UploadTarget {
  url: string;
  method: "PUT";
  headers: Record<string, string>;
}

export interface Backend {
  kind: "local" | "supabase";
  readContent(): Promise<Partial<SiteContent>>;
  writeContent<K extends ContentKey>(key: K, value: SiteContent[K]): Promise<void>;

  insertRequest(r: StoredRequest): Promise<void>;
  listRequests(): Promise<StoredRequest[]>;
  getRequest(id: string): Promise<StoredRequest | null>;
  updateRequest(id: string, patch: { status?: RequestStatus; emailStatus?: EmailStatus }): Promise<void>;
  addNote(id: string, note: RequestNote): Promise<void>;

  /** Where the browser uploads a pending artwork file. */
  createUploadTarget(path: string, mime: string, token: string, id: string): Promise<UploadTarget>;
  /** Size and first bytes of a private object, or null if missing. */
  inspectPrivate(path: string): Promise<{ size: number; head: Uint8Array } | null>;
  movePrivate(from: string, to: string): Promise<void>;
  deletePrivate(path: string): Promise<void>;
  /** Short-lived access for authorized staff. Returns a URL or the bytes. */
  readPrivate(path: string): Promise<{ redirect: string } | { body: Buffer }>;

  savePublicImage(name: string, bytes: Buffer, mime: string): Promise<string>;
  deletePublicImage(url: string): Promise<void>;
}
