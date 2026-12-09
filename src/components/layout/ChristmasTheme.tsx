"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotionPreference } from "../ui/useReducedMotionPreference";
import styles from "./ChristmasTheme.module.css";

const parisDate = new Intl.DateTimeFormat("en", {
  timeZone: "Europe/Paris",
  month: "numeric",
  day: "numeric",
});

function isChristmas(date: Date) {
  const parts = parisDate.formatToParts(date);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return month === 12 || (month === 1 && day <= 5);
}

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function flakeStyle(position: number, size: number, index: number) {
  return {
    "--x": `${position}%`,
    "--size": `${size}px`,
    "--time": `${14 + (index * 7) % 12}s`,
    "--delay": `-${2 + (index * 11) % 24}s`,
    "--sway": `${(20 + index % 5 * 5) * (index % 2 ? -1 : 1)}px`,
    "--opacity": 0.45 + (index % 5) * 0.1,
  } as CSSProperties;
}

const positions = [
  9, 47, 22, 79, 63, 91, 33, 54, 15, 70, 5, 41, 28, 57, 84, 98, 26, 85, 59,
  37, 74, 30, 67, 94, 12, 3, 51, 77, 18, 35, 64, 72, 96, 88, 46,
];
const sizes = [
  8, 6, 7, 9, 5, 7, 3, 8, 6, 9, 5, 7, 5, 6, 4, 4, 6, 5, 4,
  5, 6, 8, 4, 6, 5, 7, 6, 5, 4, 5, 9, 4, 8, 5, 7,
];
const regularFlakes = positions.map((position, index) => flakeStyle(position, sizes[index], index));
const showerFlakeIndexOffset = 22;

function GlassImpact({ large = false }: { large?: boolean }) {
  const id = useId();
  const snow = `url(#${id}-snow)`;
  const trail = `url(#${id}-trail)`;

  return (
    <svg
      className={large ? `${styles.impact} ${styles.largeImpact}` : styles.impact}
      viewBox="0 0 30 30"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${id}-snow`}>
          <stop offset=".35" stopColor="#f8fcfb" />
          <stop offset="1" stopColor="#a8c0b9" />
        </radialGradient>
        <linearGradient id={`${id}-trail`} x2="0%" y2="100%">
          <stop stopColor="#bdcfc9" stopOpacity=".2" />
          <stop offset=".75" stopColor="#91b3a8" stopOpacity=".58" />
          <stop offset="1" stopColor="#b0ccc4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle className={`${styles.part} ${styles.incoming}`} cx="15" cy="15" r="7" fill={snow} stroke="#92b1a7" strokeWidth=".7" />
      <g className={`${styles.part} ${styles.splash}`} fill={snow} stroke="#9bb8ae" strokeWidth=".65">
        <path d="M5 17C3 13 9 12 10 9C12 5 17 7 19 10C21 13 26 12 25 16C24 20 20 19 18 21C15 24 11 22 9 20C7 20 5 19 5 17Z" />
        <circle cx="3" cy="9" r="2" />
        <circle cx="23" cy="5" r="2.2" />
        <circle cx="28" cy="19" r="1.7" />
        <circle cx="7" cy="25" r="1.5" />
      </g>
      <path className={`${styles.part} ${styles.trail}`} d="M14 15Q19 27 16 42Q15 53 19 72Q13 75 13 64Q11 55 13 43Q15 29 14 15Z" fill={trail} />
      <path className={`${styles.part} ${styles.runoff}`} d="M15 10C15 14 20 18 20 22A5 5 0 1 1 10 22C10 18 14 14 15 10Z" fill={snow} stroke="#9bb8ae" strokeWidth=".65" />
    </svg>
  );
}

function ChristmasSnow() {
  const layer = useRef<HTMLDivElement>(null);
  const [shower, setShower] = useState<{ duration: number; flakes: CSSProperties[] } | null>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;

    let remaining: number | null = randomBetween(5000, 9000);
    let deadline = 0;
    let timer: number | undefined;

    function scheduleShower() {
      if (remaining === null || document.hidden) return;

      deadline = performance.now() + remaining;
      timer = window.setTimeout(() => {
        timer = undefined;
        remaining = null;
        setShower({
          duration: randomBetween(8000, 10000),
          flakes: Array.from({ length: Math.round(randomBetween(15, 22)) }, (_, index) =>
            flakeStyle(randomBetween(2, 98), randomBetween(3, 7), index + showerFlakeIndexOffset),
          ),
        });
      }, remaining);
    }

    function onVisibilityChange() {
      element?.toggleAttribute("data-paused", document.hidden);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, deadline - performance.now());
      }
      scheduleShower();
    }

    function onAnimationEnd(event: AnimationEvent) {
      if (!(event.target instanceof HTMLElement) || !event.target.classList.contains(styles.shower)) return;

      setShower(null);
      remaining = randomBetween(20000, 42000);
      scheduleShower();
    }

    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    element.addEventListener("animationend", onAnimationEnd);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      element.removeEventListener("animationend", onAnimationEnd);
    };
  }, []);

  return (
    <div ref={layer} className={styles.snow} aria-hidden="true">
      <div className={styles.flakes}>
        {regularFlakes.map((style, index) => <span key={index} className={styles.flake} style={style} />)}
      </div>
      {shower && (
        <div className={styles.shower} style={{ animationDuration: `${shower.duration}ms` }}>
          {shower.flakes.map((style, index) => <span key={index} className={styles.flake} style={style} />)}
        </div>
      )}
      <GlassImpact />
      <GlassImpact large />
    </div>
  );
}

export default function ChristmasTheme() {
  const [active, setActive] = useState(false);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    let timer: number | undefined;
    const preview = process.env.NODE_ENV === "development"
      ? new URLSearchParams(window.location.search).get("christmasDate")
      : null;
    const previewDate = preview && /^\d{4}-\d{2}-\d{2}$/.test(preview) ? new Date(`${preview}T12:00:00Z`) : null;

    function updateSeason() {
      window.clearTimeout(timer);
      const now = new Date();
      const today = previewDate && !Number.isNaN(previewDate.getTime()) ? previewDate : now;
      const inSeason = isChristmas(today);
      document.body.toggleAttribute("data-christmas", inSeason);
      setActive(inSeason);

      // Paris midnight falls on a UTC minute boundary, so check at the start of each minute.
      if (!document.hidden) timer = window.setTimeout(updateSeason, 60000 - now.getTime() % 60000);
    }

    timer = window.setTimeout(updateSeason, 0);
    document.addEventListener("visibilitychange", updateSeason);
    window.addEventListener("pageshow", updateSeason);
    window.addEventListener("focus", updateSeason);
    return () => {
      window.clearTimeout(timer);
      document.body.removeAttribute("data-christmas");
      document.removeEventListener("visibilitychange", updateSeason);
      window.removeEventListener("pageshow", updateSeason);
      window.removeEventListener("focus", updateSeason);
    };
  }, []);

  return active && !reducedMotion ? <ChristmasSnow /> : null;
}
