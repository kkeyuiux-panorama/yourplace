import Image from "next/image";
import Link from "next/link";
import { AVAILABILITY, foundational, teaches } from "@/lib/match";
import type { Availability, Portrait, Teacher } from "@/lib/types";

/** Shows only the square crop with the face, so the decoration in the source artwork stays out of view. */
export function Face({ portrait: p, alt, sizes, preload }: { portrait: Portrait; alt: string; sizes: string; preload?: boolean }) {
  const width = 100 / p.window;
  const height = (width * p.height) / p.width;
  return (
    <span className="absolute inset-0 overflow-hidden rounded-full bg-warm">
      <Image src={p.url} alt={alt} width={p.width} height={p.height} sizes={sizes} preload={preload} className="absolute max-w-none"
        style={{ width: `${width}%`, height: `${height}%`, left: `${50 - p.cx * width}%`, top: `${50 - p.cy * height}%` }} />
    </span>
  );
}

/** The yellow map pin from the YourPlace ads. Size comes from the --s variable. */
export function Pin({ teacher, className, alt = "", sizes = "180px", preload }: { teacher: Pick<Teacher, "portrait">; className: string; alt?: string; sizes?: string; preload?: boolean }) {
  return (
    <span className={`relative block h-[calc(var(--s)*1.21)] w-(--s) shrink-0 ${className}`}>
      <span className="pin-shape absolute top-0 left-0 h-(--s) w-(--s) bg-inverse" style={{ translate: "calc(var(--s) * 0.035) 0" }} aria-hidden />
      <span className="pin-shape absolute top-0 left-0 h-(--s) w-(--s) bg-brand" aria-hidden />
      <span className="absolute top-[calc(var(--s)*0.1)] left-[calc(var(--s)*0.1)] h-[calc(var(--s)*0.8)] w-[calc(var(--s)*0.8)]">
        <Face portrait={teacher.portrait} alt={alt} sizes={sizes} preload={preload} />
      </span>
    </span>
  );
}

/* Each status has its own shape as well as its own words, so color is never the only cue. */
const marks: Record<Availability, React.ReactNode> = {
  accepting: <><circle cx="8" cy="8" r="8" fill="currentColor" /><path d="M4.5 8.3l2.4 2.4 4.6-5" fill="none" stroke="#fff" strokeWidth="2" /></>,
  limited: <><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 1a7 7 0 010 14z" fill="currentColor" /></>,
  ask: <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="2" />,
  waitlist: <><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 4v4.4l2.8 1.8" fill="none" stroke="currentColor" strokeWidth="2" /></>,
  full: <><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M4.5 8h7" stroke="currentColor" strokeWidth="2" /></>,
};
export function Status({ value }: { value: Availability }) {
  return (
    <span className="inline-flex items-center gap-2 text-small font-semibold">
      <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-water" aria-hidden>{marks[value]}</svg>{AVAILABILITY[value]}
    </span>
  );
}

const roads = ["M-10 90C80 60 120 130 210 96S340 40 420 74M96-10C120 60 70 110 104 190M300-10c-20 70 24 120-6 200", "M-10 40C90 70 150 20 240 60s120 60 180 30M150-10c-30 80 30 120 4 200M330-10c10 60-30 130 6 200", "M-10 130C70 100 170 150 250 104S360 90 420 120M60-10c30 70-10 130 20 200M260-10c-34 60 20 140-10 200"];

/** "Piano, voice", with foundational kept as a level: a teacher who only takes beginners on an instrument says so. */
export const instrumentWords = (t: Pick<Teacher, "instruments">, names: Map<string, string>) =>
  teaches(t).map((i) => words(t, i, names));
const words = (t: Pick<Teacher, "instruments">, i: string, names: Map<string, string>) => `${names.get(i) ?? i}${foundational(t, i) === "only" ? " (foundational)" : ""}`;
const shorten = (list: string[], max: number, join = ", ") => (list.length > max + 1 ? `${list.slice(0, max).join(join)} +${list.length - max}\u00a0more` : list.join(join));

