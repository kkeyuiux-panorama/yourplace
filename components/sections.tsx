import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { getAreas, getCities, getInstruments, getPricing, getSettings, getTestimonials } from "@/lib/content";
import { isLevel, isPlayable, MULTIPLE, multipleName, picked, splitInstruments, teaches } from "@/lib/match";
import type { Faq, Teacher, Testimonial } from "@/lib/types";
import { InstrumentArt } from "./instrument-art";
import { NoteValue, Stave, Sticker } from "./music";
import { EnquiryForm, type Field } from "./enquiry-form";

export const byName = <T extends { slug: string; name: string }>(list: T[]) => new Map(list.map((i) => [i.slug, i.name]));
export const money = (n: number) => `$${n}`;

const privacy = "We only use these details to reply to you and set up lessons.";

/** Goes beside every "no hidden charges" line. */
export const travelFee = "A few areas further out have a travel fee. We'll tell you before you book.";

export async function TrialForm({ city = "victoria", cityName, area, instrument, teacher, interest }: { city?: string; cityName?: string; area?: string; instrument?: string; teacher?: Pick<Teacher, "name" | "instruments" | "areas" | "formats">; interest?: boolean }) {
  const [areas, all, settings, cities] = await Promise.all([getAreas(), getInstruments(), getSettings(), getCities()]);
  const instruments = all.filter((i) => !isLevel(i.slug));
  const local = areas.filter((a) => a.city === city);
  const chosen = splitInstruments(instrument);
  const instrumentName = chosen[0] === MULTIPLE ? multipleName : instruments.find((i) => i.slug === chosen[0])?.name;
  const choices = instruments.map((i) => ({ value: i.name, label: i.name, slug: i.slug }));
  // A visitor can ask for a teacher who doesn't come to their area. We say so, and still take the request.
  const first = teacher?.name.split(" ")[0];
  const away = teacher?.areas.length && teacher.formats.includes("in-home")
    ? Object.fromEntries(local.filter((a) => !teacher.areas.includes(a.slug)).map((a) => [a.name, `${first} doesn't usually visit ${a.sentenceName}. Send this anyway, and we'll suggest someone who can.`])) : undefined;
  const areaName = local.find((a) => a.slug === area)?.name;
  const fields: Field[] = [
    { name: "name", label: "Your name", required: true, missing: "Enter your name", half: true, autoComplete: "name" },
    { name: "email", label: "Email", type: "email", required: true, missing: "Enter your email address, so we can reply", half: true, autoComplete: "email" },
    { name: "student", label: "Who are lessons for?", type: "select", required: true, missing: "Choose who the lessons are for", half: true, options: [
      { value: "child", label: "A child" }, { value: "teen", label: "A teen" }, { value: "adult", label: "An adult" }, { value: "several", label: "More than one person" }] },
    { name: "instrument", label: "Instrument", type: "select", required: true, missing: "Choose an instrument, or “Not sure yet”", half: true, defaultValue: instrumentName, remember: "instrument", options: [...choices, { value: multipleName, label: multipleName, slug: MULTIPLE }, { value: "Not sure yet", label: "Not sure yet" }] },
    { name: "instruments", label: "Which instruments? (optional)", type: "checks", when: { name: "instrument", is: multipleName }, remember: "instruments", options: choices.filter((c) => isPlayable(c.slug)), start: instruments.filter((i) => picked(chosen).includes(i.slug)).map((i) => i.name) },
    { name: "wants", label: "Who wants to learn what?", hint: "For example, a child on piano and an adult on guitar. No names needed.", when: { name: "student", is: "several" } },
    local.length
      ? { name: "area", label: "Neighbourhood", type: "select", required: true, missing: "Choose your neighbourhood, or “Somewhere else”", defaultValue: areaName, remember: "area", notes: away, options: [...local.map((a) => ({ value: a.name, label: a.name, slug: a.slug })), { value: "Online lessons", label: "I'd like online lessons" }, { value: "Somewhere else", label: "Somewhere else" }] }
      : { name: "area", label: `Where in ${cityName} are you?`, required: true, missing: "Tell us where you live" },
    { name: "phone", label: "Phone", type: "tel", half: true, extra: true, autoComplete: "tel" },
    ...(interest ? [] : [{ name: "times", label: "Days and times that usually work", half: true, extra: true } as Field]),
    { name: "message", label: "Anything else we should know?", type: "textarea", extra: true },
  ];
  return (
    <EnquiryForm kind="trial" limits={teacher && { instruments: teaches(teacher), areas: teacher.areas }} fields={fields} privacy={privacy} phone={settings.phone} submit={interest ? `Tell me when ${cityName} starts` : "Request a free trial"}
      hidden={{ city: cities.find((c) => c.slug === city)?.name ?? "", ...(teacher && { teacher: teacher.name }), ...(interest && { format: `${cityName} interest list` }) }}
      sent={interest
        ? { title: "Thanks, you're on the list", text: `We'll email you when we have a teacher near you in ${cityName}.` }
        : {
          title: "Thanks, we have your request",
          steps: [
            teacher ? `We check ${teacher.name.split(" ")[0]}'s schedule, or suggest someone similar with room.` : "We look for a teacher who suits you and travels to your area.",
            `We contact you to agree on a time${settings.replyTime ? `, usually ${settings.replyTime}` : ""}.`,
            "You have your first lesson, for free.",
          ],
          after: `Want to talk sooner? Call ${settings.phone.replaceAll("-", "\u2011")}, ${settings.hours.days}, ${settings.hours.label}.`,
        }} />
  );
}

