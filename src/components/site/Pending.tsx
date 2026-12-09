/** Small marker for details that still need the owner's confirmation (demo mode only). */
export function Pending({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <span className={`tag tag-pending align-middle ml-1 ${dark ? "!text-[#8ea0ff]" : ""}`} title={label}>
      {label}
    </span>
  );
}
