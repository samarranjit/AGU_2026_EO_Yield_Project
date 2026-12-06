"use client";
import { MotionValue, motion, useTransform } from "framer-motion";
import { TRACKS } from "@/lib/story";
import Panel from "../Panel";
import { HTrack, useActive, useIndex } from "../Pager";
import { useStory } from "../story-context";

const PRIMARY = "#1E4636";

/* --------------------------------------------------------------- visuals */
function Stack() {
  const colors = ["#1E4636", "#4E7363", "#8EA89A", "#C5D3CB"];
  return (
    <svg viewBox="0 0 236 210" className="mv" role="img" aria-label="Stack of monthly image layers">
      {colors.map((c, k) => (
        <polygon key={k} points={`18,${60 + k * 30} 118,${10 + k * 30} 218,${60 + k * 30} 118,${110 + k * 30}`} fill={c} stroke="#fff" strokeWidth="2" />
      ))}
    </svg>
  );
}

function Tokens({ act }: { act: MotionValue<number> }) {
  const grid = useTransform(act, [0.3, 1], [0, 1], { clamp: true });
  return (
    <div className="tokens">
      <img src="/assets/chip-jul.webp" alt="July image chip" />
      <motion.i style={{ opacity: grid }} />
    </div>
  );
}

function Bar({ k, act, hi }: { k: number; act: MotionValue<number>; hi: boolean }) {
  const s = useTransform(act, [0.2 + k * 0.016, 0.5 + k * 0.016], [0.08, 1], { clamp: true });
  const fill = hi ? PRIMARY : k < 7 ? "#DCE4DF" : k < 14 ? "#C5D3CB" : k < 21 ? "#AABEB3" : "#8EA89A";
  return <motion.rect x={4 + k * 7.6} y={30} width={5} height={120} rx={1.5} fill={fill} style={{ scaleY: s, transformOrigin: "0 150px", transformBox: "fill-box" }} />;
}

function Encoder({ act }: { act: MotionValue<number> }) {
  const hi = new Set([6, 13, 20, 27]);
  return (
    <svg viewBox="0 0 220 160" className="mv" role="img" aria-label="32 transformer blocks; blocks 8, 16, 24 and 32 feed the decoder">
      {Array.from({ length: 28 }, (_, k) => (
        <Bar key={k} k={k} act={act} hi={hi.has(k)} />
      ))}
      <g fontSize="12" fontWeight="600" fill={PRIMARY} textAnchor="middle">
        <text x="55" y="18">8</text>
        <text x="108" y="18">16</text>
        <text x="161" y="18">24</text>
        <text x="212" y="18">32</text>
      </g>
    </svg>
  );
}

function Attention({ act }: { act: MotionValue<number> }) {
  const ws = [1.4, 2, 3.6, 6.4, 7.4, 4.6, 2.4, 1.4];
  const pl = useTransform(act, [0.3, 1], [0, 1], { clamp: true });
  return (
    <svg viewBox="0 0 180 200" className="mv" role="img" aria-label="Eight monthly inputs weighted into one by temporal attention">
      {ws.map((w, k) => (
        <motion.path key={k} d={`M22 ${20 + k * 23} L148 100`} stroke={PRIMARY} strokeWidth={w} strokeLinecap="round" opacity={0.35 + w / 14} style={{ pathLength: pl }} />
      ))}
      {ws.map((_, k) => (
        <circle key={`c${k}`} cx={22} cy={20 + k * 23} r={7.5} fill="#C5D3CB" />
      ))}
      <circle cx={150} cy={100} r={20} fill={PRIMARY} />
    </svg>
  );
}

