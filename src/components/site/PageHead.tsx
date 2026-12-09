export function PageHead({ eyebrow, title, intro, children }: { eyebrow: string; title: React.ReactNode; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="container-x pt-14 pb-12 md:pt-24 md:pb-20">
      <p className="eyebrow fade-in">{eyebrow}</p>
      <h1 className="display mt-6 text-[clamp(3.25rem,10vw,9.5rem)] overflow-hidden pb-[0.08em]">
        <span className="rise">{title}</span>
      </h1>
      <div className="mt-8 grid gap-6 border-t border-ink pt-6 md:grid-cols-12">
        {intro && <p className="md:col-span-7 lg:col-span-6 text-lg leading-relaxed text-ink-2 fade-in" style={{ "--d": "250ms" } as React.CSSProperties}>{intro}</p>}
        {children && <div className="md:col-span-5 lg:col-span-6 md:justify-self-end">{children}</div>}
      </div>
    </section>
  );
}
