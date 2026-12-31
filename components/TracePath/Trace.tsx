"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Trace.module.css";

type TraceProps = {
  /** Raise this number to play the animation again. */
  run?: number;
  children: ReactNode;
};

/**
 * Plays the animation of everything inside it: once when it comes into view, and
 * again each time run changes. Parts say what they do with data-trace:
 *
 * - "line" draws itself, and "dot" follows the path in data-path
 * - "pop" grows from its middle, "halo" spreads out three times, "fade" appears
 * - "grow-right", "grow-down" and "grow-up" stretch from one side
 *
 * data-delay and data-time are seconds. The security policy blocks style
 * attributes in the page, so this component sets those values from the browser.
 *
 * Before it plays, without JavaScript and with reduced motion, everything is
 * already in its finished state.
 */
export function Trace({ run = 0, children }: TraceProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold: 0.12 },
    );
    observer.observe(areaRef.current!);
    return () => observer.disconnect();
  }, []);

  // Before the first paint of each run, so no part starts at the wrong time.
  useLayoutEffect(() => {
    for (const part of areaRef.current!.querySelectorAll<HTMLElement | SVGElement>("[data-trace]")) {
      const { delay, time, path } = part.dataset;
      if (delay) part.style.animationDelay = `${delay}s`;
      if (time) part.style.animationDuration = `${time}s`;
      if (path) part.style.setProperty("offset-path", `path("${path}")`);
    }
  }, [run]);

  return (
    <div ref={areaRef} className={seen ? `${styles.area} ${styles.play}` : styles.area} data-playing={seen}>
      {/* A new key builds the parts again, which starts their animations again. */}
      <Fragment key={run}>{children}</Fragment>
    </div>
  );
}
