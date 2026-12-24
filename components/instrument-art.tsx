/* Flat drawings in the logo's style. Outlines take the text color of the card, so they work on light and dark.
   Each one moves the way the real thing does: keys press, strings shake, a voice carries, a bow draws. The motion is in app/globals.css. */
const o = { stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const yellow = "var(--color-brand)", orange = "var(--color-accent)", navy = "var(--color-body)";

const art: Record<string, React.ReactNode> = {
  piano: (
    <g transform="rotate(-6 60 60)">
      <path d="M10 34h100v60H10z" fill={orange} {...o} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className={i % 2 ? undefined : `key key-${i}`} d={`M${15 + i * 15} 50h15v38h-15z`} fill="#fff" {...o} strokeWidth="2.500" />)}
      {[0, 1, 3, 4].map((i) => <path key={i} d={`M${25.500 + i * 15} 50h9v22h-9z`} fill={navy} />)}
      <path d="M22 42h20" {...o} />
    </g>
  ),
  guitar: (
    <g transform="rotate(38 60 60)">
      <path d="M55 -4h10l1 14H54z" fill={navy} {...o} /><path d="M55.500 10h9v44h-9z" fill={navy} {...o} />
      <path d="M60 48c14 0 20 7 19 17-.5 6-3 8-1 13 6 4 9 10 8 17-2 13-13 18-26 18s-24-5-26-18c-1-7 2-13 8-17 2-5-.5-7-1-13-1-10 5-17 19-17z" fill={yellow} {...o} />
      <circle cx="60" cy="74" r="8.500" fill={navy} {...o} /><path d="M50 98h20" {...o} strokeWidth="5" stroke={navy} />
      <path className="strings" d="M57.500 4v93M60 4v93M62.500 4v93" stroke="#fff" strokeWidth="1.200" />
    </g>
  ),
  ukulele: (
    <g transform="rotate(-32 60 62)">
      <path d="M52 12h16v13H52z" fill={orange} {...o} /><path d="M48 16h4M48 21h4M68 16h4M68 21h4" {...o} /><path d="M56 25h8v36h-8z" fill={navy} {...o} />
      <path d="M60 56c11 0 16 5 15.500 13-.3 5-2 6-.5 10 5 3 7.500 8 7 14-1 10-10 15-22 15s-21-5-22-15c-.5-6 2-11 7-14 1.500-4-.2-5-.5-10C44 61 49 56 60 56z" fill={yellow} {...o} />
      <circle cx="60" cy="78" r="6.500" fill={navy} {...o} /><path d="M53 97h14" {...o} strokeWidth="4" stroke={navy} />
      <path className="strings" d="M58 18v78M62 18v78" stroke="#fff" strokeWidth="1.200" />
    </g>
  ),
  voice: (
    <>
      <g transform="rotate(32 60 60)"><path d="M50 52h20l-5 56h-10z" fill={navy} {...o} /><path d="M46 44h28v10H46z" fill={yellow} {...o} /><path d="M60 8c13 0 20 9 20 20 0 8-3 13-6 16H46c-3-3-6-8-6-16C40 17 47 8 60 8z" fill={orange} {...o} /><path d="M41 24h38M41 34h38M53 9v35M67 9v35" {...o} strokeWidth="2" /></g>
      <path className="wave wave-1" d="M34 28c-6 7-7 17-3 25" fill="none" {...o} /><path className="wave wave-2" d="M23 20c-10 12-11 28-4 41" fill="none" {...o} /><path className="wave wave-3" d="M12 12C-2 29-3 51 7 69" fill="none" {...o} />
    </>
  ),
  violin: (
    <g transform="rotate(28 60 60)">
      <path d="M56 4c0-6 8-6 8 0v8h-8z" fill={orange} {...o} /><path d="M52 6h4M64 9h4" {...o} />
      <path d="M60 44c11 0 17 5 17 13 0 5-3 7-5 10l5 2c-5 5-5 11 0 16l-4 3c6 3 8 8 7 13-2 9-10 13-20 13s-18-4-20-13c-1-5 1-10 7-13l-4-3c5-5 5-11 0-16l5-2c-2-3-5-5-5-10 0-8 6-13 17-13z" fill={orange} {...o} />
      <path d="M56.500 12h7v54h-7z" fill={navy} {...o} /><path d="M50 74c-3 4 2 7-1 12M70 74c3 4-2 7 1 12" fill="none" {...o} strokeWidth="2.500" /><path d="M53 80h14M57 92h6l1 14h-8z" fill={navy} {...o} strokeWidth="2.500" />
      <path className="bow" d="M4 82L112 66M4 82l3 5 105-16v-5" fill="none" {...o} strokeWidth="2.500" />
    </g>
  ),
  drums: (
    <>
      <path d="M18 52v34c0 9 19 16 42 16s42-7 42-16V52z" fill={orange} {...o} /><path d="M18 60l16 36 16-30 10 36 12-36 15 30 15-36" fill="none" {...o} strokeWidth="2.500" />
      <ellipse cx="60" cy="52" rx="42" ry="15" fill="#fff" {...o} />
      <g className="stick stick-1"><path d="M14 14l38 32" {...o} strokeWidth="5" /><circle cx="53" cy="47" r="4" fill={yellow} {...o} /></g><g className="stick stick-2"><path d="M106 14L70 44" {...o} strokeWidth="5" /><circle cx="69" cy="45" r="4" fill={yellow} {...o} /></g>
    </>
  ),
};
/* Two at once, from the same drawings. */
art.multiple = <><g transform="translate(-16 44) scale(.68)">{art.piano}</g><g transform="translate(38 -6) scale(.8)">{art.guitar}</g></>;

export const InstrumentArt = ({ slug, className }: { slug: string; className?: string }) => (
  <svg viewBox="0 0 120 120" className={`instrument overflow-visible ${className}`} fill="none" aria-hidden>{art[slug] ?? art.drums}</svg>
);
