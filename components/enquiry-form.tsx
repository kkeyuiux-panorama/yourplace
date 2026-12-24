"use client";
import { titleCase } from "@/lib/title-case";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { answersFrom, CHOICE_EVENT, readChoice, recap, type Limits } from "@/lib/choice";
import type { FormKind } from "@/lib/forms";
import { Toggles } from "./toggles";

export type Field = {
  name: string; label: string; hint?: string; required?: boolean; half?: boolean;
  type?: "text" | "email" | "tel" | "url" | "textarea" | "select" | "checks"; autoComplete?: string;
  options?: { value: string; label: string; slug?: string }[]; defaultValue?: string;
  /** Shown when a required field is empty. */
  missing?: string;
  /** Goes under "Add details", closed until someone wants it. */
  extra?: boolean;
  /** Fill in from what the visitor picked earlier. */
  remember?: "instrument" | "instruments" | "area";
  /** For "checks": what's ticked to begin with. */
  start?: string[];
  /** Only show this question when another one has this answer. */
  when?: { name: string; is: string };
  /** A sentence to show beside the field for some answers. It informs, and never blocks the request. */
  notes?: Record<string, string>;
};
type Data = Record<string, string | string[]>;
type State = { step: "idle" | "sending" | "sent"; data?: Data; errors: Record<string, string>; message?: string };

const check = (f: Field, value: string) => {
  if (f.required && !value.trim()) return f.missing ?? "Please answer this question";
  if (f.type === "email" && value && !/^\S+@\S+\.\S+$/.test(value)) return "Enter an email address like name@example.com";
  return "";
};