/** The heading and sentence above a teacher's own trial form. Honest about a waitlist or a full schedule. */
export function trialWords(t: Pick<Teacher, "name" | "status">) {
  const first = t.name.split(" ")[0];
  if (t.status === "full") return { title: `Find someone like ${first}`, text: `${first} isn't taking new students right now. Tell us what you need and we'll suggest someone similar.` };
  if (t.status === "waitlist") return { title: `Join ${first}'s waitlist`, text: `${first} has a waitlist right now. Send your details and we'll tell you when a spot opens, or suggest someone similar who can start sooner.` };
  return { title: `Try a free lesson with ${first}`, text: `Tell us where you live and when suits you. We'll check ${first}'s schedule and set up your first lesson.` };
}

export async function ContactForm() {
  const { phone } = await getSettings();
  return <EnquiryForm kind="contact" privacy={privacy} phone={phone} submit="Send message" sent={{ title: "Thanks, your message is on its way", text: "We'll reply by email." }} fields={[
    { name: "name", label: "Your name", required: true, missing: "Enter your name", half: true, autoComplete: "name" },
    { name: "email", label: "Email", type: "email", required: true, missing: "Enter your email address", half: true, autoComplete: "email" },
    { name: "phone", label: "Phone", type: "tel", half: true, autoComplete: "tel" },
    { name: "message", label: "How can we help?", type: "textarea", required: true, missing: "Write a short message" },
  ]} />;
}

export async function TrialSection({ title = "Try a lesson for free", text, ...props }: { title?: string; text?: string } & Parameters<typeof TrialForm>[0]) {
  const settings = await getSettings();
  return (
    <section id="trial" className="pattern pattern-light relative isolate overflow-hidden bg-water text-on-water section">
      <Stave className="inset-x-0 bottom-4 -z-10 h-56 text-white max-lg:hidden" waves={1.2} lift={18} notes={[{ x: 3, line: 1, kind: "beam", tone: "text-brand" }, { x: 96, line: 2, kind: "quaver", tone: "text-brand" }]} />
      <div className="wrap relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <Sticker note="quaver" className="mb-5 -rotate-2">Start Your Music Journey</Sticker>
          <h2>{titleCase(title)}</h2>
          <p className="mt-4 text-lead">{text ?? "Tell us who's learning and where you live. We'll suggest a teacher and set a time. If it isn't the right match, you can try someone else."}</p>
          <p className="mt-6">Prefer to talk?<br /><a href={`tel:${settings.phone}`} className="font-display text-h3 font-bold underline decoration-2 underline-offset-4">{settings.phone}</a><br />{settings.hours.days}, {settings.hours.label}</p>
          <div className="card mt-10 flex w-fit items-end gap-4 text-white max-lg:hidden"><InstrumentArt slug="guitar" className="h-36 w-36" /><InstrumentArt slug="drums" className="h-28 w-28" /></div>
        </div>
        <TrialForm {...props} />
      </div>
    </section>
  );
}

