import type { ReactNode } from "react";

// The 404 and error pages: paper, the header's S tile, one line, one way out.
export function Oops({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  return (
    <main id="content" className="grid min-h-[100svh] place-items-center bg-[#faf6ef] px-6 py-16 text-[#2e2a27]">
      <div className="max-w-[30rem] text-center">
        <span
          aria-hidden
          style={{ fontFamily: "var(--font-hand), cursive" }}
          className="mx-auto grid size-16 -rotate-6 place-items-center rounded-[18px] bg-[#171311] pt-1 text-[44px] leading-none font-bold text-[#ffc861] shadow-[inset_0_0_0_1px_rgb(255_200_97/.22),0_14px_28px_-14px_rgb(40_20_0/.6)]"
        >
          S
        </span>
        <h1 className="mt-9 text-[clamp(2.4rem,6vw,4rem)] leading-[1] font-semibold tracking-[-0.045em] text-balance">{title}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#2e2a27]/75">{line}</p>
        <div className="mt-9">{children}</div>
      </div>
    </main>
  );
}

export const PILL =
  "inline-flex items-center gap-3 rounded-full bg-[#171311] py-1.5 pr-1.5 pl-5 text-[14px] font-semibold text-[#ffc861] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e2a27]";
export const Arrow = () => (
  <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[#ffc861] text-[#171311]">
    →
  </span>
);
