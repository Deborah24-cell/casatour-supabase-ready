"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

type StatIcon = "destination" | "professional" | "experience" | "language";

export type AnimatedStat = {
  value: number;
  suffix?: string;
  label: string;
  icon: StatIcon;
};

function StatIconGraphic({ name }: { name: StatIcon }) {
  const paths: Record<StatIcon, ReactNode> = {
    destination: (
      <>
        <path d="M19 10.2c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2.3" />
      </>
    ),
    professional: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 20v-1.2A5.5 5.5 0 0 1 9 13.3h1" />
        <path d="m14 17 2 2 4.5-5" />
      </>
    ),
    experience: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" />
      </>
    ),
    language: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.5 12h17M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z" />
      </>
    ),
  };

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function AnimatedValue({ value, suffix = "" }: Pick<AnimatedStat, "value" | "suffix">) {
  const [current, setCurrent] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setCurrent(value);
      return;
    }

    let frame = 0;
    const animate = (startTime: number) => {
      const duration = 1200;
      const tick = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        setCurrent(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animate(performance.now());
      },
      { threshold: 0.65 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span
        ref={elementRef}
        aria-hidden="true"
        className="inline-block min-w-[4ch] tabular-nums"
      >
        {current}
        {suffix}
      </span>
    </>
  );
}

export function AnimatedStats({ stats }: { stats: AnimatedStat[] }) {
  return (
    <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          data-reveal
          className="group flex items-center gap-3 rounded-2xl border border-encre/8 bg-surface/75 px-3 py-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-vert/20 hover:shadow-md sm:px-4"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sauge text-vert transition-transform duration-300 group-hover:scale-105">
            <StatIconGraphic name={stat.icon} />
          </span>
          <div className="min-w-0">
            <dt className="font-display text-2xl leading-none text-vert sm:text-[1.75rem]">
              <AnimatedValue value={stat.value} suffix={stat.suffix} />
            </dt>
            <dd className="mt-1.5 text-[0.6875rem] leading-snug text-encre/60 sm:text-xs">
              {stat.label}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
