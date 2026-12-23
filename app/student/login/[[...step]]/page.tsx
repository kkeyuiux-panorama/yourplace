import { SignIn } from "@clerk/nextjs";
import { FormLoading, StudentFrame } from "@/components/student";
import { page } from "@/lib/seo";

export const metadata = page("/student/login", "Student login", "Log in to your YourPlace account, or find the My Music Staff portal for lessons and invoices.");

/* Clerk handles sign-in, codes and password recovery as steps under this address. */
export default () => (
  <StudentFrame title="Welcome back" lede="Log in to your YourPlace account.">
    <SignIn path="/student/login" fallback={<FormLoading />} />
  </StudentFrame>
);
