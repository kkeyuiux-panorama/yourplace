import { SignUp } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { FormLoading, StudentFrame } from "@/components/student";
import { accountsOn } from "@/lib/accounts";
import { page } from "@/lib/seo";

export const metadata = page("/student/signup", "Create a student account", "Create a YourPlace account for yourself or your child.", { robots: { index: false } });

export default function Signup() {
  if (!accountsOn) redirect("/student/login");
  return (
  <StudentFrame title="Create your account" lede="For students and families taking lessons with us. If a child is learning, a parent should sign up.">
    <SignUp path="/student/signup" fallback={<FormLoading />} />
  </StudentFrame>
);
}
