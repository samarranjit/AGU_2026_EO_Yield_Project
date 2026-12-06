"use client";
import { motion, useTransform } from "framer-motion";
import { useStory } from "./story-context";

/** Distant vines and paper grain — slow parallax behind the stem. */
export default function Atmosphere() {
  const { g, stemX, L, compact, flow } = useStory();
  const limit = (v: number) => 1 - Math.exp(-v / 3);
  const yFar = useTransform(g, (v) => -limit(v) * L * 0.08);
  const yMid = useTransform(g, (v) => -limit(v) * L * 0.17);
  const xFar = useTransform(stemX, (x) => x * 0.04);
  const xMid = useTransform(stemX, (x) => x * 0.09);

  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere-wash" />
      <motion.svg className="atmosphere-layer far" style={flow ? undefined : { y: yFar, x: xFar }} viewBox="0 0 1200 1800" preserveAspectRatio="xMidYMid slice">
        <path
          d="M180 80 C240 220 90 340 160 520 C230 700 40 860 120 1080 C200 1300 70 1480 140 1720"
          fill="none"
          stroke="#1E4636"
          strokeWidth="18"
          opacity="0.05"
        />
        <path
          d="M1040 40 C960 200 1120 360 1000 560 C880 760 1140 940 1020 1180 C900 1420 1100 1580 980 1760"
          fill="none"
          stroke="#1E4636"
          strokeWidth="16"
          opacity="0.045"
        />
        {!compact && (
          <>
            <use href="#tri" transform="translate(210 260) rotate(-28) scale(2.4)" opacity="0.07" />
            <use href="#tri" transform="translate(980 520) rotate(22) scale(2.8)" opacity="0.06" />
            <use href="#tri" transform="translate(140 980) rotate(16) scale(2.1)" opacity="0.055" />
            <use href="#tri" transform="translate(1080 1180) rotate(-18) scale(2.6)" opacity="0.05" />
          </>
        )}
      </motion.svg>
      <motion.svg className="atmosphere-layer mid" style={flow ? undefined : { y: yMid, x: xMid }} viewBox="0 0 1200 1800" preserveAspectRatio="xMidYMid slice">
        <path
          d="M90 200 C40 380 160 540 70 760 C-20 980 130 1180 50 1420"
          fill="none"
          stroke="#1E4636"
          strokeWidth="7"
          opacity="0.07"
        />
        <path
          d="M1120 160 C1180 380 1020 560 1140 820 C1260 1080 1040 1280 1160 1540"
          fill="none"
          stroke="#1E4636"
          strokeWidth="6"
          opacity="0.06"
        />
        {!compact && (
          <>
            <use href="#tri" transform="translate(70 420) rotate(-40) scale(1.15)" opacity="0.1" />
            <use href="#tri" transform="translate(1140 640) rotate(36) scale(1.05)" opacity="0.09" />
            <use href="#tri" transform="translate(80 1100) rotate(48) scale(0.95)" opacity="0.08" />
          </>
        )}
      </motion.svg>
      <div className="atmosphere-grain" />
      <div className="atmosphere-vignette" />
    </div>
  );
}