function PPM() {
  return (
    <svg viewBox="0 0 180 144" className="mv mv-sm" role="img" aria-label="Pyramid pooling at 1, 2, 3 and 6 bins">
      <rect x="6" y="4" width="64" height="64" rx="4" fill="#E3E9E5" />
      <rect x="102" y="4" width="64" height="64" rx="4" fill="#C5D3CB" />
      <path d="M134 4 L134 68 M102 36 L166 36" stroke="#fff" strokeWidth="2" />
      <rect x="6" y="76" width="64" height="64" rx="4" fill="#8EA89A" />
      <path d="M27 76 L27 140 M48 76 L48 140 M6 97 L70 97 M6 118 L70 118" stroke="#fff" strokeWidth="2" />
      <rect x="102" y="76" width="64" height="64" rx="4" fill={PRIMARY} />
      <path d="M113 76 L113 140 M124 76 L124 140 M134 76 L134 140 M145 76 L145 140 M156 76 L156 140 M102 87 L166 87 M102 97 L166 97 M102 108 L166 108 M102 119 L166 119 M102 129 L166 129" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

function Layers({ imgs }: { imgs: string[] }) {
  return (
    <div className="layers">
      {imgs.map((s, k) => (
        <img key={s} src={s} alt="" style={{ top: `${(imgs.length - 1 - k) * 0.7}rem` }} />
      ))}
    </div>
  );
}

function Sharpen({ act }: { act: MotionValue<number> }) {
  const blur = useTransform(act, [0.4, 1], [7, 0], { clamp: true });
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  return <motion.img className="mv-map" src="/assets/yield-chip.webp" alt="30 m yield for the chip, with field detail" style={{ filter }} />;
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
export default function Model({ i }: { i: number }) {
  const { ps } = useStory();
  const p = ps[i];
  const T = TRACKS.model;
  const idx = useIndex(p, T.a, T.b, T.n);
  const a1 = useActive(idx, 1);
  const a2 = useActive(idx, 2);
  const a3 = useActive(idx, 3);
  const a5 = useActive(idx, 5);
  const enc = "Prithvi-EO-2.0";
  return (
    <Panel i={i}>
      <p className="model-sub">
        NASA · IBM, 600 M parameters · Train 2014–2022 · Validate 2023 · Test on unseen years + unseen locations
      </p>
      <HTrack idx={idx} label="Model: six steps from image stack to 30 m yield">
        <div className="hs">
          <Meta k={0} n={T.n} tag="Input" />
          <div className="hs-vis"><Stack /></div>
          <h3 className="hs-title">Image stack</h3>
          <p className="hs-cap">6 bands × 8 months</p>
        </div>

        <div className="hs">
          <Meta k={1} n={T.n} tag={enc} />
          <div className="hs-vis"><Tokens act={a1} /></div>
          <h3 className="hs-title">Patch tokens</h3>
          <p className="hs-cap">16 × 16 per chip · one token per 420 m</p>
        </div>

        <div className="hs">
          <Meta k={2} n={T.n} tag={enc} />
          <div className="hs-vis"><Encoder act={a2} /></div>
          <h3 className="hs-title">Prithvi-EO-2.0 encoder</h3>
          <p className="hs-cap">32 blocks · 600 M parameters · frozen</p>
        </div>

        <div className="hs">
          <Meta k={3} n={T.n} tag={enc} />
          <div className="hs-vis"><Attention act={a3} /></div>
          <h3 className="hs-title">Temporal attention</h3>
          <p className="hs-cap">8 months → 1</p>
        </div>

        <div className="hs">
          <Meta k={4} n={T.n} tag="Decoder" />
          <div className="hs-vis hs-pair">
            <figure>
              <PPM />
              <figcaption>UPerNet decoder<br />pyramid pooling</figcaption>
            </figure>
            <span className="arrow-r" aria-hidden="true" />
            <figure>
              <img className="mv-map coarse" src="/assets/yield-chip.webp" alt="Coarse yield map, smooth at the 420 m token scale" />
              <figcaption>Coarse map<br />420 m detail</figcaption>
            </figure>
          </div>
          <h3 className="hs-title">Decoder → coarse map</h3>
          <p className="hs-cap">Smooth at the 420 m token scale</p>
        </div>

        <div className="hs">
          <Meta k={5} n={T.n} tag="Soil–weather refiner" />
          <div className="hs-vis refiner">
            <div className="ref-in">
              <figure>
                <Layers imgs={["/assets/soil-1.webp", "/assets/soil-2.webp", "/assets/soil-3.webp", "/assets/soil-4.webp"]} />
                <figcaption><b>Soil</b>POLARIS · 30 m</figcaption>
              </figure>
              <figure>
                <Layers imgs={["/assets/wx-1.webp", "/assets/wx-2.webp", "/assets/wx-3.webp"]} />
                <figcaption><b>Weather</b>PRISM · monthly</figcaption>
              </figure>
            </div>
            <div className="ref-ops">
              <span className="op">⊕<small>Concat</small></span>
              <span className="op">⊗<small>FiLM</small></span>
              <span className="ref-out">
                <Sharpen act={a5} />
                <small>30 m yield</small>
              </span>
            </div>
          </div>
          <h3 className="hs-title">Adds within-field detail</h3>
          <p className="hs-cap">Soil joins by concatenation · weather through FiLM (feature-wise linear modulation)</p>
        </div>
      </HTrack>
    </Panel>
  );
}
