import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaFinder } from "@/components/area-finder";
import { AreaMap, onMap } from "@/components/map";
import { byName, Families, FaqList, money, PriceTable, travelFee, TrialSection } from "@/components/sections";
import { forCard } from "@/components/teacher";
import { Button, Fold, JsonLd } from "@/components/ui";
import { getAreas, getCities, getFaqs, getInstruments, getPricing, getTeachers } from "@/lib/content";
import { answer, compareTeachers, FORMATS, isLevel, MULTIPLE, multipleName, playsSeveral, roomIn, teaches } from "@/lib/directory";
import type { LessonFormat } from "@/lib/types";
import { page, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  const cities = new Set((await getCities()).map((c) => c.slug));
  return (await getAreas()).filter((a) => cities.has(a.city)).map((a) => ({ slug: a.slug }));
}

async function find(params: Props["params"]) {
  const p = await params;
  const [cities, areas, teachers] = await Promise.all([getCities(), getAreas(), getTeachers()]);
  const area = areas.find((a) => a.slug === p.slug);
  const city = cities.find((c) => c.slug === area?.city);
  return city && area ? { city, area, areas, teachers: teachers.filter((t) => t.areas.includes(area.slug)).sort(compareTeachers) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { area, teachers } = found;
  return page(`/neighborhoods/${area.slug}`, `Music lessons at home in ${area.sentenceName}`,
    teachers.length ? `${teachers.length} music ${teachers.length === 1 ? "teacher who comes" : "teachers who come"} to homes in ${area.sentenceName}. See who teaches near you and book a free trial lesson.` : `Ask about in-home music lessons in ${area.sentenceName}, or start online.`,
    teachers.length ? {} : { robots: { index: false, follow: true } });
}

const ASK = ["What age is best to start music lessons?", "Can I switch teachers if the first one is not a good fit?", "Are YourPlace Music teachers background-checked and qualified?", "Do I need to have an instrument at home before starting lessons?"];

export default async function AreaPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { city, area, areas, teachers } = found;
  const [instruments, faqs, pricing] = await Promise.all([getInstruments(), getFaqs(), getPricing()]);
  const names = byName(instruments);
  const taught = instruments.filter((i) => !isLevel(i.slug)).map((i) => ({ ...i, n: teachers.filter((t) => teaches(t).includes(i.slug)).length })).filter((i) => i.n);
  const homeVisits = teachers.filter((t) => t.formats.includes("in-home"));
  const open = teachers.some((t) => t.status !== "full");
  const several = teachers.filter(playsSeveral).length;
  const crumbs = [{ label: city.name, href: `/cities/${city.slug}` }];
  const n = homeVisits.length;
  // Everything below comes from the directory, so each page says something true about its own neighbourhood.
  const room = roomIn(teachers);
  const nearby = areas.filter((a) => a.slug !== area.slug && a.city === area.city).map((a) => ({ ...a, shared: teachers.filter((t) => t.areas.includes(a.slug)).length })).filter((a) => a.shared).sort((a, b) => b.shared - a.shared).slice(0, 3);

  return (
    <>
      <Fold tone="warm" crumbs={crumbs} title={`Music lessons at your place in ${area.sentenceName}`}
        lede={n ? `${n} ${n === 1 ? "teacher comes" : "teachers come"} to homes in your neighbourhood. ${room.room ? `${room.room} ${room.room === 1 ? "has" : "have"} room now.` : "None has a confirmed opening right now, so ask us to find someone."} The first lesson is free.` : `No teacher visits ${area.sentenceName} regularly right now. Ask us who could travel, or start online.`}
        actions={<><Button href="#trial">{room.room ? "Book a free trial" : "Ask us to find someone"}</Button>{n > 0 && <Button href="#teachers" look="quiet">See the teachers</Button>}</>}
        art={n ? <AreaMap area={area} teachers={homeVisits.filter((t) => t.status !== "full")} instruments={names} /> : undefined} />

      <section className="border-b border-line">
        <dl className="wrap grid gap-x-12 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-4 [&_dd]:mt-1 [&_dt]:font-display [&_dt]:font-bold">
          <div><dt>Availability</dt><dd>{n ? answer(teachers, { area: area.sentenceName, region: city.region }) : "Ask us who could travel to you"}</dd></div>
          <div><dt>Lesson formats</dt><dd>{(Object.keys(FORMATS) as LessonFormat[]).filter((f) => teachers.some((t) => t.formats.includes(f))).map((f) => FORMATS[f]).join(", ") || "Online"}</dd></div>
          <div><dt>Price</dt><dd>From {money(pricing.rows[0].off)} for {pricing.rows[0].minutes} minutes{area.travelNote && <>. {area.travelNote}</>}</dd></div>
          {nearby.length > 0 && <div><dt>These teachers also visit</dt><dd>{nearby.map((a, i) => <span key={a.slug}>{i > 0 && ", "}<Link href={`/neighborhoods/${a.slug}`} className="link">{a.sentenceName}</Link></span>)}</dd></div>}
        </dl>
        {area.intro && <p className="wrap max-w-2xl pb-10 text-lead">{area.intro}</p>}
      </section>

      {open && (
        <section id="teachers" className="section">
          <div className="wrap">
            <h2 className="mb-6">Teachers in {area.sentenceName}</h2>
            <AreaFinder fixed={area.slug} limit={6} teachers={teachers.map(forCard)} instruments={instruments.filter((i) => !isLevel(i.slug)).map(({ slug, name }) => ({ slug, name }))} areas={onMap(areas, teachers)} region={city.region} />
          </div>
        </section>
      )}

      {taught.length > 0 && (
        <section className="bg-warm section">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div><h2>What You Can Learn Here</h2><p className="mt-4 text-lead">Most of our teachers play more than one instrument, so siblings can often share a visit.</p></div>
            <ul className="flex flex-wrap content-start gap-2">{taught.map((i) => <li key={i.slug}><Link href={`/teachers?area=${area.slug}&instrument=${i.slug}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold transition-colors hover:bg-brand">{i.name}<span className="text-muted tabular-nums">{i.n}<span className="sr-only"> teachers</span></span></Link></li>)}{several > 0 && <li><Link href={`/teachers?area=${area.slug}&instrument=${MULTIPLE}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold transition-colors hover:bg-brand">{multipleName}<span className="text-muted tabular-nums">{several}<span className="sr-only"> {several === 1 ? "teacher" : "teachers"}</span></span></Link></li>}</ul>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div>
            <h2>{n ? "We Drive. You Stay Home." : "What Lessons Cost"}</h2>
            <p className="mt-4 text-lead">A half-hour lesson is {money(pricing.rows[0].off)} off-peak or online, and {money(pricing.rows[0].peak)} at peak times ({pricing.peakHours}). No studio fees and no hidden charges. {travelFee}</p>
            <p className="mt-6"><Link href="/pricing" className="link">How pricing works</Link></p>
          </div>
          <PriceTable />
        </div>
      </section>

      <div className="border-t border-line"><Families /></div>

      <section className="bg-soft section">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div><h2>Before You Book</h2><p className="mt-5"><Link href="/faq" className="link">Read all questions</Link></p></div>
          <FaqList items={ASK.flatMap((q) => faqs.find((f) => f.question === q) ?? [])} />
        </div>
      </section>

      <TrialSection city={city.slug} area={area.slug} title={n ? `Try a lesson at your place in ${area.sentenceName}` : `Ask about lessons in ${area.sentenceName}`} />

      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: city.name, item: `${siteUrl}/cities/${city.slug}` }, { "@type": "ListItem", position: 2, name: area.name, item: `${siteUrl}/neighborhoods/${area.slug}` }] },
        ...(n ? [{ "@context": "https://schema.org", "@type": "Service", serviceType: "In-home music lessons", provider: { "@id": `${siteUrl}/#school` }, areaServed: { "@type": "Place", name: `${area.name}, ${city.name}, BC` } }] : []),
      ]} />
    </>
  );
}
