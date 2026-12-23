import { Reveal } from "cube-motion/react";
import type { ReactNode } from "react";
import { Note, shapes, type NoteKind } from "./note";
import { Play } from "./play";

/* The musical layer. Everything here is decoration: hidden from screen readers, never in the way of a tap, and still when motion is reduced. */

/* One curve, five lines. The same sum places the notes, so they always sit on the staff. */
const bend = (x: number, waves: number, lift: number) => 50 + Math.sin(x * Math.PI * 2 * waves + 0.6) * lift;
type Spot = { x: number; line?: number; kind?: NoteKind; tone?: string; size?: string };
/** A staff that winds across its section, with notes that rise into place. */
export function Stave({ className, notes = [], waves = 1, lift = 16, gap = 8 }: { className: string; notes?: Spot[]; waves?: number; lift?: number; gap?: number }) {
  const line = (n: number) => Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${(i * 2.5).toFixed(1)} ${(bend(i / 40, waves, lift) + (n - 2) * gap).toFixed(2)}`).join("");
  return (
    <div className={`pointer-events-none absolute ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible opacity-40">
        {[0, 1, 2, 3, 4].map((n) => <path key={n} d={line(n)} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}
      </svg>
      {notes.map(({ x, line: n = 2, kind, tone = "", size = "w-8 sm:w-11" }, i) => (
        <span key={x} className={`absolute -translate-x-1/2 -translate-y-[78%] ${size} ${tone}`} style={{ left: `${x}%`, top: `${bend(x / 100, waves, lift) + (n - 2) * gap}%` }}>
          <Reveal as="span" className="block"><span className="bob block" style={{ animationDelay: `${600 + i * 180}ms` }}><Note kind={kind} className="block w-full" /></span></Reveal>
        </span>
      ))}
    </div>
  );
}

/** Plays for a few seconds when it comes into view, then rests. */
export const Equalizer = ({ className = "" }: { className?: string }) => (
  <Play className={`inline-flex h-[0.8em] items-end gap-[0.12em] ${className}`}>{[55, 100, 70, 90, 45].map((h, i) => <span key={h} className="eq w-[0.16em] rounded-full bg-current" style={{ height: `${h}%`, animationDelay: `${i * -170}ms` }} />)}</Play>
);

export const Sticker = ({ children, className = "", note }: { children: ReactNode; className?: string; note?: NoteKind }) => (
  <p className={`sticker inline-flex w-fit items-center gap-2 rounded-full border-2 border-body bg-white px-4 py-1 font-display text-small font-bold text-body ${className}`}>
    {note && <Note kind={note} className="h-5 w-5 text-accent" />}{children}
  </p>
);

/** Longer lessons get longer notes: quaver, crotchet, minim, whole note. */
export const NoteValue = ({ step }: { step: number }) => (
  <svg viewBox="0 0 24 30" className="h-7 w-6 shrink-0" aria-hidden>
    <ellipse cx="9" cy="23" rx="6.500" ry="4.500" transform="rotate(-18 9 23)" fill={step < 2 ? "currentColor" : "var(--color-brand)"} stroke="currentColor" strokeWidth="2" />
    {step < 3 && <path d="M15 21V3" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}
    {step === 0 && <path d="M15 3c1 5 7 6 6 13" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}
  </svg>
);

const ink = { stroke: "var(--color-body)", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const steps = [
  <><path d="M10 14h60v38H36L22 66V52H10z" fill="#fff" {...ink} /><path d="M22 27h22M22 38h14" {...ink} /><g transform="translate(47 22) scale(.55)" fill="var(--color-accent)">{shapes.quaver}</g></>,
  <><path d="M40 9l31 24v36H9V33z" fill="#fff" {...ink} /><path d="M31 69V45h18v24z" fill="var(--color-water)" {...ink} /><circle cx="44" cy="58" r="1.500" fill="#fff" /><g transform="translate(30 20) scale(.42)" fill="var(--color-accent)">{shapes.beam}</g></>,
  <><path d="M10 17h60v52H10z" fill="#fff" {...ink} /><path d="M10 17h60v14H10z" fill="var(--color-accent)" {...ink} /><path d="M25 10v12M55 10v12" {...ink} />{[19, 37, 55].map((x) => <g key={x} transform={`translate(${x - 5} 38) scale(.42)`} fill="var(--color-body)">{shapes.crotchet}</g>)}</>,
];
export const StepArt = ({ step, className }: { step: number; className?: string }) => <svg viewBox="0 0 80 76" className={className} fill="none" aria-hidden>{steps[step]}</svg>;
