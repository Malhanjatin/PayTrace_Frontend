import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { CONTACT_EMAIL } from "../../content";
import { Section } from "../Section/Section";
import styles from "./ContactSection.module.css";

/** How to reach us: a link that opens the visitor's own email program. */
export function ContactSection() {
  return (
    <Section
      id="contact"
      layout="split"
      heading="Talk to us"
      intro="Have a question, or want to see PayTrace on an example order?"
    >
      <div className={styles.button}>
        <ButtonLink href={`mailto:${CONTACT_EMAIL}`}>Email us</ButtonLink>
      </div>
      <p className={styles.note}>Please do not send passwords, card details or customer data.</p>
    </Section>
  );
}
