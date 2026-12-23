import { expect, test } from "vitest";
import { titleCase } from "@/lib/title-case";

test("headings use title case", () => {
  for (const [from, to] of [
    ["Find a teacher near you", "Find a Teacher Near You"],
    ["We drive. You stay home.", "We Drive. You Stay Home."],
    ["Approved vendor for", "Approved Vendor For"],
    ["Peak and off-peak", "Peak and Off-Peak"],
    ["If your teacher can't make it", "If Your Teacher Can't Make It"],
    ["Sean Kiley PhD, guitar teacher", "Sean Kiley PhD, Guitar Teacher"],
    ["Music lessons at your home in Victoria, BC", "Music Lessons at Your Home in Victoria, BC"],
    ["2026 prices", "2026 Prices"],
  ]) expect(titleCase(from)).toBe(to);
});
