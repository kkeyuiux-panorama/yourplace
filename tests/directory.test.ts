import { describe, expect, it } from "vitest";
import teachers from "@/content/teachers.json";
import { areas, instruments } from "@/content/site";
import { directoryQuery, foundational, queryTeachers, roomIn, roomWords, teaches, toPublicTeacher } from "@/lib/directory";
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
    expect(text).not.toMatch(/LEAK|adminNotes|homeAddress|legacyId/);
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
