"use client";

import { useEffect, useRef, useState } from "react";

type CountUpValueProps = {
  value: string;
  className?: string;
  durationMs?: number;
};

function parseCountValue(value: string) {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  return { target: Number(match[1]), suffix: match[2] ?? "" };
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function CountUpValue({ value, className, durationMs = 1400 }: CountUpValueProps) {
  const parsed = parseCountValue(value);
  const ref = useRef<HTMLParagraphElement>(null);
  const [display, setDisplay] = useState(parsed ? `0${parsed.suffix}` : value);

  useEffect(() => {
    const next = parseCountValue(value);
    if (!next) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;

      if (prefersReducedMotion()) {
        setDisplay(`${next.target}${next.suffix}`);
        return;
      }

      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1);
        const current = Math.round(next.target * easeOutCubic(progress));
        setDisplay(`${current}${next.suffix}`);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        }
      };

      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [durationMs, value]);

  return (
    <p ref={ref} className={className}>
      {display}
    </p>
  );
}
