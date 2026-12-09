import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { backendKind, demoAdminPassword, supabaseConfig } from "./config";
import { safeEqual, sign, verify } from "./security";

export const DEMO_COOKIE = "ipr_admin";
export type Staff = { id: string; email: string; mode: "demo" | "supabase" };

export async function supabaseAuthClient() {
  const store = await cookies();
  return createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/** Returns the signed-in staff member, or null. Server-side only. */
export async function getStaff(): Promise<Staff | null> {
  if (backendKind === "supabase") {
    const sb = await supabaseAuthClient();
    const { data } = await sb.auth.getUser();
    const user = data.user;
    if (!user) return null;
    // Authorization: the user must be listed in the staff table (checked with the service role).
    const admin = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey, { auth: { persistSession: false } });
    const { data: row } = await admin.from("staff").select("user_id").eq("user_id", user.id).maybeSingle();
    return row ? { id: user.id, email: user.email ?? "", mode: "supabase" } : null;
  }
  const token = (await cookies()).get(DEMO_COOKIE)?.value;
  const s = verify<{ sub: string; exp: number }>(token);
  return s ? { id: s.sub, email: "demo-admin", mode: "demo" } : null;
}

export async function requireStaff(): Promise<Staff> {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  return s;
}

export async function signIn(email: string, password: string): Promise<"ok" | "invalid" | "not_staff" | "disabled"> {
  if (backendKind === "supabase") {
    const sb = await supabaseAuthClient();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return "invalid";
    if (!(await getStaff())) {
      await sb.auth.signOut();
      return "not_staff";
    }
    return "ok";
  }
  if (!demoAdminPassword) return "disabled";
  if (!safeEqual(password, demoAdminPassword)) return "invalid";
  const store = await cookies();
  store.set(DEMO_COOKIE, sign({ sub: "demo-admin", exp: Date.now() + 1000 * 60 * 60 * 8 }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return "ok";
}

export async function signOut() {
  if (backendKind === "supabase") await (await supabaseAuthClient()).auth.signOut();
  (await cookies()).delete(DEMO_COOKIE);
}
