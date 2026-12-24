import { describe, expect, it } from "vitest";
import teachers from "@/content/teachers.json";
import { areas, instruments } from "@/content/site";
import { answersFrom, recap } from "@/lib/choice";
import { answer, directoryQuery, foundational, isPlayable, leaveOut, playable, playsSeveral, queryTeachers, roomIn, roomWords, search, splitInstruments, teaches, toPublicTeacher } from "@/lib/directory";
import type { Teacher } from "@/lib/types";

const all = teachers as Teacher[];
const q = (o: object) => queryTeachers(all, directoryQuery.parse(o));

describe("directory", () => {
  it("combines filters", () => {
    const r = q({ instrument: "piano", area: "gordon-head", pageSize: 48 });
    expect(r.total).toBeGreaterThan(0);
    expect(r.teachers.every((t) => teaches(t).includes("piano") && t.areas.includes("gordon-head"))).toBe(true);
  });
  it("searches name, specialty and bio, ignoring case", () => {
    expect(q({ q: "KILEY" }).teachers.map((t) => t.slug)).toEqual(["sean-kiley-phd"]);
    expect(q({ q: "suzuki" }).teachers.map((t) => t.slug)).toContain("bela-chavez");
  });
  it("pages cover everyone once, in the same order whatever the input order", () => {
    const pages = [1, 2, 3].flatMap((page) => q({ page }).teachers.map((t) => t.slug));
    expect(new Set(pages).size).toBe(all.length);
    expect(queryTeachers(all.toReversed(), { pageSize: 48 }).teachers.map((t) => t.slug)).toEqual(pages);
  });
  it("handles no results and pages past the end", () => {
    expect(q({ q: "zzzz" })).toMatchObject({ total: 0, page: 1, pages: 1, teachers: [] });
    expect(q({ page: 400 }).page).toBe(3);
  });
  it("rejects bad values and ignores blanks", () => {
    expect(directoryQuery.safeParse({ availability: "yes" }).success).toBe(false);
    expect(directoryQuery.safeParse({ page: "-1" }).success).toBe(false);
    expect(directoryQuery.parse({ instrument: "" }).instrument).toBeUndefined();
  });
  it("never returns fields it doesn't know about", () => {
    const leaky = { ...all[0], adminNotes: "LEAK-1", homeAddress: "LEAK-2" } as Teacher;
    const text = JSON.stringify(toPublicTeacher(leaky));
    expect(text).not.toMatch(/LEAK|adminNotes|homeAddress|legacyId|credentialsVerified/);
  });
  it("only references areas and instruments that exist, with unique slugs", () => {
    const a = new Set(areas.map((x) => x.slug)), i = new Set(instruments.map((x) => x.slug));
    for (const t of all) { t.areas.forEach((x) => expect(a).toContain(x)); t.instruments.forEach((x) => expect(i).toContain(x)); }
    expect(new Set(all.map((t) => t.slug)).size).toBe(all.length);
  });
});

const t = (status: Teacher["status"], plays = ["piano"]) => ({ ...all[0], status, instruments: plays }) as Teacher;
describe("availability", () => {
  it("counts only confirmed openings as room", () => {
    expect(roomIn([t("accepting"), t("limited"), t("ask"), t("waitlist"), t("full")])).toEqual({ total: 5, room: 2, ask: 1, waitlist: 1, full: 1 });
  });
  it("says so plainly when nobody has room", () => {
    expect(roomWords(roomIn([t("ask")]))).toBe("1 teacher, no confirmed openings");
    expect(roomWords(roomIn([t("accepting"), t("ask")]))).toBe("2 teachers, 1 with room");
  });
  it("treats foundational as a level, and keeps old links working", () => {
    expect(teaches(t("ask", ["foundational-piano"]))).toEqual(["piano"]);
    expect(foundational(t("ask", ["foundational-piano"]), "piano")).toBe("only");
    expect(foundational(t("ask", ["piano", "foundational-piano"]), "piano")).toBe("also");
    expect(q({ instrument: "foundational-guitar" }).total).toBe(q({ instrument: "guitar" }).total);
  });
});

