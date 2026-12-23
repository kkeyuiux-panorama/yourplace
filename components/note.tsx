/** Three notes, drawn to match the ones in the logo. */
export const shapes = {
  quaver: <><ellipse cx="13" cy="38" rx="9" ry="6.500" transform="rotate(-20 13 38)" /><path d="M19 36V6h4c1 8 11 9 9 21-2-6-6-8-9-9v18z" /></>,
  beam: <><ellipse cx="10" cy="39" rx="8" ry="6" transform="rotate(-20 10 39)" /><ellipse cx="34" cy="34" rx="8" ry="6" transform="rotate(-20 34 34)" /><path d="M15 37V10l27-6v29h-4V14l-19 4.200V37z" /></>,
  crotchet: <><ellipse cx="16" cy="38" rx="9" ry="6.500" transform="rotate(-20 16 38)" /><path d="M22 36V5h4v31z" /></>,
};
export type NoteKind = keyof typeof shapes;
export const Note = ({ kind = "quaver", className }: { kind?: NoteKind; className?: string }) => <svg viewBox="0 0 46 48" fill="currentColor" className={className} aria-hidden>{shapes[kind]}</svg>;
