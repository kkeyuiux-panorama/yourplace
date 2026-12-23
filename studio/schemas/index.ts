import { defineArrayMember, defineField, defineType } from "sanity";

const text = (name: string, title: string, o: { description?: string; required?: boolean; rows?: number } = {}) =>
  o.rows
    ? defineField({ name, title, type: "text", rows: o.rows, description: o.description, validation: (r) => (o.required ? r.required() : r) })
    : defineField({ name, title, type: "string", description: o.description, validation: (r) => (o.required ? r.required() : r) });
const slug = (source: string) => defineField({ name: "slug", title: "Web address", type: "slug", options: { source }, description: "Changing this breaks existing links.", validation: (r) => r.required() });
const order = defineField({ name: "order", title: "Order", type: "number", description: "Lower numbers show first." });
const strings = (name: string, title: string, description?: string) => defineField({ name, title, type: "array", of: [defineArrayMember({ type: "string" })], description });
const paragraphs = (name: string, title: string) => defineField({ name, title, type: "array", of: [defineArrayMember({ type: "text", rows: 4 })] });
const refs = (name: string, title: string, to: string, description?: string) => defineField({ name, title, type: "array", description, of: [defineArrayMember({ type: "reference", to: [{ type: to }] })], validation: (r) => r.unique() });
const ref = (name: string, title: string, to: string) => defineField({ name, title, type: "reference", to: [{ type: to }], validation: (r) => r.required() });
const bool = (name: string, title: string, description?: string) => defineField({ name, title, type: "boolean", initialValue: false, description });
const fraction = (name: string, title: string) => defineField({ name, title, type: "number", validation: (r) => r.min(0).max(1), description: "0 to 1. Leave empty for a plain square portrait." });

