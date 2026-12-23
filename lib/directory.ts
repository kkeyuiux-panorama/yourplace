import { z } from "zod";
import type { Availability, LessonFormat, Teacher } from "./types";

export const AVAILABILITY: Record<Availability, string> = {
  accepting: "Welcoming new students",
  limited: "A few spots left",
  ask: "Ask about openings",
  waitlist: "Waitlist only",
  full: "Not taking new students",
};

/** The four answers a parent needs. Every count and sort on the site goes through this one place. */
export type Room = "room" | "ask" | "waitlist" | "full";
export const roomFor = (status: Availability): Room => (status === "accepting" || status === "limited" ? "room" : status);
export function roomIn(teachers: Teacher[]) {
  const n = { total: teachers.length, room: 0, ask: 0, waitlist: 0, full: 0 };
  for (const t of teachers) n[roomFor(t.status)]++;
  return n;
}
/** "Ask about openings" isn't a no, so without a confirmed opening we say exactly that. */
export const noRoom = "No confirmed openings";
export const people = (n: number) => `${n} ${n === 1 ? "teacher" : "teachers"}`;
export const roomWords = (r: { total: number; room: number }) => `${people(r.total)}, ${r.room ? `${r.room} with room` : noRoom.toLowerCase()}`;

/* "Foundational" is a level, not an instrument. The school's data keeps both, and old links still work. */
const LEVELS: Record<string, string> = { "foundational-piano": "piano", "foundational-guitar": "guitar" };
export const baseInstrument = (slug: string) => LEVELS[slug] ?? slug;
export const teaches = (t: Pick<Teacher, "instruments">) => [...new Set(t.instruments.map(baseInstrument))];
/** Whether a teacher takes this instrument only at foundational level, as well as it, or not at all. */
export const foundational = (t: Pick<Teacher, "instruments">, slug: string) =>
  !t.instruments.some((i) => LEVELS[i] === slug) ? null : t.instruments.includes(slug) ? "also" : "only";
export const isLevel = (slug: string) => slug in LEVELS;

export const FORMATS: Record<LessonFormat, string> = { "in-home": "At your home", online: "Online", studio: "At the teacher's studio" };
export const PAGE_SIZE = 9;

const slug = z.string().trim().toLowerCase().max(60).regex(/^[a-z0-9-]+$/, "Use letters, numbers and hyphens only");
const blank = <S extends z.ZodType>(s: S) => z.preprocess((v) => (v === "" ? undefined : v), s.optional());

export const directoryQuery = z.object({
  q: blank(z.string().trim().max(80)),
  instrument: blank(slug),
  area: blank(slug),
  city: blank(slug),
  availability: blank(z.enum(["accepting", "limited", "ask", "waitlist", "full"])),
  format: blank(z.enum(["in-home", "online", "studio"])),
  page: blank(z.coerce.number().int().min(1).max(500)),
  pageSize: blank(z.coerce.number().int().min(1).max(48)),
});
export type DirectoryQuery = z.infer<typeof directoryQuery>;

const RANK: Record<Availability, number> = { accepting: 0, limited: 1, ask: 2, waitlist: 3, full: 4 };
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Stable: availability, then the school's own order, then slug as the final tie-break. */
export const compareTeachers = (a: Teacher, b: Teacher) =>
  RANK[a.status] - RANK[b.status] || a.order - b.order || a.slug.localeCompare(b.slug);

export function queryTeachers(all: Teacher[], query: DirectoryQuery) {
  const terms = fold(query.q ?? "").split(/\s+/).filter(Boolean);
  const matches = all
    .filter((t) => {
      if (query.city && t.city !== query.city) return false;
      if (query.instrument && !teaches(t).includes(baseInstrument(query.instrument))) return false;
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
    credentials: t.credentials, credentialsVerified: t.credentialsVerified, availability: t.status, waitlist: t.status === "waitlist",
    portrait: { url: t.portrait.url, width: t.portrait.width, height: t.portrait.height },
  };
}
