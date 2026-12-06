"use client";
import Panel from "../Panel";
import { Reveal, useBeat } from "../kit";
import { useStory } from "../story-context";

const ITEMS = [
  { t: "Corn & wheat", s: "Same pipeline, new crops" },
  { t: "More states", s: "Beyond the Corn Belt" },
  { t: "Measured yield", s: "To train field-level detail" },
  { t: "Spatial validation", s: "More held-out regions" },
];

function Item({ k, p }: { k: number; p: ReturnType<typeof useStory>["ps"][number] }) {
  const v = useBeat(p, 0.34 + k * 0.1, 0.48 + k * 0.1);
  const it = ITEMS[k];
  return (
    <Reveal v={v} dy={18} className="ni">
      <div className="ni-num">{String(k + 1).padStart(2, "0")}</div>
      <b>{it.t}</b>
      <span>{it.s}</span>
    </Reveal>
  );
}

export default function Next({ i }: { i: number }) {
  const { ps } = useStory();
  const p = ps[i];
  return (
    <Panel i={i}>
      <div className="next">
        {ITEMS.map((_, k) => (
          <Item key={k} k={k} p={p} />
        ))}
      </div>
    </Panel>
  );
}
