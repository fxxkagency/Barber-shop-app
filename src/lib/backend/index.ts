import "server-only";
import { backendKind } from "@/lib/config";
import { localBackend } from "./local";
import { supabaseBackend } from "./supabase";
import type { Backend } from "./types";

export const backend: Backend = backendKind === "supabase" ? supabaseBackend : localBackend;
