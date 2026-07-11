// Infinite horizontal ticker of the stack. Pure CSS; halts under reduced-motion.
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y hairline py-3">
      <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-6">
        {row.map((t, i) => (
          <span key={i} className="label flex items-center gap-6 whitespace-nowrap">
            {t}
            <span className="text-accent">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
