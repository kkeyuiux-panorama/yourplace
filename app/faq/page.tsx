import { titleCase } from "@/lib/title-case";
import { FaqList, TrialSection } from "@/components/sections";
import { Fold, HousePhoto, JsonLd } from "@/components/ui";
import { getFaqs } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/faq", "Questions about in-home music lessons", "Answers about lessons, instruments, teachers and how we teach at YourPlace Music School.");
const id = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

export default async function Faq() {
  const faqs = await getFaqs();
  const groups = [...new Set(faqs.map((f) => f.category))];
  return (
    <>
      <Fold tone="warm" flush title="Questions about lessons at home" lede="Starting age, practice, finding the right teacher and more."
        art={<HousePhoto src="https://yourplace-images.s3.filebase.com/180.jpg" alt="A teacher and student play the piano side by side" width={570} height={560} crop={[0.16, 0.18, 0.68]} ratio={1.0} />} />
      <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-[16rem_1fr] lg:gap-20">
        <nav aria-label="Topics" className="lg:sticky lg:top-28 lg:self-start"><ul className="flex flex-wrap gap-x-5 lg:block">{groups.map((g) => <li key={g}><a href={`#${id(g)}`} className="inline-block py-2 font-semibold underline-offset-4 hover:text-water hover:underline">{g}</a></li>)}</ul></nav>
        <div className="space-y-14">{groups.map((g) => <section key={g} id={id(g)}><h2 className="mb-5 text-h3">{titleCase(g)}</h2><FaqList items={faqs.filter((f) => f.category === g)} /></section>)}</div>
      </div>
      <TrialSection />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
    </>
  );
}
