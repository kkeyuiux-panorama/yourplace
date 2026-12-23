/* Redrawn from the school's PNG logo. Swap in the original vector file when it's available. */
export function Logo({ light = false }: { light?: boolean }) {
  const ink = light ? "#fff" : "#181d31";
  return (
    <span className="flex items-center gap-2 xs:gap-2">
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0 xs:h-11 xs:w-11" aria-hidden>
        <g fill="none" stroke="#f94a15" strokeWidth="5" strokeLinejoin="miter">
          <path d="M18 47V25H7L32 7l25 18H46v29" />
        </g>
        <path d="M14 10h6v8l-6 4z" fill="#f94a15" />
        <ellipse cx="13.5" cy="48" rx="7.4" ry="5.8" transform="rotate(-20 13.5 48)" fill="#f94a15" />
        <ellipse cx="41.5" cy="55" rx="7.4" ry="5.8" transform="rotate(-20 41.5 55)" fill="#f94a15" />
        <path d="M26 25h5v5h-5zM33 25h5v5h-5zM26 32h5v5h-5zM33 32h5v5h-5z" fill={ink} />
      </svg>
      <span className="font-display leading-none">
        <span className="block text-h4 font-bold tracking-tight" style={{ color: ink }}>
          Your<span className={light ? "text-yp-yellow" : "text-yp-orange"}>Place</span>
        </span>
        <span className="mt-1 block text-label font-semibold tracking-[0.02em]" style={{ color: ink }}>Music School</span>
      </span>
    </span>
  );
}
