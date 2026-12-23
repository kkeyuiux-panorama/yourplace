import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import Link from "next/link";
import { InstrumentArt } from "@/components/instrument-art";
import { PianoKeys } from "@/components/keys";
import { MapKey, MapList, onMap, VictoriaMap } from "@/components/map";
import { Equalizer, Stave, StepArt, Sticker } from "@/components/music";
import { Note } from "@/components/note";
import { Pair } from "@/components/play";
import { byName, Families, money, PriceTable, travelFee, TrialSection } from "@/components/sections";
import { TeacherCard } from "@/components/teacher";
import { Button, Fold } from "@/components/ui";
import { getAreas, getInstruments, getPricing, getSettings, getTeachers } from "@/lib/content";
import { compareTeachers, isLevel, noRoom, people, roomIn, teaches } from "@/lib/directory";
import { page } from "@/lib/seo";

/* One look each, from the same five colors. A new instrument falls back to cream. */
const looks: Record<string, string> = {
  piano: "bg-brand", guitar: "bg-water text-white", voice: "bg-warm", ukulele: "bg-peach", violin: "bg-inverse text-white",
};

const meta = page("/", "Music Lessons at Your Home in Victoria, BC", "Music teachers who come to your home in Greater Victoria. Piano, guitar, voice, ukulele, violin and more, for kids and adults. Your first lesson is free.");
export const metadata = { ...meta, title: { absolute: "Music Lessons at Your Home in Victoria, BC | YourPlace Music School" } };

