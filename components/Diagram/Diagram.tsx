import type { ReactNode } from "react";
import { ScrollBox } from "../ScrollBox/ScrollBox";
import styles from "./Diagram.module.css";

type DiagramProps = {
  /** Says in words what the picture shows. */
  label: string;
  width: number;
  height: number;
  /** The narrowest it gets before it scrolls in its own box, so the text stays readable on a phone. */
  size: "medium" | "large";
  children: ReactNode;
};

/** The frame of an SVG diagram. */
export function Diagram({ label, width, height, size, children }: DiagramProps) {
  return (
    <ScrollBox label="Diagram">
      <svg
        className={`${styles.diagram} ${styles[size]}`}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
      >
        {children}
      </svg>
    </ScrollBox>
  );
}

type DiagramBoxProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  note: string;
  /** A large number above the title. */
  value?: number;
  /** Larger text, for the places PayTrace talks to. */
  large?: boolean;
  /** Purple, for PayTrace itself or the table everything leads to. */
  main?: boolean;
  /** Seconds before it appears. */
  delay?: number;
};

/** A box with a title and a note, for the places in a diagram. */
export function DiagramBox({ x, y, width, height, title, note, value, large = false, main, delay }: DiagramBoxProps) {
  const left = x + (large || value !== undefined ? 20 : 16);
  const middle = y + height / 2;
  return (
    <g className={large ? styles.largeText : undefined} data-trace={delay === undefined ? undefined : "fade"} data-delay={delay}>
      <rect className={main ? styles.mainBox : styles.box} x={x} y={y} width={width} height={height} rx={14} />
      {value !== undefined && (
        <text className={styles.value} x={left} y={y + 42}>
          {value}
        </text>
      )}
      <text className={styles.title} x={left} y={value === undefined ? middle - 5 : y + 68}>
        {title}
      </text>
      <text className={styles.note} x={left} y={value === undefined ? middle + (large ? 19 : 16) : y + 89}>
        {note}
      </text>
    </g>
  );
}
