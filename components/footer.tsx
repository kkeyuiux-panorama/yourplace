import { titleCase } from "@/lib/title-case";
import Link from "next/link";
import { getAreas, getCities, getSettings, getTeachers } from "@/lib/content";
import { Logo } from "./logo";

/* On phones the neighbourhood links step aside: they are already in the menu and on the city page. */
const List = ({ title, items }: { title: string; items: { label: string; href: string; wide?: boolean }[] }) => (
  <div>
    <h2 className="text-small tracking-normal">{titleCase(title)}</h2>
    <ul className="mt-3 space-y-1">{items.map((i) => <li key={i.href} className={i.wide ? "max-sm:hidden" : undefined}><Link href={i.href} className="inline-block py-1 text-small text-white/85 underline-offset-4 hover:text-white hover:underline">{i.label}</Link></li>)}</ul>
  </div>
);

export async function Footer() {
  const [s, areas, cities, teachers] = await Promise.all([getSettings(), getAreas(), getCities(), getTeachers()]);
  return (
    <footer className="bg-inverse py-10 sm:py-14 text-white [&_:focus-visible]:outline-white [&_:focus-visible]:shadow-none">
      <div className="wrap grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1.5fr_1fr]">
        <div className="max-sm:col-span-2">
          <Logo light />
          <p className="mt-5 text-small text-white/85">Music teachers who come to you.</p>
          <p className="mt-5 text-small"><a href={`tel:${s.phone}`} className="font-display text-h4 font-bold hover:underline">{s.phone}</a><br /><a href={`mailto:${s.email}`} className="break-all underline underline-offset-4">{s.email}</a></p>
          <p className="mt-3 text-small text-white/85">{s.hours.days}, {s.hours.label}</p>
          <p className="mt-3"><a href={s.facebook} className="text-small underline underline-offset-4">Facebook</a></p>
        </div>
        <List title="New families" items={[{ label: "Find a teacher", href: "/teachers" }, { label: "Pricing", href: "/pricing" }, { label: "Free trial", href: "/free-trial" }, { label: "Policies", href: "/policies" }, { label: "FAQ", href: "/faq" }]} />
        <div className="space-y-5 sm:space-y-8">
          {cities.map((c) => {
            const local = areas.filter((a) => a.city === c.slug && teachers.some((t) => t.areas.includes(a.slug)));
            return local.length
              ? <List key={c.slug} title={`Lessons in ${c.region}`} items={[{ label: `All of ${c.name}`, href: `/cities/${c.slug}` }, ...local.map((a) => ({ label: a.name, href: `/neighborhoods/${a.slug}`, wide: true }))]} />
              : <List key={c.slug} title={c.name} items={[{ label: `Lessons in ${c.name}`, href: `/cities/${c.slug}` }]} />;
          })}
        </div>
        <div className="max-sm:contents sm:space-y-8">
          <List title="Current students" items={[{ label: "Log in", href: "/student/login" }, { label: "Mini-lessons", href: "/lessons" }]} />
          <List title="School" items={[{ label: "About", href: "/about" }, { label: "Teach with us", href: "/teach" }, { label: "After-school programs", href: "/after-school-programs" }, { label: "Contact", href: "/contact" }]} />
        </div>
        <div className="col-span-2 border-t border-white/25 pt-5 text-small lg:col-span-4">
          <h2 className="text-small tracking-normal">Approved Vendor For</h2>
          <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-white/85">{s.fundingProviders.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      </div>
      <p className="wrap mt-8 text-small text-white/75">© {new Date().getFullYear()} {s.name}</p>
    </footer>
  );
}
