import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { DirectoryFilters } from "@/components/directory-filters";
import { byName } from "@/components/sections";
import { Button, DraftNote, Fold } from "@/components/ui";
import { getInstruments, getMiniLessons } from "@/lib/content";
import { page } from "@/lib/seo";
import type { MiniLesson } from "@/lib/types";

export const metadata = page("/lessons", "Free mini-lessons", "Short exercises and songs to practise between lessons on guitar, piano and ukulele, from the teachers at YourPlace.");

const format = (l: MiniLesson) => [l.mediaUrl && "Video", l.tab && "Tab", l.notes.length > 0 && "Written notes"].filter(Boolean).join(" and ") || "Song idea";

export default async function Lessons({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const get = (k: string) => (typeof raw[k] === "string" ? raw[k].slice(0, 80) : "");
  const q = get("q"), instrument = get("instrument"), level = get("level");
  const [all, instruments] = await Promise.all([getMiniLessons(), getInstruments()]);
  const names = byName(instruments);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = all.filter((l) => (!instrument || l.instrument === instrument) && (!level || l.level?.toLowerCase() === level) && terms.every((t) => `${l.title} ${l.description} ${l.notes.join(" ")}`.toLowerCase().includes(t)));
  return (
    <>
      <Fold tone="warm" title="Something to play between visits" lede="Exercises, games and songs from our teachers. They're free, and you can start now." />
      <div className="wrap py-10 sm:py-14">
        <DirectoryFilters action="/lessons" q={q} qLabel="Search mini-lessons" filters={[
          { name: "instrument", label: "Instrument", any: "Any instrument", value: instrument, options: [...new Set(all.map((l) => l.instrument))].map((i) => ({ value: i, label: names.get(i) ?? i })) },
          { name: "level", label: "Level", any: "Any level", value: level, options: [{ value: "beginner", label: "Beginner" }, { value: "intermediate", label: "Intermediate" }] },
        ]} />
        <DraftNote>Recordings, sheet music and lesson lengths appear on each card once the school uploads them with permission. Several songs here are under copyright, so check that before publishing recordings or notation.</DraftNote>
        <div className="mt-8 flex items-center gap-5"><h2 className="text-h3" aria-live="polite">{list.length} {list.length === 1 ? "Mini-Lesson" : "Mini-Lessons"}</h2>{(q || instrument || level) && <Link href="/lessons" scroll={false} className="link text-small">Reset filters</Link>}</div>
        {list.length ? (
          <ul className="mt-6 grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.flatMap((l, at) => [
              // On phones the list is long, so the offer also appears part of the way down.
              ...(at === 5 ? [<li key="trial" className="rounded-2xl bg-brand p-6 md:hidden"><h3 className="text-h3">Want Someone There to Help?</h3><p className="mt-2 mb-5">The first lesson with a teacher is free.</p><Button href="/free-trial">Book a free trial</Button></li>] : []),
              <li key={l.slug} id={l.slug} className="rounded-2xl border border-line border-t-4 border-t-brand bg-white p-6">
                <p className="text-small font-semibold text-water">{names.get(l.instrument)}</p>
                <h3 className="mt-1 text-h3">{titleCase(l.title)}</h3>
                <p className="mt-3">{l.description}</p>
                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-small [&_dt]:inline [&_dt]:font-semibold [&_dd]:ml-2 [&_dd]:inline">
                  <div><dt>Level</dt><dd>{l.level ?? "Any"}</dd></div>
                  <div><dt>Format</dt><dd>{format(l)}</dd></div>
                  {l.minutes && <div><dt>Time</dt><dd>{l.minutes} minutes</dd></div>}
                </dl>
                {/* Captions can be added here once the school has recordings. None exist yet. */}
                {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
                {l.mediaUrl && <video controls preload="none" src={l.mediaUrl} className="mt-4 w-full rounded-lg bg-inverse" />}
                {(l.notes.length > 0 || l.tab) && (
                  <details className="mt-4">
                    <summary className="link w-fit py-2">Open the lesson<span className="sr-only"> for {l.title}</span></summary>
                    <div className="mt-3 space-y-3 text-small">{l.notes.map((n) => <p key={n}>{n}</p>)}{l.tab && <pre tabIndex={0} aria-label="Ukulele tab" className="overflow-x-auto rounded-lg bg-soft p-4 font-mono text-label">{l.tab}</pre>}</div>
                  </details>
                )}
              </li>,
            ])}
          </ul>
        ) : <div className="mt-6 rounded-2xl bg-soft p-8"><h3 className="text-h3">No Mini-Lessons Match</h3><p className="mt-2">Try another word, or clear the filters.</p></div>}
      </div>
      <section className="bg-brand section"><div className="wrap flex flex-wrap items-center justify-between gap-6"><h2 className="max-w-xl">Want Someone There to Help?</h2><Button href="/free-trial">Book a free trial</Button></div></section>
    </>
  );
}
