import * as React from "react";
import { cn } from "@/lib/utils";

// Layout-only shell over the fixed 3D machine. There is NO shared card and NO
// titlebar — the real MacBook already renders its own chrome on screen. Each
// section owns its own form + motion; `side` parks it in the free space the
// camera framing leaves for that beat (Work right, Skills/Contact bottom, About
// left). On mobile everything is full-width and centered.
export function Section({
  id,
  side = "left",
  className,
  children,
}: {
  id: string;
  side?: "left" | "right" | "bottom";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative z-10 flex min-h-screen scroll-mt-16 px-6 py-24 md:px-10",
        side === "bottom" ? "items-end" : "items-center",
      )}
    >
      <div
        className={cn(
          "w-full",
          side === "right" && "md:ml-auto md:max-w-xl",
          side === "left" && "md:mr-auto md:max-w-md",
          side === "bottom" && "mx-auto max-w-6xl",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}
