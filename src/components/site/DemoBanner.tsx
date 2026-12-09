export function DemoBanner({ text }: { text: string }) {
  return (
    <div className="bg-blue text-white">
      <p className="container-x py-2 text-center font-mono text-[0.65rem] leading-relaxed tracking-[0.12em] uppercase">{text}</p>
    </div>
  );
}
