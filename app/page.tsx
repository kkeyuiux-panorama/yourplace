import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import Link from "next/link";
import { InstrumentArt } from "@/components/instrument-art";
import { PianoKeys } from "@/components/keys";
import { AreaFinder } from "@/components/area-finder";
import { onMap } from "@/components/map";
import { Stave, StepArt, Sticker } from "@/components/music";
import { Note } from "@/components/note";
import { Families, money, PriceTable, travelFee, TrialSection } from "@/components/sections";
import { forCard } from "@/components/teacher";
import { Button, Fold } from "@/components/ui";
import { getAreas, getInstruments, getPricing, getSettings, getTeachers } from "@/lib/content";
import { isLevel, MULTIPLE, multipleName, noRoom, playsSeveral, roomIn, teaches } from "@/lib/directory";
import { page } from "@/lib/seo";

/* One look each, from the same five colors. A new instrument falls back to cream. */
const looks: Record<string, string> = {
  piano: "bg-brand", guitar: "bg-water text-white", voice: "bg-warm", ukulele: "bg-peach", violin: "bg-inverse text-white",
  // Two colors, because it is more than one.
  [MULTIPLE]: "bg-[linear-gradient(115deg,var(--color-brand)_50%,var(--color-peach)_50%)]",
};

const meta = page("/", "Music Lessons at Your Home in Victoria, BC", "Music teachers who come to your home in Greater Victoria. Piano, guitar, voice, ukulele, violin and more, for kids and adults. Your first lesson is free.");
export const metadata = { ...meta, title: { absolute: "Music Lessons at Your Home in Victoria, BC | YourPlace Music School" } };

export default async function Home() {
  const [teachers, instruments, areas, settings, pricing] = await Promise.all([getTeachers(), getInstruments(), getAreas(), getSettings(), getPricing()]);
  const spots = onMap(areas.filter((a) => a.city === "victoria"), teachers);
  const offered = instruments.filter((i) => !isLevel(i.slug)).map((i) => ({ ...i, room: roomIn(teachers.filter((t) => teaches(t).includes(i.slug))) })).filter((i) => i.room.total);
  const several = teachers.filter(playsSeveral);
  const cards = [
    ...offered.filter((i) => i.primary).map((i) => ({ ...i, name: i.name, line: "", href: i.room.room ? `/teachers?instrument=${i.slug}` : `/free-trial?instrument=${i.slug}` })),
    ...(several.length ? [{ slug: MULTIPLE, name: titleCase(multipleName), line: "One teacher, more than one instrument.", room: roomIn(several), href: `/teachers?instrument=${MULTIPLE}` }] : []),
  ];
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
          <h2 id="instruments">Pick the One That Calls You</h2>
          {/* The first and last cards are wide on phones, so every row is full at every size. */}
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {cards.map((i, n) => {
              const wide = n === 0 || (n === cards.length - 1 && cards.length % 2 === 0);
              return (
              <li key={i.slug} className={wide ? "max-sm:col-span-2" : ""}>
                <Link href={i.href} className={`lift group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl p-4 sm:p-5 sm:min-h-64 ${wide ? "min-h-32" : "min-h-44"} ${looks[i.slug] ?? "bg-warm"}`}>
                  <svg viewBox="0 0 200 200" className="absolute -top-8 -right-8 h-48 w-48 opacity-20 lg:h-64 lg:w-64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>{[30, 45, 60, 75, 90].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}</svg>
                  <InstrumentArt slug={i.slug} className={`absolute transition-[scale] duration-200 group-hover:scale-105 ${i.slug === MULTIPLE ? "right-3 bottom-2 h-22 w-22 sm:bottom-auto" : wide ? "top-3 right-5 h-26 w-26" : "top-4 right-4 h-20 w-20"} sm:top-4 sm:right-4 sm:h-32 sm:w-32`} />
                  <span className="relative flex items-end justify-between gap-2">
                    <span>
                      <span className="block font-display text-h3 font-bold tracking-tight">{i.name}</span>
                      {i.line && <span className="block text-small max-sm:max-w-44">{i.line}</span>}
                      <span className="block text-small">{i.room.room ? `${i.room.room} of ${i.room.total} ${i.room.room === 1 ? "has" : "have"} room` : `${noRoom}. Ask us to find someone`}<span className="sr-only">{i.room.room ? " among our teachers" : ""}</span></span>
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-body max-xs:hidden"><svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden><path d="M2 8h12M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                  </span>
                </Link>
              </li>
              );
            })}
          </ul>
          <p className="mt-5">Also {offered.filter((i) => !i.primary).map((i, n, all) => (
            <span key={i.slug}><Link href={`/teachers?instrument=${i.slug}`} className="link">{i.name.toLowerCase()}</Link>{n < all.length - 2 ? ", " : n === all.length - 2 ? " and " : "."}</span>
          ))}</p>
          <p className="mt-6 border-t border-line pt-5 text-small text-muted">Already a student? <Link href="/student/login" className="link">Log in</Link> or <Link href="/lessons" className="link">practise with a mini-lesson</Link>.</p>
        </div>
      </section>

      <section id="street" className="pattern pattern-light relative isolate overflow-hidden bg-water section text-on-water" aria-labelledby="map-title">
        <div className="wrap relative">
          <h2 id="map-title">Who Comes to Your Street?</h2>
          <p className="mt-3 mb-6 max-w-2xl text-lead">Choose your neighbourhood and what you'd like to learn.</p>
          <AreaFinder teachers={teachers.map(forCard)} instruments={instruments.map(({ slug, name }) => ({ slug, name })).filter((i) => !isLevel(i.slug))} areas={spots} region="Greater Victoria" />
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
