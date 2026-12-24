import Link from "next/link";
import type { ReactNode } from "react";

/* On its own, so parts that run in the browser can use it too. */
const looks = {
  primary: "press rounded-full bg-action px-6 text-on-action hover:bg-action-hover",
  /* Secondary actions stay quiet so the primary one leads. Takes the text color of its section. */
  quiet: "underline decoration-2 underline-offset-4 hover:decoration-4",
};
export function Button({ href, look = "primary", children }: { href: string; look?: keyof typeof looks; children: ReactNode }) {
  return (
    <Link href={href} className={`inline-flex min-h-12 items-center justify-center py-2 text-center font-display text-small font-semibold ${looks[look]}`}>
      {children}
    </Link>
  );
}