export function EnquiryForm({ kind, fields, submit, privacy, sent, phone, hidden = {}, limits }: {
  /** A teacher's form only fills in what that teacher covers. */
  limits?: Limits;
  kind: FormKind; fields: Field[]; submit: string; privacy: string; phone: string; hidden?: Record<string, string>;
  sent: { title: string; text?: string; steps?: string[]; after?: string };
}) {
  const id = useId();
  const started = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>({ step: "idle", errors: {} });
  const [more, setMore] = useState(false);
  // Answers other questions depend on, and the ticked instruments.
  const [answers, setAnswers] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])));
  const [ticked, setTicked] = useState<string[]>(() => fields.find((f) => f.type === "checks")?.start ?? []);
  const touched = useRef(new Set<string>());
  const shown = fields.filter((f) => !f.when || answers[f.when.name] === f.when.is);
  const extras = shown.filter((f) => f.extra);

  useEffect(() => {
    started.current = Date.now();
    const fill = () => {
      const want = answersFrom(readChoice(), limits);
      for (const f of fields) {
        // Never replace an answer the visitor gave, or one that came with the page. A teacher's page starts with a guess, so a real choice beats it.
        if (!f.remember || touched.current.has(f.name) || (!limits && (f.defaultValue || f.start?.length))) continue;
        if (f.remember === "instruments") { setTicked(f.options!.filter((o) => o.slug && want.instruments.includes(o.slug)).map((o) => o.value)); continue; }
        const option = f.options?.find((o) => o.slug && o.slug === want[f.remember as "instrument" | "area"]);
        const input = form.current?.elements.namedItem(f.name) as HTMLSelectElement | null;
        if (!option || !input) continue;
        input.value = option.value;
        setAnswers((a) => ({ ...a, [f.name]: option.value }));
      }
    };
    fill();
    window.addEventListener(CHOICE_EVENT, fill);
    return () => window.removeEventListener(CHOICE_EVENT, fill);
    // The questions don't change while the page is open.
    // oxlint-disable-next-line react/exhaustive-deps
  }, []);
  useEffect(() => { if (state.step === "sent") done.current?.focus(); }, [state.step]);

  const setError = (name: string, message: string) =>
    setState((s) => { const errors = { ...s.errors }; if (message) errors[name] = message; else delete errors[name]; return { ...s, errors }; });

  /** Shows the problem, then moves focus to the first field that needs fixing, or to the message if no field does. */
  function fail(errors: Record<string, string>, message?: string) {
    const first = shown.find((f) => errors[f.name]);
    flushSync(() => { if (first?.extra) setMore(true); setState({ step: "idle", errors, message }); });
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
    else summary.current?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.step === "sending") return;
    const data = { ...hidden, ...Object.fromEntries(new FormData(e.currentTarget)), ...(shown.some((f) => f.type === "checks") && { instruments: ticked }) } as Data;
    const errors: Record<string, string> = {};
    for (const f of shown) { const v = data[f.name] ?? "", m = Array.isArray(v) ? "" : check(f, v); if (m) errors[f.name] = m; }
    if (Object.keys(errors).length) { fail(errors, "Please fix the marked answers, then send again."); return; }
    setState({ step: "sending", errors: {} });
    try {
      const res = await fetch(`/api/${kind}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, elapsed: Date.now() - started.current }) });
      const out = await res.json();
      if (out.ok) setState({ step: "sent", data, errors: {} });
      else fail(out.errors ?? {}, out.message);
    } catch {
      fail({}, `That didn't send. Your answers are still here. Check your connection and try again, or call us at ${phone.replaceAll("-", "\u2011")}.`);
    }
  }

  if (state.step === "sent")
    return (
      <div className="rounded-2xl bg-white p-6 text-body sm:p-8">
        <h3 ref={done} tabIndex={-1} className="text-h3">{titleCase(sent.title)}</h3>
        {kind === "trial" && state.data && <p className="mt-3 font-semibold">{recap(state.data)}</p>}
        {sent.text && <p className="mt-3">{sent.text}</p>}
        {sent.steps && (
          <ol className="mt-5 space-y-4">
            {sent.steps.map((s, i) => <li key={s} className="grid grid-cols-[2rem_1fr] gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand font-display text-small font-bold" aria-hidden>{i + 1}</span><span className="pt-1">{s}</span></li>)}
          </ol>
        )}
        {sent.after && <p className="mt-5 border-t border-line pt-5">{sent.after}</p>}
      </div>
    );

  const input = (f: Field) => {
    const error = state.errors[f.name];
    const fid = `${id}-${f.name}`;
    const note = f.notes?.[answers[f.name]];
    if (f.type === "checks")
      return (
        <div key={f.name} className="sm:col-span-2">
          <Toggles id={fid} legend={f.label} hint={f.hint} name={f.name} options={f.options!} error={error} on={ticked}
            onToggle={(v, yes) => { touched.current.add(f.name); setTicked((t) => (yes ? [...t, v] : t.filter((x) => x !== v))); }} />
        </div>
      );
    const props = {
      id: fid, name: f.name, required: f.required, defaultValue: f.defaultValue ?? "", autoComplete: f.autoComplete, className: "field mt-2",
      "aria-invalid": error ? true : undefined,
      "aria-describedby": [f.hint && `${fid}-hint`, error && `${fid}-error`, note && `${fid}-note`].filter(Boolean).join(" ") || undefined,
// Fixing an answer clears its error straight away. Leaving a field for the submit button changes nothing,
      // because a line appearing or vanishing would move the button from under the visitor's finger.
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        touched.current.add(f.name);
        if (f.type === "select") setAnswers((a) => ({ ...a, [f.name]: e.target.value }));
        if (error && !check(f, e.target.value)) setError(f.name, "");
      },
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        if ((e.relatedTarget as HTMLButtonElement | null)?.type !== "submit" && e.target.value && !error) setError(f.name, check(f, e.target.value));
      },
    };
    return (
      <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
        <label htmlFor={fid} className="font-semibold">{f.label}{!f.required && !f.extra && <span className="font-normal text-muted"> (optional)</span>}</label>
        {f.hint && <p id={`${fid}-hint`} className="text-small text-muted">{f.hint}</p>}
        {f.type === "textarea" ? <textarea rows={4} {...props} />
          : f.type === "select" ? <select {...props}><option value="">Choose one</option>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          : <input type={f.type ?? "text"} {...props} />}
        {error && <p id={`${fid}-error`} className="mt-2 text-small font-semibold text-danger">{error}</p>}
        {f.notes && <div role="status">{note && <p id={`${fid}-note`} className="mt-2 rounded-lg bg-warm px-4 py-3 text-small">{note}</p>}</div>}
      </div>
    );
  };

  return (
    <form ref={form} onSubmit={onSubmit} noValidate aria-busy={state.step === "sending"} className="rounded-2xl bg-white p-5 text-body sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">{shown.filter((f) => !f.extra).map(input)}</div>
      {extras.length > 0 && (
        <details open={more} onToggle={(e) => setMore(e.currentTarget.open)} className="group mt-5 border-y border-line">
          <summary className="flex min-h-12 list-none items-center justify-between gap-4 py-3 font-semibold hover:text-water [&::-webkit-details-marker]:hidden">
            <span>Add details <span className="font-normal text-muted">(optional)</span></span>
            <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden><path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          </summary>
          <div className="grid gap-5 pt-1 pb-6 sm:grid-cols-2">{extras.map(input)}</div>
        </details>
      )}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="mt-5 text-small text-muted">{privacy}</p>
      <div ref={summary} tabIndex={-1} role="alert" className={state.message ? "mt-4 rounded-lg border-2 border-danger px-4 py-3 font-semibold text-danger" : ""}>{state.message}</div>
      <button type="submit" aria-disabled={state.step === "sending"} className="mt-5 inline-flex min-h-12 w-full items-center justify-center press rounded-full bg-action px-6 font-display text-small font-semibold text-on-action hover:bg-action-hover aria-disabled:cursor-progress aria-disabled:bg-warm sm:w-auto sm:min-w-56">
        {state.step === "sending" ? "Sending…" : submit}
      </button>
    </form>
  );
}
