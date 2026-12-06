"use client";
import { motion, useTransform } from "framer-motion";
import { CHAPTERS } from "@/lib/story";
import { useStory } from "./story-context";

const PRIMARY = "#1E4636";

/** Main stem: a soybean vine that grows with scroll; numbered nodes ride on it. */
export default function Stem() {
  const { g, stemX, tip, L, ps, k: sk, compact, anchorY } = useStory();
  const n = CHAPTERS.length - 1;
  const startY = 1.0 * L - anchorY;
  const endY = (n + 0.45) * L;
  const stemY = useTransform(g, (v) => -v * L);
  const cx = 120;

  let d = `M${cx} ${startY}`;
  const seg = L / 1.7;
  const segs = Math.ceil((endY - startY) / seg);
  for (let j = 0; j < segs; j++) {
    const y0 = startY + j * seg;
    const s = j % 2 === 0 ? 1 : -1;
    const w = (14 + (j % 4) * 7) * sk;
    d += ` C${cx + w * s} ${y0 + seg * 0.3} ${cx + w * 0.45 * s} ${y0 + seg * 0.7} ${cx} ${y0 + seg}`;
  }

  const leaves: { y: number; k: number; side: 1 | -1; rot: number; sc: number }[] = [];
  for (let y = startY + L * 0.28, k = 0; y < endY - L * 0.18; y += L * 0.34, k++) {
    const side: 1 | -1 = k % 2 === 0 ? -1 : 1;
    leaves.push({
      y,
      k,
      side,
      rot: side < 0 ? -58 - (k % 3) * 6 : 58 + (k % 3) * 6,
      sc: (0.62 + (k % 4) * 0.08) * sk,
    });
  }

  const clipH = useTransform(tip, (t) => Math.max(0, t - startY + 8));
  const nodes = Array.from({ length: n }, (_, i) => i + 1).filter((i) => CHAPTERS[i].node);
  const wMain = Math.max(3.2, 7.5 * sk);
  const wHalo = Math.max(10, 22 * sk);

  return (
    <motion.div
      className="stem"
      style={{ x: stemX, y: stemY, height: endY + L, width: 240, top: anchorY, left: "50%", marginLeft: -120 }}
      aria-hidden="true"
    >
      <svg width="240" height={endY + L} viewBox={`0 0 240 ${endY + L}`} style={{ overflow: "visible" }}>
        <defs>
          <clipPath id="stem-reveal">
            <motion.rect x={-400} y={startY} width={1040} style={{ height: clipH }} />
          </clipPath>
        </defs>
        <g clipPath="url(#stem-reveal)">
          <path d={d} fill="none" stroke="#D7E2DA" strokeWidth={wHalo} strokeLinecap="round" opacity={0.9} />
          <path d={d} fill="none" stroke={PRIMARY} strokeWidth={wMain} strokeLinecap="round" />
          <path
            d={d}
            fill="none"
            stroke="#9BB8A6"
            strokeWidth={Math.max(0.8, 1.6 * sk)}
            strokeLinecap="round"
            transform={`translate(${-2.2 * sk} 0)`}
            opacity={0.7}
          />
          {leaves.map(({ y, k, side, rot, sc }) => (
            <g key={k} opacity="0.92">
              <use href="#tri" transform={`translate(${cx + side * 6 * sk} ${y}) rotate(${rot}) scale(${sc})`} />
            </g>
          ))}
          {nodes.map((i) => (
            <Node key={i} i={i} y={i * L} cx={cx} p={ps[i]} s={compact ? 0.86 : 1.12} />
          ))}
        </g>
      </svg>
    </motion.div>
  );
}

function Node({ i, y, cx, p, s }: { i: number; y: number; cx: number; p: ReturnType<typeof useStory>["ps"][number]; s: number }) {
  const c = CHAPTERS[i];
  const on = useTransform(p, [0.05, 0.16, 0.91, 0.98], [0, 1, 1, 0], { clamp: true });
  const fill = useTransform(on, [0, 1], ["#F6F4EF", c.color]);
  const ink = useTransform(on, [0, 1], [c.color, "#F6F4EF"]);
  const ring = useTransform(on, [0, 1], [1, 1.06]);
  return (
    <g transform={`translate(${cx} ${y}) scale(${s})`}>
      <motion.circle r={28} fill="#F6F4EF" stroke={c.color} strokeWidth={1} style={{ scale: ring }} />
      <motion.circle r={21.5} stroke={c.color} strokeWidth={1.35} style={{ fill }} />
      <motion.text
        textAnchor="middle"
        dominantBaseline="central"
        y={1}
        fontSize={c.node.length > 1 ? 16 : 19}
        fontWeight={500}
        fontFamily="var(--font-display)"
        style={{ fill: ink }}
      >
        {c.node}
      </motion.text>
    </g>
  );
}
