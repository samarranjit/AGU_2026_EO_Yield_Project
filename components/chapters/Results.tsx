"use client";
import { MotionValue, motion, useTransform } from "framer-motion";
import barc from "@/lib/barc.json";
import { STATS, TRACKS } from "@/lib/story";
import Panel from "../Panel";
import { HTrack, useActive, useIndex } from "../Pager";
import { CountUp, Grow } from "../kit";
import { useStory } from "../story-context";

/* --------------------------------------------------------------- shared pieces */
const QUESTIONS = [
  { q: "Q1", tag: "Unseen years", text: "Can it predict years it has never seen?" },
  { q: "Q2", tag: "New states", text: "Does it transfer to states it was never trained on?" },
  { q: "Q3", tag: "Measured yield", text: "Does it capture yield measured in the field?" },
];

function Head({ k, n, qi }: { k: number; n: number; qi: number }) {
  const Q = QUESTIONS[qi];
  return (
    <>
      <p className="hs-meta">
        <b>{Q.q}</b>
        <span>{Q.tag}</span>
        <em>{String(k + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</em>
      </p>
      <h3 className="q">{Q.text}</h3>
    </>
  );
}

/** fades and lifts its content in as the slide arrives */
function In({ act, children, className, delay = 0 }: { act: MotionValue<number>; children: React.ReactNode; className?: string; delay?: number }) {
  const opacity = useTransform(act, [0.3 + delay, 0.85 + delay], [0, 1], { clamp: true });
  const y = useTransform(act, [0.3 + delay, 0.85 + delay], [10, 0], { clamp: true });
  return <motion.div className={className} style={{ opacity, y }}>{children}</motion.div>;
}

/* --------------------------------------------------------------- Q1 · unseen years */
const LABELS = [
  { k: "MN", x: 0.19, y: 0.28 },
  { k: "IA", x: 0.27, y: 0.555 },
  { k: "IL", x: 0.6, y: 0.63 },
  { k: "IN", x: 0.855, y: 0.68 },
];

function MapSlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={0} />
      <In act={act} className="r-map">
        <div className="r-map-frame">
          <img src="/assets/yield-map-2024.webp" alt="Predicted 2024 soybean yield at 30 m across Minnesota, Iowa, Illinois and Indiana" />
          {LABELS.map((l) => (
            <span key={l.k} className="state" style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%` }}>{l.k}</span>
          ))}
        </div>
      </In>
      <In act={act} delay={0.08} className="u-key">
        <div className="ramp-key">
          <b>Predicted yield 2024 (bu/ac)</b>
          <i className="ramp" />
          <span><em>40</em><em>50</em><em>60</em><em>70+</em></span>
        </div>
        <figure className="md">
          <img src="/assets/maryland-2024.webp" alt="Maryland predicted 2024 yield with the BARC site starred" />
          <figcaption>Maryland · <span className="copper">★ BARC</span></figcaption>
        </figure>
      </In>
    </div>
  );
}

function YearsSlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  const { compact } = useStory();
  const { y2024, y2025 } = STATS.unseen;
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={0} />
      <In act={act} className="r2-table">
        <table>
          <thead>
            <tr><th scope="col">Pixel R²</th><th scope="col">Prithvi-EO + soil &amp; weather</th><th scope="col">XGBoost</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">2024</th><td className="win"><CountUp v={act} value={y2024.r2} /></td><td>{y2024.xgb.toFixed(2)}</td></tr>
            <tr><th scope="row">2025</th><td className="win"><CountUp v={act} value={y2025.r2} /></td><td>{y2025.xgb.toFixed(2)}</td></tr>
          </tbody>
        </table>
      </In>
      <In act={act} delay={0.08} className="sc-pair">
        {[
          { y: 2024, s: y2024 },
          { y: 2025, s: y2025 },
        ].map(({ y, s }) => (
          <figure key={y} className="sc">
            <img src={compact ? `/assets/scatter-${y}-m.webp` : `/assets/scatter-${y}.webp`} alt={`Predicted versus label yield, ${y}`} />
            <figcaption className="sc-h"><b>{y}</b><span className="sc-r2">R² {s.r2.toFixed(2)}</span><span>MAE {s.mae} bu/ac</span></figcaption>
          </figure>
        ))}
      </In>
      <p className="note">Leave-year-out: each test year was not used in training.</p>
    </div>
  );
}

/* --------------------------------------------------------------- Q2 · new states */
type Row = { r2: number; mae: number };

function StatesSlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  const { ohio, sd } = STATS.states;
  const rows: [string, Row, Row, boolean][] = [
    ["XGBoost", ohio.xgb, sd.xgb, false],
    ["Prithvi-EO, imagery only", ohio.pe, sd.pe, false],
    ["Prithvi-EO + soil & weather", ohio.sw, sd.sw, true],
  ];
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={1} />
      <In act={act} className="s-maps">
        <figure className="s-map"><img src="/assets/ohio-2024.webp" alt="Ohio 2024 predicted soybean yield" /><figcaption>Ohio 2024</figcaption></figure>
        <figure className="s-map"><img src="/assets/south-dakota-2024.webp" alt="South Dakota 2024 predicted soybean yield" /><figcaption>South Dakota 2024</figcaption></figure>
      </In>
      <In act={act} delay={0.08} className="s-table">
        <p className="takeaway">Soil + weather beats imagery-only in every year</p>
        <table>
          <thead>
            <tr><th scope="col">Mean pixel R²</th><th scope="col">Ohio<small>{ohio.years}</small></th><th scope="col">South Dakota<small>{sd.years}</small></th></tr>
          </thead>
          <tbody>
            {rows.map(([name, oh, s, main]) => (
              <tr key={name} className={main ? "main" : ""}>
                <th scope="row">{name}</th>
                <td>{main ? <CountUp v={act} value={oh.r2} /> : oh.r2.toFixed(2)}<small>MAE {oh.mae.toFixed(1)}</small></td>
                <td>{main ? <CountUp v={act} value={s.r2} /> : s.r2.toFixed(2)}<small>MAE {s.mae.toFixed(1)}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </In>
      <p className="note">Both states never used in training · MAE in bu/ac</p>
    </div>
  );
}

function CountySlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={1} />
      <In act={act} className="county">
        <p className="county-h"><b>County yield: predicted vs NASS</b><span>2024 · one point per county</span></p>
        <img src="/assets/county-2024.webp" alt="Predicted county mean yield versus NASS reported yield, 2024, for the five trained states, Ohio and South Dakota" />
      </In>
      <In act={act} delay={0.08} className="cstats">
        {STATS.county.map((c) => (
          <div key={c.key} className="cstat" style={{ ["--t" as string]: c.color }}>
            <p className="cname"><i aria-hidden="true">{c.mark}</i>{c.key === "five" ? "5 states" : c.name}<span>{c.sub}</span></p>
            <p className="cnum"><CountUp v={act} value={c.r2} /><small>R²</small></p>
            <p className="cmeta">MAE {c.mae.toFixed(1)} bu/ac<br />{c.n} counties</p>
          </div>
        ))}
      </In>
    </div>
  );
}

/* --------------------------------------------------------------- Q3 · measured yield */
const STYLE: Record<string, { col: string; ink: string; bold: boolean }> = {
  xgb: { col: "#E4DED1", ink: "#4F5B54", bold: false },
  pe0: { col: "#CFC6B3", ink: "#4F5B54", bold: false },
  sw0: { col: "#B7AD97", ink: "#4F5B54", bold: false },
  ref: { col: "#8EA89A", ink: "#15201A", bold: true },
  swref: { col: "#1E4636", ink: "#1E4636", bold: true },
};
const STRATEGY = [
  ["Zero-shot", "No training on measured yield"],
  ["Refiner", "Learns local yield variability from measured data"],
  ["Soil + weather", "Environment-informed spatial refinement"],
];

function Dot({ x, k, v }: { x: number; k: number; v: MotionValue<number> }) {
  const s = useTransform(v, [0.55 + k * 0.04, 0.7 + k * 0.04], [0, 1], { clamp: true });
  return <motion.i className="bdot" style={{ left: `${x * 100}%`, top: `${26 + ((k * 37) % 48)}%`, scale: s }} />;
}

function BarcSlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={2} />
      <In act={act} className="strategy">
        <dl>
          {STRATEGY.map(([a, b]) => (
            <div key={a}><dt>{a}</dt><dd>{b}</dd></div>
          ))}
        </dl>
      </In>
      <div className="b-chart" role="img" aria-label="Mean correlation R² on measured BARC yield, 2016 to 2024, for five methods">
        {barc.map((r) => {
          const st = STYLE[r.key];
          return (
            <div key={r.key} className={`brow ${st.bold ? "bold" : ""}`}>
              <p className="bline"><span style={{ color: st.ink }}>{r.name}</span><small>MAE {r.mae}</small></p>
              <div className="btrack">
                <Grow v={act} className="bfill" style={{ width: `${r.mean * 100}%`, background: st.col }} />
                {r.r2.map((x, j) => <Dot key={j} x={x} k={j} v={act} />)}
              </div>
              <b className="bval" style={{ color: st.ink }}><CountUp v={act} value={r.mean} /></b>
            </div>
          );
        })}
        <p className="b-axis"><span>0</span><span>0.5</span><span>1.0</span></p>
      </div>
      <p className="note">Bar = mean R² 2016–2024 · dots = each held-out year · MAE in bu/ac</p>
    </div>
  );
}

function JumpSlide({ act, k, n }: { act: MotionValue<number>; k: number; n: number }) {
  return (
    <div className="hs rs">
      <Head k={k} n={n} qi={2} />
      <In act={act} className="callout">
        <p className="eyebrow">Refinement with measured yield</p>
        <p className="jump">
          <span className="from">0.13</span>
          <span className="to-arrow" aria-hidden="true">→</span>
          <span className="to"><CountUp v={act} value={0.57} /></span>
        </p>
        <p className="callout-sub">BARC R², Prithvi-EO zero-shot → Prithvi-EO + soil &amp; weather refiner · best in 8 of 9 years</p>
      </In>
      <In act={act} delay={0.08} className="fields-card">
        <img src="/assets/barc-fields.webp" alt="BARC fields with measured yield-monitor data" />
        <p className="cap"><b>BARC fields, Maryland</b> Measured yield-monitor data</p>
      </In>
      <p className="note">Every pixel, each leave-one-year-out fold, 2016–2024</p>
    </div>
  );
}

/* --------------------------------------------------------------- chapter */
export default function Results({ i }: { i: number }) {
  const { ps } = useStory();
  const T = TRACKS.results;
  const idx = useIndex(ps[i], T.a, T.b, T.n);
  const a0 = useActive(idx, 0);
  const a1 = useActive(idx, 1);
  const a2 = useActive(idx, 2);
  const a3 = useActive(idx, 3);
  const a4 = useActive(idx, 4);
  const a5 = useActive(idx, 5);
  return (
    <Panel i={i}>
      <HTrack idx={idx} label="Results: three questions, two slides each">
        <MapSlide act={a0} k={0} n={T.n} />
        <YearsSlide act={a1} k={1} n={T.n} />
        <StatesSlide act={a2} k={2} n={T.n} />
        <CountySlide act={a3} k={3} n={T.n} />
        <BarcSlide act={a4} k={4} n={T.n} />
        <JumpSlide act={a5} k={5} n={T.n} />
      </HTrack>
    </Panel>
  );
}
