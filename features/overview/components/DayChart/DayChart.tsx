"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { ScrollBox } from "@/components/ScrollBox/ScrollBox";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { Trace } from "@/components/TracePath/Trace";
import { TracePath } from "@/components/TracePath/TracePath";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./DayChart.module.css";

/** Width of one day, and where the two charts stand, in the units of the drawing. */
const DAY_WIDTH = 100;
const LINE_BOTTOM = 178;
const BARS_BOTTOM = 262;

/** The height in the drawing for a number of failed payments: 30 of them are 128.6 high. */
const heightOf = (failed: number) => Math.round((LINE_BOTTOM - (failed * 128.6) / 30) * 10) / 10;

type DayChartProps = Pick<Overview, "days"> & {
  /** The lowest and highest number of failures on a normal day. */
  usual: number[];
};

/**
 * Failed payments per day as a line, and successful ones as bars. Moving over the
 * graph, tapping it, or choosing a date below it shows that day.
 */
export function DayChart({ days, usual }: DayChartProps) {
  const [chosen, setChosen] = useState(4);
  const markerRef = useRef<SVGGElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<SVGGElement>(null);
  const day = days[chosen] ?? days[0]!;
  const x = chosen * DAY_WIDTH + DAY_WIDTH / 2;
  const y = heightOf(day.failed);
  const [low = 0, high = 0] = usual;
  const line = days.map(({ failed }, index) => `${index * DAY_WIDTH + 50} ${heightOf(failed)}`).join("L");

  // Set from the browser, because the security policy blocks style attributes in the page.
  useLayoutEffect(() => {
    markerRef.current!.style.transform = `translateX(${x}px)`;
    valueRef.current!.style.transform = `translateY(${y}px)`;
  }, [x, y]);

  // On a phone the graph is wider than its box, so start with the chosen day in the middle.
  useEffect(() => {
    const box = graphRef.current!.parentElement!;
    const { left, width } = markerRef.current!.getBoundingClientRect();
    box.scrollLeft = left + width / 2 - box.getBoundingClientRect().left - box.clientWidth / 2;
  }, []);

  return (
    <Card variant="compact" stack aria-labelledby="days-heading">
      <CardHeading id="days-heading" title="Failed payments doubled on 29 December">
        Move across the graph, or choose a date, to follow the line.
      </CardHeading>
      <p className={styles.day} aria-live="polite">
        <span className={styles.date}>{day.date}</span>
        <StatusChip tone="failed">{day.failed} failed</StatusChip>
        <StatusChip tone="ok">{day.successful} successful</StatusChip>
        <span className={styles.share}>
          {((day.failed / (day.successful + day.failed + day.pending)) * 100).toFixed(1)}% failed
        </span>
      </p>
      <ScrollBox label="Graph of failed payments per day">
        <div ref={graphRef} className={styles.graph}>
          <Trace>
            <svg
              className={styles.drawing}
              viewBox="0 0 700 270"
              role="img"
              aria-label={`Failed payments per day: ${days.map(({ failed }) => failed).join(", ")}. The usual range is ${low} to ${high}.`}
            >
              <defs>
                <linearGradient id="day-area" x1="0" y1="30" x2="0" y2="178" gradientUnits="userSpaceOnUse">
                  <stop className={styles.areaTop} />
                  <stop className={styles.areaBottom} offset="1" />
                </linearGradient>
              </defs>
              {[0, 10, 20, 30].map((failed) => (
                <g key={failed}>
                  <line className={styles.grid} x2="700" y1={heightOf(failed)} y2={heightOf(failed)} />
                  <text className={styles.small} x="2" y={heightOf(failed) - 5}>
                    {failed}
                  </text>
                </g>
              ))}
              <rect className={styles.usual} y={heightOf(high)} width="700" height={heightOf(low) - heightOf(high)} />
              <text className={styles.usualText} x="698" y={heightOf(high) - 7}>
                Usual range, {low} to {high}
              </text>
              <path
                d={`M${line}L${days.length * DAY_WIDTH - 50} ${LINE_BOTTOM}L50 ${LINE_BOTTOM}Z`}
                fill="url(#day-area)"
                data-trace="fade"
                data-delay={0.8}
              />
              <TracePath d={`M${line}`} tone="failed" time={1.5} dots={[{ tone: "light", size: 6, delay: 0, time: 1.5 }]} />
              {days.map(({ date, successful }, index) => (
                <rect
                  key={date}
                  className={styles.bar}
                  x={index * DAY_WIDTH + 33}
                  y={BARS_BOTTOM - successful * 0.4}
                  width="34"
                  height={successful * 0.4}
                  rx="4"
                  data-trace="grow-up"
                  data-delay={0.5 + index * 0.06}
                />
              ))}
              <text className={styles.small} x="2" y="202">
                Successful
              </text>
              <g ref={markerRef} className={styles.marker} transform={`translate(${x})`}>
                <line className={styles.markerLine} y1="14" y2="266" />
                <g ref={valueRef} className={styles.marker} transform={`translate(0 ${y})`}>
                  <circle className={styles.markerRing} r="8" />
                  <text className={styles.markerValue} y="-16">
                    {day.failed}
                  </text>
                </g>
              </g>
              {days.map(({ date }, index) => (
                <rect
                  key={date}
                  className={styles.target}
                  x={index * DAY_WIDTH}
                  width={DAY_WIDTH}
                  height="270"
                  data-day={date}
                  onPointerEnter={() => setChosen(index)}
                  onClick={() => setChosen(index)}
                />
              ))}
            </svg>
          </Trace>
          <div className={styles.dates} role="group" aria-label="Choose a day">
            {days.map(({ date }, index) => (
              <button
                key={date}
                className={styles.dateButton}
                type="button"
                aria-pressed={index === chosen}
                onClick={() => setChosen(index)}
                onFocus={() => setChosen(index)}
              >
                {date}
              </button>
            ))}
          </div>
        </div>
      </ScrollBox>
      <p className={styles.note}>{day.note}</p>
    </Card>
  );
}
