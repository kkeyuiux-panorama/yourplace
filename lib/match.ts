import type { Availability, Teacher } from "./types";

/* Who teaches what, where, and who has room. No imports beyond types, so the browser can use it without loading the validation library. */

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
export function roomIn(teachers: Pick<Teacher, "status">[]) {
  const n = { total: teachers.length, room: 0, ask: 0, waitlist: 0, full: 0 };
  for (const t of teachers) n[roomFor(t.status)]++;
  return n;
}
export type RoomCount = ReturnType<typeof roomIn>;
/** "Ask about openings" isn't a no, so without a confirmed opening we say exactly that. */
export const noRoom = "No confirmed openings";
export const people = (n: number) => `${n} ${n === 1 ? "teacher" : "teachers"}`;
export const roomWords = (r: { total: number; room: number }) => (r.total ? `${people(r.total)}, ${r.room ? `${r.room} with room` : noRoom.toLowerCase()}` : "No teachers");
/** "1 has room, 2 to ask." Always in the same order: room, ask, waitlist, not taking students. */
export const openings = (r: RoomCount) =>
  `${[r.room ? `${r.room} ${r.room === 1 ? "has" : "have"} room` : noRoom, r.ask && `${r.ask} to ask`, r.waitlist && `${r.waitlist} with a waitlist`, r.full && `${r.full} not taking new students`].filter(Boolean).join(", ")}.`;

/* "Foundational" is a level, not an instrument. The school's data keeps both, and old links still work. */
const LEVELS: Record<string, string> = { "foundational-piano": "piano", "foundational-guitar": "guitar" };
export const baseInstrument = (slug: string) => LEVELS[slug] ?? slug;
export const teaches = (t: Pick<Teacher, "instruments">) => [...new Set(t.instruments.map(baseInstrument))];
/** Whether a teacher takes this instrument only at foundational level, as well as it, or not at all. */
export const foundational = (t: Pick<Teacher, "instruments">, slug: string) =>
  !t.instruments.some((i) => LEVELS[i] === slug) ? null : t.instruments.includes(slug) ? "also" : "only";
export const isLevel = (slug: string) => slug in LEVELS;

/* "Multiple instruments" is a choice, not an instrument: one person learning several, or a family who want different ones. */
export const MULTIPLE = "multiple";
export const multipleName = "Multiple instruments";
/** Subjects rather than instruments you play, so they don't make someone a teacher of several. */
const SUBJECTS = new Set(["songwriting", "improvisation", "music-theory", "music-production"]);
export const isPlayable = (slug: string) => !SUBJECTS.has(slug) && !isLevel(slug) && slug !== MULTIPLE;
export const playable = (t: Pick<Teacher, "instruments">) => teaches(t).filter(isPlayable);
export const playsSeveral = (t: Pick<Teacher, "instruments">) => playable(t).length > 1;

/** One tidy form for any choice: levels become instruments, no repeats, and two or more always count as "multiple". */
export function tidyInstruments(list: string[]) {
  const chosen = [...new Set(list.map(baseInstrument))].filter((i) => i && i !== MULTIPLE);
  return chosen.length > 1 || list.includes(MULTIPLE) ? [MULTIPLE, ...chosen] : chosen;
}
/** Reads "piano" or "multiple,piano,guitar" from an address or this tab's memory. */
export const splitInstruments = (text?: string | null) => tidyInstruments((text ?? "").split(",").filter((s) => /^[a-z0-9-]{1,60}$/.test(s)));
export const picked = (list: string[] = []) => list.filter((i) => i !== MULTIPLE);

/** Has to teach every chosen instrument. "Multiple" on its own means anyone who plays two or more. */
export const suits = (t: Pick<Teacher, "instruments">, list: string[] = []) => {
  const taught = teaches(t);
  return picked(list).every((i) => taught.includes(i)) && (!list.includes(MULTIPLE) || playsSeveral(t));
};

/** When no one teaches them all: which single instrument to leave out, and how many teachers that finds. */
export const leaveOut = (teachers: Pick<Teacher, "instruments">[], list: string[]) =>
  picked(list).length < 2 ? [] : picked(list)
    .map((slug) => { const rest = tidyInstruments(list.filter((i) => i !== slug)); return { slug, rest, n: teachers.filter((t) => suits(t, rest)).length }; })
    .filter((o) => o.n);

export const listWords = (words: string[]) => (words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
/** "piano and guitar", "multiple instruments", or nothing when any instrument will do. */
export const instrumentPhrase = (list: string[], names: Map<string, string>) =>
  picked(list).length ? listWords(picked(list).map((i) => (names.get(i) ?? i).toLowerCase())) : list.length ? multipleName.toLowerCase() : "";

/** The answer to "who can come to us?" in one sentence: "3 teachers visit Langford for piano. 1 has room, 2 to ask." */
export function answer(teachers: Pick<Teacher, "status" | "formats">[], { area, region, what, several }: { area?: string; region: string; what?: string; several?: boolean }) {
  const r = roomIn(teachers), one = r.total === 1;
  const reason = what ? ` for ${what}` : "";
  if (!r.total && several && what) return `No one teacher covers ${what}${area ? ` in ${area}` : ""} right now.`;
  if (!r.total) return area ? `No teacher visits ${area}${reason} right now.` : `We don't have a teacher${reason} right now.`;
  // A teacher with a studio doesn't travel, so "visit" is only used when everyone does.
  const go = teachers.every((t) => t.formats.includes("in-home")) ? (one ? "visits" : "visit") : one ? "teaches in" : "teach in";
  return `${area ? `${people(r.total)} ${go} ${area}${reason}` : `We have ${people(r.total)} across ${region}${reason}`}. ${openings(r)}`;
}

const RANK: Record<Availability, number> = { accepting: 0, limited: 1, ask: 2, waitlist: 3, full: 4 };
/** Stable: availability, then the school's own order, then slug as the final tie-break. */
export const compareTeachers = (a: Pick<Teacher, "status" | "order" | "slug">, b: Pick<Teacher, "status" | "order" | "slug">) =>
  RANK[a.status] - RANK[b.status] || a.order - b.order || a.slug.localeCompare(b.slug);

/** Builds "?instrument=multiple,piano&area=langford", leaving out blanks. */
export function search(values: Record<string, string | number | string[] | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(values)) if (v !== undefined && String(v)) p.set(k, String(v));
  return p.size ? `?${String(p).replaceAll("%2C", ",")}` : "";
}
