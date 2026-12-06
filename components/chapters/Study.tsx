"use client";
import Panel from "../Panel";
import { Reveal, useBeat } from "../kit";
import { useStory } from "../story-context";

export default function Study({ i }: { i: number }) {
  const { ps, compact } = useStory();
  const p = ps[i];
  const map = useBeat(p, 0.32, 0.46);
  const l1 = useBeat(p, 0.44, 0.54);
  const l2 = useBeat(p, 0.5, 0.6);
  const l3 = useBeat(p, 0.56, 0.66);
  const fields = useBeat(p, 0.64, 0.82);
  return (
    <Panel i={i}>
      <div className="study">
        <Reveal v={map} className="study-map">
          <img src={compact ? "/assets/conus-m.webp" : "/assets/conus.webp"} alt="Map of the contiguous US: training states in green, unseen test states Ohio and South Dakota in copper, BARC starred in Maryland" />
        </Reveal>
        <ul className="study-legend">
          <Reveal v={l1} dx={-10}>
            <li><i className="sw trained" /><span><b>Trained states</b>IA · IL · IN · MN · MD</span></li>
          </Reveal>
          <Reveal v={l2} dx={-10}>
            <li><i className="sw unseen" /><span><b>Unseen test states</b>OH · SD</span></li>
          </Reveal>
          <Reveal v={l3} dx={-10}>
            <li><i className="sw star">★</i><span><b>BARC</b>Measured-yield validation site, Maryland</span></li>
          </Reveal>
        </ul>
        <Reveal v={fields} className="fields-card">
          <img src="/assets/barc-fields.webp" alt="BARC soybean fields with measured yield-monitor data" />
          <p className="cap"><b>BARC fields, Maryland</b> Measured yield-monitor data (2017)</p>
        </Reveal>
      </div>
    </Panel>
  );
}
