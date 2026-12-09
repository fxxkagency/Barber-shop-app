import Image from "next/image";
import { brand } from "@/config/brand";

export function Wordmark({ name, className = "", inverted = false }: { name: string; className?: string; inverted?: boolean }) {
  if (brand.logo) {
    return <Image src={brand.logo.src} alt={name} width={brand.logo.width} height={brand.logo.height} priority className={className} />;
  }
  // Typographic wordmark: "Impresos" in display serif, the rest in small mono caps.
  const [first, ...rest] = name.split(" ");
  return (
    <span className={`inline-flex flex-col leading-none ${className}`} aria-label={name} role="img">
      <span aria-hidden="true" className="font-serif text-[1.7rem] tracking-[-0.03em] leading-[0.85]">
        {first}
        <span className={inverted ? "text-paper/60" : "text-blue"}>.</span>
      </span>
      {rest.length > 0 && (
        <span aria-hidden="true" className={`mt-1 font-mono text-[0.56rem] tracking-[0.22em] uppercase ${inverted ? "text-paper/70" : "text-muted"}`}>
          {rest.join(" ")}
        </span>
      )}
    </span>
  );
}
