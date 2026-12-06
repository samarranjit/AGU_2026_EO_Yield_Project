"use client";
import { motion, useTransform } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { CHAPTERS, geo } from "@/lib/story";
import { useStory } from "./story-context";

/** Content panel at the end of a branch. */
export default function Panel({ i, children }: { i: number; children: ReactNode }) {
  const { ps, W, H, flow } = useStory();
  const c = CHAPTERS[i];
  const p = ps[i];
  const g = geo(i, W, H);
  const side = g.compact ? "right" : c.side;
  const dir = side === "right" ? -1 : 1;
  const opacity = useTransform(p, [0.25, 0.34, 0.905, 0.97], [0, 1, 1, 0]);
  const x = useTransform(p, [0.25, 0.38, 0.9, 0.98], [dir * 18, 0, 0, dir * 12]);
  const y = useTransform(p, [0.25, 0.38, 0.9, 0.98], [10, 0, 0, 6]);
  const visibility = useTransform(p, (v) => v >= 0.25 && v < 0.97 ? "visible" : "hidden");
  const clip = useTransform(p, [0.25, 0.4, 0.9, 0.975], [0, 1, 1, 0], { clamp: true });
  const clipPath = useTransform(clip, (v) =>
    side === "right" ? `inset(0 ${(1 - v) * 100}% 0 0)` : `inset(0 0 0 ${(1 - v) * 100}%)`,
  );
  const style = {
    left: g.left,
    width: g.width,
    top: g.compact ? 0 : g.top,
    // phones: centred vertically (auto margins between top 0 and bottom 0), hugging its content
    ...(g.compact ? { bottom: 0, marginTop: "auto", marginBottom: "auto" } : {}),
    // phones: the card hugs its content (never taller than the screen); wide screens: fixed frame
    height: g.compact ? "fit-content" : g.height,
    maxHeight: g.compact ? g.height : undefined,
    opacity,
    visibility,
    x,
    y,
    clipPath,
    "--c": c.color,
  } as unknown as CSSProperties;
  return (
    <motion.section
      id={c.id}
      tabIndex={flow ? -1 : undefined}
      className="panel"
      style={flow ? ({ "--c": c.color } as CSSProperties) : style}
      aria-labelledby={`${c.id}-title`}
    >
      <header className="panel-head">
        {flow && <span className="reading-node" aria-hidden="true">{c.node}</span>}
        <div className="eyebrow">{c.label}</div>
        <h2 id={`${c.id}-title`}>{c.title}</h2>
      </header>
      <div className="panel-body">{children}</div>
    </motion.section>
  );
}
