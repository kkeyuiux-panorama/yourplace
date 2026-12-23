import { titleCase } from "@/lib/title-case";
import { ClerkFailed } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { accountsOn } from "@/lib/accounts";
import { getSettings } from "@/lib/content";

/** Shared frame for login and sign-up: a short welcome on the left, the Clerk form on the right. */
export async function StudentFrame({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  const s = await getSettings();
  return (
    <section className="bg-warm">
      <div className="wrap grid items-start gap-10 py-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="lg:pt-10">
          <h1>{titleCase(title)}</h1>
          <p className="mt-5 max-w-[34rem] text-lead">{lede}</p>
          {accountsOn && <div className="mt-8 max-w-[34rem] border-t-2 border-brand pt-5 max-lg:hidden"><PortalNote url={s.portalUrl} /></div>}
        </div>
        <div>
          {children}
          {accountsOn && <ClerkFailed><p role="alert" className="rounded-2xl bg-white p-6">The login form didn't load. Refresh the page, or call us at <a href={`tel:${s.phone}`} className="link">{s.phone}</a>.</p></ClerkFailed>}
        </div>
        {accountsOn && <div className="border-t-2 border-brand pt-5 lg:hidden"><PortalNote url={s.portalUrl} /></div>}
      </div>
    </section>
  );
}

const PortalNote = ({ url }: { url: string }) => (
  <>
    <h2 className="text-h4">Looking for Your Lessons or Invoices?</h2>
    <p className="mt-2">They're in our My Music Staff portal, which has its own login. Your password there won't work here.</p>
    <p className="mt-3"><a href={url} className="link">Open the My Music Staff portal</a></p>
  </>
);

export const FormLoading = () => <p role="status" className="rounded-2xl bg-white p-8">Loading the form…</p>;
