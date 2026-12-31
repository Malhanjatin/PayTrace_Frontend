"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Spinner } from "@/components/Spinner/Spinner";
import { StatCards } from "@/components/StatCards/StatCards";
import { ToggleButton } from "@/components/ToggleButton/ToggleButton";
import { TraceCard } from "@/components/TraceCard/TraceCard";
import { formatRupees } from "@/lib/formatRupees";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";
import type { Overview } from "@/lib/server/sample-data";
import { useTimers } from "@/lib/useTimers";
import { FlowDiagram } from "../FlowDiagram/FlowDiagram";
import styles from "./OverviewBoard.module.css";

type OverviewBoardProps = Pick<Overview, "totals" | "flow"> & {
  companyName: string;
  /** The AI summary. The server builds it, and it sits between the title and the totals. */
  children: ReactNode;
};

/** Milliseconds that the totals take to count up. */
const COUNT_TIME = 500;

/** Writes a share as a percentage with one decimal, such as 87.0%. */
const share = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`;

/**
 * The top of the overview: title, totals, and the path of the money. These share
 * one component because "Check again" and the period change more than one of them.
 *
 * "Check again" only plays the check. No data is read again.
 */
export function OverviewBoard({ totals, flow, companyName, children }: OverviewBoardProps) {
  const [period, setPeriod] = useState<"today" | "last7Days">("last7Days");
  /** How far the totals have counted up, from 0 to 1. */
  const [progress, setProgress] = useState(1);
  const [check, setCheck] = useState<"before" | "running" | "done">("before");
  const [run, setRun] = useState(0);
  const frame = useRef(0);
  const plan = useTimers();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const total = totals[period];
  const intro = {
    before: `${companyName}. Last checked at 10:20, 2 minutes ago.`,
    running: "Comparing the shop with the gateway.",
    done: "Checked just now. No new problems found.",
  }[check];

  /** Shows the totals of another period and counts them up. */
  function choosePeriod(next: typeof period) {
    cancelAnimationFrame(frame.current);
    setPeriod(next);
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }
    const start = performance.now();
    /** Draws one frame: fast at first, then slower. */
    const count = (now: number) => {
      const part = Math.min(1, Math.max(0, now - start) / COUNT_TIME);
      setProgress(1 - (1 - part) ** 3);
      if (part < 1) frame.current = requestAnimationFrame(count);
    };
    setProgress(0);
    frame.current = requestAnimationFrame(count);
  }

  /** Plays the check, then the path of the money again. */
  function checkAgain() {
    if (check === "running") return;
    setCheck("running");
    plan([
      [
        1800,
        () => {
          setCheck("done");
          setRun((last) => last + 1);
        },
      ],
    ]);
  }

  return (
    <>
      <PageTitle
        title={`${flow.stopped} payments arrived.`}
        accent={`${flow.stopped} orders never moved.`}
        actions={
          <>
            <div className={styles.period} role="group" aria-label="Period for totals">
              <ToggleButton pressed={period === "today"} onClick={() => choosePeriod("today")}>
                Today
              </ToggleButton>
              <ToggleButton pressed={period === "last7Days"} onClick={() => choosePeriod("last7Days")}>
                Last 7 days
              </ToggleButton>
            </div>
            <Button variant="secondary" size="fit" onClick={checkAgain}>
              {check === "running" && <Spinner />}
              {check === "running" ? "Checking" : "Check again"}
            </Button>
          </>
        }
      >
        <p aria-live="polite">{intro}</p>
      </PageTitle>
      {children}
      <StatCards
        label="Totals"
        items={[
          {
            label: "Paid, but order pending",
            value: String(flow.stopped),
            note: `${formatRupees(flow.stoppedAmountInr)} waiting to be fixed`,
            problem: true,
          },
          {
            label: "Successful amount",
            value: formatRupees(total.successfulAmountInr * progress),
            note: `${formatRupees(total.successfulAmountInr / total.successful)} average payment`,
          },
          {
            label: "Successful payments",
            value: String(Math.round(total.successful * progress)),
            note: `${share(total.successful, total.attempts)} of ${total.attempts} attempts`,
          },
          {
            label: "Failed payments",
            value: String(Math.round(total.failed * progress)),
            note: `${share(total.failed, total.attempts)} of attempts`,
          },
        ]}
      />
      <TraceCard
        id="flow-heading"
        title="Where the money went"
        note="Follow every payment from start to finish. Line width shows how many."
        run={run}
      >
        <FlowDiagram flow={flow} />
      </TraceCard>
    </>
  );
}
