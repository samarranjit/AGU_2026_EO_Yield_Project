"use client";
import { createContext, useContext } from "react";
import type { MotionValue } from "framer-motion";

export type StoryState = {
  flow: boolean;
  /** local progress (0..1) of every chapter */
  ps: MotionValue<number>[];
  /** how far the camera has travelled along the stem, in nodes */
  g: MotionValue<number>;
  /** horizontal shift of the stem (px from centre) */
  stemX: MotionValue<number>;
  /** y of the growing tip along the stem (px) */
  tip: MotionValue<number>;
  scrollY: MotionValue<number>;
  W: number;
  H: number;
  L: number;
  compact: boolean;
  /** scale of the stem artwork (smaller on phones) */
  k: number;
  anchorY: number;
  scrollToChapter: (i: number) => void;
};

export const StoryCtx = createContext<StoryState | null>(null);

export function useStory(): StoryState {
  const s = useContext(StoryCtx);
  if (!s) throw new Error("useStory outside provider");
  return s;
}
