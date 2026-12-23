import { titleCase } from "@/lib/title-case";
import Image from "next/image";
import { EnquiryForm } from "@/components/enquiry-form";
import { Button, DraftNote, Fold } from "@/components/ui";
import { getCities, getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/teach", "Teach music in Victoria", "Teach music in students' homes in Victoria, BC. $40 an hour plus a gas allowance, on a schedule you set.");

export default async function Teach() {
  const [cities, { phone }] = await Promise.all([getCities(), getSettings()]);
  return (
    <>
      <Fold tone="warm" flush title="You teach. We fill your calendar." lede="Teach music in people's homes for $40 an hour plus a gas allowance, on a schedule you set." actions={<Button href="#apply">Apply to teach</Button>}
        art={<div className="house relative mx-auto aspect-[5/4] w-full max-w-[36rem] self-end lg:max-w-none"><Image src="https://yourplace-images.s3.filebase.com/179.jpg" alt="A student plays guitar at home while her teacher points to the music" fill preload sizes="(min-width: 1024px) 38rem, 92vw" className="object-cover object-[60%_50%]" /></div>} />
      <section className="section">
        <div className="wrap grid gap-x-16 gap-y-12 md:grid-cols-2">
          {[["We find the students", "New teachers usually get students within weeks. Happy families tell their neighbours, and siblings often learn in one visit."],
            ["Your drives stay short", "We plan routes around neighbourhoods so students are close together. The travel allowance covers gas, and some teachers get around by e-bike."],
            ["You don't need years of teaching", "We hire for fit and train for the skills. Many of our teachers had only taught friends and family. Musicianship matters most, and wanting to share it."],
            ["You teach your own way", "You'll work with all kinds of people and shape lessons around what they love. We handle the scheduling and invoices."]].map(([h, p]) => (
            <div key={h} className="border-t-2 border-brand pt-5"><h2 className="text-h3">{titleCase(h)}</h2><p className="mt-3 text-lead">{p}</p></div>
          ))}
        </div>
        <div className="wrap"><DraftNote>Pay and "within weeks" come from the live site and describe Victoria. Confirm both, and decide what applies in Kelowna.</DraftNote></div>
      </section>
      <section id="apply" className="bg-water text-on-water section">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div><h2>Apply to Teach</h2><p className="mt-4 text-lead">It takes about 5 minutes. Show us why you'd be good at this.</p><p className="mt-4">All our teachers complete a vulnerable sector criminal record check before they start.</p></div>
          <EnquiryForm kind="apply" phone={phone} submit="Send application" privacy="We only use these details to consider your application. Please don't send ID or record checks through this form."
            sent={{ title: "Thanks for applying", text: "We'll read it and get back to you by email." }}
            fields={[
              { name: "name", label: "Your name", required: true, missing: "Enter your name", half: true, autoComplete: "name" },
              { name: "email", label: "Email", type: "email", required: true, missing: "Enter your email address", half: true, autoComplete: "email" },
              { name: "phone", label: "Phone", type: "tel", required: true, missing: "Enter your phone number", half: true, autoComplete: "tel" },
              { name: "city", label: "City", type: "select", required: true, missing: "Choose a city", half: true, options: cities.map((c) => ({ value: c.name, label: c.region })) },
              { name: "instruments", label: "What can you teach?", hint: "For example, piano to an advanced level and beginner guitar.", required: true, missing: "List what you can teach" },
              { name: "areas", label: "Neighbourhoods you'd travel to", half: true },
              { name: "travel", label: "How would you get to lessons?", type: "select", required: true, missing: "Choose how you’d get to lessons", half: true, options: [{ value: "car", label: "Car" }, { value: "bike", label: "Bike or e-bike" }, { value: "transit", label: "Transit" }, { value: "other", label: "Another way" }] },
              { name: "background", label: "Tell us about your music and any teaching you've done", type: "textarea", required: true, missing: "Write a couple of sentences" },
              { name: "link", label: "Link to a recording, video or website", type: "url" },
            ]} />
        </div>
      </section>
    </>
  );
}
