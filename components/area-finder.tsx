"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { saveChoice } from "@/lib/choice";
import { FRAME, victoriaShapes } from "@/lib/map-shapes";
import { answer, compareTeachers, instrumentPhrase, isPlayable, leaveOut, MULTIPLE, multipleName, people, picked, roomIn, roomWords, search, splitInstruments, suits, tidyInstruments } from "@/lib/match";
import { Pin, TeacherCard, type CardTeacher } from "./teacher";
import { Toggles } from "./toggles";
import { Button } from "./ui-button";

type Place = { slug: string; name: string; sentenceName: string };
type Props = {
  teachers: CardTeacher[];
  /** Every instrument by name, for the cards and choices. */
  instruments: { slug: string; name: string }[];
  /** The neighbourhoods teachers go to. */
  areas: Place[];
  region: string;
  /** On a neighbourhood's own page the place is already chosen, so only the instrument is asked and the map stays in the page's header. */
  fixed?: string;
  limit?: number;
};

const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
const far = (a: string, b: string) => { const p = victoriaShapes[a]?.at, q = victoriaShapes[b]?.at; return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : Infinity; };

/** Who can come to us, for what, and do they have room? The choices live in the address, so a result can be shared and Back works.
    The page is sent with the unfiltered answer already in it, then the address is read in the browser. */
export const AreaFinder = (props: Props) => <Suspense fallback={<Finder {...props} query="" />}><FromAddress {...props} /></Suspense>;
const FromAddress = (props: Props) => <Finder {...props} query={useSearchParams().toString()} />;

