import type { RequestStatus } from "./schema";

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  type: string;
  path: string;
}

export interface RequestNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export type EmailStatus = "sent" | "failed" | "not_configured";

export interface StoredRequest {
  id: string;
  reference: string;
  kind: "quote" | "contact";
  status: RequestStatus;
  locale: "es" | "en";
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  /** All submitted fields, as validated. */
  data: Record<string, unknown>;
  files: StoredFile[];
  notes: RequestNote[];
  emailStatus: EmailStatus;
}
