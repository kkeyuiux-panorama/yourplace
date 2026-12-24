import { z } from "zod";

const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const optional = (max: number) => line(max).optional().default("");
const name = line(100).min(2, "Enter your name");
const email = line(200).pipe(z.email("Enter an email address like name@example.com"));
const phone = line(30).refine((v) => v === "" || v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number, or leave it blank").optional().default("");

export const formSchemas = {
  trial: z.object({
    name, email, phone,
    student: z.enum(["child", "teen", "adult", "several"], { error: "Choose who the lessons are for" }),
    instrument: line(60).min(1, "Choose an instrument"),
    /** Only when "Multiple instruments" is chosen. */
    instruments: z.array(line(60).min(1)).max(12, "Choose 12 instruments or fewer").optional().default([]),
    /** Only when lessons are for more than one person. */
    wants: optional(500),
    area: line(80).min(1, "Tell us where you live"),
    city: optional(60), format: optional(40), times: optional(300), teacher: optional(80), message: optional(1500),
  }),
  contact: z.object({ name, email, phone, message: line(3000).min(10, "Tell us a little more so we can help") }),
  apply: z.object({
    name, email,
    phone: line(30).refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10-digit phone number"),
    instruments: line(300).min(2, "List what you can teach"),
    city: line(60).min(1, "Choose a city"),
    areas: optional(300),
    travel: z.enum(["car", "bike", "transit", "other"], { error: "Choose how you'd get to lessons" }),
    background: line(3000).min(30, "Write at least a couple of sentences"),
    link: line(300).refine((v) => v === "" || /^https?:\/\/\S+\.\S+/.test(v), "Start the link with https://").optional().default(""),
  }),
} as const;
export type FormKind = keyof typeof formSchemas;
export const formTitles: Record<FormKind, string> = { trial: "Free trial request", contact: "Website enquiry", apply: "Teacher application" };