const teacher = defineType({
  name: "teacher", title: "Teacher", type: "document",
  fields: [
    text("name", "Name", { required: true }), slug("name"),
    defineField({ name: "portrait", title: "Portrait", type: "image", description: "A plain square photo works best.", validation: (r) => r.required() }),
    defineField({ name: "status", title: "Availability", type: "string", initialValue: "ask", validation: (r) => r.required(), options: { layout: "radio", list: [
      { value: "accepting", title: "Welcoming new students" }, { value: "limited", title: "A few spots left" }, { value: "ask", title: "Ask about openings" }, { value: "waitlist", title: "Waitlist only" }, { value: "full", title: "Not taking new students" }] } }),
    text("specialty", "Specialty"), text("shortBio", "Short bio", { rows: 3, required: true, description: "Shown on cards. Two sentences." }), paragraphs("bio", "Teaching approach"),
    refs("instruments", "Instruments", "instrument", "Put the main instrument first. It shows on the map pin."), strings("styles", "Styles"),
    ref("city", "City", "city"), refs("areas", "Neighbourhoods", "area"),
    defineField({ name: "formats", title: "Where they teach", type: "array", of: [defineArrayMember({ type: "string" })], options: { list: [{ value: "in-home", title: "At the student's home" }, { value: "online", title: "Online" }, { value: "studio", title: "At their own studio" }] } }),
    text("fit", "Ages and levels"), strings("languages", "Also teaches in"), strings("credentials", "Training and experience"), bool("credentialsVerified", "Training verified by the school"),
    bool("featured", "Feature on the home page"), order,
    fraction("cropX", "Face position, across"), fraction("cropY", "Face position, down"), fraction("cropWindow", "Crop size"),
    defineField({ name: "legacyId", type: "number", readOnly: true, hidden: true }), defineField({ name: "legacyPath", type: "string", readOnly: true, hidden: true }),
  ],
  orderings: [{ name: "order", title: "Site order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "status", media: "portrait" } },
});

/* Kept in its own document so a query for teachers can never pick these up. Use a private dataset. */
const teacherNote = defineType({
  name: "teacherNote", title: "Private teacher notes", type: "document",
  fields: [ref("teacher", "Teacher", "teacher"), defineField({ name: "notes", title: "Notes", type: "text", rows: 8, description: "Never shown on the website." })],
  preview: { select: { title: "teacher.name", subtitle: "notes" } },
});

const instrument = defineType({ name: "instrument", title: "Instrument", type: "document", fields: [text("name", "Name", { required: true }), slug("name"), bool("primary", "Show as a card on the home page"), order, defineField({ name: "legacyPath", type: "string", hidden: true })] });
const city = defineType({ name: "city", title: "City", type: "document", fields: [
  text("name", "Name", { required: true }), slug("name"), text("region", "Region", { description: "For example, Greater Victoria", required: true }),
  defineField({ name: "status", title: "Status", type: "string", initialValue: "draft", validation: (r) => r.required(), options: { layout: "radio", list: [{ value: "draft", title: "Draft, hidden from the public" }, { value: "live", title: "Live" }] } }),
  text("heading", "Heading", { required: true }), text("lede", "Sentence under the heading", { rows: 2, required: true }), order] });
const area = defineType({ name: "area", title: "Neighbourhood", type: "document", fields: [
  text("name", "Full name", { required: true }), slug("name"), ref("city", "City", "city"), text("sentenceName", "Short name", { required: true, description: "Completes “Music lessons at your place in …”" }),
  text("intro", "Local introduction", { rows: 4, description: "What makes lessons here different: schools you work with, recitals, families nearby. Only include things that are true." }), text("travelNote", "Travel note", { rows: 2 }), order,
  defineField({ name: "legacyIds", type: "array", of: [defineArrayMember({ type: "number" })], hidden: true })] });
const faq = defineType({ name: "faq", title: "Question", type: "document", fields: [text("question", "Question", { required: true }), text("answer", "Answer", { rows: 5, required: true }), text("category", "Topic", { required: true }), defineField({ name: "link", title: "Link", type: "object", fields: [text("label", "Text"), text("href", "Address")] }), order] });
const testimonial = defineType({ name: "testimonial", title: "Testimonial", type: "document", fields: [text("quote", "Quote", { rows: 4, required: true, description: "Use the person's exact words." }), text("name", "Name", { required: true }), bool("permission", "We have permission to publish this", "Only quotes with this ticked appear on the site."), bool("featured", "Feature"), order] });
const miniLesson = defineType({ name: "miniLesson", title: "Mini-lesson", type: "document", fields: [text("title", "Title", { required: true }), slug("title"), ref("instrument", "Instrument", "instrument"), defineField({ name: "level", title: "Level", type: "string", options: { list: ["Beginner", "Intermediate"] } }), text("description", "Description", { rows: 2, required: true }), paragraphs("notes", "Teacher's notes"), text("tab", "Tab", { rows: 6, description: "Only original music, or music you have permission to publish." }), defineField({ name: "minutes", title: "Length in minutes", type: "number" }), defineField({ name: "media", title: "Video or audio", type: "file" }), bool("mediaPermission", "We have permission to publish this file", "The file stays off the site until this is ticked."), order] });

const settings = defineType({ name: "settings", title: "School details", type: "document", fields: [
  text("name", "School name", { required: true }), text("phone", "Phone", { required: true }), text("email", "Email", { required: true }),
  defineField({ name: "hours", title: "Hours", type: "object", fields: [text("days", "Days"), text("label", "Hours as shown"), text("opens", "Opens, 24-hour", { description: "09:00" }), text("closes", "Closes, 24-hour")] }),
  text("facebook", "Facebook"), text("reviewsUrl", "Google reviews link"), text("portalUrl", "Student log in link"), text("replyTime", "How soon you reply to trial requests", { description: "For example: within one business day. Leave blank to promise no time." }), defineField({ name: "since", title: "Teaching since", type: "number" }), strings("fundingProviders", "Funding providers"),
  defineField({ name: "announcement", title: "Announcement", type: "object", fields: [text("text", "Text"), text("href", "Link"), bool("confirmed", "Confirmed, show on the home page")] })] });
const pricing = defineType({ name: "pricing", title: "Pricing", type: "document", fields: [text("effective", "Heading", { description: "For example, 2027 prices", required: true }), text("peakHours", "Peak hours"), text("offPeak", "Off-peak"),
  defineField({ name: "rows", title: "Prices", type: "array", of: [defineArrayMember({ type: "object", fields: ["minutes", "off", "peak"].map((n) => defineField({ name: n, title: { minutes: "Minutes", off: "Off-peak or online ($)", peak: "Peak ($)" }[n], type: "number", validation: (r) => r.required().positive() })), preview: { select: { title: "minutes", subtitle: "peak" } } })] }),
  defineField({ name: "groupPerExtraStudentPerHour", title: "Each extra group student, per hour ($)", type: "number" }), bool("approved", "Approved by the school")] });
const policies = defineType({ name: "policies", title: "Policies", type: "document", fields: [defineField({ name: "reviewedOn", title: "Last reviewed", type: "date" }), defineField({ name: "sections", title: "Sections", type: "array", of: [defineArrayMember({ type: "object", fields: [text("title", "Title", { required: true }), text("anchor", "Link name", { required: true }), text("summary", "Summary"), defineField({ name: "points", title: "Points", type: "array", of: [defineArrayMember({ type: "text", rows: 2 })] })] })] })] });
const program = defineType({ name: "program", title: "After-school program", type: "document", fields: [text("title", "Title", { required: true }), defineField({ name: "status", title: "Status", type: "string", initialValue: "unconfirmed", options: { layout: "radio", list: ["active", "unconfirmed", "inactive"] } }), paragraphs("intro", "Description"),
  defineField({ name: "projects", title: "Past bands", type: "array", of: [defineArrayMember({ type: "object", fields: [text("name", "Band name"), text("detail", "Class and date"), defineField({ name: "art", title: "Artwork", type: "image", fields: [text("alt", "Describe the image", { required: true })] })] })] })] });

export const singletons = [{ name: "settings", title: "School details" }, { name: "pricing", title: "Pricing" }, { name: "policies", title: "Policies" }, { name: "program", title: "After-school program" }];
export const schemaTypes = [settings, pricing, policies, program, teacher, teacherNote, instrument, city, area, faq, testimonial, miniLesson];
