import { CheckIcon, CrossIcon } from "@/components/Icons/Icons";
import type { Report } from "@/lib/server/sample-data";
import styles from "./PaymentEvents.module.css";

/** What happened to the payment, up to the step where it stopped. Goes inside a TraceCard. */
export function PaymentEvents({ events }: Pick<Report, "events">) {
  return (
    <ol className={styles.events}>
      {events.map(({ time, text, failed }, index) => {
        const start = index * 0.75;
        const next = events[index + 1];
        return (
          <li key={time} className={failed ? `${styles.event} ${styles.failed}` : styles.event}>
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.circle} data-trace="pop" data-delay={start}>
                {failed && <span className={styles.halo} data-trace="halo" data-delay={start + 0.5} />}
                {failed ? <CrossIcon /> : <CheckIcon />}
              </span>
              {next && (
                <span className={styles.track}>
                  <span
                    className={next.failed ? `${styles.line} ${styles.toFailure}` : styles.line}
                    data-trace="grow-right"
                    data-delay={start + 0.25}
                  />
                </span>
              )}
            </span>
            <div data-trace="fade" data-delay={start + 0.15}>
              <p className={styles.time}>{time}</p>
              <p className={styles.text}>{text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
