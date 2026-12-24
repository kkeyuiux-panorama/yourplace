import { z } from "zod";
import { compareTeachers, suits, tidyInstruments } from "./match";
import type { LessonFormat, Teacher } from "./types";

export * from "./match";

export const FORMATS: Record<LessonFormat, string> = { "in-home": "At your home", online: "Online", studio: "At the teacher's studio" };
export const PAGE_SIZE = 9;

const slug = z.string().trim().toLowerCase().max(60).regex(/^[a-z0-9-]+$/, "Use letters, numbers and hyphens only");
const blank = <S extends z.ZodType>(s: S) => z.preprocess((v) => (v === "" ? undefined : v), s.optional());

/** One instrument or several: "piano", "multiple,piano,guitar", or the same name repeated, which is what the form sends without JavaScript. */
const instrumentList = z.preprocess(
  (v) => { const all = (Array.isArray(v) ? v : [v]).flatMap((x) => (typeof x === "string" ? x.split(",") : [x])).filter((x) => x !== "" && x !== undefined); return all.length ? all : undefined; },
  z.array(slug).max(12, "Choose 12 instruments or fewer").transform(tidyInstruments).optional(),
);

export const directoryQuery = z.object({
  q: blank(z.string().trim().max(80)),
  instrument: instrumentList,
  area: blank(slug),
  city: blank(slug),
  availability: blank(z.enum(["accepting", "limited", "ask", "waitlist", "full"])),
  format: blank(z.enum(["in-home", "online", "studio"])),
  page: blank(z.coerce.number().int().min(1).max(500)),
  pageSize: blank(z.coerce.number().int().min(1).max(48)),
});
export type DirectoryQuery = z.infer<typeof directoryQuery>;

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function queryTeachers(all: Teacher[], query: DirectoryQuery) {
  const terms = fold(query.q ?? "").split(/\s+/).filter(Boolean);
  const matches = all
    .filter((t) => {
      if (query.city && t.city !== query.city) return false;
      if (!suits(t, query.instrument)) return false;
      if (query.area && !t.areas.includes(query.area)) return false;
      if (query.availability && t.status !== query.availability) return false;
      if (query.format && !t.formats.includes(query.format)) return false;
      if (!terms.length) return true;
      const text = fold([t.name, t.specialty, t.shortBio, ...t.bio, ...t.styles, ...t.languages].join(" "));
      return terms.every((term) => text.includes(term));
    })
    .sort(compareTeachers);
  const pageSize = query.pageSize ?? PAGE_SIZE;
  const total = matches.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(query.page ?? 1, pages);
  return { teachers: matches.slice((page - 1) * pageSize, page * pageSize), total, page, pages, pageSize };
}

/** What the API returns. Built field by field, so new internal fields stay private by default. */
export function toPublicTeacher(t: Teacher) {
  return {
    name: t.name, slug: t.slug, featured: t.featured, city: t.city, specialty: t.specialty, shortBio: t.shortBio, bio: t.bio,
    instruments: t.instruments, styles: t.styles, areas: t.areas, formats: t.formats, fit: t.fit ?? null, languages: t.languages,
    credentials: t.credentials, availability: t.status, waitlist: t.status === "waitlist",
    portrait: { url: t.portrait.url, width: t.portrait.width, height: t.portrait.height },
  };
}
