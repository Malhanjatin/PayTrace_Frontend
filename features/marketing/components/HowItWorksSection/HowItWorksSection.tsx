import { Card } from "@/components/Card/Card";
import { CrossIcon } from "@/components/Icons/Icons";
import { Section } from "../Section/Section";
import styles from "./HowItWorksSection.module.css";

const STEPS = [
  { title: "Connect", text: "PayTrace reads your order data with a read-only account." },
  { title: "Match", text: "Your admin matches your columns and statuses to PayTrace." },
  { title: "Compare", text: "Fixed rules compare your records with the gateway's." },
  { title: "Explain", text: "AI explains the result. It never decides if a payment succeeded." },
];

const NEVER = [
  "Change your orders",
  "Take payments or issue refunds",
  "Show one company's data to another",
];

/**
 * The four steps joined by a line, and what PayTrace never does. The line looks
 * like the one in Timeline, but Timeline is for events with a time.
 */
export function HowItWorksSection() {
  return (
    <Section id="how-it-works" heading="From order number to answer">
      <ol className={styles.steps}>
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className={styles.step}>
            {/* The list already tells screen readers the number. */}
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3 className={styles.title}>{title}</h3>
              <p className={styles.text}>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Card variant="compact" aria-labelledby="never-heading">
        <div className={styles.never}>
          <h3 id="never-heading" className={styles.title}>
            What PayTrace never does
          </h3>
          <ul className={styles.list}>
            {NEVER.map((text) => (
              <li key={text} className={styles.item}>
                <CrossIcon />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </Section>
  );
}
