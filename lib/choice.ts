/** Remembers the instrument and neighbourhood a visitor picked, for this browser tab only, so the trial form can fill them in. */
export type Choice = { instrument?: string; area?: string };
const KEY = "yourplace-choice";
export function saveChoice(choice: Choice) {
  try { sessionStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* Storage can be blocked. The form still works without it. */ }
}
export function readChoice(): Choice {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}
