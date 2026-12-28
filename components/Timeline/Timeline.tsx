import { CheckIcon, CrossIcon } from "../Icons/Icons";
import styles from "./Timeline.module.css";

export type TimelineStep = {
  /** Time of day, such as "10:00:05". */
  time: string;
  event: string;
  /** Marks the step where things stopped. */
  failed?: boolean;
};

type TimelineProps = {
  steps: TimelineStep[];
  /** The id of the heading that names this timeline. */
  labelledBy: string;
};

/**
 * The events of one order, in time order, joined by a line.
 *
 * Steps that worked are blue-purple with a tick. A failed step is orange with a
 * cross, and the line stops before reaching it. It works with any number of
 * steps: side by side when its container is wide, and as a list when it is not.
 */
export function Timeline({ steps, labelledBy }: TimelineProps) {
  return (
    <ol className={styles.timeline} aria-labelledby={labelledBy}>
      {steps.map(({ time, event, failed }, index) => (
        // Two events can share a time, so the position is part of the key.
        <li key={`${index}-${time}`} className={failed ? `${styles.step} ${styles.failed}` : styles.step}>
          <span className={styles.node}>{failed ? <CrossIcon /> : <CheckIcon />}</span>
          <time className={styles.time} dateTime={time}>
            {time}
          </time>
          <p className={styles.event}>{event}</p>
        </li>
      ))}
    </ol>
  );
}
