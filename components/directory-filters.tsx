"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveChoice } from "@/lib/choice";
import { MULTIPLE } from "@/lib/match";
import { Toggles } from "./toggles";

type Option = { value: string; label: string };
type Filter = { name: string; label: string; any: string; options: Option[]; value: string };

/** Works as a plain GET form without JavaScript. With it, results update as filters change.
    With `main`, phones show that many filters first and keep the rest behind "More filters". */
export function DirectoryFilters({ action, q, qLabel, filters, main, remember, several }: { action: string; q: string; qLabel: string; filters: Filter[]; main?: number; remember?: boolean;
  /** Which instruments, once "Multiple instruments" is chosen. */
  several?: { options: Option[]; chosen: string[] } }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [more, setMore] = useState(false);
  const value = (name: string) => filters.find((f) => f.name === name)?.value || undefined;
  const instrument = value("instrument") && [value("instrument"), ...(several?.chosen ?? [])].join(","), area = value("area");
  useEffect(() => { if (remember) saveChoice({ instrument, area }); }, [remember, instrument, area]);

  const go = () => {
    const params = new URLSearchParams();
    const data = new FormData(form.current!);
    // The ticked instruments only count while "Multiple instruments" is the choice.
    if (several && data.get("instrument") !== MULTIPLE) data.set("instrument", String(data.get("instrument")));
    for (const k of new Set(data.keys())) { const v = data.getAll(k).map((x) => String(x).trim()).filter(Boolean).join(","); if (v) params.set(k, v); }
    const query = params.toString().replaceAll("%2C", ",");
    start(() => router.push(query ? `${action}?${query}` : action, { scroll: false }));
  };
  // Keeps the fields matching the address after Back or "Reset", without replacing them, so keyboard focus stays put.
  const now = JSON.stringify([q, filters.map((f) => [f.name, f.value]), several?.chosen]);
  useEffect(() => {
    if (pending) return;
    for (const el of form.current!.querySelectorAll<HTMLInputElement | HTMLSelectElement>("select, input")) {
      if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = several?.chosen.includes(el.value) ?? false;
      else el.value = el.name === "q" ? q : (value(el.name) ?? "");
    }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [now, pending]);
  const first = main ?? filters.length;
  const active = filters.slice(first).filter((f) => f.value).length + (q ? 1 : 0);
  const tucked = main && !more ? "max-sm:hidden" : "";
  return (
    <form ref={form} action={action} method="get" role="search" aria-busy={pending} onSubmit={(e) => { e.preventDefault(); go(); }} className="rounded-2xl bg-soft p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:flex lg:flex-wrap">
        {filters.map((f, i) => (
          <div key={f.name} className={`min-w-0 lg:flex-1 ${i < first ? "" : `order-2 ${tucked}`}`}>
            <label htmlFor={f.name} className="font-semibold">{f.label}</label>
            <select id={f.name} name={f.name} defaultValue={f.value} onChange={go} className="field mt-2">
              <option value="">{f.any}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        ))}
        {several && <div className="sm:col-span-2 lg:order-1 lg:basis-full" onChange={go}><Toggles id="filter-several" name="instrument" legend="Which instruments? (optional)" hint="We'll show teachers who cover them all." options={several.options} start={several.chosen} /></div>}
        {main && (
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="order-1 flex min-h-11 items-center justify-between gap-3 font-semibold sm:hidden">
            <span>{more ? "Fewer filters" : "More filters"}{active > 0 && <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand px-2 text-label">{active}<span className="sr-only"> active</span></span>}</span>
            <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${more ? "rotate-180" : ""}`} aria-hidden><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        )}
        <div className={`order-3 sm:max-lg:col-span-2 lg:basis-full ${tucked}`}>
          <label htmlFor="q" className="font-semibold">{qLabel}</label>
          <div className="mt-2 flex gap-2">
            <input id="q" name="q" type="search" defaultValue={q} maxLength={80} className="field" />
            <button type="submit" className="min-h-12 rounded-lg bg-inverse px-4 font-semibold text-white transition-colors hover:bg-water">Search</button>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">{pending ? "Updating results" : ""}</p>
    </form>
  );
}
