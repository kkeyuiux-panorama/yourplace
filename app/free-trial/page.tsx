import { TrialSection, trialWords } from "@/components/sections";
import { Fold } from "@/components/ui";
import { getAreas, getCities, getTeachers } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/free-trial", "Book a free trial lesson", "Try a music lesson at your home for free. Tell us who's learning and where you live, and we'll match you with a teacher.");

export default async function FreeTrial({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? q[k] : undefined);
  const teacher = (await getTeachers()).find((t) => t.slug === one("teacher"));
  const area = (await getAreas()).find((a) => a.slug === one("area"));
  // A city without neighbourhoods yet has its own sign-up on its page, so the form here stays on a live city.
  const live = (await getCities()).filter((c) => c.status === "live");
  const city = live.find((c) => c.slug === (area?.city ?? one("city")))?.slug ?? live[0]?.slug;
  return (
    <>
      <Fold tone="brand" title="Your first lesson is free" lede="A teacher comes to your home, you try it out, and you decide." />
      <TrialSection city={city} instrument={one("instrument")} area={one("area")} teacher={teacher}
        {...(teacher ? trialWords(teacher) : { title: "Tell us who's learning", text: "Share the instrument and your neighbourhood, and we'll find a teacher who fits. If it isn't the right match, you can try someone else." })} />
    </>
  );
}
