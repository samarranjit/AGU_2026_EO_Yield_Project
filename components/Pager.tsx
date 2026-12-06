"use client";
import { MotionValue, motion, useMotionValueEvent, useTransform } from "framer-motion";
import { Children, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { clamp } from "./kit";
import { useStory } from "./story-context";

/** 0 … n-1 across [a, b] of a chapter's progress: which slide or page is in view */
export function useIndex(p: MotionValue<number>, a: number, b: number, n: number) {
  return useTransform(p, (v) => clamp((v - a) / (b - a)) * (n - 1));
}

/** 1 when slide k is centred, falling to 0 one slide away: drives each slide's own animation */
export function useActive(idx: MotionValue<number>, k: number) {
  return useTransform(idx, (i) => clamp(1 - Math.abs(i - k)));
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/**
 * Horizontal track driven by vertical scrolling: as the reader scrolls down, the slides glide
 * sideways. On phones the active slide is centred with its neighbours peeking in at the edges.
 */
export function HTrack({ idx, label, children }: { idx: MotionValue<number>; label: string; children: ReactNode }) {
  const { compact, flow } = useStory();
  const [ref, w] = useWidth();
  const slides = Children.toArray(children);
  const n = slides.length;
  const gap = compact ? 12 : 20;
  const sw = compact ? Math.round(w * 0.86) : Math.round(Math.min(540, Math.max(320, w * 0.42)));
  const offset = compact ? (w - sw) / 2 : 0;
  // phones: the active slide is centred; wide screens: the track stops at its end so no empty band opens up
  const maxShift = Math.max(0, n * (sw + gap) - gap - w);
  const x = useTransform(idx, (i) => (compact ? offset - i * (sw + gap) : -Math.min(i * (sw + gap), maxShift)));
  if (flow) return <div className="track-flow">{slides}</div>;
  return (
    <div className="htrack" ref={ref} role="group" aria-roledescription="carousel" aria-label={label}>
      <motion.div className="htrack-rail" style={{ x }}>
        {w > 0 &&
          slides.map((s, k) => (
            <Slide key={k} k={k} n={n} idx={idx} w={sw} gap={gap}>
              {s}
            </Slide>
          ))}
      </motion.div>
      <TrackProgress idx={idx} n={n} />
    </div>
  );
}

function Slide({ k, n, idx, w, gap, children }: { k: number; n: number; idx: MotionValue<number>; w: number; gap: number; children: ReactNode }) {
  const d = useTransform(idx, (i) => Math.min(1, Math.abs(i - k)));
  const scale = useTransform(d, [0, 1], [1, 0.93]);
  const opacity = useTransform(d, [0, 1], [1, 0.42]);
  const [hidden, setHidden] = useState(k !== 0);
  useMotionValueEvent(d, "change", (v) => setHidden(v > 0.5));
  return (
    <motion.article
      className="hslide"
      style={{ width: w, marginRight: gap, scale, opacity }}
      aria-roledescription="slide"
      aria-label={`${k + 1} of ${n}`}
      aria-hidden={hidden}
    >
      {children}
    </motion.article>
  );
}

function TrackProgress({ idx, n }: { idx: MotionValue<number>; n: number }) {
  const fill = useTransform(idx, (i) => (n > 1 ? i / (n - 1) : 1));
  const [cur, setCur] = useState(0);
  useMotionValueEvent(idx, "change", (i) => setCur(Math.round(i)));
  return (
    <div className="track-progress" aria-hidden="true">
      <div className="tp-line">
        <motion.i style={{ scaleX: fill }} />
        {Array.from({ length: n }, (_, k) => (
          <b key={k} className={k <= cur ? "on" : ""} style={{ left: `${n > 1 ? (k / (n - 1)) * 100 : 0}%` }} />
        ))}
      </div>
      <span className="tp-count">
        {String(cur + 1).padStart(2, "0")} <em>/ {String(n).padStart(2, "0")}</em>
      </span>
    </div>
  );
}
