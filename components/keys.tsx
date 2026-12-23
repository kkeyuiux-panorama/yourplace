"use client";
import { useRef, useState } from "react";
import { Note, type NoteKind } from "./note";

const NAMES = ["C", "D", "E", "F", "G", "A", "B"];
const STEPS = [0, 2, 4, 5, 7, 9, 11];
type Key = { name: string; semitone: number; white: number; black?: boolean };
/* Two octaves and a top C. Phones show the first octave. */
const KEYS: Key[] = Array.from({ length: 15 }, (_, i) => {
  const name = NAMES[i % 7], semitone = STEPS[i % 7] + 12 * Math.floor(i / 7);
  const white: Key = { name, semitone, white: i };
  return "CDFGA".includes(name) && i < 14 ? [white, { name: `${name} sharp`, semitone: semitone + 1, white: i, black: true }] : [white];
}).flat();
const KINDS: NoteKind[] = ["quaver", "beam", "crotchet"];

/** A small piano under the hero. It is silent until someone presses a key, and then quiet. */
export function PianoKeys() {
  const audio = useRef<AudioContext>(undefined);
  const row = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(0);
  const [notes, setNotes] = useState<{ id: number; key: number }[]>([]);
  const count = useRef(0);

  function play(i: number) {
    setFocus(i);
    setNotes((n) => [...n.slice(-7), { id: count.current++, key: i }]);
    try {
      const ctx = (audio.current ??= new AudioContext());
      void ctx.resume();
      const now = ctx.currentTime, out = ctx.createGain();
      out.gain.setValueAtTime(0, now);
      out.gain.linearRampToValueAtTime(0.14, now + 0.008);
      out.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      out.connect(ctx.destination);
      for (const [multiple, level] of [[1, 1], [2, 0.3], [3, 0.1]]) {
        const tone = ctx.createOscillator(), gain = ctx.createGain();
        tone.type = "triangle";
        tone.frequency.value = 261.63 * 2 ** (KEYS[i].semitone / 12) * multiple;
        gain.gain.value = level;
        tone.connect(gain).connect(out);
        tone.start(now);
        tone.stop(now + 1.2);
      }
    } catch { /* No sound on this device. The keys still move. */ }
  }
  function onKeyDown(e: React.KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const keys = [...row.current!.querySelectorAll<HTMLButtonElement>("button")];
    for (let i = focus + move; keys[i]; i += move) if (keys[i].checkVisibility()) { keys[i].focus(); setFocus(i); break; }
  }
  return (
    <div ref={row} role="group" aria-label="Small piano. Press a key to hear a note. Use the arrow keys to move." onKeyDown={onKeyDown} className="keys relative z-10 h-20 border-y-2 border-body bg-white sm:h-28">
      {KEYS.map((k, i) => (
        <button key={k.semitone} type="button" aria-label={k.name} tabIndex={focus === i ? 0 : -1} onClick={() => play(i)}
          className={`${k.black ? "piano-black" : "piano-white"} ${k.white > 7 || (k.white === 7 && k.black) ? "max-sm:hidden" : ""}`} style={{ "--k": k.white } as React.CSSProperties}>
          {notes.filter((n) => n.key === i).map((n) => <span key={n.id} className="pop" onAnimationEnd={() => setNotes((all) => all.filter((a) => a.id !== n.id))}><Note kind={KINDS[n.id % 3]} className={`h-9 w-9 ${n.id % 2 ? "text-accent" : "text-body"}`} /></span>)}
        </button>
      ))}
    </div>
  );
}
