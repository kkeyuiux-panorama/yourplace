type Option = { value: string; label: string };

/** Large on/off buttons for choosing several things. They are real checkboxes, so forms, keyboards and screen readers treat them that way.
    Give `onToggle` to control them, or `start` to let the form hold the answer. The tick means color is never the only cue. */
export function Toggles({ legend, hint, name, options, on, onToggle, start = [], error, id }: {
  legend: string; hint?: string; name: string; options: Option[]; on?: string[]; onToggle?: (value: string, checked: boolean) => void; start?: string[]; error?: string; id: string;
}) {
  return (
    <fieldset aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}>
      <legend className="font-semibold">{legend}</legend>
      {hint && <p id={`${id}-hint`} className="text-small">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="group relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-field bg-white px-4 text-small font-semibold text-body transition-colors hover:border-body has-checked:border-body has-checked:bg-brand has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus">
            <input type="checkbox" name={name} value={o.value} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              {...(onToggle ? { checked: on?.includes(o.value) ?? false, onChange: (e) => onToggle(o.value, e.target.checked) } : { defaultChecked: start.includes(o.value) })} />
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
              <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="group-has-checked:hidden" />
              <path d="M2.500 8.500l3.500 3.500 7.500-8" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" className="not-group-has-checked:hidden" />
            </svg>
            {o.label}
          </label>
        ))}
      </div>
      {error && <p id={`${id}-error`} className="mt-2 text-small font-semibold text-danger">{error}</p>}
    </fieldset>
  );
}
