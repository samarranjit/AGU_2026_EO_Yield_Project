"use client";
import { MotionValue, motion, useMotionTemplate, useTransform } from "framer-motion";
import { TRACKS } from "@/lib/story";
import Panel from "../Panel";
import { HTrack, useActive, useIndex } from "../Pager";
import { useStory } from "../story-context";

const MONTHS = ["apr", "may", "jun", "jul", "aug", "sep", "oct", "nov"];
const MONTH_LABELS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

/* --------------------------------------------------------------- visuals (each animates when its slide is centred) */
function Layer({ src, idx, act, gap }: { src: string; idx: number; act: MotionValue<number>; gap: number }) {
  const z = useTransform(act, [0, 1], [idx * 3, idx * gap]);
  const transform = useMotionTemplate`translateZ(${z}px)`;
  return <motion.img src={src} alt="" className="iso-layer" style={{ transform }} />;
}

function Stack({ srcs, act, gap, size }: { srcs: string[]; act: MotionValue<number>; gap: number; size: string }) {
  const spin = useTransform(act, [0, 1], [-14, 0]);
  const transform = useMotionTemplate`rotateX(58deg) rotateZ(${spin}deg)`;
  return (
    <div className="iso">
      <motion.div className="iso-stack" style={{ transform, width: size, height: size }}>
        {srcs.map((s, k) => (
          <Layer key={s} src={s} idx={k} act={act} gap={gap} />
        ))}
      </motion.div>
    </div>
  );
}

function Month({ k, act, label }: { k: number; act: MotionValue<number>; label: string }) {
  const o = useTransform(act, [0.2 + k * 0.08, 0.36 + k * 0.08], [0.25, 1], { clamp: true });
  return <motion.span style={{ opacity: o }}>{label}</motion.span>;
}

function RegDot({ x, y, k, act }: { x: number; y: number; k: number; act: MotionValue<number> }) {
  const opacity = useTransform(act, [0.15 + k * 0.05, 0.3 + k * 0.05], [0, 1], { clamp: true });
  return <motion.circle cx={x} cy={y} r={4.4} fill="#15201A" stroke="#fff" strokeWidth="1.2" style={{ opacity }} />;
}

function Regression({ act }: { act: MotionValue<number> }) {
  const pts = [[18, 96], [30, 78], [42, 88], [55, 66], [68, 72], [80, 50], [93, 58], [105, 40], [118, 46], [132, 26]];
  const line = useTransform(act, [0.55, 1], [0, 1], { clamp: true });
  return (
    <svg viewBox="-16 0 168 126" className="reg" role="img" aria-label="Linear fit of county vegetation index against NASS yield">
      <path d="M10 6 L10 106 L146 106" stroke="#B8B2A4" strokeWidth="1.2" fill="none" />
      {pts.map(([x, y], k) => (
        <RegDot key={k} x={x} y={y} k={k} act={act} />
      ))}
      <motion.path d="M14 96 L140 24" stroke="#1E4636" strokeWidth="2.6" strokeLinecap="round" style={{ pathLength: line }} />
      <text x="78" y="119" textAnchor="middle" fontSize="8.5" fill="#5F6A64">county VI</text>
      <text x="-4" y="58" textAnchor="middle" fontSize="8.5" fill="#5F6A64" transform="rotate(-90 -4 58)">NASS yield</text>
    </svg>
  );
}

function Reveal({ act, children, className }: { act: MotionValue<number>; children: React.ReactNode; className?: string }) {
  const opacity = useTransform(act, [0.35, 0.9], [0, 1], { clamp: true });
  const y = useTransform(act, [0.35, 0.9], [10, 0], { clamp: true });
  return <motion.div className={className} style={{ opacity, y }}>{children}</motion.div>;
}

function Meta({ k, n, tag }: { k: number; n: number; tag: string }) {
  return (
    <p className="hs-meta">
      <b>{String(k + 1).padStart(2, "0")}</b>
      <span>{tag}</span>
      <em>/ {String(n).padStart(2, "0")}</em>
    </p>
  );
}

/* --------------------------------------------------------------- chapter */
export default function Data({ i }: { i: number }) {
  const { ps, compact } = useStory();
  const p = ps[i];
  const T = TRACKS.data;
  const idx = useIndex(p, T.a, T.b, T.n);
  const a0 = useActive(idx, 0);
  const a1 = useActive(idx, 1);
  const a2 = useActive(idx, 2);
  const a3 = useActive(idx, 3);
  const a4 = useActive(idx, 4);
  const LABELS = "County yield → 30 m";
  return (
    <Panel i={i}>
      <HTrack idx={idx} label="Data: imagery and training labels, five steps">
        <div className="hs">
          <Meta k={0} n={T.n} tag="Satellite imagery" />
          <div className="hs-vis">
            <Stack srcs={MONTHS.map((m) => `/assets/chip-${m}.webp`)} act={a0} gap={compact ? 16 : 22} size={compact ? "8.4rem" : "9rem"} />
          </div>
          <h3 className="hs-title">HLS imagery · 6 bands × 8 months</h3>
          <div className="months">
            {MONTH_LABELS.map((m, k) => (
              <Month key={m} k={k} act={a0} label={m} />
            ))}
          </div>
          <Reveal act={a0} className="hs-cap">Apr–Nov composites · USDA CDL soybean mask</Reveal>
        </div>

        <div className="hs">
          <Meta k={1} n={T.n} tag={LABELS} />
          <div className="hs-vis">
            <img className="hs-img" src="/assets/label-nass.webp" alt="Every soybean pixel in Story County, Iowa, set to the NASS county yield" />
          </div>
          <h3 className="hs-title">NASS county yield</h3>
          <Reveal act={a1} className="hs-cap">Story Co., Iowa, 2024 · 63.2 bu/ac</Reveal>
        </div>

        <div className="hs">
          <Meta k={2} n={T.n} tag={LABELS} />
          <div className="hs-vis">
            <Stack srcs={["ndwi", "gcvi", "evi", "ndvi"].map((k) => `/assets/vi-${k}.webp`)} act={a2} gap={compact ? 22 : 28} size={compact ? "8.4rem" : "9rem"} />
            <ul className="vi-tags">
              <li>NDVI</li>
              <li>EVI</li>
              <li>GCVI</li>
              <li>NDWI</li>
            </ul>
          </div>
          <h3 className="hs-title">Vegetation indices</h3>
          <Reveal act={a2} className="hs-cap">From HLS, within the county</Reveal>
        </div>

        <div className="hs">
          <Meta k={3} n={T.n} tag={LABELS} />
          <div className="hs-vis">
            <Regression act={a3} />
          </div>
          <h3 className="hs-title">Ridge regression</h3>
          <Reveal act={a3} className="hs-cap">County VI → NASS yield</Reveal>
        </div>

        <div className="hs">
          <Meta k={4} n={T.n} tag={LABELS} />
          <div className="hs-vis">
            <img className="hs-img" src="/assets/label-pseudo.webp" alt="30 m pseudo-label for Story County, Iowa, with the county mean kept" />
          </div>
          <h3 className="hs-title">30 m pseudo-label</h3>
          <Reveal act={a4} className="hs-cap">County mean stays the same</Reveal>
          <Reveal act={a4} className="hs-note">
            Each soybean pixel: VI z-scores within its county → Ridge-weighted score → weight <b>1 + 0.15 × score</b> (kept 0.5–1.5) → rescaled so the pixels
            average to the NASS county yield.
          </Reveal>
        </div>
      </HTrack>
    </Panel>
  );
}
