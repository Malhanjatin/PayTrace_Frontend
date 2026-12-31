import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { TextLink } from "@/components/TextLink/TextLink";
import { Trace } from "@/components/TracePath/Trace";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./FailureReasons.module.css";

/** Why payments failed, from the most common reason to the least. */
export function FailureReasons({ reasons }: { reasons: Overview["failureReasons"] }) {
  const total = reasons.reduce((sum, { count }) => sum + count, 0);
  const most = Math.max(...reasons.map(({ count }) => count));
  return (
    <Card variant="compact" stack aria-labelledby="reasons-heading">
      <CardHeading id="reasons-heading" title="Why payments failed">
        Two reasons cause 6 in every 10 failures.
      </CardHeading>
      <Trace>
        <ul className={styles.reasons}>
          {reasons.map(({ reason, count }, index) => (
            <li key={reason}>
              <p className={styles.words}>
                <span className={styles.reason}>{reason}</span>
                <span>
                  <span className={styles.count}>{count}</span>{" "}
                  <span className={styles.share}>{Math.round((count / total) * 100)}%</span>
                </span>
              </p>
              <div className={styles.track}>
                {/* An svg, because its width attribute can hold a value that the security policy allows. */}
                <svg
                  className={styles.bar}
                  width={`${Math.round((count / most) * 100)}%`}
                  aria-hidden="true"
                  data-trace="grow-right"
                  data-delay={index / 10}
                />
              </div>
            </li>
          ))}
        </ul>
      </Trace>
      <div>
        <TextLink href="/payments">See failed payments</TextLink>
      </div>
    </Card>
  );
}
