import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Montserrat } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/ui";
import { getAreas, getCities, getInstruments, getSettings, getTeachers } from "@/lib/content";
import { MULTIPLE, multipleName, playsSeveral } from "@/lib/match";
import { accountsOn } from "@/lib/accounts";
import { clerkLook, clerkWords } from "@/lib/clerk-look";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const display = Montserrat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-montserrat", display: "swap" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap", adjustFontFallback: false });

export const viewport: Viewport = { themeColor: "#ffc935" };
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Music Lessons at Your Home in Victoria, BC | YourPlace Music School", template: "%s | YourPlace Music School" },
  description: "Music teachers who come to your home in Greater Victoria. Piano, guitar, voice, ukulele, violin and more, for kids and adults. Your first lesson is free.",
};

export default async function Layout({ children }: { children: ReactNode }) {
  const [settings, cities, areas, teachers, instruments] = await Promise.all([getSettings(), getCities(), getAreas(), getTeachers(), getInstruments()]);
  const taught = instruments.filter((i) => i.primary && teachers.some((t) => t.instruments.includes(i.slug)));
  const live = cities.filter((c) => c.status === "live");
  const site = (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-inverse px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header phone={settings.phone} accounts={accountsOn}
        groups={[
          { label: "Instruments", items: [...taught.map((i) => ({ label: i.name, href: `/teachers?instrument=${i.slug}` })), ...(teachers.some(playsSeveral) ? [{ label: multipleName, href: `/teachers?instrument=${MULTIPLE}` }] : []), { label: "See every instrument", href: "/#instruments" }] },
          { label: "Locations", items: cities.flatMap((c) => [{ label: `All of ${c.name}`, href: `/cities/${c.slug}`, ...(c.status === "draft" && { note: "Preview" }) }, ...areas.filter((a) => a.city === c.slug && teachers.some((t) => t.areas.includes(a.slug))).map((a) => ({ label: a.name, href: `/neighborhoods/${a.slug}` }))]) },
        ]}
        links={[{ label: "Pricing", href: "/pricing" }, { label: "About", href: "/about" }]}
        more={[{ label: "Mini-lessons", href: "/lessons" }, { label: "FAQ", href: "/faq" }, { label: "Policies", href: "/policies" }, { label: "After-school programs", href: "/after-school-programs" }, { label: "Teach with us", href: "/teach" }, { label: "Contact", href: "/contact" }]}
      />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${siteUrl}/#school`, name: settings.name, url: siteUrl,
        telephone: `+1-${settings.phone}`, email: settings.email, image: `${siteUrl}/photos/students-with-signs.jpg`, sameAs: [settings.facebook],
        areaServed: live.map((c) => ({ "@type": "City", name: c.region })),
        openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: settings.hours.opens, closes: settings.hours.closes },
      }} />
    </>
  );
  return (
    <html lang="en-CA" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        {accountsOn ? <ClerkProvider appearance={clerkLook} localization={clerkWords} afterSignOutUrl="/">{site}</ClerkProvider> : site}
      </body>
    </html>
  );
}
