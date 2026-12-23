import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { money, PriceTable, travelFee, TrialSection } from "@/components/sections";
import { Button, DraftNote, Fold, HousePhoto } from "@/components/ui";
import { getPricing } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/pricing", "Prices for in-home music lessons", "What a music lesson at your home costs in Victoria, BC: 30, 45, 60 and 90 minutes, peak and off-peak. Your first lesson is free.");

export default async function Pricing() {
  const p = await getPricing();
  const [half] = p.rows;
  return (
    <>
      <Fold tone="warm" flush title="What lessons at your place cost" lede={`From ${money(half.off)} for half an hour, with the teacher at your door. Your first lesson is free.`} actions={<Button href="/free-trial">Book a free trial</Button>}
        art={<HousePhoto src="https://yourplace-images.s3.filebase.com/35.jpg" alt="A teacher sits beside a young student at the piano" width={570} height={617} crop={[0.16, 0.17, 0.68]} ratio={1.02} />} />
      <div className="section wrap grid items-start gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <h2 className="mb-6 text-h3">{titleCase(p.effective)}</h2>
          <PriceTable />
          <p className="mt-4 text-small">Prices are for one private lesson, in Canadian dollars.</p>
          {!p.approved && <DraftNote>Prices match the live site on December 23, 2026. Confirm them, and add 2027 prices if they change in January.</DraftNote>}
        </div>
        <div className="space-y-8 [&_h2]:text-h3 [&_p]:mt-2">
          <section><h2>Peak and Off-Peak</h2><p>Peak is {p.peakHours}, when most families want lessons. {p.offPeak} cost less.</p></section>
          <section><h2>How Long, How Often?</h2><p>Most beginners take one {half.minutes}-minute lesson a week. If two people in your home are learning, we can book longer or back-to-back lessons.</p></section>
          <section><h2>Learning Together</h2><p>For a group, add {money(p.groupPerExtraStudentPerHour)} an hour for each extra student to the private price.</p></section>
          <section><h2>What's Included</h2><p>Your teacher comes to you. There are no studio fees and no hidden charges. {travelFee}</p></section>
          <section><h2>Paying</h2><p>You prepay each month and can change your invoice before the month starts. <Link href="/policies" className="link">Read the policies</Link></p></section>
        </div>
      </div>
      <TrialSection />
    </>
  );
}
