import Link from "next/link";
import { nav, profile } from "@/lib/content";
import { ThemeToggle } from "./theme-toggle";

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b hairline bg-paper">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6 md:px-10">
        <Link href="#top" className="flex items-center gap-3">
          <span className="font-display text-lg font-bold leading-none">Sunnatillo</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          <span className="label hidden sm:inline">{profile.location}</span>
        </Link>
        <nav className="flex items-center gap-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="label hidden transition-colors hover:text-ink sm:inline"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
