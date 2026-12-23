import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import { ContactForm } from "@/components/sections";
import { Button, DraftNote, Fold } from "@/components/ui";
import { getProgram } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/after-school-programs", "After-school music programs", "YourTunes Musical Beginnings: elementary students form a band, write short songs and record them together.");

export default async function AfterSchool() {
  const p = await getProgram();
  const active = p.status === "active";
  return (
    <>
      <Fold tone="warm" flush title="Your class becomes a band" lede="In our after-school program, elementary students write, play and record their own songs together." actions={<Button href="#ask">{active ? "Bring it to your school" : "Ask about the next program"}</Button>}
        art={p.projects[0] && <div className="house relative mx-auto aspect-square w-full max-w-[24rem] self-end"><Image src={p.projects[0].art.url} alt={p.projects[0].art.alt} fill preload sizes="24rem" className="object-cover" /></div>} />
      <div className="wrap">{p.status === "unconfirmed" && <DraftNote>The most recent program on the live site is from fall 2024, so this page doesn't say it's running now. Set it to active in the CMS once dates are confirmed.</DraftNote>}</div>
      <section className="section"><div className="wrap grid gap-5 lg:grid-cols-[1fr_1.4fr] lg:gap-16"><h2>{titleCase(p.title)}</h2><div className="space-y-4 text-lead">{p.intro.map((t) => <p key={t}>{t}</p>)}</div></div></section>
      <section className="bg-soft section">
        <div className="wrap"><h2>Bands So Far</h2>
          <ul className="mt-9 grid gap-8 sm:grid-cols-2 lg:max-w-4xl">{p.projects.map((b) => <li key={b.name}><Image src={b.art.url} alt={b.art.alt} width={b.art.width} height={b.art.height} sizes="(min-width: 640px) 26rem, 92vw" className="aspect-square w-full rounded-2xl bg-white object-cover" /><h3 className="mt-4">{b.name}</h3><p>{b.detail}</p></li>)}</ul>
        </div>
      </section>
      <section id="ask" className="bg-water text-on-water section"><div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16"><div><h2>Interested for Your School?</h2><p className="mt-4 text-lead">Tell us the school, the grades and when you'd like to start. Parents, teachers and principals are all welcome to ask.</p></div><ContactForm /></div></section>
    </>
  );
}
