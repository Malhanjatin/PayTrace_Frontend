import { CheckIcon } from "@/components/Icons/Icons";
import { Spinner } from "@/components/Spinner/Spinner";
import { Tag } from "@/components/Tag/Tag";
import type { Step } from "@/lib/server/sample-data";
import styles from "./StepTracker.module.css";

type StepTrackerProps = {
  steps: Step[];
  /** How many are finished. */
  done: number;
  /** Whether the next one is running now. */
  running: boolean;
  /** The one whose explanation is shown. */
  chosen: number;
  onChoose: (index: number) => void;
};

/** The steps of an investigation as buttons, a line that shows the progress, and what the chosen step did. */
export function StepTracker({ steps, done, running, chosen, onChoose }: StepTrackerProps) {
  const step = steps[chosen];
  const facts = step && [
    { title: "What it received", text: step.received },
    { title: "What it did", text: step.did },
    { title: "What it produced", text: chosen < done ? step.produced : "Not finished yet." },
  ];
  return (
    <>
      <div className={styles.progress} data-done={done} aria-hidden="true">
        <span className={styles.line} />
        <span className={styles.ring} />
      </div>
      <div className={styles.steps} role="group" aria-label="Investigation steps">
        {steps.map(({ name, by, result }, index) => {
          const state = index < done ? "done" : running && index === done ? "now" : "waiting";
          return (
            <button
              key={name}
              className={`${styles.step} ${styles[state]}`}
              type="button"
              aria-pressed={index === chosen}
              onClick={() => onChoose(index)}
            >
              <span className={styles.top}>
                <span className={styles.circle}>
                  {state === "done" && <CheckIcon />}
                  {state === "now" && <Spinner tone="failed" />}
                  {state === "waiting" && index + 1}
                </span>
                <Tag tone={by === "AI" ? "ai" : "code"}>{by}</Tag>
              </span>
              <span className={styles.name}>{name}</span>
              <span className={styles.result}>
                {state === "done" ? result : state === "now" ? "Working" : "Waiting"}
              </span>
            </button>
          );
        })}
      </div>
      <dl className={styles.facts} aria-live="polite">
        {facts?.map(({ title, text }) => (
          <div key={title}>
            <dt className={styles.factTitle}>{title}</dt>
            <dd className={styles.factText}>{text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
