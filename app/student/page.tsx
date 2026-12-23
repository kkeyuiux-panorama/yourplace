import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui";
import { accountsOn } from "@/lib/accounts";
import { getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/student", "Your account", "Your YourPlace account.", { robots: { index: false } });

export default async function Student() {
  if (!accountsOn) redirect("/student/login");
  await auth.protect();
  const [user, s] = await Promise.all([currentUser(), getSettings()]);
  return (
    <>
      <section className="bg-warm">
        <div className="wrap py-12 sm:py-16">
          <h1>{user?.firstName ? `Hi, ${user.firstName}` : "Welcome Back"}</h1>
          <p className="mt-5 max-w-[34rem] text-lead">Your lessons and invoices are in My Music Staff. It opens as a separate site with its own login.</p>
          <div className="mt-8"><Button href={s.portalUrl}>Open My Music Staff</Button></div>
        </div>
      </section>
      <div className="wrap section grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-14">
        <div className="border-t-2 border-brand pt-5"><h2 className="text-h3">Practise Something New</h2><p className="mt-2">Short exercises and songs from our teachers.</p><p className="mt-3"><Link href="/lessons" className="link">Browse mini-lessons</Link></p></div>
        <div className="border-t-2 border-brand pt-5"><h2 className="text-h3">Change or Cancel a Lesson</h2><p className="mt-2">Check how much notice to give, and how makeup credits work.</p><p className="mt-3"><Link href="/policies#cancelling" className="link">Read the policy</Link></p></div>
        <div className="border-t-2 border-brand pt-5"><h2 className="text-h3">Need a Hand?</h2><p className="mt-2">Call <a href={`tel:${s.phone}`} className="link">{s.phone}</a>, {s.hours.days}, {s.hours.label}. Or <Link href="/contact" className="link">send a message</Link>.</p></div>
      </div>
    </>
  );
}
