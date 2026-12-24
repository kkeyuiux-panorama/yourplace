import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { DirectoryFilters } from "@/components/directory-filters";
import { byName } from "@/components/sections";
import { PinTrio, TeacherCard } from "@/components/teacher";
import { Button, Fold } from "@/components/ui";
import { getAreas, getCities, getInstruments, getTeachers } from "@/lib/content";
import { answer, AVAILABILITY, directoryQuery, FORMATS, instrumentPhrase, isLevel, isPlayable, leaveOut, MULTIPLE, multipleName, people, picked, playsSeveral, queryTeachers, roomIn, search, suits, teaches, tidyInstruments, type DirectoryQuery } from "@/lib/directory";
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
    const r = directoryQuery.shape[key].safeParse(Array.isArray(raw[key]) && key !== "instrument" ? raw[key][0] : raw[key]);
    if (r.success && r.data !== undefined) Object.assign(query, { [key]: r.data });
  }
  const [teachers, instruments, areas, allCities] = await Promise.all([getTeachers(), getInstruments(), getAreas(), getCities()]);
  // Changing city drops a neighbourhood that isn't in it.
  if (query.city && query.area && areas.find((a) => a.slug === query.area)?.city !== query.city) delete query.area;
  // A choice that leads to nobody isn't offered. A single city isn't a choice.
  const cities = allCities.filter((c) => teachers.some((t) => t.city === c.slug));
  const iNames = byName(instruments), aNames = byName(areas), cNames = byName(allCities);
  const { teachers: results, total, page: current, pages } = queryTeachers(teachers, query);
  const everyone = queryTeachers(teachers, { ...query, page: 1, pageSize: teachers.length }).teachers;
  const { room } = roomIn(everyone);
  const list = query.instrument ?? [], several = list.includes(MULTIPLE);
  const area = areas.find((a) => a.slug === query.area);
  const fewer = total ? [] : leaveOut(queryTeachers(teachers, { ...query, instrument: undefined, page: 1, pageSize: teachers.length }).teachers, list);

  const href = (change: Partial<Record<keyof DirectoryQuery, string | string[] | undefined>>) => `/teachers${search({ ...query, page: undefined, ...change })}`;
  const label = (k: Exclude<(typeof KEYS)[number], "instrument">) => {
    const v = query[k]!;
    return k === "city" ? cNames.get(v) ?? v : k === "area" ? aNames.get(v) ?? v : k === "availability" ? AVAILABILITY[v as Availability] : k === "format" ? FORMATS[v as LessonFormat] : `“${v}”`;
  };
  // The choices made here travel with the visitor into the trial request.
  const trial = `/free-trial${search({ city: query.city, area: query.area, instrument: list })}`;
  const chips = KEYS.flatMap((k) => k !== "instrument" ? (query[k] ? [{ id: k as string, label: label(k), to: href({ [k]: undefined }) }] : [])
    : list.map((i) => ({ id: i, label: i === MULTIPLE ? multipleName : iNames.get(i) ?? i, to: href({ instrument: i === MULTIPLE ? undefined : tidyInstruments(list.filter((x) => x !== i)) }) })));

  const taught = instruments.filter((i) => !isLevel(i.slug) && teachers.some((t) => teaches(t).includes(i.slug))).map((i) => ({ value: i.slug, label: i.name }));

  return (
    <>
      <Fold tone="warm" compact title="Find a teacher who comes to you" lede="Choose your instrument and neighbourhood. Then try a first lesson for free."
        art={<PinTrio teachers={teachers} />} />
      <div className="wrap py-8 sm:py-10">
        <DirectoryFilters action="/teachers" main={2} remember several={several ? { chosen: picked(list), options: taught.filter((i) => isPlayable(i.value) && teachers.some((t) => playsSeveral(t) && suits(t, [i.value]))) } : undefined} q={query.q ?? ""} qLabel="Name, style or keyword" filters={[
          { name: "instrument", label: "Instrument", any: "Any instrument", value: list[0] ?? "", options: [...taught, { value: MULTIPLE, label: multipleName }] },
          { name: "area", label: "Neighbourhood", any: "Anywhere", value: query.area ?? "", options: areas.filter((a) => a.slug === query.area || ((!query.city || a.city === query.city) && teachers.some((t) => t.areas.includes(a.slug)))).map((a) => ({ value: a.slug, label: a.name })) },
          ...(cities.length > 1 ? [{ name: "city", label: "City", any: "Any city", value: query.city ?? "", options: cities.map((c) => ({ value: c.slug, label: c.name })) }] : []),
          { name: "availability", label: "Availability", any: "Any", value: query.availability ?? "", options: used(AVAILABILITY, (k) => teachers.some((t) => t.status === k)) },
          { name: "format", label: "Lesson format", any: "Any format", value: query.format ?? "", options: used(FORMATS, (k) => teachers.some((t) => t.formats.includes(k))) },
        ]} />

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <h2 className="text-h3">{titleCase(people(total))}</h2>
          {chips.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((k) => <li key={k.id}><Link href={k.to} scroll={false} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 text-small font-semibold hover:bg-warm"><span className="sr-only">Remove filter: </span>{k.label}<span aria-hidden>×</span></Link></li>)}
              <li><Link href="/teachers" scroll={false} className="link inline-flex min-h-11 items-center text-small">Reset filters</Link></li>
            </ul>
          )}
        </div>

        <p role="status" className="mt-3 max-w-2xl text-lead">{answer(everyone, { area: area?.sentenceName, region: "Greater Victoria", what: instrumentPhrase(list, iNames), several })}{total > 0 && !room && <> <Link href={trial} className="link">Ask us to find someone</Link> and we'll check for you.</>}</p>

        {results.length ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">{results.map((t) => <li key={t.slug}><TeacherCard teacher={t} instruments={iNames} areas={aNames} highlight={several ? picked(list) : []} /></li>)}</ul>
        ) : (
          <div className="mt-6 rounded-2xl bg-soft p-6 sm:p-10">
            <h3 className="text-h3">{fewer.length ? "No One Teacher Covers All of These" : "No One Matches All of That"}</h3>
            <p className="mt-3 max-w-xl">{fewer.length ? "Leave one out, or ask us. We may be able to suggest more than one teacher." : "Remove a filter to see more teachers. Or tell us what you need: teachers sometimes travel further, and you can ask about online lessons."}</p>
            {fewer.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{fewer.map((o) => <li key={o.slug}><Link href={href({ instrument: o.rest })} scroll={false} className="inline-flex min-h-11 items-center rounded-full border-2 border-body bg-white px-4 text-small font-semibold hover:bg-warm">Without {iNames.get(o.slug)?.toLowerCase()}: {people(o.n)}</Link></li>)}</ul>}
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
