import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaFinder } from "@/components/area-finder";
import { KelownaMap, onMap } from "@/components/map";
import { Families, PriceTable, TrialSection } from "@/components/sections";
import { forCard, PinTrio } from "@/components/teacher";
import { Button, DraftNote, Fold, JsonLd } from "@/components/ui";
import { getAreas, getCities, getInstruments, getTeachers } from "@/lib/content";
import { compareTeachers, isLevel, MULTIPLE, multipleName, playsSeveral, teaches } from "@/lib/directory";
import { page, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ city: string }> };
export const generateStaticParams = async () => (await getCities()).map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const city = (await getCities()).find((c) => c.slug === slug);
  if (!city) return {};
  return page(`/cities/${slug}`, `In-home music lessons in ${city.name}`, city.lede, city.status === "draft" ? { robots: { index: false } } : {});
}

export default async function CityPage({ params }: Props) {
  const { city: slug } = await params;
  const [cities, allAreas, teachers, instruments] = await Promise.all([getCities(), getAreas(), getTeachers(), getInstruments()]);
  const city = cities.find((c) => c.slug === slug);
  if (!city) notFound();
  const areas = allAreas.filter((a) => a.city === slug);
  const local = teachers.filter((t) => t.city === slug).sort(compareTeachers);
  const spots = onMap(areas, local);

  // A city without teachers yet collects interest from families and musicians. It promises nothing else.
  if (!local.length)
    return (
      <>
        <Fold tone="warm" title={city.heading} lede={city.lede}
          actions={<><Button href="#trial">Join the {city.name} list</Button><Button href="/teach" look="quiet">Teach in {city.name}</Button></>}
          art={slug === "kelowna" ? <div className="overflow-hidden rounded-3xl bg-water"><KelownaMap /></div> : undefined} />
        <div className="wrap"><DraftNote>This page is hidden on the live site until you change {city.name} from draft to live. Neighbourhoods appear on the map only after coverage is confirmed. Start date, prices and teachers still need confirming.</DraftNote></div>
        <section className="section">
          <div className="wrap grid gap-10 sm:grid-cols-2 lg:gap-20">
            <div><h2>Start Online Now</h2><p className="mt-4 text-lead">You don't have to wait. We already teach online, wherever you are, at our off-peak price.</p><p className="mt-5"><Link href="/pricing" className="link">See prices</Link></p></div>
            <div><h2>Are You a Musician in {city.name}?</h2><p className="mt-4 text-lead">We're looking for people who'd like to teach near home. We find the students and plan routes that stay close together.</p><p className="mt-5"><Link href="/teach" className="link">How teaching with us works</Link></p></div>
          </div>
        </section>
        <Families />
        <TrialSection interest city={slug} cityName={city.name} title={`Be one of our first ${city.name} families`} text={`Tell us where you live and what you'd like to learn. It helps us decide where in ${city.name} to start.`} />
      </>
    );

  const taught = instruments.filter((i) => !isLevel(i.slug)).map((i) => ({ ...i, n: local.filter((t) => teaches(t).includes(i.slug)).length })).filter((i) => i.n);
  const several = local.filter(playsSeveral).length;
  const online = local.filter((t) => t.formats.includes("online")).length;
  const formats = `Lessons happen at your home.${online ? ` ${online} of our ${local.length} teachers here also teach online.` : ""}`;
  const further = areas.filter((a) => !local.some((t) => t.areas.includes(a.slug)));
  return (
    <>
      <Fold tone="warm" title={city.heading} lede={city.lede} actions={<><Button href="#trial">Book a free trial</Button><Button href="/teachers" look="quiet">Find a teacher</Button></>} art={<PinTrio teachers={local} />} />
      <section id="street" className="pattern pattern-light relative isolate overflow-hidden bg-water section text-on-water">
        <div className="wrap relative">
          <h2>Who Comes to Your Street?</h2>
          <p className="mt-3 mb-6 max-w-2xl text-lead">Choose your neighbourhood and what you'd like to learn.</p>
          <AreaFinder teachers={local.map(forCard)} instruments={instruments.filter((i) => !isLevel(i.slug)).map((i) => ({ slug: i.slug, name: i.name }))} areas={spots} region={city.region} />
          {further.length > 0 && <p className="mt-8 max-w-2xl">Further out? We take requests from {further.map((a, i) => <span key={a.slug}><Link href={`/neighborhoods/${a.slug}`} className="link">{a.name}</Link>{i < further.length - 2 ? ", " : i === further.length - 2 ? " and " : ""}</span>)} too. Ask us and we'll see who can travel.</p>}
        </div>
      </section>
      <section className="bg-warm section">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div><h2>What You Can Learn in {city.name}</h2><p className="mt-4 text-lead">{formats}</p></div>
          <ul className="flex flex-wrap content-start gap-2">{taught.map((i) => <li key={i.slug}><Link href={`/teachers?city=${slug}&instrument=${i.slug}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold transition-colors hover:bg-brand">{i.name}<span className="text-muted tabular-nums">{i.n}<span className="sr-only"> {i.n === 1 ? "teacher" : "teachers"}</span></span></Link></li>)}{several > 0 && <li><Link href={`/teachers?city=${slug}&instrument=${MULTIPLE}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold transition-colors hover:bg-brand">{multipleName}<span className="text-muted tabular-nums">{several}<span className="sr-only"> teachers</span></span></Link></li>}</ul>
        </div>
      </section>
      <section className="bg-soft section"><div className="wrap grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20"><div><h2>One Price List for All of {city.region}</h2><p className="mt-4 text-lead">You pay for the length of the lesson and the time of day.</p><p className="mt-6"><Link href="/pricing" className="link">How pricing works</Link></p></div><PriceTable /></div></section>
      <Families />
      <TrialSection city={slug} title={`Try a lesson for free in ${city.name}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", serviceType: "In-home music lessons", provider: { "@id": `${siteUrl}/#school` }, areaServed: { "@type": "City", name: city.region }, url: `${siteUrl}/cities/${slug}` }} />
    </>
  );
}
