import { readMedia } from "@/lib/backend/local";
import { backendKind } from "@/lib/config";

const types: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

/** DEMO ONLY: serves published portfolio images from the local store. Live uses the public Supabase bucket. */
export async function GET(_req: Request, ctx: RouteContext<"/api/media/[...path]">) {
  if (backendKind !== "local") return new Response("Not found", { status: 404 });
  const { path } = await ctx.params;
  const rel = path.join("/");
  if (!rel.startsWith("portfolio/")) return new Response("Not found", { status: 404 });
  const buf = await readMedia(rel);
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), {
    headers: { "content-type": types[rel.split(".").pop() || ""] || "application/octet-stream", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" },
  });
}
