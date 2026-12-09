import type { RequestStatus } from "@/lib/requests/schema";

export const statusLabel: Record<RequestStatus, string> = {
  new: "Nueva",
  reviewing: "En revisión",
  quoted: "Cotizada",
  approved: "Aprobada",
  in_production: "En producción",
  ready: "Lista para recoger",
  completed: "Completada",
  archived: "Archivada",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`tag ${status === "new" ? "!bg-blue !text-white !border-blue" : status === "archived" || status === "completed" ? "text-muted" : ""}`}>{statusLabel[status]}</span>;
}
