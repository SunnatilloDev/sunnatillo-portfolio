import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Oops, PILL } from "./oops";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Oops title="Nothing lives here." line="The link may be old, or the address has a typo. Everything I've made is on the home page.">
      <Link href="/" className={PILL}>
        Back to the home page <Arrow />
      </Link>
    </Oops>
  );
}
