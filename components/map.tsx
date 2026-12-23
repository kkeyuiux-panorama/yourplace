import Link from "next/link";
import { FRAME, kelownaShapes, victoriaShapes } from "@/lib/map-shapes";
import { roomIn, roomWords } from "@/lib/directory";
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

/** The neighbourhoods a teacher travels to today, in the school's order. The map and its list share this, so numbers and names always match. */
export const onMap = (areas: Area[], teachers: Teacher[]) =>
  areas.map((area) => ({ area, room: roomIn(teachers.filter((t) => t.areas.includes(area.slug))) })).filter((a) => a.room.total && victoriaShapes[a.area.slug]);
type Spot = ReturnType<typeof onMap>[number];

/* Full names don't fit inside the smaller regions at a readable size, so each region carries a number and the list carries the name. */
export function VictoriaMap({ spots }: { spots: Spot[] }) {
  return (
    <svg viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`} className="block h-auto w-full" role="group" aria-label="Map of the neighbourhoods our teachers travel to in Greater Victoria">
      {spots.map(({ area: a, room }, i) => {
        const { points, at } = victoriaShapes[a.slug];
        return (
          <Link key={a.slug} href={`/neighborhoods/${a.slug}`} data-spot={i} aria-label={`${a.name}: ${roomWords(room)}`}>
            <title>{a.name}</title>
            <polygon points={points} className="map-area" data-room={room.room > 0} />
            <text className="map-label" fontSize="40" x={at[0]} y={at[1] + 14} aria-hidden>{i + 1}</text>
          </Link>
        );
      })}
    </svg>
  );
}

/** Yellow means the same on the map and in the list. The words say it too. */
export const MapKey = () => <p className="flex items-center gap-2 text-small"><span className="h-4 w-4 rounded-full border-2 border-current bg-brand" aria-hidden />Yellow areas have a teacher with room now</p>;

/** The same neighbourhoods as text, with how many teachers have room. */
export const MapList = ({ spots, className = "" }: { spots: Spot[]; className?: string }) => (
  <ol className={className}>
    {spots.map(({ area: a, room }, i) => (
      <li key={a.slug} className="border-t border-current/30">
        <Link href={`/neighborhoods/${a.slug}`} data-spot={i} className="group grid min-h-12 grid-cols-[2rem_1fr] items-center gap-3 py-2">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-small font-bold text-body transition-colors group-data-on:bg-white ${room.room ? "bg-brand" : "bg-warm"}`} aria-hidden>{i + 1}</span>
          <span className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold group-data-on:underline">{a.name}</span><span className="text-small">{roomWords(room)}</span></span>
        </Link>
      </li>
    ))}
  </ol>
);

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
