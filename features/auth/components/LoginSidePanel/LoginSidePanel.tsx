import { Card } from "@/components/Card/Card";
import { Timeline, type TimelineStep } from "@/components/Timeline/Timeline";
import { AiExplanation } from "../AiExplanation/AiExplanation";
import styles from "./LoginSidePanel.module.css";

/** The example order. This is fixed text, not live data. */
const EXAMPLE_ORDER: TimelineStep[] = [
  { time: "10:00:05", event: "Payment started" },
  { time: "10:00:41", event: "Gateway captured ₹2,000" },
  { time: "10:00:44", event: "Webhook received" },
  { time: "10:00:45", event: "Webhook processing failed", failed: true },
];

/**
 * What PayTrace does, shown next to the login form: the headline, a short
 * summary, and one card that tells the story of a stuck order.
 *
 * When the page loads the card plays that story once, in under three seconds:
 * the payment moves through its steps, fails, and a line runs from the failure
 * to the AI explanation. The timing is in the CSS of Timeline and AiExplanation.
 */
export function LoginSidePanel() {
  return (
    <section className={styles.panel} aria-labelledby="side-heading">
      <h2 id="side-heading" className={styles.headline}>
        <span className={styles.sentence}>The customer paid.</span>{" "}
        <span className={styles.sentence}>The order still says pending.</span>{" "}
        <span className={styles.accent}>See exactly where it stopped.</span>
      </h2>

      <p className={styles.summary}>
        PayTrace follows each payment from the gateway to your order. AI then explains in plain words why it got
        stuck and what to do next.
      </p>

      <Card variant="compact" aria-labelledby="timeline-heading">
        <div className={styles.orderHeader}>
          <h3 id="timeline-heading" className={styles.orderHeading}>
            Example order
          </h3>
          <span className={styles.status}>Pending</span>
        </div>
        <Timeline steps={EXAMPLE_ORDER} labelledBy="timeline-heading" />
        <AiExplanation />
      </Card>
    </section>
  );
}
