import { SignUp } from "@clerk/nextjs";
import { FormLoading, StudentFrame } from "@/components/student";
import { page } from "@/lib/seo";

export const metadata = page("/student/signup", "Create a student account", "Create a YourPlace account for yourself or your child.", { robots: { index: false } });

export default () => (
  <StudentFrame title="Create your account" lede="For students and families taking lessons with us. If a child is learning, a parent should sign up.">
    <SignUp path="/student/signup" fallback={<FormLoading />} />
  </StudentFrame>
);
