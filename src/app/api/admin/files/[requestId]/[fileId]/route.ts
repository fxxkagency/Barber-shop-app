import { backend } from "@/lib/backend";
import { getStaff } from "@/lib/auth";

/** Artwork access for authorized staff only. Never cached, never public. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/files/[requestId]/[fileId]">) {
  const staff = await getStaff();
  if (!staff) return new Response("Unauthorized", { status: 401, headers: { "cache-control": "no-store" } });
  const { requestId, fileId } = await ctx.params;
  const r = await backend.getRequest(requestId);
  const file = r?.files.find((f) => f.id === fileId);
  if (!file) return new Response("Not found", { status: 404 });
  const out = await backend.readPrivate(file.path);
  if ("redirect" in out) return Response.redirect(out.redirect, 302);
  return new Response(new Uint8Array(out.body), {
    headers: {
      "content-type": file.type,
      "content-disposition": `attachment; filename="${file.name.replace(/"/g, "")}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
