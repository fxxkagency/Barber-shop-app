import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x py-28 md:py-40">
      <p className="eyebrow">404</p>
      <h1 className="display mt-6 text-[clamp(3.5rem,11vw,9rem)]">
        Página no encontrada<span className="text-blue">.</span>
      </h1>
      <p lang="en" className="mt-2 display italic text-[clamp(1.75rem,4vw,3rem)] text-muted">Page not found.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/es" className="btn btn-primary">Ir al inicio</Link>
        <Link href="/en" lang="en" className="btn btn-ghost">Go to home</Link>
      </div>
    </section>
  );
}
