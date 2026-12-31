import styles from "./TracePath.module.css";

/** Colours of a line or a dot. */
type Tone = "accent" | "failed" | "branch" | "flow" | "light" | "soft";

type TraceDotProps = {
  /** The path to follow, in the units of the SVG. It ends where the payment stopped. */
  path: string;
  tone: Tone;
  size?: number;
  /** Seconds before it starts, and how long it takes. */
  delay: number;
  time: number;
};

/** A dot that follows a path once. It is invisible before and after. */
export function TraceDot({ path, tone, size = 5, delay, time }: TraceDotProps) {
  return (
    <circle
      className={`${styles.dot} ${styles[tone]}`}
      r={size}
      data-trace="dot"
      data-path={path}
      data-delay={delay}
      data-time={time}
    />
  );
}

type TracePathProps = {
  /** The line, in the units of the SVG. */
  d: string;
  tone: Tone;
  /** Thickness of the line. */
  width?: number;
  delay?: number;
  time?: number;
  /** Dots that follow this line. For a dot that comes from another line, use TraceDot. */
  dots?: Omit<TraceDotProps, "path">[];
};

/**
 * A line that draws itself, with dots that follow it. Use it inside an <svg>
 * inside Trace, which plays it.
 */
export function TracePath({ d, tone, width = 3, delay = 0, time = 1.1, dots = [] }: TracePathProps) {
  return (
    <>
      <path
        className={`${styles.line} ${styles[tone]}`}
        d={d}
        pathLength={1}
        strokeWidth={width}
        data-trace="line"
        data-delay={delay}
        data-time={time}
      />
      {dots.map((dot) => (
        <TraceDot key={dot.delay} path={d} {...dot} />
      ))}
    </>
  );
}
