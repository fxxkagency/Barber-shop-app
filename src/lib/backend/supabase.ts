import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/config";
import type { Backend } from "./types";
import type { StoredRequest } from "@/lib/requests/types";

/**
 * LIVE backend. Uses the service-role key ON THE SERVER ONLY, after the
 * caller has been authorized (public inserts are validated first; admin
 * reads go through requireStaff()). Tables have RLS enabled with no anon
 * policies, and the artwork bucket is private.
 */
let client: SupabaseClient | null = null;
function db() {
  client ??= createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
const art = () => db().storage.from(supabaseConfig.artworkBucket);
const pub = () => db().storage.from(supabaseConfig.portfolioBucket);

function must<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

type Row = {
  id: string;
  reference: string;
  kind: StoredRequest["kind"];
  status: StoredRequest["status"];
  locale: StoredRequest["locale"];
  created_at: string;
  name: string;
  email: string;
  phone: string;
  data: Record<string, unknown>;
  files: StoredRequest["files"];
  email_status: StoredRequest["emailStatus"];
  request_notes?: { id: string; author: string; body: string; created_at: string }[];
};

const fromRow = (r: Row): StoredRequest => ({
  id: r.id,
  reference: r.reference,
  kind: r.kind,
  status: r.status,
  locale: r.locale,
  createdAt: r.created_at,
  name: r.name,
  email: r.email,
  phone: r.phone,
  data: r.data,
  files: r.files ?? [],
  emailStatus: r.email_status,
  notes: (r.request_notes ?? [])
    .map((n) => ({ id: n.id, author: n.author, body: n.body, createdAt: n.created_at }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
});

export const supabaseBackend: Backend = {
  kind: "supabase",
  async readContent() {
    const rows = must(await db().from("site_content").select("key, value"));
    return Object.fromEntries((rows ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]));
  },
  async writeContent(key, value) {
    must(await db().from("site_content").upsert({ key, value, updated_at: new Date().toISOString() }));
  },
  async insertRequest(r) {
    must(
      await db().from("requests").insert({
        id: r.id,
        reference: r.reference,
        kind: r.kind,
        status: r.status,
        locale: r.locale,
        created_at: r.createdAt,
        name: r.name,
        email: r.email,
        phone: r.phone,
        data: r.data,
        files: r.files,
        email_status: r.emailStatus,
      }),
    );
  },
  async listRequests() {
    const rows = must(await db().from("requests").select("*").order("created_at", { ascending: false }).limit(500));
    return (rows as Row[]).map(fromRow);
  },
  async getRequest(id) {
    const res = await db().from("requests").select("*, request_notes(*)").eq("id", id).maybeSingle();
    const row = must(res) as Row | null;
    return row ? fromRow(row) : null;
  },
  async updateRequest(id, patch) {
    const upd: Record<string, string> = {};
    if (patch.status) upd.status = patch.status;
    if (patch.emailStatus) upd.email_status = patch.emailStatus;
    must(await db().from("requests").update(upd).eq("id", id));
  },
  async addNote(id, note) {
    must(await db().from("request_notes").insert({ id: note.id, request_id: id, author: note.author, body: note.body, created_at: note.createdAt }));
  },
  async createUploadTarget(path, mime) {
    const data = must(await art().createSignedUploadUrl(path));
    if (!data) throw new Error("No signed upload URL");
    return { url: data.signedUrl, method: "PUT", headers: { "content-type": mime, "x-upsert": "false" } };
  },
  async inspectPrivate(path) {
    const dir = path.slice(0, path.lastIndexOf("/"));
    const file = path.slice(path.lastIndexOf("/") + 1);
    const list = await art().list(dir, { search: file, limit: 10 });
    const item = list.data?.find((f) => f.name === file);
    if (!item) return null;
    const size = Number((item.metadata as { size?: number } | null)?.size ?? 0);
    const signed = await art().createSignedUrl(path, 30);
    if (signed.error || !signed.data) return null;
    const res = await fetch(signed.data.signedUrl, { headers: { Range: "bytes=0-15" } });
    if (!res.ok) return null;
    const head = new Uint8Array(await res.arrayBuffer()).slice(0, 16);
    return { size, head };
  },
  async movePrivate(from, to) {
    must(await art().move(from, to));
  },
  async deletePrivate(path) {
    await art().remove([path]);
  },
  async readPrivate(path) {
    const name = path.split("/").pop() || "archivo";
    const data = must(await art().createSignedUrl(path, 60, { download: name }));
    if (!data) throw new Error("No signed URL");
    return { redirect: data.signedUrl };
  },
  async savePublicImage(name, bytes, mime) {
    must(await pub().upload(name, bytes, { contentType: mime, upsert: false }));
    return pub().getPublicUrl(name).data.publicUrl;
  },
  async deletePublicImage(url) {
    const marker = `/object/public/${supabaseConfig.portfolioBucket}/`;
    const i = url.indexOf(marker);
    if (i >= 0) await pub().remove([url.slice(i + marker.length)]);
  },
};
