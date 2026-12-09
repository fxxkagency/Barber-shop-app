import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { backendKind } from "@/lib/config";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="container-x flex min-h-dvh items-center">
      <div className="w-full max-w-sm">
        <p className="font-serif text-4xl">Impresos<span className="text-blue">.</span></p>
        <h1 className="eyebrow mt-3">Panel del negocio — acceso de personal</h1>
        <div className="mt-10">
          <LoginForm supabase={backendKind === "supabase"} />
        </div>
      </div>
    </main>
  );
}
