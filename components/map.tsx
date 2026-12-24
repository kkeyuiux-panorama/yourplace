import Link from "next/link";
import { FRAME, kelownaShapes, victoriaShapes } from "@/lib/map-shapes";
import type { Area, Teacher } from "@/lib/types";
import { Pin } from "./teacher";

type PinSpot = { teacher: Teacher; x: number; y: number; label: string };
type Box = { x: number; y: number; w: number; h: number };

function PinLayer({ pins, box }: { pins: PinSpot[]; box: Box }) {
  return pins.map((p) => (
    <Link key={p.teacher.slug} href={`/teachers/${p.teacher.slug}`} aria-label={`${p.teacher.name}${p.label ? `, ${p.label}` : ""}`} className="absolute hover:z-10 focus-visible:z-10 [&:hover_.pin-label]:underline" style={{ left: `${((p.x - box.x) / box.w) * 100}%`, top: `${((p.y - box.y) / box.h) * 100}%` }}>
      <span className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center">
        <Pin teacher={p.teacher} className="[--s:78px] sm:[--s:104px]" preload />
        {p.label && (
          <span className="pin-label mt-1 rounded-full bg-inverse px-3 py-1 text-center text-label leading-tight font-semibold whitespace-nowrap text-white">
            {p.teacher.name.split(" ")[0]}<span className="hidden xs:inline">, {p.label}</span>
          </span>
        )}
      </span>
    </Link>
  ));
}

/** The neighbourhoods a teacher goes to today, in the school's order. */
export const onMap = (areas: Area[], teachers: Teacher[]) =>
  areas.filter((a) => victoriaShapes[a.slug] && teachers.some((t) => t.areas.includes(a.slug))).map(({ slug, name, sentenceName }) => ({ slug, name, sentenceName }));

/** Close-up of one neighbourhood with the teachers who travel there, in the style of the YourPlace ads. */
export function AreaMap({ area, teachers, instruments }: { area: Area; teachers: Teacher[]; instruments: Map<string, string> }) {
  const shape = victoriaShapes[area.slug];
  if (!shape) return null;
  const pts = shape.points.split(" ").map((p) => p.split(",").map(Number));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const w = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.1) * 1.35;
  const box = { x: cx - w / 2, y: cy - (w * 0.9) / 2, w, h: w * 0.9 };
  const spots = [[0.27, 0.5], [0.71, 0.43], [0.5, 0.86]];
  const pins = teachers.slice(0, 3).map((teacher, i) => ({ teacher, x: box.x + spots[i][0] * w, y: box.y + spots[i][1] * box.h, label: (instruments.get(teacher.instruments[0]) ?? "").toLowerCase() }));
  return (
    <div className="relative overflow-hidden rounded-3xl bg-water text-on-water" role="group" aria-label={`Map of ${area.name} with teachers who travel there`}>
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="block h-auto w-full" aria-hidden>
        {Object.entries(victoriaShapes).map(([slug, s]) => (
          <polygon key={slug} points={s.points} className="map-area" data-active={slug === area.slug} style={{ strokeWidth: w / 90, fill: slug === area.slug ? "var(--color-warm)" : "color-mix(in srgb, var(--color-warm) 35%, var(--color-water))" }} />
        ))}
      </svg>
      <PinLayer pins={pins} box={box} />
    </div>
  );
}

export function KelownaMap() {
  return (
    <svg viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`} className="block h-auto w-full" role="img" aria-label="Sketch of Kelowna beside Okanagan Lake">
      {Object.entries(kelownaShapes).map(([k, s]) => <polygon key={k} points={s.points} className="map-area" style={{ stroke: "var(--color-warm)", strokeWidth: 12 }} />)}
      <polygon points="548,438 668,420 676,556 552,556" className="map-area" style={{ stroke: "none" }} />
      {/* No neighbourhood names here until the school confirms coverage. */}
      <text className="map-label" fontSize="46" x="690" y="470">Kelowna</text>
      <text className="map-label" fontSize="21" transform="translate(400 330) rotate(72)" style={{ fill: "var(--color-on-water)", fontWeight: 600 }}>Okanagan Lake</text>
    </svg>
  );
}
