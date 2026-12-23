"use client";
import { useAuth, UserButton } from "@clerk/nextjs";
import { Morph } from "cube-motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Logo } from "./logo";

type Item = { label: string; href: string; note?: string };
type Group = { label: string; items: Item[] };
const Chevron = () => <svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-aria-expanded:rotate-180" aria-hidden><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

const Bars = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" className="block h-5 w-5" aria-hidden><path d={d} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>;

type Show = (student: Item, signedIn: boolean) => ReactNode;
const visitor: Item = { label: "Log in", href: "/student/login" };
/* Kept apart because Clerk's hooks only work when accounts are switched on. */
function Account({ show }: { show: Show }) {
  const { isSignedIn } = useAuth();
  return isSignedIn ? show({ label: "My account", href: "/student" }, true) : show(visitor, false);
}

/** Two paths, always visible: new families get the orange trial button, returning students get My account in the top bar.
    Only the white bar sticks: `contents` lets it, while the dark bar scrolls away. */
export function Header({ groups, links, more, phone, accounts }: { groups: Group[]; links: Item[]; more: Item[]; phone: string; accounts: boolean }) {
  const root = useRef<HTMLElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  // A menu belongs to the page it was opened on, so moving to another page closes it.
  const [menu, setMenu] = useState<{ id: string; path: string } | null>(null);
  const open = menu?.path === path ? menu.id : null;
  // cube-motion takes 350ms from start to finish. Ours is 250ms at most, so it plays a little faster.
  useEffect(() => { icon.current?.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(1.5)); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      root.current?.querySelector<HTMLElement>(`[aria-controls="${open}"]`)?.focus();
      setMenu(null);
    };
    const onPointer = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setMenu(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); };
  }, [open]);
  const toggle = (id: string) => setMenu(open === id ? null : { id, path });
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
  const close = () => setMenu(null);
  const student = (show: Show) => (accounts ? <Account show={show} /> : show(visitor, false));
  const entry = (i: Item) => <li key={i.href}><Link href={i.href} onClick={close} className="flex min-h-11 items-center py-2 font-semibold">{i.label}</Link></li>;
  const top = "block rounded-full px-4 py-2 font-semibold hover:bg-soft aria-[current=page]:bg-warm";

  return (
    <header ref={root} className="contents">
      <div className="bg-inverse text-white [&_:focus-visible]:outline-white [&_:focus-visible]:shadow-none">
        <div className="wrap flex min-h-11 items-center justify-between gap-3 text-small whitespace-nowrap">
          <a href={`tel:${phone}`} className="flex min-h-11 min-w-6 items-center gap-2 underline-offset-4 hover:underline">
            <svg viewBox="0 0 16 16" className="h-4 w-4 text-brand" aria-hidden><path d="M3.500 1.500l2.800-.6 1.500 3.600-1.800 1.400a8 8 0 004.100 4.100l1.400-1.800 3.600 1.500-.6 2.800c-.2.900-1 1.500-1.900 1.400C6.800 13.300 2.700 9.200 2.100 3.400c-.1-.9.500-1.700 1.400-1.900z" fill="currentColor" /></svg>
            <span className="sr-only sm:not-sr-only">{phone}</span><span className="max-[22rem]:hidden sm:hidden" aria-hidden>Call us</span>
          </a>
          <nav aria-label="Current students" className="flex shrink-0 items-center gap-4 sm:gap-5">
            <Link href="/lessons" aria-current={current("/lessons")} className="flex min-h-11 items-center underline-offset-4 hover:underline">Mini-lessons</Link>
            {student((i, signedIn) => (
              <>
                <Link href={i.href} aria-current={current(i.href)} className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">{i.label}</Link>
                {signedIn && <UserButton />}
              </>
            ))}
          </nav>
        </div>
      </div>
      <div className="sticky top-0 z-40 bg-white">
      <div className="h-(--bar) border-b border-line">
        <div className="wrap flex h-full items-center justify-between gap-2 sm:gap-4">
          <Link href="/" aria-label="YourPlace Music School, home"><Logo /></Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex">
              <li><Link href="/teachers" aria-current={current("/teachers")} className={top}>Find a teacher</Link></li>
              {groups.map((g) => {
                const id = `nav-${g.label.toLowerCase()}`;
                return (
                  <li key={id} className="relative" onBlur={(e) => { if (open === id && !e.currentTarget.contains(e.relatedTarget)) close(); }}>
                    <button type="button" aria-expanded={open === id} aria-controls={id} onClick={() => toggle(id)} className="group flex items-center gap-2 rounded-full px-4 py-2 font-semibold hover:bg-soft aria-expanded:bg-warm">{g.label}<Chevron /></button>
                    <ul id={id} hidden={open !== id} className="absolute top-full left-0 mt-2 max-h-[70vh] w-72 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-[0_16px_40px_-16px_rgb(24_29_49/0.35)]">
                      {g.items.map((i) => <li key={i.href}><Link href={i.href} onClick={close} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-4 py-2 hover:bg-warm"><span className="font-semibold">{i.label}</span>{i.note && <span className="text-small text-muted">{i.note}</span>}</Link></li>)}
                    </ul>
                  </li>
                );
              })}
              {links.map((i) => <li key={i.href}><Link href={i.href} aria-current={current(i.href)} className={top}>{i.label}</Link></li>)}
            </ul>
          </nav>
          <div className="flex shrink-0 items-center xs:gap-1 sm:gap-2">
            <Link href="/free-trial" className="inline-flex min-h-11 items-center rounded-full bg-action px-3 xs:px-4 font-display text-small font-semibold whitespace-nowrap text-on-action transition-colors hover:bg-action-hover sm:px-6">
              <span><span className="max-sm:sr-only">Book a </span><span className="inline-block max-sm:first-letter:uppercase">free trial</span></span>
            </Link>
            <button type="button" aria-expanded={open === "menu"} aria-controls="menu" onClick={() => toggle("menu")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 max-xs:w-11 font-semibold hover:bg-soft lg:hidden">
              <Morph ref={icon} active={open === "menu"} className="h-5 w-5" off={<Bars d="M2 5h16M2 10h16M2 15h16" />} on={<Bars d="M4 4l12 12M16 4L4 16" />} />
              <span className="sr-only xs:not-sr-only">{open === "menu" ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </div>
      <nav id="menu" aria-label="Menu" hidden={open !== "menu"} className="max-h-[calc(100dvh-var(--bar)-2.75rem)] overflow-y-auto border-b border-line bg-white lg:hidden">
        <div className="wrap py-4">
          <ul>{[{ label: "Find a teacher", href: "/teachers" }, ...links].map((i) => <li key={i.href} className="border-b border-line"><Link href={i.href} aria-current={current(i.href)} onClick={close} className="flex min-h-12 items-center py-2 text-lead font-semibold aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4">{i.label}</Link></li>)}</ul>
          {groups.map((g) => (
            <details key={g.label} className="border-b border-line">
              <summary className="flex min-h-12 list-none items-center justify-between py-2 text-lead font-semibold [&::-webkit-details-marker]:hidden [details[open]>&_svg]:rotate-180">{g.label}<Chevron /></summary>
              <ul className="grid gap-x-4 pb-3 xs:grid-cols-2">{g.items.map((i) => <li key={i.href}><Link href={i.href} onClick={close} className="flex min-h-11 items-center py-2">{i.label}</Link></li>)}</ul>
            </details>
          ))}
          <ul className="grid gap-x-4 pt-3 xs:grid-cols-2">{student(entry)}{more.map(entry)}</ul>
        </div>
      </nav>
      </div>
    </header>
  );
}
