import { Section } from "../Section/Section";
import styles from "./AboutSection.module.css";

/** Why PayTrace exists. Only text, as a pause between the sections with boxes. */
export function AboutSection() {
  return (
    <Section id="about" layout="split" heading="Why we are building PayTrace">
      <p className={styles.text}>
        Payment problems are hard to explain because no single system has the whole answer. We are building PayTrace to
        bring the evidence together, so support and engineering teams can work from the same facts.
      </p>
      <p className={styles.note}>PayTrace is in early development.</p>
    </Section>
  );
}
