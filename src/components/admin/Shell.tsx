import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { backendKind, isDemo, emailConfigured } from "@/lib/config";
import type { Staff } from "@/lib/auth";

const nav = [
  ["/admin", "Solicitudes"],
  ["/admin/services", "Servicios"],
  ["/admin/business", "Negocio y horario"],
  ["/admin/portfolio", "Trabajos"],
] as const;

export function Shell({ staff, active, children }: { staff: Staff; active: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      {(backendKind === "local" || !emailConfigured) && (
        <div className="bg-blue px-4 py-2 text-center font-mono text-[0.65rem] uppercase tracking-[0.12em] text-white">
          {backendKind === "local" ? "Modo demostración: datos guardados localmente, separados de los datos reales. " : ""}
          {!emailConfigured ? "Correo no configurado: no se envían notificaciones (ver README)." : ""}
        </div>
      )}
      <header className="border-b border-ink">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="font-serif text-2xl leading-none">
              Impresos<span className="text-blue">.</span> <span className="eyebrow align-middle">Panel</span>
            </Link>
            <nav aria-label="Panel">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {nav.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="link" aria-current={active === href ? "page" : undefined}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href="/es" target="_blank" className="link">Ver sitio ↗</a>
            <span className="text-muted">{staff.email}{isDemo ? " · demo" : ""}</span>
            <form action={logoutAction}>
              <button className="btn btn-ghost !min-h-9 !px-3 text-xs">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main className="container-x py-10">{children}</main>
    </div>
  );
}

export function Saved({ show, text = "Cambios guardados." }: { show: boolean; text?: string }) {
  if (!show) return null;
  return (
    <p role="status" className="mb-6 border border-success bg-success/5 px-4 py-3 text-success">
      {text}
    </p>
  );
}

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#2340ff]" />
      {label}
    </label>
  );
}

export function TextIn({ name, label, defaultValue, type = "text", textarea, rows = 3, placeholder }: { name: string; label: string; defaultValue?: string; type?: string; textarea?: boolean; rows?: number; placeholder?: string }) {
  return (
    <label className="block">
      <span className="field-label !mb-1.5 !text-[0.8rem]">{label}</span>
      {textarea ? (
        <textarea name={name} defaultValue={defaultValue} rows={rows} placeholder={placeholder} className="field-input !min-h-0 text-[0.95rem]" />
      ) : (
        <input name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className="field-input !min-h-11 text-[0.95rem]" />
      )}
    </label>
  );
}
