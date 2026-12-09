import "server-only";
import { emailConfig, emailConfigured, siteUrl } from "./config";
import type { StoredRequest } from "./requests/types";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(to: string[], subject: string, html: string, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${emailConfig.resendApiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ from: emailConfig.from, to, subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/**
 * Notify the shop (and optionally the customer). Never includes artwork as
 * attachments; staff open files from the authenticated admin.
 */
export async function notifyNewRequest(r: StoredRequest): Promise<"sent" | "failed" | "not_configured"> {
  if (!emailConfigured) {
    console.info(`[email:demo] Email not configured — would notify ${r.kind} ${r.reference}`);
    return "not_configured";
  }
  try {
    const rows = Object.entries(r.data)
      .filter(([k, v]) => v !== "" && v !== false && !["uploads", "website", "kind", "locale"].includes(k))
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`)
      .join("");
    const admin = `${siteUrl}/admin/requests/${r.id}`;
    await send(
      emailConfig.notifyTo,
      `${r.kind === "quote" ? "Nueva cotización" : "Nuevo mensaje"} ${r.reference} — ${r.name}`,
      `<h2>${esc(r.reference)}</h2><table>${rows}</table><p>${r.files.length} archivo(s).</p><p><a href="${admin}">Abrir en el panel</a></p>`,
      r.email,
    );
    if (emailConfig.sendCustomerConfirmation) {
      const es = r.locale === "es";
      await send(
        [r.email],
        es ? `Recibimos tu solicitud ${r.reference}` : `We received your request ${r.reference}`,
        es
          ? `<p>Hola ${esc(r.name)}:</p><p>Recibimos tu solicitud. Tu número de referencia es <b>${esc(r.reference)}</b>. Te contactaremos para confirmar detalles, precio y fecha.</p><p>Impresos de Puerto Rico</p>`
          : `<p>Hi ${esc(r.name)},</p><p>We received your request. Your reference number is <b>${esc(r.reference)}</b>. We'll contact you to confirm details, price and date.</p><p>Impresos de Puerto Rico</p>`,
      );
    }
    return "sent";
  } catch (e) {
    console.error("[email] failed", e);
    return "failed";
  }
}