function Finder({ teachers, instruments, areas, region, fixed, limit = 4, query }: Props & { query: string }) {
  const names = new Map(instruments.map((i) => [i.slug, i.name]));
  const params = new URLSearchParams(query);
  const list = tidyInstruments(splitInstruments(params.get("instrument")).filter((i) => i === MULTIPLE || names.has(i)));
  const place = areas.find((a) => a.slug === (fixed ?? params.get("area")));
  const several = list.includes(MULTIPLE);
  const instrument = list.join(",");
  const area = place?.slug;

  const choose = (next: { list?: string[]; area?: string }) => {
    const plays = tidyInstruments(next.list ?? list).join(","), to = "area" in next ? next.area : area;
    window.history.pushState(null, "", `${window.location.pathname}${search({ instrument: plays, area: fixed ? undefined : to })}`);
    saveChoice({ instrument: plays, area: to });
  };
  // A shared link counts as a choice too, so the trial form can use it.
  useEffect(() => { if (query && (instrument || area)) saveChoice({ instrument, area }); }, [query, instrument, area]);

  const able = teachers.filter((t) => suits(t, list));
  const comes = (slug: string) => able.filter((t) => t.areas.includes(slug));
  const found = (place ? comes(place.slug) : able).toSorted(compareTeachers);
  const room = roomIn(found);
  const what = instrumentPhrase(list, names);
  const here = place ? teachers.filter((t) => t.areas.includes(place.slug)) : teachers;
  // Only instruments someone teaches are offered. On a neighbourhood's page, only those taught there.
  const offered = instruments.filter((i) => (fixed ? here : teachers).some((t) => suits(t, [i.slug])));
  const nearby = place && !found.length ? areas.map((a) => ({ ...a, n: comes(a.slug).length })).filter((a) => a.n).sort((a, b) => far(place.slug, a.slug) - far(place.slug, b.slug)).slice(0, 3) : [];
  const fewer = found.length ? [] : leaveOut(here, list);
  const trial = `/free-trial${search({ instrument, area })}`;
  const all = `/teachers${search({ instrument, area })}`;
  const chip = "inline-flex min-h-11 items-center rounded-full border-2 border-current px-4 text-left text-small font-semibold hover:bg-warm hover:text-body";
  const go = (slug: string) => (e: React.MouseEvent) => { if (plain(e)) { e.preventDefault(); choose({ area: slug === area ? undefined : slug }); } };

  const controls = (
    <>
      <div className={`grid gap-4 ${fixed ? "max-w-sm" : "sm:grid-cols-2"}`}>
        <div>
          <label htmlFor="finder-instrument" className="font-semibold">Instrument</label>
          <select id="finder-instrument" value={several ? MULTIPLE : (list[0] ?? "")} onChange={(e) => choose({ list: e.target.value ? [e.target.value] : [] })} className="field mt-2">
            <option value="">Any instrument</option>
            {offered.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
            <option value={MULTIPLE}>{multipleName}</option>
          </select>
        </div>
        {!fixed && (
          <div>
            <label htmlFor="finder-area" className="font-semibold">Neighbourhood</label>
            <select id="finder-area" value={area ?? ""} onChange={(e) => choose({ area: e.target.value || undefined })} className="field mt-2">
              <option value="">Anywhere</option>
              {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
            </select>
          </div>
        )}
      </div>
      {several && (
        <div className="mt-5">
          <Toggles id="finder-several" name="several" legend="Which instruments? (optional)" hint="We'll find one teacher who covers them all."
            options={offered.filter((i) => isPlayable(i.slug)).map((i) => ({ value: i.slug, label: i.name }))} on={picked(list)}
            onToggle={(slug, yes) => choose({ list: [MULTIPLE, ...picked(list).filter((i) => i !== slug), ...(yes ? [slug] : [])] })} />
        </div>
      )}
      <p role="status" className="mt-6 max-w-2xl font-display text-h3 font-bold tracking-tight text-balance">{answer(found, { area: place?.sentenceName, region, what, several })}</p>
      {found.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href={trial}>{room.room ? "Book a free trial" : "Ask us to find someone"}</Button>
          {place && !fixed && <Link href={`/neighborhoods/${place.slug}`} className="link">Lessons in {place.sentenceName}</Link>}
        </div>
      ) : (
        <>
          {fewer.length > 0 && <div className="mt-5"><p>Or leave one out:</p><ul className="mt-2 flex flex-wrap gap-2">{fewer.map((o) => <li key={o.slug}><button type="button" onClick={() => choose({ list: o.rest })} className={chip}>Without {names.get(o.slug)?.toLowerCase()}: {people(o.n)}</button></li>)}</ul></div>}
          {nearby.length > 0 && !fixed && <div className="mt-5"><p>These teachers go nearby. They may be able to reach you, so please ask.</p><ul className="mt-2 flex flex-wrap gap-2">{nearby.map((a) => <li key={a.slug}><button type="button" onClick={() => choose({ area: a.slug })} className={chip}>{a.name}: {people(a.n)}</button></li>)}</ul></div>}
          <div className="mt-6"><Button href={trial}>Ask us to find someone</Button></div>
        </>
      )}
    </>
  );

  const cards = found.length > 0 && (
    <>
      <ul className={`mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 ${fixed ? "lg:grid-cols-3" : "xl:grid-cols-4"}`}>
        {found.slice(0, limit).map((t) => <li key={t.slug}><TeacherCard teacher={t} instruments={names} areas={new Map(areas.map((a) => [a.slug, a.name]))} highlight={several ? picked(list) : []} /></li>)}
      </ul>
      {found.length > limit && <p className="mt-6"><Link href={all} className="link">See all {people(found.length)}</Link></p>}
    </>
  );
  if (fixed) return <>{controls}{cards}</>;

  // The chosen area is drawn last, so its outline sits on top of its neighbours.
  const order = areas.filter((a) => victoriaShapes[a.slug]).sort((a, b) => Number(a.slug === area) - Number(b.slug === area));
  const at = place && victoriaShapes[place.slug]?.at;
  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] lg:gap-x-14">
        <div>{controls}</div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="relative -mx-5 sm:mx-0">
            {/* The menus above say and do the same thing, so keyboards and screen readers skip the drawing. */}
            <svg viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`} className="block h-auto w-full" aria-hidden>
              {order.map((a) => {
                const { points, at: [x, y] } = victoriaShapes[a.slug];
                const r = roomIn(comes(a.slug));
                return (
                  <a key={a.slug} href={`/neighborhoods/${a.slug}`} tabIndex={-1} onClick={go(a.slug)}>
                    <title>{`${a.name}: ${roomWords(r)}`}</title>
                    <polygon points={points} className="map-area" data-room={r.room > 0} data-none={!r.total} data-chosen={a.slug === area} />
                    {!(a.slug === area && r.total > 0) && <text className="map-label" fontSize="40" x={x} y={y + 14}>{r.total}</text>}
                  </a>
                );
              })}
            </svg>
            {at && (
              <span className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-[70%]" style={{ left: `${((at[0] - FRAME.x) / FRAME.w) * 100}%`, top: `${((at[1] - FRAME.y) / FRAME.h) * 100}%` }} aria-hidden>
                {found.slice(0, 3).map((t, i) => <Pin key={t.slug} teacher={t} className={`[--s:52px] sm:[--s:76px] ${i ? "-ml-3 sm:-ml-4" : ""}`} />)}
              </span>
            )}
          </div>
          <p className="mt-3 flex items-start gap-2 text-small"><span className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-current bg-brand" aria-hidden /><span>Numbers show how many teachers come{what && ` for ${what}`}. Yellow means someone has room now.</span></p>
        </div>
          <details className="group border-y border-current/30">
            <summary className="flex min-h-12 list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">List every neighbourhood<svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180" aria-hidden><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></summary>
            <ul className="pb-2">
              {areas.map((a) => (
                <li key={a.slug} className="border-t border-current/30">
                  <a href={`/neighborhoods/${a.slug}`} aria-current={a.slug === area ? "true" : undefined} onClick={go(a.slug)} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 py-2 hover:underline aria-[current=true]:underline"><span className="font-semibold">{a.name}</span><span className="text-small">{roomWords(roomIn(comes(a.slug)))}</span></a>
                </li>
              ))}
            </ul>
          </details>
      </div>
      {cards}
    </>
  );
}
