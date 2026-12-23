import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { byName, TrialSection } from "@/components/sections";
import { Pin, Status } from "@/components/teacher";
import { Button, DraftNote, Fold, JsonLd } from "@/components/ui";
import { getAreas, getInstruments, getTeachers } from "@/lib/content";
import { FORMATS, foundational, teaches } from "@/lib/directory";
import { page, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getTeachers()).map((t) => ({ slug: t.slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return (await getTeachers()).find((t) => t.slug === slug); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await find(params);
  return t ? page(`/teachers/${t.slug}`, `${t.name}, ${(byName(await getInstruments()).get(t.instruments[0]) ?? "music").toLowerCase()} teacher`, t.shortBio) : {};
}

export default async function TeacherPage({ params }: Props) {
  const t = await find(params);
  if (!t) notFound();
  const [instruments, areas] = await Promise.all([getInstruments(), getAreas()]);
  const names = byName(instruments);
  const first = t.name.split(" ")[0];
  const local = areas.filter((a) => t.areas.includes(a.slug));
  const full = t.status === "full", waitlist = t.status === "waitlist";
  const home = t.formats.includes("in-home");
  const cta = full ? "Find a similar teacher" : waitlist ? `Join ${first}'s waitlist` : `Book a free trial with ${first}`;
  const taught = teaches(t), main = taught[0];

  return (
    <>
      <Fold tone="warm" crumbs={[{ label: "Teachers", href: "/teachers" }]} title={t.name} lede={<><Status value={t.status} />{t.specialty && <span className="mt-2 block">{t.specialty}</span>}</>}
        actions={<Button href={full ? `/teachers?instrument=${main}` : "#trial"}>{cta}</Button>}
        art={<div className="flex justify-center py-2"><Pin teacher={t} className="[--s:220px] sm:[--s:330px]" sizes="450px" preload alt={`Portrait of ${t.name}`} /></div>} />
      <div className="section wrap grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <section>
          <h2>How {first} Teaches</h2>
          <div className="mt-6 max-w-[65ch] space-y-5 text-lead">{(t.bio.length ? t.bio : [t.shortBio]).map((p) => <p key={p}>{p}</p>)}</div>
        </section>
        <aside aria-label={`${first} at a glance`}>
          <dl className="divide-y divide-line border-y border-line [&_dd]:mt-1 [&_dt]:font-display [&_dt]:font-bold [&>div]:py-5">
            <div><dt>Teaches</dt><dd className="flex flex-wrap gap-x-3 gap-y-1">{taught.map((i) => { const level = foundational(t, i); return <span key={i}><Link href={`/teachers?instrument=${i}`} className="link">{names.get(i)}</Link>{level && (level === "only" ? ", foundational level" : ", including foundational level")}</span>; })}</dd></div>
            <div><dt>Ages and levels</dt><dd>{t.fit ?? `Ask us whether ${first} suits you`}</dd></div>
            <div><dt>Where</dt><dd>{t.formats.map((f) => FORMATS[f]).join(", ") || "Ask us"}</dd></div>
            <div><dt>{home ? "Neighbourhoods" : "Studio area"}</dt><dd>{local.length ? <ul>{local.map((a) => <li key={a.slug}><Link href={`/neighborhoods/${a.slug}`} className="link">{a.name}</Link></li>)}</ul> : "Ask us which areas"}</dd></div>
            {t.styles.length > 0 && <div><dt>Styles</dt><dd>{t.styles.join(", ")}</dd></div>}
            {t.languages.length > 0 && <div><dt>Also teaches in</dt><dd>{t.languages.join(", ")}</dd></div>}
            {t.credentials.length > 0 && <div><dt>Training and experience</dt><dd><ul className="list-disc pl-5">{t.credentials.map((c) => <li key={c}>{c}</li>)}</ul></dd></div>}
          </dl>
          {!t.credentialsVerified && <DraftNote>Training details come from {first}'s current profile. Tick "verified" in the CMS once checked.</DraftNote>}
        </aside>
      </div>
      {!full && <TrialSection city={t.city} teacher={{ name: t.name, instruments: taught }} instrument={main} area={local.length === 1 ? local[0].slug : undefined}
        title={waitlist ? `Join ${first}'s waitlist` : `Try a free lesson with ${first}`}
        text={waitlist ? `${first} has a waitlist right now. Send your details and we'll tell you when a spot opens, or suggest someone similar who can start sooner.` : `Tell us where you live and when suits you. We'll check ${first}'s schedule and set up your first lesson.`} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Person", name: t.name, jobTitle: "Music teacher", description: t.shortBio, url: `${siteUrl}/teachers/${t.slug}`, worksFor: { "@id": `${siteUrl}/#school` } }} />
    </>
  );
}
