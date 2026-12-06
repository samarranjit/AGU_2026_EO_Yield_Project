"use client";
import { motionValue, useMotionValueEvent, useScroll } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, PH, STARTS, STOPS, TOTAL, anchorOf, geo, isCompact } from "@/lib/story";
import { clamp, smooth } from "./kit";
import Atmosphere from "./Atmosphere";
import Branch from "./Branch";
import LeafDefs from "./Leaves";
import Nav from "./Nav";
import Stem from "./Stem";
import { StoryCtx, type StoryState } from "./story-context";
import Hero from "./chapters/Hero";
import Data from "./chapters/Data";
import Model from "./chapters/Model";
import Study from "./chapters/Study";
import Results from "./chapters/Results";
import Next from "./chapters/Next";
import End from "./chapters/End";

const PANELS = [null, Data, Model, Study, Results, Next, null] as const;

export default function Story() {
  const [dims, setDims] = useState<{ W: number; H: number; flow: boolean } | null>(null);
  const flow = dims?.flow ?? true;
  const stepRef = useRef<(dir: 1 | -1 | number, absolute?: boolean) => void>(() => {});
  const { scrollY } = useScroll();

  const ps = useMemo(() => CHAPTERS.map(() => motionValue(0)), []);
  const g = useMemo(() => motionValue(0), []);
  const stemX = useMemo(() => motionValue(0), []);
  const tip = useMemo(() => motionValue(0), []);

  useEffect(() => {
    // Keep the vine-driven presentation on every screen size. The linear reading
    // layout is reserved for people who explicitly ask for reduced motion.
    const readingMode = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      const viewport = window.visualViewport;
      const W = Math.round(viewport?.width ?? window.innerWidth);
      const H = Math.round(viewport?.height ?? window.innerHeight);
      setDims({ W, H, flow: readingMode.matches });
    };
    set();
    window.addEventListener("resize", set);
    window.visualViewport?.addEventListener("resize", set);
    readingMode.addEventListener("change", set);
    return () => {
      window.removeEventListener("resize", set);
      window.visualViewport?.removeEventListener("resize", set);
      readingMode.removeEventListener("change", set);
    };
  }, []);

  // Step-by-step scrolling: one gesture = one finished step. The page scroll position still drives every
  // animation, so the step simply tweens it to the next resting point while the story plays.
  useEffect(() => {
    if (!dims || flow) return;
    const H = dims.H;
    let raf = 0;
    let busy = false;
    let unlockAt = 0;
    let touchY: number | null = null;
    let touchX = 0;
    let touchTarget: EventTarget | null = null;
    const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

    const tween = (to: number) => {
      const from = window.scrollY;
      const dist = Math.abs(to - from) / H;
      if (dist < 0.001) return;
      // within a section ~1.2 s; to the next section up to ~2.2 s, so the vine travel reads calmly
      const dur = Math.min(2200, Math.max(1150, 1000 + dist * 190));
      const t0 = performance.now();
      busy = true;
      cancelAnimationFrame(raf);
      const frame = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, from + (to - from) * ease(k));
        if (k < 1) raf = requestAnimationFrame(frame);
        else {
          busy = false;
          unlockAt = performance.now() + 100;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const go = (dir: number, absolute = false) => {
      if (!absolute && (busy || performance.now() < unlockAt)) return;
      const t = window.scrollY / H;
      let target: number | undefined;
      if (absolute) target = STOPS[Math.max(0, Math.min(STOPS.length - 1, dir))].t;
      else if (dir > 0) target = STOPS.find((s) => s.t > t + 0.03)?.t;
      else target = [...STOPS].reverse().find((s) => s.t < t - 0.03)?.t;
      if (target !== undefined) tween(target * H);
    };
    stepRef.current = go;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 3) return;
      go(e.deltaY > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("button, a, select, input, textarea, [contenteditable]")) return;
      if (["ArrowDown", "PageDown", " ", "ArrowRight"].includes(e.key)) { e.preventDefault(); go(1); }
      else if (["ArrowUp", "PageUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === "Home") { e.preventDefault(); go(0, true); }
      else if (e.key === "End") { e.preventDefault(); go(STOPS.length - 1, true); }
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchY = e.touches[0].clientY;
      touchX = e.touches[0].clientX;
      touchTarget = e.target;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - touchY;
      const dx = e.touches[0].clientX - touchX;
      if (Math.abs(dy) > 8 || Math.abs(dx) > 8) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchY;
      const dy = endY - touchY;
      const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX;
      const interactive = touchTarget instanceof HTMLElement && touchTarget.closest("button, a, select, input, textarea, [contenteditable]");
      touchY = null;
      touchTarget = null;
      if (interactive) return;
      // vertical swipe up = next; on the horizontal Data/Model tracks a swipe left does the same
      if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) >= 42) go(dx < 0 ? 1 : -1);
      else if (Math.abs(dy) >= 42) go(dy < 0 ? 1 : -1);
    };
    const onTouchCancel = () => {
      touchY = null;
      touchTarget = null;
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [dims, flow]);

  const L = dims ? dims.H : 900;

  const update = useCallback(
    (y: number) => {
      if (!dims) return;
      if (flow) {
        ps.forEach((p, i) => p.set(i === 0 ? 0 : 0.89));
        g.set(0);
        stemX.set(0);
        return;
      }
      const t = y / dims.H;
      let a = 0;
      CHAPTERS.forEach((_, i) => {
        const p = clamp((t - STARTS[i]) / CHAPTERS[i].len);
        ps[i].set(p);
        if (t >= STARTS[i]) a = i;
      });
      const p = ps[a].get();
      const travel = a === 0 ? 0 : smooth(PH.travel[0], PH.travel[1], p);
      const gv = a === 0 ? 0 : a - 1 + travel;
      g.set(gv);
      const c = CHAPTERS[a];
      const open = smooth(PH.shiftIn[0], PH.shiftIn[1], p) - smooth(PH.shiftOut[0], PH.shiftOut[1], p);
      const gg = geo(a, dims.W, dims.H);
      stemX.set(c.side === "center" ? 0 : open * (gg.stemX - dims.W / 2));
      const anchor = anchorOf(dims.W, dims.H);
      const tipScreen = a === 0 ? (1.0 + 0.04 * p) * dims.H : 1.04 * dims.H;
      tip.set(gv * dims.H + tipScreen - anchor);
    },
    [dims, flow, ps, g, stemX, tip],
  );
  useMotionValueEvent(scrollY, "change", update);
  useEffect(() => update(scrollY.get()), [update, scrollY]);

  const scrollToChapter = useCallback((i: number) => {
    if (flow) {
      const target = document.getElementById(CHAPTERS[i].id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      return;
    }
    const idx = STOPS.findIndex((s) => s.chapter === i);
    stepRef.current(Math.max(0, idx), true);
  }, [flow]);

  if (!dims) return <div style={{ height: "100vh" }} />;

  const compact = isCompact(dims.W);
  const state: StoryState = { flow, ps, g, stemX, tip, scrollY, W: dims.W, H: dims.H, L, compact, k: compact ? 0.36 : 1, anchorY: anchorOf(dims.W, dims.H), scrollToChapter };

  return (
    <StoryCtx.Provider value={state}>
      <LeafDefs />
      {!flow && <div style={{ height: (TOTAL + 1) * dims.H }} aria-hidden="true" />}
      <main className={flow ? "stage reading" : "stage"}>
        <Atmosphere />
        {!flow && CHAPTERS.map((c, i) => (c.node ? <Branch key={c.id} i={i} /> : null))}
        {!flow && <Stem />}
        <Hero />
        <div className="chapters">
        {PANELS.map((P, i) => (P ? <P key={CHAPTERS[i].id} i={i} /> : null))}
        </div>
        <End />
        <Nav />
      </main>
    </StoryCtx.Provider>
  );
}
