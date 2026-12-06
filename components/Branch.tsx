"use client";
import { motion, useTransform } from "framer-motion";
import { useMemo } from "react";
import { CHAPTERS, PH, geo } from "@/lib/story";
import { useStory } from "./story-context";

/** A vine that draws from the node to the panel, then retracts. */
export default function Branch({ i }: { i: number }) {
  const { ps, stemX, W, H, compact, anchorY } = useStory();
  const c = CHAPTERS[i];
  const p = ps[i];
  const { dx, dy } = geo(i, W, H);
  const sign = dx >= 0 ? 1 : -1;
  const ax = Math.abs(dx);
  const lift = Math.max(52, dy - 64);
  const d = useMemo(
    () =>
      compact
        ? `M0 0 C${sign * 18} 0 ${sign * 28} 0 ${sign * ax} 0`
        : `M0 0 C${sign * 56} ${-6} ${sign * 86} ${-18} ${sign * 98} ${-72} L${sign * 98} ${-lift} C${sign * 98} ${-(lift + 36)} ${sign * 128} ${-dy} ${sign * 168} ${-dy} L${sign * ax} ${-dy}`,
    [compact, sign, lift, dy, ax],
  );
  const out = useTransform(p, [PH.branchOut[0], PH.branchOut[1], PH.branchIn[0], PH.branchIn[1]], [0, 1, 1, 0]);
  const shown = useTransform(out, (v) => (v > 0.004 ? 1 : 0));
  const leaf = useTransform(out, [0.35, 0.7], [0, 1]);
  const leafX = sign * (compact ? 22 : 98);
  const leafY = compact ? 0 : -72;
  return (
    <motion.svg
      className="branch"
      width="10"
      height="10"
      style={{ x: stemX, opacity: shown, overflow: "visible", position: "absolute", left: "50%", top: anchorY, zIndex: 4 }}
      aria-hidden="true"
    >
      <motion.path
        d={d}
        fill="none"
        stroke={c.color}
        strokeWidth={compact ? 1.6 : 2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: out }}
      />
      {!compact && (
        <motion.g style={{ opacity: leaf, scale: leaf, x: leafX, y: leafY, rotate: sign > 0 ? 18 : -18 }}>
          <g transform="scale(0.42)">
            <use href="#tri" />
          </g>
        </motion.g>
      )}
    </motion.svg>
  );
}
