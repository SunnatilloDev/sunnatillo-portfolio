import * as React from "react";
import { cn } from "@/lib/utils";

// ponytail: minimal, on-brand. shadcn Dialog comes in the Work phase where Radix earns it.
type Variant = "solid" | "outline";

const variants: Record<Variant, string> = {
  solid: "bg-accent text-paper hover:bg-accent/90",
  outline: "border hairline text-ink hover:bg-ink/[0.04]",
};

// Shared so an <a> can look identical to a <button>.
export function buttonClass(variant: Variant = "solid", className?: string) {
  return cn(
    "inline-flex h-11 items-center justify-center gap-2 px-5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
    variants[variant],
    className,
  );
}

export function Button({
  variant = "solid",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
