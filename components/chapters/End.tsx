"use client";
import { motion, useTransform } from "framer-motion";
import { CHAPTERS } from "@/lib/story";
import { useStory } from "../story-context";

/** Two closing steps: the conclusion on its own, then contact and acknowledgement. */
export default function End() {
  const { ps, scrollToChapter, flow } = useStory();
  const p = ps[CHAPTERS.length - 1];
  // conclusion: rests at p = 0.4, then lifts away
  const aO = useTransform(p, [0.12, 0.32, 0.52, 0.64], [0, 1, 1, 0]);
  const aY = useTransform(p, [0.12, 0.34, 0.64], [24, 0, -36]);
  const aV = useTransform(aO, (o) => (o > 0.01 ? "visible" : "hidden"));
  // contact and acknowledgement: rests at p = 0.82
  const bO = useTransform(p, [0.58, 0.76], [0, 1]);
  const bY = useTransform(p, [0.58, 0.78], [36, 0]);
  const bV = useTransform(bO, (o) => (o > 0.01 ? "visible" : "hidden"));

  return (
    <section id="end" tabIndex={flow ? -1 : undefined} className="end" aria-label="Conclusion, contact and acknowledgement">
      <motion.div className="end-card conclusion" style={flow ? undefined : { opacity: aO, y: aY, visibility: aV }}>
        <p className="eyebrow">Conclusion</p>
        <h2>
          Prithvi-EO outperforms XGBoost in unseen years, soil–weather integration improves spatial transfer, and refinement with measured yield data increases
          BARC R² from <span className="from">0.13</span> to <span className="to">0.57</span>.
        </h2>
      </motion.div>

      <motion.div className="end-card contact" style={flow ? undefined : { opacity: bO, y: bY, visibility: bV }}>
        <p className="eyebrow">Contact</p>
        <a className="end-mail" href="mailto:samarranjit@txstate.edu">samarranjit@txstate.edu</a>
        <p className="end-id">AGU Annual Meeting 2026 · Poster IN51C-2048</p>
        <p className="eyebrow ack-h">Acknowledgement</p>
        <p className="end-ack">
          This research is supported by the U.S. Department of Agriculture’s Agricultural Research Service (USDA ARS) under Agreement Number 58-8042-4-179.
        </p>
        <div className="end-row">
          <div className="end-logos">
            <img src="/assets/logo-txst.png" alt="Texas State University" />
            <img src="/assets/logo-usda.png" alt="USDA" />
          </div>
          <button className="btn" onClick={() => scrollToChapter(0)}>
            Back to the start <span aria-hidden="true">↑</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
