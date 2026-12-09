import { backend } from "@/lib/backend";
import { checkDeclared, issueTicket } from "@/lib/uploads";
import { clientIp, rateLimit } from "@/lib/security";

/** Step 1: validate declared file metadata and hand out a one-time private upload target. */
export async function POST(req: Request) {
  if (!rateLimit(`up:${clientIp(req)}`, 30, 10 * 60_000)) return Response.json({ error: "rate_limited" }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.name !== "string" || typeof body.size !== "number") return Response.json({ error: "file_type" }, { status: 400 });
  const check = checkDeclared(body.name, String(body.type || ""), body.size);
  if (!check.ok) return Response.json({ error: check.error }, { status: 400 });
  try {
    const { ticket, token } = issueTicket(body.name, check.mime, check.ext, body.size);
    const target = await backend.createUploadTarget(ticket.path, ticket.mime, token, ticket.id);
    return Response.json({ id: ticket.id, token, ...target }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error("[uploads:init]", e);
    return Response.json({ error: "upload_failed" }, { status: 500 });
  }
}
