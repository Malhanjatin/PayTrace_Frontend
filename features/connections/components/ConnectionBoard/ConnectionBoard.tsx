"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { Columns } from "@/components/Columns/Columns";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Spinner } from "@/components/Spinner/Spinner";
import type { Connection } from "@/lib/server/sample-data";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";
import { useTimers } from "@/lib/useTimers";
import styles from "./ConnectionBoard.module.css";

/** Milliseconds that each test takes. */
const TEST_TIME = 700;

type ConnectionBoardProps = Pick<Connection, "tests" | "sources"> & {
  companyName: string;
  /** The diagram between the title and the tests. */
  children: ReactNode;
};

/**
 * The connection page from its title to the safety test, because the button at
 * the top runs the tests below. The tests only play: nothing is contacted.
 */
export function ConnectionBoard({ companyName, tests, sources, children }: ConnectionBoardProps) {
  const [passed, setPassed] = useState(tests.length);
  const [testedNow, setTestedNow] = useState(false);
  const plan = useTimers();
  const running = passed < tests.length;

  /** Runs the tests one after the other. With reduced motion they are finished at once. */
  function runTests() {
    if (running) return;
    setTestedNow(true);
    if (prefersReducedMotion()) return;
    setPassed(0);
    plan(tests.map((_, index) => [(index + 1) * TEST_TIME, () => setPassed(index + 1)]));
  }

  return (
    <>
      <PageTitle
        title="Connected, and"
        accent="read-only."
        actions={
          <Button size="fit" onClick={runTests}>
            {running ? "Testing" : "Test connection"}
          </Button>
        }
      >
        <p>PayTrace can read {companyName}&apos;s payment tables. It cannot change them.</p>
      </PageTitle>
      {children}
      <Columns split="equal">
        <Card variant="compact" stack aria-labelledby="sources-heading">
          <CardHeading id="sources-heading" title="Sources">
            Where PayTrace gets its information.
          </CardHeading>
          <dl>
            {sources.map(({ name, value }) => (
              <div key={name} className={styles.row}>
                <dt>{name}</dt>
                <dd className={styles.value}>{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card variant="compact" stack aria-labelledby="tests-heading">
          <CardHeading id="tests-heading" title="Safety test">
            <span aria-live="polite">
              {running
                ? `Running test ${passed + 1} of ${tests.length}.`
                : `All ${tests.length} tests passed ${testedNow ? "just now" : "today at 09:30"}.`}
            </span>
          </CardHeading>
          <ul>
            {tests.map(({ name, why }, index) => (
              <li key={name} className={styles.row}>
                <div>
                  <p>{name}</p>
                  <p className={styles.why}>{why}</p>
                </div>
                <span className={index < passed ? `${styles.status} ${styles.passed}` : styles.status}>
                  {index === passed && <Spinner />}
                  {index < passed ? "Passed" : index === passed ? "Testing" : "Waiting"}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </Columns>
    </>
  );
}
