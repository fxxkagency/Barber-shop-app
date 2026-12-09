import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Backend } from "./types";
import type { StoredRequest } from "@/lib/requests/types";

/**
 * DEMO backend: JSON files + a private folder on the server's disk.
 * Never used when Supabase credentials are configured. Data here is demo data
 * and is kept separate from live data by design.
 */
const root = process.env.LOCAL_DATA_DIR || (process.env.VERCEL ? "/tmp/impresos-demo" : path.join(process.cwd(), ".data"));
const privateDir = path.join(root, "private");
const mediaDir = path.join(root, "media");
const contentFile = path.join(root, "content.json");
const requestsFile = path.join(root, "requests.json");

function inside(base: string, rel: string) {
  const p = path.resolve(base, rel);
  if (!p.startsWith(path.resolve(base) + path.sep)) throw new Error("Invalid path");
  return p;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(file: string, data: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, file);
}

// Serialize writes to the requests file within this process.
let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const next = chain.then(fn, fn);
  chain = next.catch(() => undefined);
  return next;
}

export const localBackend: Backend = {
  kind: "local",
  async readContent() {
    return readJson(contentFile, {});
  },
  async writeContent(key, value) {
    await locked(async () => {
      const c = await readJson<Record<string, unknown>>(contentFile, {});
      c[key] = value;
      await writeJson(contentFile, c);
    });
  },
  async insertRequest(r) {
    await locked(async () => {
      const all = await readJson<StoredRequest[]>(requestsFile, []);
      all.push(r);
      await writeJson(requestsFile, all);
    });
  },
  async listRequests() {
    const all = await readJson<StoredRequest[]>(requestsFile, []);
    return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getRequest(id) {
    const all = await readJson<StoredRequest[]>(requestsFile, []);
    return all.find((r) => r.id === id) ?? null;
  },
  async updateRequest(id, patch) {
    await locked(async () => {
      const all = await readJson<StoredRequest[]>(requestsFile, []);
      const r = all.find((x) => x.id === id);
      if (!r) throw new Error("Not found");
      Object.assign(r, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)));
      await writeJson(requestsFile, all);
    });
  },
  async addNote(id, note) {
    await locked(async () => {
      const all = await readJson<StoredRequest[]>(requestsFile, []);
      const r = all.find((x) => x.id === id);
      if (!r) throw new Error("Not found");
      r.notes.push(note);
      await writeJson(requestsFile, all);
    });
  },
  async createUploadTarget(_path, mime, token, id) {
    return { url: `/api/uploads/${id}?t=${encodeURIComponent(token)}`, method: "PUT", headers: { "content-type": mime } };
  },
  async inspectPrivate(rel) {
    try {
      const file = inside(privateDir, rel);
      const stat = await fs.stat(file);
      const fh = await fs.open(file, "r");
      const head = new Uint8Array(16);
      await fh.read(head, 0, 16, 0);
      await fh.close();
      return { size: stat.size, head };
    } catch {
      return null;
    }
  },
  async movePrivate(from, to) {
    const dest = inside(privateDir, to);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.rename(inside(privateDir, from), dest);
  },
  async deletePrivate(rel) {
    await fs.rm(inside(privateDir, rel), { force: true });
  },
  async readPrivate(rel) {
    return { body: await fs.readFile(inside(privateDir, rel)) };
  },
  async savePublicImage(name, bytes) {
    const file = inside(mediaDir, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, bytes);
    return `/api/media/${name}`;
  },
  async deletePublicImage(url) {
    if (!url.startsWith("/api/media/")) return;
    await fs.rm(inside(mediaDir, url.slice("/api/media/".length)), { force: true });
  },
};

/** Used by the local PUT upload endpoint (demo only). */
export async function writePrivateStream(rel: string, stream: ReadableStream<Uint8Array>, maxBytes: number): Promise<number> {
  const file = inside(privateDir, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const fh = await fs.open(file, "w");
  let total = 0;
  try {
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("too_large");
      }
      await fh.write(value);
    }
  } catch (e) {
    await fh.close();
    await fs.rm(file, { force: true });
    throw e;
  }
  await fh.close();
  return total;
}

export async function readMedia(rel: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(inside(mediaDir, rel));
  } catch {
    return null;
  }
}
