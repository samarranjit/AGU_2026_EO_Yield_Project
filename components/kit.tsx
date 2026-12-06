"use client";
import { MotionValue, motion, useTransform } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { useStory } from "./story-context";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/** 0..1 over [a,b] of a chapter's local progress */
export function useBeat(p: MotionValue<number>, a: number, b: number) {
  return useTransform(p, [a, b], [0, 1], { clamp: true });
}

type RevealProps = {
  v: MotionValue<number>;
  dy?: number;
  dx?: number;
  scale?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function Reveal({ v, dy = 16, dx = 0, scale = 1, className, style, children }: RevealProps) {
  const opacity = useTransform(v, [0, 0.55, 1], [0, 1, 1]);
  const y = useTransform(v, [0, 1], [dy, 0]);
  const x = useTransform(v, [0, 1], [dx, 0]);
  const s = useTransform(v, [0, 1], [scale, 1]);
  return (
    <motion.div className={className} style={{ opacity, y, x, scale: s, ...style }}>
      {children}
    </motion.div>
  );
}

export function CountUp({
  value,
  decimals = 2,
  v,
  prefix = "",
  suffix = "",
}: {
  value: number;
  decimals?: number;
  v: MotionValue<number>;
  prefix?: string;
  suffix?: string;
}) {
  const text = useTransform(v, (t) => `${prefix}${(value * easeOut(t)).toFixed(decimals)}${suffix}`);
  return <motion.span>{text}</motion.span>;
}

/** horizontal bar that grows with v */
export function Grow({
  v,
  className,
  style,
}: {
  v: MotionValue<number>;
  className?: string;
  style?: CSSProperties;
}) {
  const scaleX = useTransform(v, (t) => easeOut(t));
  return <motion.div className={className} style={{ ...style, scaleX, transformOrigin: "0 50%" }} />;
}

/** Image that drifts slowly inside its frame — no Ken Burns zoom. */
export function ParallaxImg({
  src,
  alt,
  p,
  range = [0.3, 0.86],
  amp = 14,
  scale = 1.07,
  className,
  style,
}: {
  src: string;
  alt: string;
  p: MotionValue<number>;
  range?: [number, number];
  amp?: number;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { flow } = useStory();
  const y = useTransform(p, range, [amp * 0.16, -amp * 0.4]);
  return (
    <div className={`pimg ${className ?? ""}`} style={style}>
      <motion.img src={src} alt={alt} style={flow ? undefined : { y, scale }} />
    </div>
  );
}
