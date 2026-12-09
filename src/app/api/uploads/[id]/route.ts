import { backendKind, uploadConfig } from "@/lib/config";
import { writePrivateStream } from "@/lib/backend/local";
import { readTicket } from "@/lib/uploads";

/** DEMO ONLY: receives the file body for the local private store. Live mode uploads go straight to Supabase Storage. */
export async function PUT(req: Request, ctx: RouteContext<"/api/uploads/[id]">) {
  if (backendKind !== "local") return Response.json({ error: "not_found" }, { status: 404 });
  const { id } = await ctx.params;
  const ticket = readTicket(new URL(req.url).searchParams.get("t") || "", id);
  if (!ticket) return Response.json({ error: "upload_failed" }, { status: 403 });
  if (!req.body) return Response.json({ error: "file_empty" }, { status: 400 });
  const max = Math.min(ticket.size, uploadConfig.maxFileMb * 1024 * 1024);
  try {
    await writePrivateStream(ticket.path, req.body, max);
  } catch (e) {
    const tooLarge = e instanceof Error && e.message === "too_large";
    return Response.json({ error: tooLarge ? "file_size" : "upload_failed" }, { status: tooLarge ? 413 : 500 });
  }
  return new Response(null, { status: 204 });
}
