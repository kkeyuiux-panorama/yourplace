import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import Link from "next/link";
import { Families, TrialSection } from "@/components/sections";
import { Button, DraftNote, Fold } from "@/components/ui";
import { getProgram, getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/about", "About our school", "YourPlace Music School has brought music teachers to homes in Victoria, BC since 2019. How we teach, who teaches, and why lessons happen at your place.");

export default async function About() {
  const [s, program] = await Promise.all([getSettings(), getProgram()]);
  const beliefs = [
    ["You choose the music", "Lessons start from a song you love or a style you're curious about. Theory and technique come in when they help you play it.", { label: "Try a mini-lesson", href: "/lessons" }],
    ["Teachers play more than one instrument", "Start on ukulele and move to guitar, or mix piano with songwriting. Many students can keep the same teacher when their interests change.", { label: "See teachers who play several", href: "/teachers?instrument=multiple" }],
    ["Music is for sharing", `Playing with other people is part of learning. ${program.status === "active" ? "Our after-school program" : "Past after-school programs"} had elementary classes write and record songs together.`, { label: "See the school bands", href: "/after-school-programs" }],
  ] as const;
  return (
    <>
      <Fold tone="warm" flush title="A music school without the building" lede={`Since ${s.since}, our teachers have gone to students' homes in Victoria, so families can fit music into an ordinary week.`} actions={<Button href="/teachers">Meet the teachers</Button>}
        art={<div className="house relative mx-auto aspect-[5/4] w-full max-w-[36rem] self-end lg:max-w-none"><Image src="https://yourplace-images.s3.filebase.com/179.jpg" alt="A student plays guitar on the couch at home while her teacher points to the music" fill preload sizes="(min-width: 1024px) 38rem, 92vw" className="object-cover object-[60%_50%]" /></div>} />
      <section className="section">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <h2>Why We Come to You</h2>
          <div className="max-w-[60ch] space-y-5 text-lead">
            <p>Work, school, sports, dinner: music is often the thing that gets squeezed out. Taking away the drive and the waiting room gives it a place in the week.</p>
            <p>Home is also where you practise. Your teacher hears your instrument, sees your space, and can plan around both.</p>
            <p>If you want a strict program built around exams, we're probably not your school. If you want to play music you care about, we'd like to meet you.</p>
          </div>
        </div>
      </section>
      <section className="bg-soft section">
        <div className="wrap"><h2>How We Teach</h2>
          <ul className="mt-10">{beliefs.map(([h, p, l]) => <li key={h} className="grid gap-3 border-t-2 border-brand py-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20"><h3 className="text-h3">{titleCase(h)}</h3><div className="max-w-[60ch] text-lead"><p>{p}</p><p className="mt-3 text-small"><Link href={l.href} className="link">{l.label}</Link></p></div></li>)}</ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <h2>Who Comes to Your Door</h2>
          <div className="max-w-[60ch] space-y-5 text-lead">
            <p>Our teachers are working musicians. Every one of them completes a vulnerable sector criminal record check before their first lesson.</p>
            <p>We look at who's learning, what they like and where you live, then suggest a match. The first lesson is free, and you can switch if it isn't right.</p>
            <p className="text-small"><Link href="/faq" className="link">Questions about our teachers</Link></p>
            <DraftNote>The school should add its own founding story here, ideally with a photo of the owner. The current site also claims 6+ years, 500+ students, a 5.0 rating and university-trained teachers. I left those numbers out until they're confirmed.</DraftNote>
          </div>
        </div>
      </section>
      <div className="border-t border-line"><Families /></div>
      <TrialSection />
    </>
  );
}
