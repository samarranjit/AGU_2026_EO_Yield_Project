"use client";
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import type { CSSProperties } from "react";
import { useState } from "react";
import { CHAPTERS, STARTS, TOTAL } from "@/lib/story";
import { useStory } from "./story-context";

function chapterLabel(i: number) {
  const chapter = CHAPTERS[i];
  if (i === 0) return "Overview";
  if (!chapter.node) return "Acknowledgments";
  return `${chapter.node} · ${chapter.label}`;
}

export default function Nav() {
  const { flow, scrollY, H, scrollToChapter } = useStory();
  const [active, setActive] = useState(0);
  const bar = useTransform(scrollY, (y) => Math.min(1, Math.max(0, y / (TOTAL * H))));
  const height = useTransform(scrollY, (y) => `${Math.min(1, Math.max(0, y / (TOTAL * H))) * 100}%`);
  useMotionValueEvent(scrollY, "change", (y) => {
    const index = flow
      ? CHAPTERS.findLastIndex(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= H * 0.32)
      : STARTS.findLastIndex((start) => start <= y / H);
    setActive(Math.max(0, index));
  });

  if (flow) return (
    <nav className="reading-nav" aria-label="Chapters">
      <span>IN51C-2048</span>
      <select aria-label="Jump to chapter" value={active} onChange={(e) => scrollToChapter(Number(e.target.value))}>
        {CHAPTERS.map(({ id }, i) => <option key={id} value={i}>{chapterLabel(i)}</option>)}
      </select>
    </nav>
  );

  return (
    <>
    <div className="m-progress" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
    <nav className="rail" aria-label="Chapters">
      <div className="rail-track" aria-hidden="true">
        <motion.div className="rail-fill" style={{ height }} />
      </div>
      {CHAPTERS.map(({ id, node, color }, i) => (
        <button
          key={id}
          className="dot"
          style={{ "--nav-c": color } as CSSProperties}
          onClick={() => scrollToChapter(i)}
          aria-label={chapterLabel(i)}
          aria-current={active === i ? "step" : undefined}
        >
          <i aria-hidden="true">{node || "•"}</i>
          <span aria-hidden="true">{chapterLabel(i)}</span>
        </button>
      ))}
    </nav>
    </>
  );
}
