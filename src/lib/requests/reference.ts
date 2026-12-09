import { randomInt } from "node:crypto";
import { todayInPR } from "./schema";

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newReference(kind: "quote" | "contact") {
  const d = todayInPR().replace(/-/g, "").slice(2);
  const rand = Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join("");
  return `${kind === "quote" ? "IPR" : "MSG"}-${d}-${rand}`;
}