const read = (instrument: unknown) => directoryQuery.parse({ instrument }).instrument;
const names = (o: object) => q({ pageSize: 48, ...o }).teachers.map((x) => x.slug);
describe("multiple instruments", () => {
  it("counts instruments you play, not subjects or levels", () => {
    expect(["songwriting", "improvisation", "music-theory", "music-production", "foundational-piano", "multiple"].some(isPlayable)).toBe(false);
    expect(playable(t("ask", ["piano", "foundational-piano", "foundational-guitar", "songwriting"]))).toEqual(["piano", "guitar"]);
    expect(playsSeveral(t("ask", ["piano", "music-theory", "foundational-piano"]))).toBe(false);
  });
  it("finds everyone who plays two or more", () => {
    expect(names({ instrument: "multiple" }).sort()).toEqual(all.filter(playsSeveral).map((x) => x.slug).sort());
  });
  it("needs one teacher to play all of the chosen instruments", () => {
    const both = q({ instrument: "piano,guitar", pageSize: 48 });
    expect(both.total).toBeGreaterThan(0);
    expect(both.teachers.every((x) => teaches(x).includes("piano") && teaches(x).includes("guitar"))).toBe(true);
    expect(names({ instrument: "drums,flute" })).toEqual([]);
  });
  it("reads one, several and repeated values the same way, and keeps old links working", () => {
    expect(read("piano")).toEqual(["piano"]);
    expect(read("foundational-piano")).toEqual(["piano"]);
    expect(read("guitar,piano")).toEqual(["multiple", "guitar", "piano"]);
    expect(read(["multiple", "piano", "piano"])).toEqual(["multiple", "piano"]);
    expect(read(["", ""])).toBeUndefined();
  });
  it("rejects bad or endless lists", () => {
    expect(directoryQuery.safeParse({ instrument: "piano,<script>" }).success).toBe(false);
    expect(directoryQuery.safeParse({ instrument: Array.from({ length: 13 }, (_, i) => `x${i}`).join(",") }).success).toBe(false);
    expect(splitInstruments("piano,<script>")).toEqual(["piano"]);
  });
  it("suggests which one to leave out when nobody plays them all", () => {
    expect(leaveOut([t("ask", ["piano"])], ["multiple", "piano", "drums"])).toEqual([]);
    expect(leaveOut(all, ["multiple", "drums", "flute"]).map((o) => o.slug)).toEqual(["drums", "flute"]);
  });
  it("writes short addresses", () => expect(search({ instrument: ["multiple", "piano"], area: undefined, city: "" })).toBe("?instrument=multiple,piano"));
});

describe("the one-sentence answer", () => {
  it("leads with room and never calls an ask an opening", () => {
    expect(answer([t("accepting"), t("ask"), t("ask")], { area: "Langford", region: "Greater Victoria" })).toBe("3 teachers visit Langford. 1 has room, 2 to ask.");
    expect(answer([t("ask")], { area: "Langford", region: "Greater Victoria", what: "piano" })).toBe("1 teacher visits Langford for piano. No confirmed openings, 1 to ask.");
    expect(answer([], { area: "Langford", region: "Greater Victoria", what: "drums" })).toBe("No teacher visits Langford for drums right now.");
  });
  it("doesn't say a studio teacher visits", () => {
    expect(answer([{ ...t("ask"), formats: ["studio"] }], { area: "Langford", region: "Greater Victoria" })).toContain("teaches in Langford");
  });
});

describe("filling in the trial form", () => {
  const bela = all.find((x) => x.slug === "bela-chavez")!, nicholas = all.find((x) => x.slug === "nicholas-le")!;
  it("never fills in a neighbourhood the teacher doesn't visit", () => {
    expect(answersFrom({ instrument: "piano", area: "james-bay-downtown" }, bela)).toEqual({ instrument: "piano", instruments: [], area: undefined });
    expect(answersFrom({ area: "langford" }, bela).area).toBe("langford");
    expect(answersFrom({ area: "james-bay-downtown" }).area).toBe("james-bay-downtown");
  });
  it("keeps only the instruments the teacher takes", () => {
    expect(answersFrom({ instrument: "flute" }, bela).instrument).toBeUndefined();
    expect(answersFrom({ instrument: "multiple,piano,flute" }, bela)).toMatchObject({ instrument: "multiple", instruments: ["piano"] });
    expect(answersFrom({ instrument: "multiple,piano,guitar" }, nicholas)).toMatchObject({ instrument: "piano", instruments: [] });
  });
  it("repeats the request back", () => {
    expect(recap({ instrument: "Multiple instruments", instruments: ["Piano", "Guitar"], area: "Langford" })).toBe("You asked about piano and guitar lessons in Langford.");
    expect(recap({ instrument: "Multiple instruments", area: "Online lessons" })).toBe("You asked about lessons on more than one instrument, online.");
    expect(recap({ instrument: "Not sure yet", area: "Somewhere else" })).toBe("You asked about lessons.");
  });
});
