"use client";

import { useEffect, useRef } from "react";

export function AnimatedArea({
  path,
  fill,
  animationKey,
  delayMs = 0,
}: {
  path: string;
  fill: string;
  animationKey: string;
  delayMs?: number;
}) {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const element = pathRef.current;
    if (!element || !path) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      element.style.opacity = "1";
      return;
    }

    element.style.opacity = "0";
    const timeout = window.setTimeout(() => {
      element.style.transition = "opacity 0.8s ease";
      element.style.opacity = "1";
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [path, animationKey, delayMs]);

  if (!path) return null;

  return <path ref={pathRef} d={path} fill={fill} className="project-chart-area" />;
}

export function AnimatedLine({
  path,
  stroke,
  animationKey,
  delayMs = 0,
}: {
  path: string;
  stroke: string;
  animationKey: string;
  delayMs?: number;
}) {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const element = pathRef.current;
    if (!element || !path) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      element.style.strokeDashoffset = "0";
      element.style.opacity = "1";
      return;
    }

    const length = element.getTotalLength();
    element.style.strokeDasharray = `${length}`;
    element.style.strokeDashoffset = `${length}`;
    element.style.opacity = "1";

    const timeout = window.setTimeout(() => {
      element.style.transition = "stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1)";
      element.style.strokeDashoffset = "0";
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [path, animationKey, delayMs]);

  if (!path) return null;

  return (
    <path
      ref={pathRef}
      d={path}
      fill="none"
      stroke={stroke}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="project-chart-line"
    />
  );
}
