import { listWords, MULTIPLE, multipleName, picked, playsSeveral, splitInstruments, teaches } from "./match";

/** Remembers the instruments and neighbourhood a visitor picked, for this browser tab only, so the trial form can fill them in. */
export type Choice = { instrument?: string; area?: string };
const KEY = "yourplace-choice";
export const CHOICE_EVENT = "yourplace:choice";
export function saveChoice(choice: Choice) {
  try { sessionStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* Storage can be blocked. The form still works without it. */ }
  // Lets a trial form further down the same page follow along.
  window.dispatchEvent(new Event(CHOICE_EVENT));
}
export function readChoice(): Choice {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}

/** What one teacher can really offer, so their form never fills in a place or instrument they don't cover. */
export type Limits = { instruments: string[]; areas: string[] };
/** Turns a remembered choice into answers for the form. */
export function answersFrom(choice: Choice, limits?: Limits): { instrument?: string; instruments: string[]; area?: string } {
  const list = splitInstruments(choice.instrument);
  const area = choice.area && (!limits || limits.areas.includes(choice.area)) ? choice.area : undefined;
  if (!limits) return { instrument: list[0], instruments: picked(list), area };
  const taught = teaches(limits), can = picked(list).filter((i) => taught.includes(i));
  if (list.includes(MULTIPLE) && playsSeveral(limits)) return { instrument: MULTIPLE, instruments: can, area };
  return { instrument: can[0], instruments: [], area };
}

/** "You asked about piano and guitar lessons in Langford." Shown after sending, so a wrong choice is easy to spot. */
export function recap({ instrument = "", instruments = [], area = "" }: { instrument?: string; instruments?: string[]; area?: string }) {
  const one = instrument === multipleName || instrument === "Not sure yet" ? "" : `${instrument.toLowerCase()} `;
  const what = instruments.length ? `${listWords(instruments).toLowerCase()} lessons` : instrument === multipleName ? "lessons on more than one instrument" : `${one}lessons`.trim();
  const where = area === "Online lessons" ? ", online" : area && area !== "Somewhere else" ? ` in ${area}` : "";
  return `You asked about ${what}${where}.`;
}
