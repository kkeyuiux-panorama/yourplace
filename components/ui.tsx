import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { showDrafts } from "@/lib/content";
import { Stave } from "./music";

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

const tones = { brand: "bg-brand", warm: "bg-warm" };
/** The top of every page: one promise, one sentence, one main action. Keep it that short. */
export function Fold({ title, lede, actions, art, tone = "warm", crumbs, flush, compact, hero }: {
  title: ReactNode; lede: ReactNode; actions?: ReactNode; art?: ReactNode; tone?: keyof typeof tones; crumbs?: { label: string; href: string }[]; flush?: boolean; compact?: boolean;
  /** The homepage: a bigger headline, and notes on the staff. */
  hero?: boolean;
}) {
  return (
    <section className={`relative isolate overflow-hidden ${tones[tone]}`}>
      {hero
        ? <Stave className="inset-x-0 top-0 -z-10 h-32 text-body max-lg:top-[47%] max-lg:h-[24%]" waves={1.1} lift={16} gap={7} notes={[{ x: 4, line: 3, kind: "beam", size: "w-9 sm:w-14 max-sm:hidden" }, { x: 45, line: 4, kind: "quaver", tone: "text-accent", size: "w-11 max-lg:hidden" }]} />
        : <Stave className="inset-x-0 bottom-0 -z-10 h-3/4 text-white" waves={0.8} lift={22} gap={7} />}
      <div className={`wrap grid items-center gap-x-14 gap-y-9 ${art ? "lg:grid-cols-[1.05fr_1fr]" : ""} ${flush ? "pt-10 sm:pt-14" : compact ? "py-8 sm:py-10" : "py-12 sm:py-16"}`}>
        <div className={`${hero ? "max-w-[41rem] [&_h1]:text-hero" : compact ? "max-w-[46rem] [&_h1]:text-h2" : "max-w-[41rem]"} ${flush ? "lg:pb-16" : ""}`}>
          {crumbs && (
            <nav aria-label="Breadcrumb" className="mb-5">
              <ol className="flex flex-wrap gap-x-2 text-small">
                {crumbs.map((c) => (
                  <li key={c.href} className="flex gap-2">
                    <Link href={c.href} className="font-semibold underline underline-offset-4 hover:decoration-2">{c.label}</Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <h1>{typeof title === "string" ? titleCase(title) : title}</h1>
          <p className={`max-w-[34rem] text-lead ${hero ? "mt-7 sm:mt-9" : "mt-5"}`}>{lede}</p>
          {actions && <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>}
        </div>
        {art}
      </div>
    </section>
  );
}

/** A photo inside the house outline. crop = [left, top, width] as fractions, to leave out decoration baked into older images. */
export function HousePhoto({ src, alt, width, height, crop: [x, y, w], ratio = 1 }: { src: string; alt: string; width: number; height: number; crop: [number, number, number]; ratio?: number }) {
  const h = (w * width) / ratio / height;
  return (
    <div className="house relative mx-auto w-full max-w-[25rem] self-end overflow-hidden" style={{ aspectRatio: ratio }}>
      <Image src={src} alt={alt} width={width} height={height} preload sizes="(min-width: 640px) 36rem, 130vw" className="absolute max-w-none"
        style={{ width: `${100 / w}%`, height: `${100 / h}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </div>
  );
}

/** Only renders in preview. scripts/check-preview.mjs fails a production build that would show one. */
export function DraftNote({ children }: { children: ReactNode }) {
  if (!showDrafts) return null;
  return (
    <p data-preview-note className="my-6 max-w-2xl rounded-lg border-2 border-dashed border-danger bg-white px-4 py-3 text-small text-body">
      <strong className="text-danger">Preview note:</strong> {children}
    </p>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
