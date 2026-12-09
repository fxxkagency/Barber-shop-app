"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm({ supabase }: { supabase: boolean }) {
  const [state, action, pending] = useActionState(loginAction, {} as { error?: string });
  return (
    <form action={action} className="space-y-5">
      {state.error && <p role="alert" className="border border-error px-4 py-3 text-sm text-error">{state.error}</p>}
      {supabase && (
        <label className="block">
          <span className="field-label">Correo electrónico</span>
          <input name="email" type="email" autoComplete="username" required className="field-input" />
        </label>
      )}
      <label className="block">
        <span className="field-label">Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required className="field-input" />
      </label>
      {!supabase && <p className="text-xs text-muted">Modo demostración: usa la contraseña definida en ADMIN_DEMO_PASSWORD.</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
