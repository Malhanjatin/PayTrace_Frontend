import { ArrowIcon, SparkIcon } from "@/components/Icons/Icons";
import styles from "./AiExplanation.module.css";

/**
 * An example of the AI explanation for the order in the timeline above it:
 * why the order stopped, and what to do next. The next step stands out, because
 * it is what the reader acts on.
 *
 * A line joins it to the failed step of the timeline. The CSS expects that to be
 * the last of four steps, directly above this component.
 *
 * This is fixed text. No AI runs on the login page. If the example order in
 * LoginSidePanel changes, change this text to match.
 */
export function AiExplanation() {
  return (
    <section className={styles.explanation} aria-labelledby="ai-heading">
      <div className={styles.header}>
        <span className={styles.spark}>
          <SparkIcon />
        </span>
        <h3 id="ai-heading" className={styles.heading}>
          AI explanation
        </h3>
        <span className={styles.link} aria-hidden="true" />
      </div>
      <dl className={styles.details}>
        <div className={styles.cause}>
          <dt>Why it stopped</dt>
          <dd>The gateway took the payment and sent the webhook, but processing it failed. The order was never marked as paid.</dd>
        </div>
        <div className={styles.action}>
          <dt>
            <ArrowIcon />
            What to do next
          </dt>
          <dd>Fix the webhook error and process it again. Do not charge the customer twice.</dd>
        </div>
      </dl>
    </section>
  );
}
