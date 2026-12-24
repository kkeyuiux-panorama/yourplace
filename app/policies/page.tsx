import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { Button, DraftNote, Fold } from "@/components/ui";
import { getPolicies, getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/policies", "Lesson policies", "How payment, cancelling, makeup credits, teacher absences and holidays work at YourPlace Music School.");

export default async function Policies() {
  const [{ sections, reviewedOn }, s] = await Promise.all([getPolicies(), getSettings()]);
  return (
    <>
      <Fold tone="warm" title="How lessons at your place work" lede="Payment, cancelling and what happens when someone can't make it." />
      <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-[16rem_1fr] lg:gap-20">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-x-5 lg:block">{sections.map((x) => <li key={x.id}><a href={`#${x.id}`} className="inline-block py-2 font-semibold underline-offset-4 hover:text-water hover:underline">{x.title}</a></li>)}</ul>
        </nav>
        <div className="max-w-[68ch]">
          {reviewedOn ? <p className="mb-8">Last reviewed {new Date(`${reviewedOn}T12:00:00`).toLocaleDateString("en-CA", { dateStyle: "long" })}</p>
            : <DraftNote>These policies are rewritten in plain language from the live site. Check the meaning hasn't shifted, then set a review date to show it here.</DraftNote>}
          {sections.map((x) => (
            <section key={x.id} id={x.id} className="border-t border-line py-9 first-of-type:border-0 first-of-type:pt-0">
              <h2 className="text-h3">{titleCase(x.title)}</h2>
              <p className="mt-3 text-lead font-semibold">{x.summary}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-accent">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </section>
          ))}
          <p className="border-t border-line pt-9">Something unclear? <Link href="/contact" className="link">Ask us</Link> or email <a href={`mailto:${s.email}`} className="link">{s.email}</a>.</p>
        </div>
      </div>
      <section className="bg-brand section"><div className="wrap flex flex-wrap items-center justify-between gap-6"><h2 className="max-w-xl">Ready to Try a Lesson?</h2><Button href="/free-trial">Book a free trial</Button></div></section>
    </>
  );
}
