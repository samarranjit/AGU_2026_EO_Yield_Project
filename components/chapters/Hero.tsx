"use client";
import { motion, useTransform } from "framer-motion";
import { useStory } from "../story-context";

const INTRO =
  "Measured subfield yield data are scarce, and most yield models are never tested beyond the years and places they were trained on. We adapt the Prithvi-EO-2.0 geospatial foundation model to map soybean yield at 30 m from USDA county yields, add a soil–weather refiner to recover the within-field detail lost at its 420 m patch scale, and test transfer to unseen years, new states and measured yield at USDA BARC.";

/** Opening: title card first; one scroll swaps it for the introduction; the next scroll grows the stem. */
export default function Hero() {
  const { ps, flow, scrollToChapter } = useStory();
  const p = ps[0];
  // title card: holds, then lifts away
  const aOpacity = useTransform(p, [0, 0.16, 0.34], [1, 1, 0]);
  const aY = useTransform(p, [0, 0.34], [0, -48]);
  const aVis = useTransform(aOpacity, (o) => (o > 0.01 ? "visible" : "hidden"));
  // introduction: rises in, rests at p = 0.5, leaves as the stem arrives
  const bOpacity = useTransform(p, [0.26, 0.44, 0.74, 0.9], [0, 1, 1, 0]);
  const bY = useTransform(p, [0.26, 0.46, 0.9], [36, 0, -40]);
  const bVis = useTransform(bOpacity, (o) => (o > 0.01 ? "visible" : "hidden"));
  const rule = useTransform(p, [0.3, 0.5], [0, 1]);
  const hint = useTransform(p, [0, 0.12], [1, 0]);

  const title = (
    <motion.div className="hero-a" style={flow ? undefined : { opacity: aOpacity, y: aY, visibility: aVis }}>
      <div className="hero-logos">
        <img src="/assets/logo-txst.png" alt="Texas State University" className="l-txst" />
        <img src="/assets/logo-usda.png" alt="USDA" className="l-usda" />
        <span className="hero-sep" />
        <img src="/assets/logo-agu.png" alt="AGU Annual Meeting, 7–11 December 2026, San Francisco" className="l-agu" />
      </div>
      <p className="hero-badge">Poster IN51C-2048</p>
      <h1 className="hero-title">
        Evaluating Geospatial Foundation Model for <em>Transferable Subfield-Scale</em> Crop Yield Prediction
        <span className="hero-crop">for soybeans</span>
      </h1>
      <p className="hero-authors">
        Samar Ranjit<sup>1</sup>, Eunsang Cho<sup>1</sup>, Simon Kraatz<sup>2</sup>, Martha Anderson<sup>2</sup>, Jisung Chang<sup>2</sup>, Feng Gao<sup>2</sup>,
        Michael Cosh<sup>2</sup>
      </p>
      <ul className="hero-aff">
        <li><sup>1</sup>Texas State University, San Marcos, TX</li>
        <li><sup>2</sup>USDA-ARS Hydrology and Remote Sensing Laboratory, Beltsville, MD</li>
        <li><sup>3</sup>USDA National Agricultural Statistics Service, Washington, DC</li>
      </ul>
      <a className="hero-contact" href="mailto:samarranjit@txstate.edu">samarranjit@txstate.edu</a>
    </motion.div>
  );

  const intro = (
    <motion.div className="hero-b" style={flow ? undefined : { opacity: bOpacity, y: bY, visibility: bVis }}>
      <p className="eyebrow">Introduction</p>
      <motion.i className="hero-rule" style={flow ? undefined : { scaleX: rule }} aria-hidden="true" />
      <p className="hero-intro">{INTRO}</p>
      <button className="btn hero-start" onClick={() => scrollToChapter(1)}>
        Follow the stem <span aria-hidden="true">↓</span>
      </button>
    </motion.div>
  );

  return (
    <section id="hero" tabIndex={flow ? -1 : undefined} className="hero" aria-label="Title and introduction">
      <div className="hero-leaf" aria-hidden="true">
        <svg viewBox="0 0 220 220">
          <use href="#tri" transform="translate(110 190) rotate(-8) scale(2.15)" />
        </svg>
      </div>
      {title}
      {intro}
      {!flow && (
        <motion.div className="hint" style={{ opacity: hint }} aria-hidden="true">
          <i />
          <span className="hint-d">Scroll · one step at a time</span>
          <span className="hint-m">Swipe up · one step at a time</span>
        </motion.div>
      )}
    </section>
  );
}
