"use client";
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { CHAPTERS, STARTS, TOTAL } from "@/lib/story";
import { useStory } from "./story-context";

/** short label for a chapter: sections by name, the opening and closing chapters by role */
function label(i: number) {
  const c = CHAPTERS[i];
  if (i === 0) return "Overview";
  if (!c.node) return "Conclusion";
  return c.label;
}

/**
 * Top navbar, mobile first. Phones: project mark, the current section, and a menu that lists every section.
 * Wider screens: the sections sit inline. A thin progress line runs under the bar.
 */
export default function Nav() {
  const { flow, scrollY, H, scrollToChapter } = useStory();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const progress = useTransform(scrollY, (y) => Math.min(1, Math.max(0, y / (TOTAL * H))));

  useMotionValueEvent(scrollY, "change", (y) => {
    const index = flow
      ? CHAPTERS.findLastIndex(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= H * 0.32)
      : STARTS.findLastIndex((start) => start <= y / H + 0.001);
    setActive(Math.max(0, index));
  });

  // close the menu on Escape or a tap outside it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const go = (i: number) => {
    setOpen(false);
    scrollToChapter(i);
  };
  const sections = CHAPTERS.map((c, i) => ({ c, i })).filter(({ c }) => c.node);
  const cur = CHAPTERS[active];

  return (
    <header className="topbar" ref={ref}>
      <div className="tb-row">
        <button className="tb-brand" onClick={() => go(0)} aria-label="Back to the start">
          <img src="/icon.svg" alt="" width={26} height={26} />
          <span><b>EO Yield</b><em>AGU 2026 · IN51C-2048</em></span>
        </button>

        <nav className="tb-links" aria-label="Sections">
          {sections.map(({ c, i }) => (
            <button key={c.id} onClick={() => go(i)} aria-current={active === i ? "true" : undefined} style={{ "--nc": c.color } as CSSProperties}>
              {c.label}
            </button>
          ))}
        </nav>

        <button
          className="tb-menu"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="tb-sheet"
          style={{ "--nc": cur.color } as CSSProperties}
        >
          <span className="tb-cur">
            {cur.node && <i>{cur.node}</i>}
            {label(active)}
          </span>
          <span className={`tb-burger ${open ? "x" : ""}`} aria-hidden="true"><b /><b /></span>
          <span className="sr-only">{open ? "Close sections menu" : "Open sections menu"}</span>
        </button>
      </div>

      <motion.i className="tb-progress" style={{ scaleX: progress }} aria-hidden="true" />

      {open && (
        <nav id="tb-sheet" className="tb-sheet" aria-label="All sections">
          <ol>
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <button onClick={() => go(i)} aria-current={active === i ? "true" : undefined} style={{ "--nc": c.color } as CSSProperties}>
                  <i>{c.node || (i === 0 ? "·" : "✓")}</i>
                  <span>{label(i)}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </header>
  );
}
