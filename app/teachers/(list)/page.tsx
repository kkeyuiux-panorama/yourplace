import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { DirectoryFilters } from "@/components/directory-filters";
import { byName } from "@/components/sections";
import { Pin, TeacherCard } from "@/components/teacher";
import { Button, Fold } from "@/components/ui";
import { getAreas, getCities, getInstruments, getTeachers } from "@/lib/content";
import { AVAILABILITY, baseInstrument, directoryQuery, FORMATS, isLevel, noRoom, people, queryTeachers, roomIn, teaches, type DirectoryQuery } from "@/lib/directory";
import { page } from "@/lib/seo";
import type { Availability, LessonFormat } from "@/lib/types";

export const metadata = page("/teachers", "Find a music teacher in Victoria, BC", "Search in-home music teachers in Greater Victoria by instrument, neighbourhood and availability.");

type Search = Record<string, string | string[] | undefined>;
const KEYS = ["q", "city", "area", "instrument", "availability", "format"] as const;
const used = <K extends string>(all: Record<K, string>, has: (k: K) => boolean) => (Object.keys(all) as K[]).filter(has).map((k) => ({ value: k, label: all[k] }));

export default async function Teachers({ searchParams }: { searchParams: Promise<Search> }) {
  const raw = await searchParams;
  // Each value is checked on its own, so one bad value in a shared link doesn't lose the rest.
  const query: DirectoryQuery = {};
  for (const key of [...KEYS, "page"] as const) {
    const r = directoryQuery.shape[key].safeParse(Array.isArray(raw[key]) ? raw[key][0] : raw[key]);
    if (r.success && r.data !== undefined) Object.assign(query, { [key]: r.data });
  }
  // Old links to "Foundational piano" land on Piano, where those teachers now are.
  if (query.instrument) query.instrument = baseInstrument(query.instrument);
  const [teachers, instruments, areas, allCities] = await Promise.all([getTeachers(), getInstruments(), getAreas(), getCities()]);
  // Changing city drops a neighbourhood that isn't in it.
  if (query.city && query.area && areas.find((a) => a.slug === query.area)?.city !== query.city) delete query.area;
  // A choice that leads to nobody isn't offered. A single city isn't a choice.
  const cities = allCities.filter((c) => teachers.some((t) => t.city === c.slug));
  const iNames = byName(instruments), aNames = byName(areas), cNames = byName(allCities);
  const { teachers: results, total, page: current, pages } = queryTeachers(teachers, query);
  const { room } = roomIn(queryTeachers(teachers, { ...query, page: 1, pageSize: teachers.length }).teachers);

  const href = (change: Partial<Record<keyof DirectoryQuery, string | undefined>>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: undefined, ...change })) if (v !== undefined && v !== "") p.set(k, String(v));
    return `/teachers${p.size ? `?${p}` : ""}`;
  };
  const label = (k: (typeof KEYS)[number]) => {
    const v = query[k]!;
    return k === "city" ? cNames.get(v) ?? v : k === "instrument" ? iNames.get(v) ?? v : k === "area" ? aNames.get(v) ?? v : k === "availability" ? AVAILABILITY[v as Availability] : k === "format" ? FORMATS[v as LessonFormat] : `“${v}”`;
  };
  // The choices made here travel with the visitor into the trial request.
  const carry = new URLSearchParams(Object.entries({ city: query.city, area: query.area, instrument: query.instrument }).filter((e): e is [string, string] => !!e[1]));
  const trial = `/free-trial${carry.size ? `?${carry}` : ""}`;
  const chips = KEYS.filter((k) => query[k]);

  return (
    <>
      <Fold tone="warm" compact title="Find a teacher who comes to you" lede="Choose your instrument and neighbourhood. Then try a first lesson for free."
        art={<div className="hidden items-end justify-center lg:flex" aria-hidden>{teachers.filter((t) => t.featured).slice(0, 3).map((t, i) => <Pin key={t.slug} teacher={t} className={["-mr-2 [--s:88px]", "mb-7 [--s:108px]", "-ml-2 [--s:88px]"][i]} sizes="260px" preload />)}</div>} />
      <div className="wrap py-8 sm:py-10">
        <DirectoryFilters action="/teachers" main={2} remember q={query.q ?? ""} qLabel="Name, style or keyword" filters={[
          { name: "instrument", label: "Instrument", any: "Any instrument", value: query.instrument ?? "", options: instruments.filter((i) => !isLevel(i.slug) && teachers.some((t) => teaches(t).includes(i.slug))).map((i) => ({ value: i.slug, label: i.name })) },
          { name: "area", label: "Neighbourhood", any: "Anywhere", value: query.area ?? "", options: areas.filter((a) => a.slug === query.area || ((!query.city || a.city === query.city) && teachers.some((t) => t.areas.includes(a.slug)))).map((a) => ({ value: a.slug, label: a.name })) },
          ...(cities.length > 1 ? [{ name: "city", label: "City", any: "Any city", value: query.city ?? "", options: cities.map((c) => ({ value: c.slug, label: c.name })) }] : []),
          { name: "availability", label: "Availability", any: "Any", value: query.availability ?? "", options: used(AVAILABILITY, (k) => teachers.some((t) => t.status === k)) },
          { name: "format", label: "Lesson format", any: "Any format", value: query.format ?? "", options: used(FORMATS, (k) => teachers.some((t) => t.formats.includes(k))) },
        ]} />

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <h2 className="text-h3" aria-live="polite">{titleCase(people(total))}{total > 0 && <span className="font-sans text-copy font-normal tracking-normal">, {room ? `${room} With Room` : titleCase(noRoom)}</span>}</h2>
          {chips.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((k) => <li key={k}><Link href={href({ [k]: undefined })} scroll={false} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 text-small font-semibold hover:bg-warm"><span className="sr-only">Remove filter: </span>{label(k)}<span aria-hidden>×</span></Link></li>)}
              <li><Link href="/teachers" scroll={false} className="link inline-flex min-h-11 items-center text-small">Reset filters</Link></li>
            </ul>
          )}
        </div>

        {total > 0 && !room && <p className="mt-4 max-w-2xl">None of these teachers has a confirmed opening right now. <Link href={trial} className="link">Ask us to find someone</Link> and we'll check for you.</p>}

        {results.length ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">{results.map((t) => <li key={t.slug}><TeacherCard teacher={t} instruments={iNames} areas={aNames} /></li>)}</ul>
        ) : (
          <div className="mt-6 rounded-2xl bg-soft p-6 sm:p-10">
            <h3 className="text-h3">No One Matches All of That</h3>
            <p className="mt-3 max-w-xl">Remove a filter to see more teachers. Or tell us what you need: teachers sometimes travel further, and many lessons can happen online.</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Button href={trial}>Ask us to find someone</Button>
              {query.area && chips.length > 1 && <Button href={href({ area: undefined })} look="quiet">Search every neighbourhood</Button>}
            </div>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages of teachers" className="mt-10">
            <ul className="flex flex-wrap items-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <li key={n}><Link href={href({ page: n === 1 ? undefined : String(n) })} aria-label={`Page ${n}`} aria-current={n === current ? "page" : undefined} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-line font-semibold hover:border-body aria-[current=page]:border-body aria-[current=page]:bg-inverse aria-[current=page]:text-white">{n}</Link></li>)}
            </ul>
          </nav>
        )}
        {results.length > 0 && <p className="mt-10 max-w-2xl">Not sure who to pick? <Link href={trial} className="link">Book a free trial and we'll suggest someone</Link>. You can ask for online lessons too.</p>}
      </div>
    </>
  );
}
