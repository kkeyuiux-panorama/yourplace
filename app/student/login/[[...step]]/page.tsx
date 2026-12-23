import { SignIn } from "@clerk/nextjs";
import { FormLoading, StudentFrame } from "@/components/student";
import { Button } from "@/components/ui";
import { accountsOn } from "@/lib/accounts";
import { getSettings } from "@/lib/content";
import { page } from "@/lib/seo";

export const metadata = page("/student/login", "Student login", "Log in to your YourPlace account, or find the My Music Staff portal for lessons and invoices.");

/* Clerk handles sign-in, codes and password recovery as steps under this address. */
export default async function Login() {
  if (!accountsOn) {
    const s = await getSettings();
    return (
      <StudentFrame title="Student login" lede="Your lessons and invoices are in My Music Staff. It opens as a separate site with its own login.">
        <div className="rounded-2xl bg-white p-6 sm:p-8">
          <Button href={s.portalUrl}>Open My Music Staff</Button>
          <p className="mt-5">Can't get in? Call us at <a href={`tel:${s.phone}`} className="link">{s.phone}</a>.</p>
        </div>
      </StudentFrame>
    );
  }
  return (
  <StudentFrame title="Welcome back" lede="Log in to your YourPlace account.">
    <SignIn path="/student/login" fallback={<FormLoading />} />
  </StudentFrame>
);
}
