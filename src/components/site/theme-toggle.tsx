"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { themeStore, type Theme } from "@/components/three/scene-bus";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t: Theme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    setTheme(t);
    themeStore.set(t);
    setMounted(true);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* ignore */
    }
    themeStore.set(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="grid h-8 w-8 place-items-center border hairline text-ink transition-colors hover:bg-ink/[0.05]"
    >
      {mounted ? (
        theme === "dark" ? (
          <Sun className="h-4 w-4" strokeWidth={1.6} />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.6} />
        )
      ) : null}
    </button>
  );
}