export async function PriceTable() {
  const pricing = await getPricing();
  return (
    <div className="overflow-hidden rounded-3xl border-2 border-body bg-white">
      <table className="w-full text-left">
        <caption className="sr-only">Price of One Private Lesson, {titleCase(pricing.effective)}</caption>
        <thead className="bg-inverse text-white">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Lesson</th>
            <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Off-peak or online</th>
            <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Peak</th>
          </tr>
        </thead>
        <tbody>
          {pricing.rows.map((r, i) => (
            <tr key={r.minutes} className="border-t border-line transition-colors hover:bg-soft">
              <th scope="row" className="px-4 py-3 font-semibold sm:px-6"><span className="flex items-center gap-1 whitespace-nowrap sm:gap-3"><NoteValue step={i} /><span>{r.minutes} min<span className="max-sm:sr-only">utes</span></span></span></th>
              <td className="px-4 py-3 font-display text-h4 font-bold tabular-nums sm:px-6">{money(r.off)}</td>
              <td className="px-4 py-3 font-display text-h4 font-bold tabular-nums sm:px-6">{money(r.peak)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Quote = ({ item, large }: { item: Testimonial; large?: boolean }) => (
  <figure>
    <blockquote className={large ? "font-display text-h4 font-semibold tracking-tight sm:text-h3 lg:text-h2 lg:leading-tight" : "text-lead"}>“{item.quote}”</blockquote>
    <figcaption className="mt-3 font-semibold text-muted">{item.name}</figcaption>
  </figure>
);

export async function Families() {
  const [all, settings] = await Promise.all([getTestimonials(), getSettings()]);
  const [first, ...rest] = all.filter((t) => t.featured);
  if (!first) return null;
  return (
    <section id="families" className="pattern relative isolate overflow-hidden bg-soft section">
      <div className="wrap relative">
        <h2 className="text-h3">What Families Say</h2>
        <div className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-[auto_1fr] lg:mt-8">
          {/* A pair of quotation marks that are also a pair of notes. */}
          <span className="flex gap-1 text-accent" aria-hidden>{[0, 1].map((n) => <svg key={n} viewBox="0 0 30 46" className="h-10 sm:h-20" fill="currentColor"><ellipse cx="11" cy="36" rx="10" ry="8" transform="rotate(-20 11 36)" /><path d="M2 36C1 20 8 7 25 2l2 5C15 13 11 20 11 30z" /></svg>)}</span>
          <div className="max-w-[56rem]"><Quote item={first} large /></div>
        </div>
        <ul className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-3 lg:mt-12">{rest.slice(0, 3).map((t, i) => <li key={t.name} className={`rounded-3xl bg-white p-5 sm:p-6 ${["rounded-bl-none", "rounded-br-none md:rounded-br-3xl md:rounded-bl-none", "rounded-bl-none"][i]}`}><Quote item={t} /></li>)}</ul>
        <p className="mt-6"><a href={settings.reviewsUrl} className="link" rel="noopener">Read our Google reviews</a></p>
      </div>
    </section>
  );
}

export const FaqList = ({ items }: { items: Faq[] }) => (
  <div className="border-t border-line">
    {items.map((f) => (
      <details key={f.question} className="group border-b border-line">
        <summary className="flex min-h-14 list-none items-center justify-between gap-5 py-4 text-lead font-semibold hover:text-water [&::-webkit-details-marker]:hidden">
          {f.question}
          <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden><path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </summary>
        <div className="max-w-2xl pb-6">
          <p>{f.answer}</p>
          {f.link && <p className="mt-3"><Link href={f.link.href} className="link">{f.link.label}</Link></p>}
        </div>
      </details>
    ))}
  </div>
);