/** The public details a card shows, and nothing else, so pages can send these to the browser. */
export type CardTeacher = Pick<Teacher, "slug" | "name" | "status" | "order" | "instruments" | "areas" | "formats" | "specialty" | "portrait">;
export const forCard = ({ slug, name, status, order, instruments, areas, formats, specialty, portrait }: Teacher): CardTeacher => ({ slug, name, status, order, instruments, areas, formats, specialty, portrait });

/** What they teach. Instruments the visitor asked for come first and stand out. */
function Taught({ teacher: t, names, highlight }: { teacher: CardTeacher; names: Map<string, string>; highlight: string[] }) {
  const all = teaches(t), asked = all.filter((i) => highlight.includes(i)), rest = all.filter((i) => !highlight.includes(i));
  const more = shorten(rest.map((i) => words(t, i, names)), Math.max(3 - asked.length, 0));
  return <>{asked.map((i) => <span key={i}><mark className="rounded bg-brand px-1.5 font-semibold text-body">{words(t, i, names)}</mark> </span>)}{asked.length >= 3 && rest.length > 0 ? `+${rest.length}\u00a0more` : more}</>;
}

/** Name, status, instruments, areas, then their specialty. A compact row on phones, a card with a map from 640px. */
export function TeacherCard({ teacher: t, instruments, areas, highlight = [], level = 3 }: { teacher: CardTeacher; instruments: Map<string, string>; areas: Map<string, string>; highlight?: string[]; level?: 2 | 3 }) {
  const H = `h${level}` as const;
  const local = t.areas.map((a) => areas.get(a) ?? a);
  return (
    <article className="relative flex h-full gap-4 overflow-hidden lift card rounded-2xl border border-line bg-white text-body p-4 focus-within:border-body hover:border-body active:bg-soft sm:flex-col sm:gap-0 sm:p-0">
      <div className="relative shrink-0 sm:h-40 sm:overflow-hidden sm:bg-warm">
        <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full max-sm:hidden" aria-hidden>
          <path d={roads[t.order % 3]} fill="none" stroke="#fff" strokeWidth="7" opacity=".8" />
        </svg>
        <span className="block sm:absolute sm:bottom-3 sm:left-5"><Pin teacher={t} className="card-pin [--s:72px] sm:[--s:112px]" /></span>
      </div>
      <div className="min-w-0 flex-1 text-small sm:p-5">
        <H className="text-h4">
          <Link href={`/teachers/${t.slug}`} className="after:absolute after:inset-0">{t.name}</Link>
        </H>
        <p className="mt-1 sm:mt-2"><Status value={t.status} /></p>
        <dl className="mt-2 space-y-1 sm:mt-4 sm:space-y-2">
          <div><dt className="sr-only sm:not-sr-only sm:font-semibold">Teaches</dt><dd><Taught teacher={t} names={instruments} highlight={highlight} /></dd></div>
          <div className="max-sm:text-muted"><dt className="sr-only sm:not-sr-only sm:font-semibold">{t.formats.includes("in-home") ? "Travels to" : "Studio area"}</dt><dd>{local.length ? shorten(local, 2, "; ") : "Ask us which areas"}</dd></div>
        </dl>
        {t.specialty && <p className="mt-4 border-t border-line pt-4 max-sm:hidden">{t.specialty}</p>}
      </div>
    </article>
  );
}

/** Three faces beside a page title. Decoration: the same teachers are listed below. */
export const PinTrio = ({ teachers }: { teachers: Teacher[] }) => (
  <div className="hidden items-end justify-center lg:flex" aria-hidden>{teachers.filter((t) => t.featured).slice(0, 3).map((t, i) => <Pin key={t.slug} teacher={t} className={["-mr-2 [--s:88px]", "mb-7 [--s:108px]", "-ml-2 [--s:88px]"][i]} sizes="260px" preload />)}</div>
);
