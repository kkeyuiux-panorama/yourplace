import Link from "next/link";
import { ContactForm } from "@/components/sections";
import { Fold } from "@/components/ui";
import { getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/contact", "Contact us", "Call, email or message YourPlace Music School about music lessons at your home in Victoria, BC.");

export default async function Contact() {
  const s = await getSettings();
  return (
    <>
      <Fold tone="warm" title="Talk to us about lessons" lede={`Call or write. We're here ${s.hours.days}, ${s.hours.label}.`} />
      <section className="bg-water text-on-water section">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="space-y-7">
            <div><h2 className="text-h3">Call</h2><a href={`tel:${s.phone}`} className="font-display text-h3 font-bold underline decoration-2 underline-offset-4">{s.phone}</a></div>
            <div><h2 className="text-h3">Email</h2><a href={`mailto:${s.email}`} className="text-lead font-semibold break-all underline underline-offset-4">{s.email}</a></div>
            <div><h2 className="text-h3">Ready to Start?</h2><p>The <Link href="/free-trial" className="font-semibold underline underline-offset-4">free trial form</Link> gets you matched with a teacher faster.</p></div>
          </div>
          <div><h2 className="sr-only">Send a Message</h2><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
