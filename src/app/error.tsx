"use client";

import { Arrow, Oops, PILL } from "./oops";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Oops title="Something broke." line="That one is on me. Try again in a moment.">
      <button type="button" onClick={reset} className={PILL}>
        Try again <Arrow />
      </button>
    </Oops>
  );
}