export default async function Home() {
  const [teachers, instruments, areas, settings, pricing] = await Promise.all([getTeachers(), getInstruments(), getAreas(), getSettings(), getPricing()]);
  const spots = onMap(areas.filter((a) => a.city === "victoria"), teachers);
  const offered = instruments.filter((i) => !isLevel(i.slug)).map((i) => ({ ...i, room: roomIn(teachers.filter((t) => teaches(t).includes(i.slug))) })).filter((i) => i.room.total);
  // Room first, then "Ask about openings". The sort only reaches a waitlist when there aren't enough others.
  const shown = teachers.filter((t) => t.status !== "full" && t.formats.includes("in-home")).sort(compareTeachers).slice(0, 4);
  const { room } = roomIn(teachers);
  const half = pricing.rows[0];

  return (
    <>
      <Fold tone="brand" flush hero
        title={<>Music Lessons, <span className="relative inline-block">at Your Place.<svg viewBox="0 0 400 26" preserveAspectRatio="none" className="absolute top-full left-0 -z-10 -mt-1 h-3 w-full sm:h-5" fill="none" aria-hidden>{[0, 5, 10].map((y) => <path key={y} d={`M2 ${10 + y}C90 ${-2 + y} 180 ${16 + y} 398 ${4 + y}`} stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}</svg></span></>}
        lede="Our teachers come to homes across Greater Victoria. Kids and adults, any level. The first lesson is free."
        actions={<><Button href="/free-trial">Book a free trial<Note kind="quaver" className="ml-2 h-5 w-5" /></Button><Button href="/teachers" look="quiet">Find a teacher</Button></>}
        art={
          <div className="relative mx-auto w-full max-w-[36rem] self-end lg:max-w-none">
            <div className="house relative aspect-[572/471]">
              <Image src="/photos/students-with-signs.jpg" alt="Two young students at home, holding up hand-drawn YourPlace Music School signs" fill preload sizes="(min-width: 1024px) 38rem, 92vw" className="object-cover" />
            </div>
            <Sticker note="beam" className="absolute top-1 -left-1 -rotate-6 sm:top-4 sm:-left-4">Find Your Rhythm</Sticker>
            <span className="absolute top-0 right-2 w-9 sm:-right-2 sm:w-14" aria-hidden><span className="bob block text-accent" style={{ animationDelay: "500ms" }}><Note kind="beam" /></span></span>
          </div>
        }
      />
      <PianoKeys />

      {settings.announcement?.confirmed && (
        <aside className="bg-inverse text-white"><p className="wrap py-4"><Link href={settings.announcement.href} className="font-semibold underline underline-offset-4">{settings.announcement.text}</Link></p></aside>
      )}

      <section className="section">
        <div className="wrap">
          <h2 id="instruments">Find a Teacher Near You</h2>
          <form action="/teachers" method="get" className="mt-6 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <div><label htmlFor="start-instrument" className="font-semibold">Instrument</label><select id="start-instrument" name="instrument" className="field mt-2"><option value="">Any instrument</option>{offered.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select></div>
            <div><label htmlFor="start-area" className="font-semibold">Neighbourhood</label><select id="start-area" name="area" className="field mt-2"><option value="">Anywhere</option>{spots.map(({ area: a }) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></div>
            <button type="submit" className="min-h-12 rounded-full bg-inverse px-6 font-display text-small font-semibold text-white transition-[background-color,scale] hover:bg-water active:scale-95">Show teachers</button>
          </form>
          <h3 className="mt-10 text-h3">Or Pick the One That Calls You</h3>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-4 lg:grid-cols-5">
            {offered.filter((i) => i.primary).map((i, n) => (
              <li key={i.slug} className={`lg:col-span-1 ${n === 0 ? "max-sm:col-span-2" : ""} ${n < 2 ? "sm:col-span-3" : "sm:col-span-2"}`}>
                <Link href={i.room.room ? `/teachers?instrument=${i.slug}` : `/free-trial?instrument=${i.slug}`} className={`lift group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl p-4 sm:p-5 lg:min-h-80 ${n ? "min-h-44 sm:min-h-60" : "min-h-32 sm:min-h-60"} ${looks[i.slug] ?? "bg-warm"}`}>
                  <svg viewBox="0 0 200 200" className="absolute -top-8 -right-8 h-48 w-48 opacity-20 lg:h-64 lg:w-64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>{[30, 45, 60, 75, 90].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}</svg>
                  <InstrumentArt slug={i.slug} className={`absolute transition-[scale] duration-200 group-hover:scale-105 ${n ? "top-4 right-4 h-20 w-20 sm:h-32 sm:w-32" : "top-3 right-5 h-26 w-26 sm:top-4 sm:right-4 sm:h-32 sm:w-32"} lg:top-7 lg:right-7 lg:h-36 lg:w-36`} />
                  <span className="relative flex items-end justify-between gap-2">
                    <span>
                      <span className="block font-display text-h3 font-bold tracking-tight">{i.name}</span>
                      <span className="block text-small">{i.room.room ? `${i.room.room} of ${i.room.total} ${i.room.room === 1 ? "has" : "have"} room` : `${noRoom}. Ask us to find someone`}<span className="sr-only">{i.room.room ? " among our teachers" : ""}</span></span>
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-body max-xs:hidden"><svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden><path d="M2 8h12M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5">Also {offered.filter((i) => !i.primary).map((i, n, all) => (
            <span key={i.slug}><Link href={`/teachers?instrument=${i.slug}`} className="link">{i.name.toLowerCase()}</Link>{n < all.length - 2 ? ", " : n === all.length - 2 ? " and " : "."}</span>
          ))}</p>
          <p className="mt-6 border-t border-line pt-5 text-small text-muted">Already a student? <Link href="/student/login" className="link">Log in</Link> or <Link href="/lessons" className="link">practise with a mini-lesson</Link>.</p>
        </div>
      </section>

      <section className="bg-soft section">
        <div className="wrap">
          <h2>{room ? `${titleCase(people(room))} ${room === 1 ? "Has" : "Have"} Room Now` : "Ask Us Who Has Room"}{room > 0 && <Equalizer className="ml-3 text-accent" />}</h2>
          <p className="mt-3 max-w-2xl text-lead">{room ? (room < shown.length ? "With the others, ask about openings and we'll check for you." : "Book a free trial with any of them.") : `${noRoom} right now. Tell us what you need and we'll find someone.`}</p>
          <ul className="mt-6 grid gap-3 sm:mt-9 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {shown.map((t) => <li key={t.slug}><TeacherCard teacher={t} instruments={byName(instruments)} areas={byName(areas)} /></li>)}
          </ul>
          <p className="mt-6"><Link href="/teachers" className="link">See all {people(teachers.length)}</Link></p>
          <p className="mt-6 max-w-2xl">Every teacher completes a vulnerable sector criminal record check before they start. <Link href="/faq" className="link">Questions about our teachers</Link></p>
        </div>
      </section>

      <section className="relative isolate overflow-hidden section">
        <Stave className="inset-x-0 top-0 -z-10 h-40 text-body/50 max-lg:hidden" waves={1.3} lift={20} notes={[{ x: 44, line: 1, kind: "quaver", tone: "text-accent" }, { x: 88, line: 3, kind: "beam", tone: "text-brand" }, { x: 96, line: 1, kind: "crotchet", tone: "text-water" }]} />
        <div className="wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
          <div className="house relative aspect-[4/3] w-full max-w-[34rem] max-sm:hidden lg:aspect-square">
            <Image src="https://yourplace-images.s3.filebase.com/179.jpg" alt="A student plays guitar on the couch at home while her teacher points to the music" fill sizes="(min-width: 1024px) 34rem, 92vw" className="object-cover object-[62%_50%]" />
          </div>
          <div>
            <h2>We Drive. You Stay Home.</h2>
            <ol className="mt-6 space-y-6">
              {[["Tell us who's learning", "Share the instrument, your neighbourhood and the times that suit you."], ["Meet a teacher for free", "We match you with someone who fits. The first lesson costs nothing, and you can switch if it isn't right."], ["Play every week", "Same teacher, same time, in your living room. Or online, when that's easier."]].map(([h, p], i) => (
                <li key={h} className="relative grid grid-cols-[4.5rem_1fr] items-center gap-4 sm:grid-cols-[6rem_1fr] sm:gap-6">
                  {i < 2 && <span className="absolute top-1/2 left-9 -z-10 h-[calc(100%+1.5rem)] w-px bg-[repeating-linear-gradient(var(--color-body)_0_6px,transparent_6px_12px)] sm:left-12" aria-hidden />}
                  <span className={`relative flex h-18 items-center justify-center rounded-3xl sm:h-24 ${["bg-brand", "bg-peach", "bg-warm"][i]}`} aria-hidden><StepArt step={i} className="h-12 sm:h-16" /><span className="absolute -top-2 -left-2 flex h-7 w-7 items-center justify-center rounded-full bg-inverse font-display text-label font-bold text-white">{i + 1}</span></span>
                  <div><h3>{titleCase(h)}</h3><p className="mt-1">{p}</p></div>
                </li>
              ))}
            </ol>
            <p className="mt-6"><Link href="/about" className="link">More about how we teach</Link></p>
          </div>
        </div>
      </section>

      <section className="border-t border-line section">
        <div className="wrap grid items-start gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div>
            <h2>A Half-Hour Lesson Is {money(half.off)} or {money(half.peak)}</h2>
            <p className="mt-4 text-lead">Peak time is {pricing.peakHours}. Everything else is off-peak, and so are online lessons.</p>
            <p className="mt-4">No studio fees and no hidden charges. {travelFee}</p>
            <p className="mt-5"><Link href="/pricing" className="link">How pricing works</Link></p>
          </div>
          <PriceTable />
        </div>
      </section>

      <section className="pattern pattern-light relative isolate overflow-hidden bg-water section text-on-water" aria-labelledby="map-title">
        <Pair className="wrap relative grid items-center gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-12">
          <div className="lg:col-start-1">
            <h2 id="map-title">Who Comes to Your Street?</h2>
            <p className="mt-4 text-lead">Choose your neighbourhood to see its teachers.</p>
          </div>
          <div className="-mx-5 sm:mx-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"><VictoriaMap spots={spots} /><div className="flex justify-center px-5 pt-4"><MapKey /></div></div>
          <MapList spots={spots} className="self-start lg:col-start-1" />
        </Pair>
      </section>

      <Families />

      <section className="bg-warm section">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div>
            <h2>Learning From Home? Your School May Pay.</h2>
            <p className="mt-4 text-lead">We're an approved vendor for these distance education schools, among others. Ask us, or your school, whether you're eligible.</p>
            <p className="mt-5"><Link href="/contact" className="link">Ask about funding</Link></p>
          </div>
          <ul className="self-center">{settings.fundingProviders.map((f) => <li key={f} className="border-t border-body/25 py-3 font-semibold last:border-b">{f}</li>)}</ul>
        </div>
      </section>

      <TrialSection />
    </>
  );
}
